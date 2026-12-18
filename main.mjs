// main.mjs - CSV dedupe: header once, first occurrence wins.
// Whole-line compare, so quoted commas need no parsing.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const [inArg, outArg] = process.argv.slice(2);
const input = inArg ?? '/input/' + readdirSync('/input').sort().find(f => f.endsWith('.in'));
const output = outArg ?? '/output/' + input.split('/').pop().replace(/\.in$/, '.out');

const lines = readFileSync(input, 'utf8').split('\n');
if (lines.at(-1) === '') lines.pop(); // ignore single trailing empty line

// One read, split, join, write. A Set keeps first occurrences in order,
// so the header (first line in) prints exactly once, unchanged, and each
// later exact duplicate row is dropped in a single hash lookup.
const kept = [...new Set(lines)];

mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, kept.length ? kept.join('\n') + '\n' : '');
