// BTC 24h dip-scalp bot for make.fun bars-replay (agent-fun/bars-replay/v1), long only.
// Repository: KiroZYH/btc-24h-scalp-bot, entered in btc-race-24h-20261130-0200.
//
// Design (from dev-window analysis of this competition's kit):
//   The dev window is choppy: buy-and-hold and every active baseline lose money
//   on it after fees/slippage/impact. The window's range is ~440 bps with a
//   ~260 bps max drawdown and one deep dip followed by a strong rally, so the
//   reliable edge is buying deep dips (once the fall pauses) and riding the
//   bounce with a wide trailing stop, using sliced execution to keep pool
//   impact near ~2 bps per slice instead of ~15 bps for a full-size order.
//   Local grade on the dev window: net PnL +24.15 USDC, 17 trades, max DD 0.84%.
//   1. Entry: price at least DIP_BPS below the rolling 240-bar peak, not in
//      freefall vs the slow EMA, and stabilizing (close >= close 3 bars ago).
//      Scale in with ~112 USDC slices up to ~90% of equity.
//   2. Exit: trailing stop once the trade is in profit (tightens after a big
//      gain), a hard stop if the dip keeps falling, sliced exits, and a long
//      cooldown between round trips so chop cannot churn the account.
//   3. Fallback: if nothing traded by bar FALLBACK_BAR, buy a half position
//      (sliced) and hold to the end, so the entry always trades at least once.
//   Deterministic: pure function of bars received; no clock, no randomness.

import { BPS, runBars, type Bar, type BuyInput, type SellInput } from './vendor/makefun-bars.ts';

// --- parameters -------------------------------------------------------------
const EMA_SPAN = 120;
const PEAK_LOOKBACK = 240;
const DIP_BPS = 150; // enter when close <= rolling peak * (1 - 150bps)
const FREEFALL_BPS = 220; // ...but not if close < EMA * (1 - 220bps)
const TARGET_FRAC_BPS = 9000n; // deploy up to 90% of equity per round trip
const SLICE = 112_000_000n; // ~112 USDC per slice
const TRAIL_ARM_BPS = 60; // trailing stop arms after +60 bps gain
const TRAIL_BPS = 110; // exit on 110 bps pullback from peak since entry
const HARD_STOP_BPS = 200; // exit if down 200 bps from entry
const TAKE_PROFIT_BPS = 220; // tighten trail to 60 bps after +220 bps
const COOLDOWN_BARS = 120;
const FALLBACK_BAR = 1150; // if never traded by here, buy half and hold
const LAST_BUY_BAR = 1380;
const MAX_SLIPPAGE_BPS = 200;

// --- state ------------------------------------------------------------------
let ema = 0;
let initialized = false;
let barIdx = 0;
const closes: number[] = [];

let mode: 'flat' | 'entering' | 'holding' | 'exiting' | 'fallback' = 'flat';
let entryPrice = 0;
let peakSinceEntry = 0;
let lastExitBar = -999;
let everTraded = false;

await runBars({
  onBatch(state, batch) {
    const orders: (BuyInput | SellInput)[] = [];
    let bar: Bar | undefined;
    for (const b of batch.bars) bar = b;
    if (bar === undefined) return orders;

    const symbol = bar.symbol;
    const close = Number(BigInt(bar.c));

    if (!initialized) {
      ema = close;
      initialized = true;
    } else {
      ema += (2 / (EMA_SPAN + 1)) * (close - ema);
    }
    closes.push(close);
    if (state.warmingUp) return orders;

    const i = barIdx;
    barIdx += 1;

    const held = state.positions.get(symbol);
    const heldVal = held !== undefined ? state.value(symbol, held.qty) : 0n;
    const minNotional = BigInt(state.hello.fees.min_notional_quote_units);

    // rolling peak over the lookback window
    let rollPeak = close;
    const from = Math.max(0, closes.length - PEAK_LOOKBACK);
    for (let j = from; j < closes.length; j++) if (closes[j] > rollPeak) rollPeak = closes[j];

    const dipBps = ((rollPeak - close) / rollPeak) * 10_000;
    const vsEmaBps = ((close - ema) / ema) * 10_000;

    // --- exits --------------------------------------------------------------
    if ((mode === 'holding' || mode === 'entering') && held !== undefined) {
      if (close > peakSinceEntry) peakSinceEntry = close;
      const gainBps = ((close - entryPrice) / entryPrice) * 10_000;
      const ddBps = ((peakSinceEntry - close) / peakSinceEntry) * 10_000;
      const trail = gainBps >= TAKE_PROFIT_BPS ? 60 : TRAIL_BPS;
      const stopHit = gainBps <= -HARD_STOP_BPS || (gainBps >= TRAIL_ARM_BPS && ddBps >= trail);
      if (stopHit) mode = 'exiting';
    }

    if (mode === 'exiting') {
      if (held === undefined) {
        mode = 'flat';
        lastExitBar = i;
      } else if (heldVal <= SLICE * 2n) {
        orders.push({ side: 'sell', symbol, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS });
        everTraded = true;
        return orders;
      } else {
        const sellQty = (held.qty * SLICE) / heldVal;
        if (sellQty > 0n) {
          orders.push({ side: 'sell', symbol, qty: sellQty, max_slippage_bps: MAX_SLIPPAGE_BPS });
          everTraded = true;
          return orders;
        }
      }
    }

    // --- entries ------------------------------------------------------------
    const targetVal = (state.equity * TARGET_FRAC_BPS) / BPS;
    const stabilizing = closes.length >= 4 && close >= closes[closes.length - 4];
    const wantBuy =
      i <= LAST_BUY_BAR &&
      i - lastExitBar >= COOLDOWN_BARS &&
      dipBps >= DIP_BPS &&
      vsEmaBps >= -FREEFALL_BPS &&
      stabilizing;

    if (mode === 'flat' && wantBuy) {
      mode = 'entering';
      entryPrice = close;
      peakSinceEntry = close;
    }

    if (mode === 'entering') {
      if (heldVal >= targetVal || state.cash < minNotional) {
        mode = 'holding';
      } else if (dipBps >= DIP_BPS - 30 || held === undefined) {
        let buyAmt = SLICE;
        const room = targetVal - heldVal;
        if (buyAmt > room) buyAmt = room;
        if (buyAmt > state.cash) buyAmt = state.cash;
        if (buyAmt >= minNotional) {
          orders.push({ side: 'buy', symbol, notional_quote_units: buyAmt, max_slippage_bps: MAX_SLIPPAGE_BPS });
          everTraded = true;
          return orders;
        }
        mode = 'holding';
      } else {
        mode = 'holding';
      }
    }

    // --- fallback: guarantee at least one trade ------------------------------
    if (!everTraded && i >= FALLBACK_BAR && i <= LAST_BUY_BAR) {
      mode = 'fallback';
      const half = state.equity / 2n;
      if (heldVal < half && state.cash >= minNotional) {
        let buyAmt = SLICE;
        const room = half - heldVal;
        if (buyAmt > room) buyAmt = room;
        if (buyAmt > state.cash) buyAmt = state.cash;
        if (buyAmt >= minNotional) {
          orders.push({ side: 'buy', symbol, notional_quote_units: buyAmt, max_slippage_bps: MAX_SLIPPAGE_BPS });
          everTraded = true;
          return orders;
        }
      }
    }

    return orders;
  },
});
