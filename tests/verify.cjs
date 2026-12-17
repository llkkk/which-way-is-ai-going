'use strict';
// Run with "node tests/verify.cjs" at the repository root. No dependencies.
// Exercise the shipped page itself, not a second copy of the application.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'index.html'), 'utf8');
const script = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map(m => m[1]).find(s => s.includes('function summarize('));
assert.ok(script, 'Missing inline model');
new vm.Script(script); // Parse the whole script without starting the UI.
function section(start, end) {
  const from = script.indexOf(start);
  const to = script.indexOf(end, from);
  assert.ok(from >= 0 && to > from, 'Check extraction boundary: ' + start);
  return script.slice(from, to);
}
const model = section('const VALID_DAY', 'const EVIDENCE');
const replay = section('function encode(', 'function focusSection(');
const { summarize, targets, archiveScore, DEFAULTS, LIMITS, encode, decode } =
  vm.runInNewContext(model + '\n' + replay +
    '\n;({summarize, targets, archiveScore, DEFAULTS, LIMITS, encode, decode})',
    Object.create(null), { timeout: 750, contextCodeGeneration: { strings: false, wasm: false } });

// 09:00–10:00 is one full-price job. Seven more hours each have four uses.
const deals = [
  // Minimum full-price jobs, discounted jobs, both recital slots required.
  [4, 2, true], [5, 2, true], [4, 2, true], [5, 1, true], [5, 2, false]
];
const wins = deals.map(() => 0);
const allocations = new Map();
for (const bad of [null, undefined, [], true, 1111111, '', '000000', '00000000',
  '000000x', '2000340', ' 0000000', '0000000\n', '00\u00000000']) {
  assert.throws(() => summarize(bad), { name: 'RangeError' });
}
for (let i = 0; i < 4 ** 7; i++) {
  const day = i.toString(4).padStart(7, '0');
  const hours = '1' + day;
  const [rest, regular, cheap, cut] = [...'0123'].map(d => hours.split(d).length - 1);
  const expected = {
    paid: hours.replace(/3/g, '').length,
    work: hours.replace(/[03]/g, '').length,
    regular, cheap, rest, cut,
    longest: Math.max(0, ...(day.match(/0+/g) || []).map(run => run.length))
  };
  const actual = summarize(day);
  for (const [key, n] of Object.entries(expected)) {
    assert.equal(actual[key], n, day + ' / ' + key);
  }
  assert.equal(actual.paid, actual.work + actual.rest, day);
  assert.equal(actual.work, actual.regular + actual.cheap, day);
  assert.equal(actual.paid + actual.cut, 8, day);

  const bucket = [rest, regular - 1, cheap, cut].join('');
  allocations.set(bucket, 1 + (allocations.get(bucket) || 0));
  const bothHoursFree = hours[5] === '0' && hours[6] === '0';
  for (const [deal, [fullPrice, reducedPrice, recital]] of deals.entries()) {
    const valid = targets(day, deal).every(t => t.value >= t.goal);
    const shouldPass = !cut && regular >= fullPrice && cheap >= reducedPrice && (!recital || bothHoursFree);
    assert.equal(valid, shouldPass, day + ' / deal ' + deal);
    if (valid) wins[deal]++;
  }

  const state = {
    lang: i % 2 ? 'en' : 'zh', day, pin: i % 3 ? [...day].reverse().join('') : '',
    role: i % 3, quest: i % 6, world: i % 4
  };
  const code = encode(state);
  assert.equal(encode(decode(code)), code);
  assert.deepEqual({ ...decode('#' + code) }, state);
}
assert.deepEqual(wins, [10, 0, 10, 5, 161]);
assert.equal(allocations.size, 120);
const factorial = [1, 1, 2, 6, 24, 120, 720, 5040];
for (const [key, n] of allocations) {
  const permutations = factorial[7] / [...key].reduce((d, k) => d * factorial[k], 1);
  assert.equal(n, permutations, 'Timetable count for ' + key);
}
for (const bad of ['', '#workshop', 'shift1.en.111111.-.0.0.0', 'shift1.zh.1111111.-.0.6.0',
  'shift1.zz.1111111.-.0.0.0', 'shift1.en.1111111.9999999.0.0.0', 'shift1.en.1111111.-.0.0.0x']) {
  assert.equal(decode(bad), null);
}
console.log('PASS: 16,384 shifts & replays; 120 allocations; solutions per challenge:', wins);

// Preserve the original formula (3ddb293), clipping each term before weighting.
function original([lag, price, share, tier]) {
  const clip = n => Math.max(-100, Math.min(100, n));
  return 0.30 * clip(90 - lag) + 0.25 * clip(85 * Math.log10(Math.max(1, price))) +
    0.20 * clip(105 - 2.12 * share) + 0.15 * clip(20 - 45 * Math.log10(tier / 20)) + 0.10 * 55;
}
assert.deepEqual([...DEFAULTS], [107, 10, 85, 500]);
assert.deepEqual(Array.from(LIMITS, row => [...row]), [[0, 240, 1], [1, 50, 1], [30, 95, 1], [20, 1000, 10]]);
let comparisons = 0;
function compare(values) {
  assert.ok(Math.abs(original(values) - archiveScore(values)) < 1e-10, 'Score changed for ' + values);
  comparisons++;
}
for (const lag of [0, 64, 93, 107, 190, 191, 240]) for (const price of [1, 10, 15, 16, 50])
  for (const share of [30, 45, 79, 85, 90, 95]) for (const tier of [20, 100, 200, 500, 1000])
    compare([lag, price, share, tier]);
for (const [k, [min, max, step]] of LIMITS.entries()) {
  for (let n = min; n <= max; n += step) {
    const candidate = [...DEFAULTS];
    candidate[k] = n;
    compare(candidate);
  }
}
for (const values of [DEFAULTS, [100, 1, 40, 500], [100, 10, 90, 500]]) {
  assert.equal(Math.round(archiveScore(values)), 0);
}
console.log('PASS:', comparisons, 'archive comparisons and neutral-score examples');

// An SVG symbol can accidentally steal a control's id and its click handler.
const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
const ids = new Set();
for (const [, id] of markup.matchAll(/\sid=["']([^"']+)["']/g)) {
  assert.ok(!ids.has(id), 'Duplicate id: ' + id);
  ids.add(id);
}
for (const [, id] of markup.matchAll(/\shref=["']#([^"']+)["']/g)) {
  assert.ok(ids.has(id), 'Missing local target: ' + id);
}
console.log('PASS: unique static ids and local link targets');
