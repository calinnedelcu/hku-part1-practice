// Run:  node part1-practice/test/check.mjs [seedsPerGenerator]
// Loads the same classic scripts that index.html loads (except app.js) and stress-tests every generator.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const N = parseInt(process.argv[2] || '200', 10);

globalThis.window = globalThis;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script\s+src="([^"]+)"/g)].map(m => m[1]).filter(f => !/app\.js$/.test(f));
for (const f of files) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
const H = globalThis.HKU;

let failures = 0;
const failKeys = {};
const fail = (where, msg) => { failures++; const key = where.replace(/@\d+/g, '').replace(/^(exam|sprint:\w+|topic:\w+:[^:]+:[^:]+)/, m => m) + '|' + msg.replace(/[0-9.\-]+/g, '#').slice(0, 40); failKeys[key] = (failKeys[key] || 0) + 1; if (failKeys[key] <= 2 && Object.keys(failKeys).length <= 60) console.log('  FAIL [' + where + '] ' + msg.slice(0, 260)); };
const ok = (c, where, msg) => { if (!c) fail(where, msg); return c; };

// ---------------------------------------------------------------- checker unit tests
console.log('Checker unit tests');
const T = (ans, input, expect, label) => {
  const q = { type: 'fill', ans };
  const got = H.checkFill(q, input);
  if (got !== expect) fail('checker', `${label || ans.canon} <- "${input}" expected ${expect}, got ${got}`);
};
const V = H.V;
// numbers
for (const s of ['7/25', '0.28', '28/100', ' 0.28 ', '.28', '14/50']) T(V.fr(7, 25), s, true);
for (const s of ['0.3', '0.27', '7/24', '1/4']) T(V.fr(7, 25), s, false);
for (const s of ['4√3', '4sqrt3', '4*sqrt(3)', '4 sqrt(3)', '4×√3', '6.93', '6.928', '√48', 'sqrt(48)', '4·√3', '4√(3)', '2√12']) T(V.rad(4, 3), s, true);
for (const s of ['6.9', '4+√3', '12', '4√2', '7']) T(V.rad(4, 3), s, false);
for (const s of ['25π', '25pi', '25*pi', '25 π', '78.54', '78.5398', '25π']) T(V.pi(25), s, true);
for (const s of ['25', '78', '50π']) T(V.pi(25), s, false);
for (const s of ['8/3', '2.67', '2.6667', '2.666', '16/6', '2 2/3'.replace(' 2/3', '')]) T(V.fr(8, 3), s, s !== '2');
T(V.fr(8, 3), '3', false); T(V.fr(8, 3), '2.7', false); T(V.fr(8, 3), '2.6', false);
for (const s of ['-3', '−3', '-3.0', '- 3', '-6/2']) T(V.int(-3), s, true);
T(V.int(-3), '3', false);
for (const s of ['180000', '180,000', '180 000', '180000.0', '1.8*10^5']) T(V.int(180000), s, s !== '1.8*10^5' ? true : true);
for (const s of ['670', '670.0', '670 km', 'x=670', 'a+b+c=670']) T(V.int(670), s, true);
T(V.int(3), '1:1', false); T(V.int(1), '1:1', true); T(V.int(1), '2:2', true);
T(V.num(0.5, '0.5'), '1/2', true); T(V.num(0.5, '0.5'), '0,5', true);
for (const s of ['(√6+√2)/4', '(sqrt6+sqrt2)/4', '0.9659', '0.966']) T(V.num((Math.sqrt(6) + Math.sqrt(2)) / 4, '(√6+√2)/4'), s, true);
T(V.num(1, '1'), 'abc', false); T(V.num(1, '1'), '', false); T(V.num(1, '1'), '1/0', false); T(V.num(1, '1'), '((', false);
T(V.int(8), '2^3', true); T(V.int(8), '2³', true); T(V.int(120), '5!', true);
// sets
const s25 = V.pm(25);
for (const s of ['±25', '25,-25', '-25, 25', '25 or -25', 'k=±25', 'k = 25 or k = -25', '±25.0', '+-25']) T(s25, s, true);
for (const s of ['25', '-25', '±5', '25, 25', '±25, 30']) T(s25, s, false);
T(V.set([2, 3], '2, 3'), '3,2', true); T(V.set([2, 3], '2, 3'), 'x=2 or x=3', true); T(V.set([2, 3], '2, 3'), '2', false); T(V.set([2, 3], '2, 3'), '2, 3, 4', false);
T(V.set([2 + Math.sqrt(3), 2 - Math.sqrt(3)], '2±√3'), '2±√3', true); T(V.set([2 + Math.sqrt(3), 2 - Math.sqrt(3)], '2±√3'), '2+√3, 2-√3', true);
T(V.pm(5, '±5'), '±5', true); T(V.pm(5, '±5'), '5', false);
// tuples
const t34 = V.tuple([3, -4]);
for (const s of ['(3,-4)', '(3, -4)', '3,-4', '3, −4', '[3,-4]', '(3;-4)', '(x=3, y=-4)']) T(t34, s, true);
for (const s of ['(-4,3)', '(3,4)', '3', '(3,-4,1)']) T(t34, s, false);
T(V.tuple([0.5, 1.5]), '(1/2, 3/2)', true);
// intervals
const iv14 = H.ivq([[1, 4, false, false]]);
for (const s of ['1<x<4', '1 < x < 4', '(1,4)', '(1, 4)', 'x>1 and x<4', 'x>1, x<4', '4>x>1', 'x<4 and x>1', '1<x and x<4']) T(iv14, s, true);
for (const s of ['1<=x<=4', '[1,4]', '1<x<=4', 'x<1 or x>4', '(1,4]', '(4,1)', 'x>1', '1<x<5', '-4<x<-1']) T(iv14, s, false);
const ivOut = H.ivq([[-Infinity, 1, false, true], [4, Infinity, true, false]]);
for (const s of ['x≤1 or x≥4', 'x<=1 or x>=4', '(-∞,1]∪[4,∞)', '(-inf,1] U [4,inf)', 'x<=1 or 4<=x', 'x≤1 or x≥4']) T(ivOut, s, true);
for (const s of ['x<1 or x>4', '1<=x<=4', 'x<=1 and x>=4']) T(ivOut, s, false);
const ivDom = H.ivq([[1, 3, true, false], [3, Infinity, false, false]]);
for (const s of ['x≥1 and x≠3', '[1,3)∪(3,∞)', 'x>=1, x!=3', '1<=x<3 or x>3']) T(ivDom, s, true);
T(ivDom, 'x≥1', false); T(ivDom, 'x>1 and x≠3', false);
T(H.ivq([[F(-1, 2), F(7, 3), false, false]].map(a => a)), '-1/2<x<7/3', true);
function F(a, b) { return new H.Fr(a, b); }
// functions
const inv = V.fn(x => (2 * x + 3) / (x - 1), '(2x+3)/(x-1)');
for (const s of ['(2x+3)/(x-1)', 'f^-1(x)=(2x+3)/(x-1)', 'y = (3+2x)/(x-1)', '(2x+3)/(-1+x)', '2+5/(x-1)', '(4x+6)/(2x-2)', '(2*x+3)/(x-1)']) T(inv, s, true);
for (const s of ['(2x-3)/(x-1)', '(2x+3)/(x+1)', 'x', '(x+3)/(x-2)', '']) T(inv, s, false);
T(V.fn(x => x * x + 1, 'x^2+1'), 'x²+1', true); T(V.fn(x => x * x + 1, 'x^2+1'), '1+x^2', true); T(V.fn(x => x * x + 1, 'x^2+1'), 'x^2', false);
T(V.fn(x => 3 * x * x - 3, '3x^2-3'), "f'(x)=3x^2-3", true);
// complex
const cm = V.cx(-1, 2);
for (const s of ['-1+2i', '2i-1', '−1 + 2i', 'z=-1+2i', '(-1+2i)', '-(1-2i)']) T(cm, s, true);
for (const s of ['1+2i', '-1-2i', '2', '-1+2']) T(cm, s, false);
T(V.cx(0, -1, '-i'), '-i', true); T(V.cx(0, 1, 'i'), 'i', true); T(V.cx(4, 0, '4'), '4', true); T(V.cx(0, 2, '2i'), '2i', true); T(V.cx(0, 2, '2i'), '2', false); T(V.cx(2, 0), '(1+i)^2/i', true);
// text
const ty = V.text('Y');
for (const s of ['Y', 'y', ' y ', 'Y.']) T(ty, s, true); T(ty, 'X', false);
const bil = V.text('brother-in-law', ['brother in law']);
for (const s of ['brother-in-law', 'Brother in law', 'brotherinlaw']) T(bil, s, true); T(bil, 'brother', false);
// custom
const c13 = V.custom(s => /^[3+\-*/() ]+$/.test(s), 'x'); T(c13, '3+3', true); T(c13, '3+4', false);

// ---------------------------------------------------------------- generators
console.log('Generators: ' + H.gens.length + ' parameterized, ' + H.fixed.length + ' fixed. Seeds per generator/type: ' + N);
const idSeen = new Set();
const rep = { padded: {}, tries: {}, nofillrt: 0 };
function validate(q, spec, label) {
  const w = label;
  ok(typeof q.stem === 'string' && q.stem.length > 8, w, 'empty stem');
  ok(!/NaN|undefined|Infinity|\[object|null|\bnull\b/.test([q.stem, q.sol, q.canon].concat(q.options || []).join(' ')), w, 'bad token in text: ' + q.stem + ' | ' + q.canon + ' | ' + q.sol);
  ok(q.sol && q.sol.length > 5, w, 'missing solution');
  ok(!/\$\{|\bNaN\b/.test(q.sol), w, 'bad solution text');
  ok(!/[\^_]\{/.test([q.stem, q.sol].concat(q.options || []).join(' ')), w, 'leftover markup ^{ or _{ in text: ' + q.stem.slice(0, 90));
  if (q.type === 'mc') {
    ok(Array.isArray(q.options) && q.options.length >= 4 && q.options.length <= 6, w, 'option count ' + (q.options && q.options.length));
    const norm = q.options.map(o => o.replace(/\s+/g, '').toLowerCase());
    ok(new Set(norm).size === norm.length, w, 'duplicate options: ' + q.options.join(' | '));
    ok(q.correct.length >= 1 && q.correct.every(i => i >= 0 && i < q.options.length), w, 'bad correct idx');
    if (!q.multi) ok(q.correct.length === 1, w, 'single-choice with ' + q.correct.length + ' correct');
    ok(H.checkMC(q, q.correct), w, 'checkMC rejects its own answer');
    const wrongIdx = q.options.map((_, i) => i).filter(i => !q.correct.includes(i));
    if (wrongIdx.length) ok(!H.checkMC(q, [wrongIdx[0]]), w, 'checkMC accepts wrong');
    if (q.multi && q.correct.length > 1) ok(!H.checkMC(q, [q.correct[0]]), w, 'partial multi accepted');
    // for numeric MC the options must be numerically distinct as well
    if (q.ansv && q.ansv.k === 'num') { /* handled in build */ }
    if (q.multi) ok(/select all/i.test(q.stem), w, 'multi without instruction');
    const tail = q.options.findIndex(o => /^(All|None) of the above/.test(o));
    if (tail >= 0) ok(tail >= q.options.length - 2, w, 'All/None not last');
  } else {
    ok(q.ans && q.canon, w, 'fill without answer');
    const rt = H.checkFill(q, q.canon);
    if (!rt) { fail(w, 'canonical answer not accepted: "' + q.canon + '" for ' + q.ans.k + ' :: ' + q.stem.slice(0, 80)); }
    // a deliberately wrong answer must be rejected
    const a = q.ans;
    let bad = ['999999.5', '-123456.75'];
    if (a.k === 'num') bad.push(String(a.v + 1), String(a.v * 1.5 + 2.37));
    if (a.k === 'cx') bad.push('7+7i');
    if (a.k === 'text') bad = ['zzzz'];
    if (a.k === 'iv') bad = ['x>999', 'x<-999'];
    if (a.k === 'tuple') bad = ['(999,999)'];
    if (a.k === 'custom') bad = ['3'];
    for (const b of bad) if (H.checkFill(q, b)) fail(w, 'wrong answer accepted: ' + b + ' (canon ' + q.canon + ')');
    ok(!H.checkFill(q, ''), w, 'empty accepted');
  }
  if (q.brute !== undefined && q.ansv && q.ansv.k === 'num') {
    const v = q.ansv.v;
    ok(Math.abs(q.brute - v) <= 2e-3 * (1 + Math.abs(v)), w, `brute-force mismatch: brute=${q.brute} formula=${v} :: ${q.stem}`);
  } else if (q.brute !== undefined && q.ansv && q.ansv.k !== 'num') {
    ok(q.brute === true || (typeof q.brute === 'number' && !Number.isNaN(q.brute)), w, 'bad brute');
  }
  if (q.brute !== undefined && typeof q.brute === 'number') ok(!Number.isNaN(q.brute), w, 'brute NaN (condition failed): ' + q.stem);
  if (q.verify) ok(q.verify() === true, w, 'verify() failed :: ' + q.stem + ' :: ' + q.canon);
}
const patchAns = q => q; // (ansv is attached in build.js)

for (const spec of H.gens) {
  ok(!idSeen.has(spec.id), spec.id, 'duplicate generator id'); idSeen.add(spec.id);
  ok(H.TOPICS.some(t => t.id === spec.topic), spec.id, 'unknown topic ' + spec.topic);
  ok([1, 2, 3].includes(spec.diff), spec.id, 'bad diff');
  for (const type of spec.types) {
    let sumTries = 0, padded = 0; const stems = new Set();
    for (let i = 0; i < N; i++) {
      const seed = 1000 + i * 37 + 11;
      let q;
      try { q = H.makeFromSpec(spec, type, seed); } catch (e) { fail(spec.id + ':' + type, 'threw ' + e.message + ' seed ' + seed + (e.stack ? ' ' + e.stack.split('\n')[1] : '')); break; }
      validate(q, spec, spec.id + ':' + type + '@' + seed);
      sumTries += q.tries; if (q.padded) padded++;
      stems.add(q.stem);
      if (i < 12) { const q2 = H.makeFromSpec(spec, type, seed); ok(q2.stem === q.stem && q2.canon === q.canon, spec.id, 'not deterministic'); }
    }
    rep.tries[spec.id + ':' + type] = sumTries / N; rep.padded[spec.id + ':' + type] = padded / N;
    if (sumTries / N > 3) console.log('  note: ' + spec.id + ':' + type + ' avg tries ' + (sumTries / N).toFixed(1));
    if (stems.size < Math.min(N, 12) && !spec.single) console.log('  note: ' + spec.id + ':' + type + ' only ' + stems.size + ' distinct stems in ' + N + ' draws');
  }
}
const padHigh = Object.entries(rep.padded).filter(([, v]) => v > 0.3);
if (padHigh.length) console.log('  note: auto-padded distractors (>30%) in: ' + padHigh.map(([k, v]) => k + ' ' + (v * 100 | 0) + '%').join(', '));

// ---------------------------------------------------------------- fixed
for (const f of H.fixed) {
  const where = 'fixed:' + f.id;
  ok(!idSeen.has(f.id), where, 'duplicate id'); idSeen.add(f.id);
  ok(H.TOPICS.some(t => t.id === f.topic), where, 'unknown topic');
  ok(f.tag === 'real' || f.tag === 'mock', where, 'tag');
  const q = H.makeFromFixed(f);
  validate(q, null, where);
}

// ---------------------------------------------------------------- exams
console.log('Exams');
const topicTotals = {}; let d3 = 0, total = 0, realCount = 0, mockCount = 0;
for (let i = 0; i < 150; i++) {
  const seed = 5000 + i * 101;
  let qs;
  try { qs = H.pickExam(seed); } catch (e) { fail('exam@' + seed, 'threw ' + e.message + ' ' + (e.stack || '').split('\n')[1]); continue; }
  ok(qs.length === 23, 'exam@' + seed, 'length ' + qs.length);
  ok(qs.filter(q => q.type === 'mc').length === 10, 'exam@' + seed, 'mc count ' + qs.filter(q => q.type === 'mc').length);
  ok(qs.slice(0, 10).every(q => q.type === 'mc') && qs.slice(10).every(q => q.type === 'fill'), 'exam@' + seed, 'order mc first');
  ok(new Set(qs.map(q => q.stem)).size === qs.length, 'exam@' + seed, 'duplicate stems');
  ok(new Set(qs.map(q => q.gid)).size === qs.length, 'exam@' + seed, 'duplicate generators');
  const qs2 = H.pickExam(seed); ok(qs2.map(q => q.stem).join('|') === qs.map(q => q.stem).join('|'), 'exam@' + seed, 'not deterministic');
  qs.forEach(q => { topicTotals[q.topic] = (topicTotals[q.topic] || 0) + 1; total++; if (q.diff === 3) d3++; if (q.tag === 'real') realCount++; if (q.tag === 'mock') mockCount++; validate(q, null, 'exam@' + seed + ':' + q.gid); });
}
console.log('  topic mix over 150 exams (avg per exam): ' + Object.entries(topicTotals).map(([k, v]) => k + ' ' + (v / 150).toFixed(1)).join(', '));
console.log('  AMC-style (diff 3) share: ' + (100 * d3 / total).toFixed(0) + '%, recalled/real per exam: ' + (realCount / 150).toFixed(1) + ', mock per exam: ' + (mockCount / 150).toFixed(1));
ok(d3 / total > 0.12 && d3 / total < 0.3, 'exam', 'AMC share out of range');
for (const mode of ['mc', 'fill', 'mixed']) {
  for (let i = 0; i < 120; i++) {
    const seed = 9000 + i * 53; let qs;
    try { qs = H.pickSprint(seed, { mode }); } catch (e) { fail('sprint:' + mode + '@' + seed, 'threw ' + e.message + ' ' + (e.stack || '').split('\n')[1]); continue; }
    ok(qs.length === 3, 'sprint:' + mode + '@' + seed, 'length ' + qs.length);
    ok(new Set(qs.map(q => q.cat)).size === 3, 'sprint:' + mode + '@' + seed, 'categories repeat');
    if (mode !== 'mixed') ok(qs.every(q => q.type === mode), 'sprint:' + mode + '@' + seed, 'type');
    qs.forEach(q => validate(q, null, 'sprint:' + mode + '@' + seed + ':' + q.gid));
  }
}
for (const t of H.TOPICS) {
  const rng = H.makeRng(77);
  for (const diff of ['all', '1', '2', '3']) for (const type of ['all', 'mc', 'fill']) {
    for (let i = 0; i < 25; i++) {
      let q; try { q = H.pickTopicQuestion(t.id, rng, { diff, type }); } catch (e) { fail('topic:' + t.id, 'threw ' + e.message + ' ' + (e.stack || '').split('\n')[1]); break; }
      if (!q) { if (diff === 'all' && type === 'all') fail('topic:' + t.id, 'empty pool'); break; }
      validate(q, null, `topic:${t.id}:${diff}:${type}:${q.gid}`);
    }
  }
}

// ---------------------------------------------------------------- vocabulary
if (H.VOCAB) {
  console.log('Vocabulary: ' + H.VOCAB.length + ' terms');
  const seen = new Set();
  for (const v of H.VOCAB) {
    ok(v.en && v.ro && v.cat, 'vocab', 'incomplete entry ' + JSON.stringify(v));
    ok(!seen.has(v.en.toLowerCase()), 'vocab', 'duplicate term ' + v.en); seen.add(v.en.toLowerCase());
  }
  const cats = {}; H.VOCAB.forEach(v => cats[v.cat] = (cats[v.cat] || 0) + 1);
  console.log('  categories: ' + Object.entries(cats).map(([k, v]) => k + ' ' + v).join(', '));
  // terms asked for in the brief must be present
  for (const w of ['asymptote', 'quadratic', 'permutation', 'polygon', 'interior angle', 'median', 'variance', 'tangent', 'reciprocal', 'quotient', 'integer', 'prime', 'congruent', 'similar', 'perpendicular', 'intersection'])
    ok(H.VOCAB.some(v => v.en.toLowerCase() === w), 'vocab', 'missing required term ' + w);
} else fail('vocab', 'HKU.VOCAB missing');

// ---------------------------------------------------------------- bank counts
const cnt = H.countBank();
console.log('\nBank (generators / fixed) per topic:');
let tg = 0, tf = 0;
for (const t of H.TOPICS) { console.log('  ' + t.id.padEnd(6) + String(cnt[t.id].gens).padStart(3) + ' / ' + String(cnt[t.id].fixed).padStart(2) + '   ' + t.ro); tg += cnt[t.id].gens; tf += cnt[t.id].fixed; }
console.log('  total ' + tg + ' generators, ' + tf + ' fixed questions');
console.log(failures ? '\nFAILED: ' + failures + ' problem(s)' : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
