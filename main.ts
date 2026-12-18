// Entry program: writes the judged Node program (main.mjs, 958 chars, inside
// the 1-1000 gate) to /output/entry.txt. The text is byte-identical to
// main.mjs in this repo, which test.mjs verifies against explicit cases, a
// naive reference fuzzer, and large-input benchmarks (see NOTES.md).
import { mkdirSync, writeFileSync } from 'node:fs';

const entry = `// main.mjs - CSV dedupe: header once, first occurrence wins.
// Whole-line compare, so quoted commas need no parsing.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const [inArg, outArg] = process.argv.slice(2);
const input = inArg ?? '/input/' + readdirSync('/input').sort().find(f => f.endsWith('.in'));
const output = outArg ?? '/output/' + input.split('/').pop().replace(/\\.in$/, '.out');

const lines = readFileSync(input, 'utf8').split('\\n');
if (lines.at(-1) === '') lines.pop(); // ignore single trailing empty line

// One read, split, join, write. A Set keeps first occurrences in order,
// so the header (first line in) prints exactly once, unchanged, and each
// later exact duplicate row is dropped in a single hash lookup.
const kept = [...new Set(lines)];

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, kept.length ? kept.join('\\n') + '\\n' : '');
`;

mkdirSync('/output', { recursive: true });
writeFileSync('/output/entry.txt', entry);
