// Entry for make.fun bounty "The Funniest Deadline Excuse":
// one line (max 120 chars) written to /output/entry.txt.
import { mkdirSync, writeFileSync } from "node:fs";

const line =
  "My dog ate the USB stick with the report, so I fed him a second one, hoping he'd throw up the first.";

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", line + "\n", "utf8");
