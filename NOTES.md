# Notes

## Format
Judged-text program bounty: `main.ts` writes one text to `/output/entry.txt`
(gate: UTF-8, 1-1000 chars). The text is the Node program `main.mjs`
(958 chars, byte-identical to the repo copy; verified with `diff` after
running `node main.ts`). Judge order: completeness, dedupe correctness,
speed on large inputs, leanness, clarity.

## Design (main.mjs)
- Input/output: argv paths if given, else first sorted `/input/*.in` mapped
  to `/output/<id>.out`; output directory created recursively.
- Whole-line comparison, so no CSV field parsing: quoted commas, empty
  fields, and unicode need no special handling and cannot be mangled.
- `readFileSync(...).split('\n')`, pop one trailing empty artifact (single
  trailing empty line ignored; a blank line before the final newline is a
  real row and is kept once).
- `[...new Set(lines)]`: a Set keeps first occurrences in insertion order,
  so the header (first line) prints exactly once unchanged, exact duplicate
  data rows drop in one hash lookup each, original order preserved. A data
  row identical to the header is therefore also dropped, matching
  "header printed once".
- One `join('\n') + '\n'` write: every output line ends with a newline,
  including a final input row that had none. Empty input gives empty output.
  CRLF input keeps its `\r` (lines compare and print with it), so CRLF
  files stay CRLF. Trailing spaces make rows distinct (exact match).
- No dependencies, Node stdlib only. Total work: one read, one split, one
  Set pass, one join, one write; memory O(unique lines).

## Verification (node test.mjs)
- 18/18 explicit cases: basic dup, quoted commas, all-dup, first-occurrence
  order, missing trailing newline, trailing/blank-line handling, interior
  blank rows, header-only, empty file, CRLF, trailing-space distinctness,
  header-identical data row, unicode, empty fields.
- 300/300 deterministic fuzz trials (seeded mulberry32, rows drawn from a
  small pool incl. blanks, quoted commas, unicode, near-dupes; random final
  newlines) against a naive O(n^2) `includes` reference implementing the
  same spec independently.

## Benchmarks (this shared VM, wall time incl. Node startup)
- 1,000,000 rows / 500,000 unique, 28 MB in: 0.90 s, 500,001 lines out.
- 2,000,000 rows / 10,000 unique, 49 MB in: 0.89 s, 10,001 lines out.
- 1,000,000 rows / all unique, 29 MB in: 2.19 s wall (1.11 s user),
  1,000,001 lines out.
Reproduce with `node test.mjs bench`.
