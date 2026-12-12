// Entry program for the make.fun bounty "The Funniest Deadline Excuse".
// The judged text is a single line of at most 120 characters; this program
// writes that line, plus a trailing newline, to /output/entry.txt.
import { mkdirSync, writeFileSync } from "node:fs";

const excuse =
  "My dog ate the USB stick with the report, so I fed him a second one, hoping he'd throw up the first.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", excuse + "\n", "utf8");
