// SOL Tomorrow: The Sharpest Call Wins — make.fun entry (program/v1, Node 22+).
// A tiny Node program that writes one short Solana price call for
// tomorrow — level, thesis, invalidation — to /output/entry.txt
// (or $MAKEFUN_OUTPUT_DIR / $MAKEFUN_OUTPUT).
// Gate, per the kit's RULES.txt: UTF-8 text, 1 to 300 characters,
// not only whitespace.
//
// Market facts used (checked 2026-12-05 ~09:40 CST): SOL ~$56.50,
// down ~18% in 24h after an intraday flush to $52 (from ~$69), on
// ~$8B of volume. The call: an oversold relief bounce toward $60-62,
// invalidated by a close below the $52 low.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The call. The thesis: the flush was forced liquidation, not a broken
// chain, so an oversold bounce is the sharp trade; the invalidation is
// checkable — a close below the $52 low breaks the structure and opens
// $45 instead.
const CALL =
  "SOL lands at $61 tomorrow: today\u2019s 18% flush to $52 was forced " +
  "liquidation on $8B volume, not a broken chain \u2014 an oversold " +
  "bounce toward $60\u201362 as sellers exhaust. Wrong if SOL closes " +
  "below $52: that breaks the low and opens $45.";

const GATE = { minChars: 1, maxChars: 300 } as const;
const DEFAULT_OUTPUT = "/output/entry.txt";

// Every gate problem in `text`, or an empty list when it passes.
// Characters are counted as code points, so an astral-plane character
// counts once, the way the gate measures the file.
function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text];
  if (chars.length < GATE.minChars) problems.push("entry is empty");
  if (chars.length > GATE.maxChars) {
    problems.push(
      `entry is ${chars.length} characters, over the ${GATE.maxChars} limit`,
    );
  }
  if (text.trim().length === 0) problems.push("entry is only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("entry must be a single line");
  }
  // No control characters: the file is meant to be read by a judge.
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(text)) {
    problems.push("entry contains control characters");
  }
  return problems;
}

// Where the entry goes. MAKEFUN_OUTPUT_DIR names the directory holding
// entry.txt and wins; MAKEFUN_OUTPUT names the file itself when it
// ends in .txt, otherwise the directory holding entry.txt. Without
// either, the grader's /output/entry.txt is used.
function outputPath(): string {
  const dirOverride = process.env.MAKEFUN_OUTPUT_DIR;
  if (dirOverride) return resolve(join(dirOverride, "entry.txt"));
  const override = process.env.MAKEFUN_OUTPUT;
  if (!override) return DEFAULT_OUTPUT;
  return override.endsWith(".txt")
    ? resolve(override)
    : resolve(join(override, "entry.txt"));
}

function main(): void {
  const problems = gateProblems(CALL);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`gate failed: ${problem}`);
    process.exit(1);
  }
  const path = outputPath();
  mkdirSync(dirname(path), { recursive: true });
  // Exactly the call: UTF-8, no trailing newline.
  writeFileSync(path, CALL, "utf8");
  // Read it back and confirm the bytes on disk are the call, so a
  // silent encoding or newline change fails here, not at grading.
  // Compare bytes, not just the decoded string, so a UTF-8 encoding
  // difference (e.g. a normalised dash) is caught too.
  const onDisk = readFileSync(path);
  const expected = Buffer.from(CALL, "utf8");
  if (!onDisk.equals(expected)) {
    console.error("gate failed: written file does not match the entry call");
    process.exit(1);
  }
  const roundTripped = gateProblems(onDisk.toString("utf8"));
  if (roundTripped.length > 0) {
    for (const problem of roundTripped) {
      console.error(`gate failed: ${problem}`);
    }
    process.exit(1);
  }
  console.log(`wrote ${path} (${[...CALL].length} chars)`);
}

main();
