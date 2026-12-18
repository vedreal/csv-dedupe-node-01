// Tests for main.mjs: explicit cases, fuzz vs a naive reference, benchmark.
// Run: node test.mjs          (cases + fuzz)
//      node test.mjs bench    (cases + fuzz + large-input benchmark)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert';

const dir = mkdtempSync(join(tmpdir(), 'csv-dedupe-'));
const inPath = join(dir, 'case.in');
const outPath = join(dir, 'case.out');

function run(input) {
  writeFileSync(inPath, input);
  execFileSync(process.execPath, ['main.mjs', inPath, outPath]);
  return readFileSync(outPath, 'utf8');
}

// Naive reference: same spec, deliberately O(n^2) with indexOf scans.
function reference(input) {
  const lines = input.split('\n');
  if (lines[lines.length - 1] === '') lines.pop();
  const kept = [];
  for (const line of lines) if (!kept.includes(line)) kept.push(line);
  return kept.length ? kept.join('\n') + '\n' : '';
}

const cases = [
  // [input, expected, label]
  ['id,name\n1,a\n2,b\n1,a\n', 'id,name\n1,a\n2,b\n', 'basic dup'],
  ['id,name\n1,"a,b"\n1,"a,b"\n2,"a,b"\n', 'id,name\n1,"a,b"\n2,"a,b"\n', 'quoted commas, whole-line'],
  ['h\n1\n1\n1\n', 'h\n1\n', 'all dup'],
  ['h\n3\n1\n2\n1\n3\n', 'h\n3\n1\n2\n', 'first occurrence order'],
  ['h\n1\n2', 'h\n1\n2\n', 'no trailing newline in, newline out'],
  ['h\n1\n', 'h\n1\n', 'trailing newline: no phantom empty row'],
  ['h\n1\n\n', 'h\n1\n\n', 'blank line before final newline is a row, kept once'],
  ['h\n1\n\n\n', 'h\n1\n\n', 'repeated blank rows deduped to one'],
  ['h\n\n1\n\n2\n', 'h\n\n1\n2\n', 'interior empty rows deduped'],
  ['h\n', 'h\n', 'header only'],
  ['h', 'h\n', 'header only, no newline'],
  ['', '', 'empty file'],
  ['\n', '\n', 'single empty line is the header'],
  ['h\r\n1\r\n1\r\n2\r\n', 'h\r\n1\r\n2\r\n', 'CRLF preserved'],
  ['h\n1 \n1\n1 \n', 'h\n1 \n1\n', 'trailing space makes rows distinct'],
  ['h\nh\n1\nh\n', 'h\n1\n', 'header printed exactly once'],
  ['名前,値\n東京,1\n東京,1\n大阪,2\n', '名前,値\n東京,1\n大阪,2\n', 'unicode'],
  ['h\n,,\n,,\n,\n', 'h\n,,\n,\n', 'empty fields'],
];
for (const [input, expected, label] of cases) {
  assert.strictEqual(run(input), expected, label);
  assert.strictEqual(reference(input), expected, 'reference: ' + label);
}
console.log(`explicit cases: ${cases.length}/${cases.length} pass`);

// Deterministic fuzz (mulberry32) against the naive reference.
let seed = 0xC0FFEE;
const rnd = () => {
  seed = (seed + 0x6D2B79F5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pool = ['a,b', '1,2', '"x,y",3', '', 'h', ' a , b ', '東京,1', ',,', '1,2 ', 'x'];
let fuzzRuns = 0;
for (let trial = 0; trial < 300; trial++) {
  const n = Math.floor(rnd() * 60);
  const rows = Array.from({ length: n }, () => pool[Math.floor(rnd() * pool.length)]);
  let input = rows.join('\n');
  if (rnd() < 0.7 && n) input += '\n';
  if (rnd() < 0.2) input += '\n';
  assert.strictEqual(run(input), reference(input), 'fuzz trial ' + trial);
  fuzzRuns++;
}
console.log(`fuzz vs naive reference: ${fuzzRuns}/${fuzzRuns} pass`);

if (process.argv[2] === 'bench') {
  for (const [rows, unique] of [[1_000_000, 500_000], [1_000_000, 1_000_000], [2_000_000, 10_000]]) {
    const parts = ['id,name,city,score'];
    for (let i = 0; i < rows; i++) {
      const k = i % unique;
      parts.push(`${k},name${k},city${k % 997},${k % 100}`);
    }
    const input = parts.join('\n') + '\n';
    writeFileSync(inPath, input);
    const t0 = performance.now();
    execFileSync(process.execPath, ['main.mjs', inPath, outPath]);
    const ms = performance.now() - t0;
    const outLines = readFileSync(outPath, 'utf8').split('\n').length - 1;
    console.log(
      `bench rows=${rows} unique=${unique} in=${(input.length / 1e6).toFixed(1)}MB ` +
      `outLines=${outLines} time=${ms.toFixed(0)}ms (${(rows / ms * 1000 / 1e6).toFixed(2)}M rows/s incl. node startup)`);
    assert.strictEqual(outLines, unique + 1);
  }
}
console.log('ALL PASS');
