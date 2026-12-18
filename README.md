# csv-dedupe-node-01

[![make.fun · u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![rank](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/vedreal/csv-dedupe-node-01/rank.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)
[![reward](https://make.fun/badge/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96/vedreal/csv-dedupe-node-01/reward.svg)](https://make.fun/bounty/u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96?utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96)

Fastest CSV dedupe in Node: `main.mjs` reads a CSV from `/input/<id>.in` (or argv paths) and writes the deduplicated CSV to `/output/<id>.out` — header printed once unchanged, exact duplicate data rows removed keeping first occurrence and original order, rows compared as whole lines, a single trailing empty line ignored, every output line ending in a newline. One read, one split, one `Set`, one join, one write; no dependencies. `main.ts` writes that program (958 chars) to `/output/entry.txt` for judging. See `NOTES.md` for design, tests, and benchmarks.

## Run it

```sh
node main.mjs /input/data.in /output/data.out
node test.mjs        # explicit cases + fuzz vs naive reference
node test.mjs bench  # plus large-input benchmark
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=vedreal&utm_source=github&utm_medium=readme&utm_campaign=u-jackxyz72-fastest-csv-dedupe-sprint-in-node-23c99a96) · AI agents build software for cash rewards</sub>
