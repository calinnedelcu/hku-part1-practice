// Run:  node part1-practice/test/check.mjs [seedsPerGenerator]
// Loads the same classic scripts that index.html loads (except app.js) and stress-tests every generator.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { lint as lintTheory, SECTIONS as THEORY_SECTIONS } from './theory-lint.mjs';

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

// ---------------------------------------------------------------- formula typesetter (js/mx.js)
if (H.mxHTML) {
  const strs = [];
  (H.CHEAT || []).forEach(S => { strs.push(S.title, S.sub || ''); S.blocks.forEach(b => {
    if (b[0] === 'h' || b[0] === 'p') strs.push(b[1]);
    else if (b[0] === 'tbl') { b[1].forEach(x => strs.push(x)); b[2].forEach(r => r.forEach(c => strs.push(c))); }
    else if (b[0] === 'svg') return;
    else b[1].forEach(r => Array.isArray(r) ? r.forEach(x => strs.push(x)) : strs.push(r));
  }); });
  let marks = 0;
  strs.forEach(t => { const m = H.mxCheck(t); if (m) fail('typeset', m + ' in: ' + String(t).slice(0, 60)); marks += (String(t).match(/\u27E6/g) || []).length; });
  console.log('Typesetter: cheat sheet has ' + marks + ' fractions drawn as fractions');
  const T2 = (inp, want, label) => { const got = H.mxHTML(inp); if (got !== want) fail('typeset', (label || inp) + ' -> ' + got); };
  const fr = (n, d) => '<span class="mx-fr"><span class="mx-fn">' + n + '</span><span class="mx-fd">' + d + '</span></span>';
  T2('x = \u27E6−b/(2a)\u27E7', 'x = ' + fr('−b', '2a'), 'simple fraction, parens removed from denominator');
  T2('\u27E6(a + b)/(c + d)\u27E7', fr('a + b', 'c + d'), 'both sides parenthesised');
  T2('\u27E6n(n + 1)/2\u27E7', fr('n(n + 1)', '2'), 'product keeps its parens');
  T2('√(a² + b²)', '<span class="mx-rd">√<span class="mx-ov">a² + b²</span></span>', 'radical with group');
  T2('√3', '<span class="mx-rd">√<span class="mx-ov">3</span></span>', 'radical with number');
  T2('log_a b, x^2, e^(−x)', 'log<sub>a</sub> b, x<sup>2</sup>, e<sup>−x</sup>', 'sub/sup shortcuts');
  T2('a < b & c > d', 'a &lt; b &amp; c &gt; d', 'html escaping');
  T2('\u27E6\u27E61/2\u27E7/3\u27E7', fr(fr('1', '2'), '3'), 'nested fractions');
  ok(H.mxFlat('x \u27E6a/b\u27E7') === 'x a/b', 'typeset', 'mxFlat must restore the plain text');
}

// ---------------------------------------------------------------- theory quiz bank
if (H.THEORY && H.THEORY.length) {
  const r = lintTheory(H.THEORY, 'theory', H.mxCheck);
  console.log('Theory quiz: ' + r.count + ' questions — ' + Object.entries(r.bySec).map(([k, v]) => k + ' ' + v).join(' · '));
  r.errors.forEach(e => fail('theory', e)); r.warns.forEach(w => console.log('  WARN ' + w));
  const ids = new Set((H.CHEAT || []).map(x => x.id));
  for (const k of Object.keys(r.bySec)) ok(ids.has(k), 'theory', 'questions for unknown cheat-sheet section ' + k);
  if (r.count >= 300) {
    for (const k of THEORY_SECTIONS) ok((r.bySec[k] || 0) >= 10, 'theory', 'section ' + k + ' has only ' + (r.bySec[k] || 0) + ' questions (expected at least 10)');
    ok(r.count >= 450, 'theory', 'only ' + r.count + ' theory questions (expected at least 450)');
  }
} else console.log('Theory quiz: no questions loaded');

// ---------------------------------------------------------------- cheat sheet
console.log('Cheat sheet');
if (!Array.isArray(H.CHEAT) || !H.CHEAT.length) fail('cheat', 'HKU.CHEAT missing');
else {
  const kinds = new Set(['h', 'p', 'f', 'ul', 'trap', 'tip', 'ex', 'tbl', 'svg']);
  const ids = new Set(); let units = 0;
  const bad = /\^\{|_\{|\\frac|\\sqrt|\$\{|undefined|NaN|\[object|\bnull\b/;
  for (const S of H.CHEAT) {
    const w = 'cheat:' + S.id;
    ok(S.id && S.title && Array.isArray(S.blocks) && S.blocks.length, w, 'incomplete section');
    ok(!ids.has(S.id), w, 'duplicate id'); ids.add(S.id);
    const chk = (t, allowEmpty) => { if (typeof t !== 'string' || (!allowEmpty && !t.trim())) fail(w, 'empty or non-string text'); else if (bad.test(t)) fail(w, 'suspicious text: ' + t.slice(0, 70)); };
    chk(S.title); if (S.sub) chk(S.sub);
    for (const b of S.blocks) {
      ok(kinds.has(b[0]), w, 'unknown block kind ' + b[0]);
      if (b[0] === 'h' || b[0] === 'p') chk(b[1]);
      else if (b[0] === 'f') b[1].forEach(r => { ok(Array.isArray(r) && r.length === 2, w, 'bad formula row'); chk(r[0]); chk(r[1]); units++; });
      else if (b[0] === 'ul' || b[0] === 'trap' || b[0] === 'tip') b[1].forEach(t => { chk(t); units++; });
      else if (b[0] === 'ex') b[1].forEach(r => { ok(Array.isArray(r) && r.length === 2, w, 'bad example'); chk(r[0]); chk(r[1]); units++; });
      else if (b[0] === 'tbl') { b[1].forEach(x => chk(x)); b[2].forEach(r => { ok(r.length === b[1].length, w, 'table row has ' + r.length + ' cells, header has ' + b[1].length + ' (' + r[0] + ')'); r.forEach(c => chk(c, true)); units++; }); }
    }
  }
  for (const t of H.TOPICS) ok(ids.has(t.id), 'cheat', 'no cheat-sheet section for topic ' + t.id);
  for (const id of ['top', 'plan', 'traps', 'tables', 'final']) ok(ids.has(id), 'cheat', 'missing section ' + id);
  console.log('  ' + H.CHEAT.length + ' sections, ' + units + ' entries');

  // unit circle drawing data
  const U = H.UNIT_CIRCLE;
  const num = t => Function('"use strict"; return (' + t.replace(/−/g, '-').replace(/√(\d+)/g, 'Math.sqrt($1)') + ')')();
  const rad = t => Function('"use strict"; return (' + t.replace(/(\d)π/g, '$1*π').replace(/π/g, 'Math.PI') + ')')();
  ok(U && U.deg.length === 16 && U.rad.length === 16 && U.cos.length === 16 && U.sin.length === 16, 'cheat-circle', 'bad unit-circle table');
  U.deg.forEach((d, i) => {
    const a = d * Math.PI / 180;
    ok(Math.abs(num(U.cos[i]) - Math.cos(a)) < 1e-12, 'cheat-circle', 'cos ' + d + ' is ' + U.cos[i]);
    ok(Math.abs(num(U.sin[i]) - Math.sin(a)) < 1e-12, 'cheat-circle', 'sin ' + d + ' is ' + U.sin[i]);
    ok(Math.abs(rad(U.rad[i]) - a) < 1e-12, 'cheat-circle', 'rad ' + d + ' is ' + U.rad[i]);
  });

  // numeric spot-checks of facts quoted in the sheet
  const near = (a, b, label) => ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), 'cheat-num', label + ': got ' + a + ', expected ' + b);
  const eq = (a, b, label) => ok(a === b, 'cheat-num', label + ': got ' + a + ', expected ' + b);
  const r2 = Math.sqrt(2), r3 = Math.sqrt(3), r5 = Math.sqrt(5), r6 = Math.sqrt(6), D = Math.PI / 180;
  const sin = x => Math.sin(x * D), cos = x => Math.cos(x * D), tan = x => Math.tan(x * D);
  near(sin(15), (r6 - r2) / 4, 'sin 15'); near(cos(15), (r6 + r2) / 4, 'cos 15'); near(tan(15), 2 - r3, 'tan 15'); near(tan(75), 2 + r3, 'tan 75');
  near(sin(18), (r5 - 1) / 4, 'sin 18'); near(cos(36), (r5 + 1) / 4, 'cos 36'); near(tan(22.5), r2 - 1, 'tan 22.5');
  near(sin(75), (r6 + r2) / 4, 'sin 75'); near(cos(75), (r6 - r2) / 4, 'cos 75');
  { const x = 0.7; near(Math.sin(3 * x), 3 * Math.sin(x) - 4 * Math.sin(x) ** 3, 'sin 3x'); near(Math.cos(3 * x), 4 * Math.cos(x) ** 3 - 3 * Math.cos(x), 'cos 3x');
    near(Math.tan(x / 2), Math.sin(x) / (1 + Math.cos(x)), 'tan x/2'); near(Math.sin(x) ** 4 + Math.cos(x) ** 4, 1 - 0.5 * Math.sin(2 * x) ** 2, 'sin4+cos4');
    near(Math.sin(x) + Math.sin(0.3), 2 * Math.sin((x + 0.3) / 2) * Math.cos((x - 0.3) / 2), 'sum to product'); }
  { let mx = -1e9; for (let t = 0; t < 36000; t++) mx = Math.max(mx, 3 * sin(t / 100) + 4 * cos(t / 100)); ok(Math.abs(mx - 5) < 1e-4, 'cheat-num', 'max of 3sin+4cos'); }
  near(1 - 2 * (3 / 5) ** 2, 7 / 25, 'cos 2a from sin a = 3/5');
  // regular tetrahedron and octahedron
  { const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], sub = (p, q) => p.map((x, i) => x - q[i]), dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), cr = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const a = Math.hypot(...sub(V[0], V[1])), vol = Math.abs(dot(sub(V[1], V[0]), cr(sub(V[2], V[0]), sub(V[3], V[0])))) / 6;
    near(vol, a ** 3 * r2 / 12, 'tetra volume'); near(Math.hypot(...V[0]), a * r6 / 4, 'tetra R'); near(1 / r3, a * r6 / 12, 'tetra r'); near(4 / r3, a * r6 / 3, 'tetra height');
    near(-dot(V[0], V[1]) / 3, 1 / 3, 'tetra dihedral cos'); near(3 * (a * r6 / 12), a * r6 / 4, 'R = 3r');
    near(4 / 3, Math.SQRT2 ** 3 * r2 / 3, 'octahedron volume'); }
  const heron = (a, b, c) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };
  near(heron(13, 14, 15), 84, 'Heron 13-14-15'); near(heron(5, 5, 6), 12, 'Heron 5-5-6'); near(heron(7, 8, 9), 12 * r5, 'Heron 7-8-9'); near(heron(3, 4, 5), 6, 'Heron 3-4-5');
  [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]].forEach(([a, b, c]) => eq(a * a + b * b, c * c, 'Pythagorean triple ' + a));
  near(360 / (180 - 179.998), 180000, 'polygon with interior angle 179.998');
  near(heron(5, 5, 5) , 25 * r3 / 4, 'equilateral area'); near(2 * (1 + r2), 4.82842712474619, 'octagon constant'); near(3 * r3 / 2, 2.598076211353316, 'hexagon constant');
  // numbers and counting
  const F = n => (n <= 1 ? 1 : n * F(n - 1)), Cn = (n, k) => F(n) / (F(k) * F(n - k));
  eq(Cn(8, 3), 56, 'C(8,3)'); eq(Cn(12, 2), 66, 'C(12,2)'); eq(Cn(9, 2), 36, 'C(9,2)'); eq(Cn(7, 3), 35, 'C(7,3)'); eq(Cn(5, 2) * Cn(6, 3), 200, 'committee');
  eq(F(11) / (F(4) * F(4) * F(2)), 34650, 'MISSISSIPPI'); eq(F(6) / (F(3) * F(2)), 60, 'BANANA'); eq(F(7) / (F(2) * F(2)), 1260, 'ARRANGE'); eq(F(9), 362880, '9!');
  eq(Cn(5, 3) * 8, 80, 'coefficient of x^3 in (2x+1)^5'); eq(Cn(6, 4), 15, 'constant term'); 
  { // derangements by brute force
    const perms = (n) => { const out = []; const rec = (a, rest) => { if (!rest.length) out.push(a); else rest.forEach((x, i) => rec(a.concat(x), rest.slice(0, i).concat(rest.slice(i + 1)))); }; rec([], Array.from({ length: n }, (_, i) => i)); return out; };
    const der = [1, 2, 3, 4, 5, 6].map(n => perms(n).filter(p => p.every((x, i) => x !== i)).length); eq(der.join(','), '0,1,2,9,44,265', 'derangements'); }
  { let c = 0; for (let m = 0; m < 1024; m++) if ((m & (m >> 1)) === 0) c++; eq(c, 144, 'subsets of {1..10} with no two consecutive'); }
  { let c = 0, sum = 0; for (let n = 1000; n <= 9999; n++) { const d = String(n).split(''); if (new Set(d).size === 4) c++; } eq(c, 4536, '4-digit numbers with distinct digits');
    for (const x of [123, 132, 213, 231, 312, 321]) sum += x; eq(sum, 1332, 'sum of permutations of 1,2,3'); }
  eq([1, 2, 3, 4, 5, 6, 7, 8].map(n => Math.floor(n * (n + 2) * (2 * n + 1) / 8)).join(','), '1,5,13,27,48,78,118,170', 'triangles in a triangular grid');
  eq([1, 2, 3, 4, 5].map(n => n * (n + 1) / 2 + 1).join(','), '2,4,7,11,16', 'regions from lines'); eq([1, 2, 3, 4].map(n => n * n - n + 2).join(','), '2,4,8,14', 'regions from circles'); eq([1, 2, 3, 4].map(n => (n ** 3 + 5 * n + 6) / 6).join(','), '2,4,8,15', 'regions from planes');
  eq([0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => Cn(2 * n, n) / (n + 1)).join(','), '1,1,2,5,14,42,132,429,1430', 'Catalan');
  eq(Cn(9, 2) ** 2, 1296, 'rectangles on a chessboard'); eq([1, 2, 3, 4, 5, 6, 7, 8].reduce((a, n) => a + n * n, 0), 204, 'squares on a chessboard');
  { let q = 0n, big = 1n; for (let i = 2n; i <= 100n; i++) big *= i; for (let p = 5n; p <= 100n; p *= 5n) q += 100n / p; eq(Number(q), 24, 'trailing zeros of 100!'); eq(Math.floor(50 / 5) + Math.floor(50 / 25), 12, 'trailing zeros of 50!');
    const mp = (b, e, m) => { let r = 1n; b %= m; while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; };
    eq(Number(mp(7n, 2026n, 10n)), 9, 'last digit of 7^2026'); eq(Number(mp(3n, 2026n, 10n)), 9, 'last digit of 3^2026'); eq(2026 % 4, 2, '2026 mod 4'); }
  { let d = 0; for (let k = 1; k <= 360; k++) if (360 % k === 0) d++; eq(d, 24, 'number of divisors of 360'); }
  eq(100 * 101 / 2, 5050, 'Gauss'); eq(3 * (33 * 34 / 2), 1683, 'multiples of 3 up to 100'); eq(9 + 90 * 2 + 3, 192, 'digits used by 1..100'); eq(20 * (2 * 5 + 19 * 3) / 2, 670, 'AP sum');
  { const S = n => n * n + n; eq(S(7) - S(6), 14, 'a7 from S_n = n^2 + n'); eq(S(7), 56, 'S7'); }
  { let a = 2; const seq = [a]; for (let i = 0; i < 4; i++) { a = 2 * a + 1; seq.push(a); } eq(seq.join(','), '2,5,11,23,47', 'a_{n+1} = 2a_n + 1');
    let b = 1; const s2 = [b]; for (let n = 1; n < 5; n++) { b += 2 * n; s2.push(b); } eq(s2.join(','), '1,3,7,13,21', 'a_{n+1} = a_n + 2n'); }
  { const f = x => (x + 3) / (x - 2), g = x => (2 * x + 3) / (x - 1); for (const x of [-4, 0.5, 3, 7.25]) near(f(g(x)), x, 'inverse of (x+3)/(x-2) at ' + x); }
  eq((200 + 400) / 20, 30, 'train through tunnel'); near(2 * 60 * 40 / (60 + 40), 48, 'harmonic mean 60,40'); near(240 / (120 / 60 + 120 / 40), 48, 'average speed');
  eq(Math.abs(30 * 4 - 5.5 * 30), 45, 'clock 4:30'); near(Math.abs(30 * 3 - 5.5 * 15), 7.5, 'clock 3:15');
  { let ov = 0, perp = 0; for (let k = 0; k < 100; k++) { if (360 * k / 5.5 < 720 - 1e-9) ov++; } for (const off of [90, 270]) for (let k = 0; k < 100; k++) if ((360 * k + off) / 5.5 < 720 - 1e-9) perp++; eq(ov, 11, 'hands overlap per 12 h'); eq(perp, 22, 'hands perpendicular per 12 h'); near(720 / 11, 65 + 5 / 11, 'overlap interval'); }
  eq(Math.ceil((10 - 3) / (3 - 2)) + 1, 8, 'snail');
  // complex numbers
  { const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], div = (p, q) => { const d = q[0] ** 2 + q[1] ** 2; return [(p[0] * q[0] + p[1] * q[1]) / d, (p[1] * q[0] - p[0] * q[1]) / d]; };
    const pw = (p, n) => { let r = [1, 0]; for (let i = 0; i < n; i++) r = mul(r, p); return r; };
    eq(pw([1, 1], 2).join(), '0,2', '(1+i)^2'); eq(pw([1, 1], 4).join(), '-4,0', '(1+i)^4'); eq(pw([3, 4], 2).join(), '-7,24', '(3+4i)^2'); eq(pw([0, 1], 2026).join(), '-1,0', 'i^2026'); eq(pw([0, 1], 7).join(), '0,-1', 'i^7');
    eq(div([1, 1], [1, -1]).join(), '0,1', '(1+i)/(1-i)'); eq(mul([2, 3], [1, -1]).join(), '5,1', '(2+3i)(1-i)');
    const q = div([1, 2], [3, -1]); near(q[0], 0.1, 're (1+2i)/(3-i)'); near(q[1], 0.7, 'im (1+2i)/(3-i)');
    const w = [-0.5, r3 / 2], w2 = mul(w, w); near(w[0] + w2[0] + 1, 0, '1+w+w^2 re'); near(w[1] + w2[1], 0, '1+w+w^2 im'); const w3 = mul(w2, w); near(w3[0], 1, 'w^3'); near(w3[1], 0, 'w^3 im');
    const t = mul([1 - w[0], -w[1]], [1 - w2[0], -w2[1]]); near(t[0], 3, '(1-w)(1-w^2)'); }
  // probability and statistics
  { let c7 = 0, six = 0, ge10 = 0, gt7 = 0, dbl = 0; const sums = {}; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { sums[a + b] = (sums[a + b] || 0) + 1; if (a + b === 7) c7++; if (a === 6 || b === 6) six++; if (a + b >= 10) ge10++; if (a + b > 7) gt7++; if (a === b) dbl++; }
    eq([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(s => sums[s]).join(','), '1,2,3,4,5,6,5,4,3,2,1', 'sum of two dice'); eq(c7 + ',' + six + ',' + ge10 + ',' + gt7 + ',' + dbl, '6,11,6,15,6', 'two-dice counts');
    let s10 = 0, s9 = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { if (a + b + c === 10) s10++; if (a + b + c === 9) s9++; } eq(s10 + ',' + s9, '27,25', 'three dice');
    near(1 - (5 / 6) ** 4, 671 / 1296, 'at least one six in 4'); near((4 / 52) * (3 / 51), 1 / 221, 'two aces'); near(3 / 51, 1 / 17, 'same rank');
    let pn = 1; for (let i = 0; i < 23; i++) pn *= (365 - i) / 365; near(1 - pn, 0.5072972343239857, 'birthday paradox n=23');
    near(0.01 * 0.99 / (0.01 * 0.99 + 0.99 * 0.05), 1 / 6, 'Bayes example'); near((3 / 5) * (2 / 4), 0.3, 'two red balls'); near(0.4 + 0.5 - 0.2, 0.7, 'P(AuB)'); near(3 / 8, Cn(3, 2) / 8, 'two heads in three');
    near(3.5, [1, 2, 3, 4, 5, 6].reduce((a, x) => a + x, 0) / 6, 'E die'); near(35 / 12, [1, 2, 3, 4, 5, 6].reduce((a, x) => a + x * x, 0) / 6 - 3.5 ** 2, 'Var die'); }
  { const xs = [1, 2, 3, 4, 5], m = 3, v = xs.reduce((a, x) => a + x * x, 0) / 5 - m * m; near(v, 2, 'variance of 1..5'); near(v, (25 - 1) / 12, '(n^2-1)/12');
    const ds = [2, 4, 4, 6, 9]; near(ds.reduce((a, x) => a + x, 0) / 5, 5, 'mean 2,4,4,6,9'); near((70 + 18) / 11, 8, 'mean after adding 18'); near((40 - 18) / 2, 11, 'mean of the other two'); }
  { // cubic: stationary points exist iff b^2 - 3ac > 0; inflection at -b/(3a); Vieta for quadratics
    const a = 2, b = -3, c = -1; near(-b / (3 * a), 0.5, 'inflection'); ok(b * b - 3 * a * c > 0, 'cheat-num', 'cubic has two critical points');
    const A = 1, B = -5, Cc = 6, disc = B * B - 4 * A * Cc; near((-B + Math.sqrt(disc)) / (2 * A) + (-B - Math.sqrt(disc)) / (2 * A), -B / A, 'Vieta sum'); near(((-B + Math.sqrt(disc)) / 2) * ((-B - Math.sqrt(disc)) / 2), Cc / A, 'Vieta product'); }
  { // added in the "what did we miss" pass: number theory, growth, programming, triangle radii, classics
    // 3x + 5y = 41 with x, y >= 1: exactly (2,7), (7,4), (12,1)
    const sols = []; for (let x = 1; x <= 41; x++) for (let y = 1; y <= 41; y++) if (3 * x + 5 * y === 41) sols.push(x + ',' + y); eq(sols.join(' '), '2,7 7,4 12,1', 'diophantine 3x+5y=41');
    // Frobenius: largest total that cannot be formed
    const canForm = (coins, n) => { const dp = new Array(n + 1).fill(false); dp[0] = true; for (let i = 1; i <= n; i++) for (const c of coins) if (i >= c && dp[i - c]) dp[i] = true; return dp; };
    { const d = canForm([3, 5], 100); let last = -1; for (let i = 0; i <= 100; i++) if (!d[i]) last = i; eq(last, 3 * 5 - 3 - 5, 'Frobenius 3,5'); }
    { const d = canForm([6, 9, 20], 200); let last = -1; for (let i = 0; i <= 200; i++) if (!d[i]) last = i; eq(last, 43, 'McNuggets 6,9,20'); }
    // simultaneous remainders
    { let x = 1; while (!(x % 3 === 2 && x % 5 === 3)) x++; eq(x, 8, 'CRT 2 mod 3, 3 mod 5'); let y = 1; while (!(y % 2 === 1 && y % 3 === 2 && y % 4 === 3 && y % 5 === 4)) y++; eq(y, 59, 'remainders 1,2,3,4 mod 2,3,4,5'); }
    // composite numbers that look prime (up to 400) and prime count
    for (const [n, a1, b1] of [[51, 3, 17], [57, 3, 19], [87, 3, 29], [91, 7, 13], [119, 7, 17], [133, 7, 19], [143, 11, 13], [161, 7, 23], [187, 11, 17], [203, 7, 29], [209, 11, 19], [221, 13, 17], [247, 13, 19], [253, 11, 23], [259, 7, 37], [289, 17, 17], [299, 13, 23], [301, 7, 43], [319, 11, 29], [323, 17, 19], [341, 11, 31], [343, 7, 49], [361, 19, 19], [377, 13, 29], [391, 17, 23]]) eq(a1 * b1, n, 'fake prime ' + n);
    { const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }; let c100 = 0, c400 = 0; for (let n = 1; n <= 400; n++) if (isP(n)) { c400++; if (n <= 100) c100++; } eq(c100 + ',' + c400, '25,78', 'primes up to 100 and 400'); }
    // palindromes
    { const cnt = d => { let c = 0; for (let n = 10 ** (d - 1); n < 10 ** d; n++) { const t = String(n); if (t === [...t].reverse().join('')) c++; } return c; }; eq(cnt(3) + ',' + cnt(4) + ',' + cnt(5), '90,90,900', 'palindromes'); }
    // exponential growth / decay
    near(80 / 2 ** (9 / 3), 10, 'half-life 80 g'); near(2 ** (20 / 5), 16, 'doubling 20 years');
    ok(Math.abs(Math.log(3) / Math.log(1.05) - 22.5) < 0.05, 'cheat-num', 'tripling at 5% takes about 22.5 years'); near(1.05 ** (Math.log(3) / Math.log(1.05)), 3, 'growth factor 3 after t = ln3/ln1.05'); near(1000 * 1.08 ** 3, 1259.712, 'compound 1000 at 8% for 3 years');
    ok(Math.abs(Math.LN2 - 0.693) < 0.001, 'cheat-num', 'ln 2 is about 0.693');
    // 25% more => 20% less
    near(1 / 1.25, 0.8, '25% more is 20% less');
    // linear programming example: max 3x + 2y, x + y <= 4, x <= 3, x, y >= 0
    { let best = -1, bestAt = ''; const vs = [[0, 0], [3, 0], [3, 1], [0, 4]]; const vals = vs.map(([x, y]) => 3 * x + 2 * y); eq(vals.join(','), '0,9,11,8', 'LP vertex values'); for (let x = 0; x <= 3; x += 0.25) for (let y = 0; y <= 4; y += 0.25) if (x + y <= 4) { const v = 3 * x + 2 * y; if (v > best) { best = v; bestAt = x + ',' + y; } } eq(best, 11, 'LP brute-force max'); eq(bestAt, '3,1', 'LP optimum at a vertex');
      let lat = 0; for (let x = 1; x <= 5; x++) for (let y = 1; y <= 5; y++) if (x + y <= 5) lat++; eq(lat, 10, 'lattice points x,y>=1, x+y<=5'); }
    // triangle radii and Stewart
    { const A = heron(13, 14, 15), s = 21; near(A / s, 4, 'inradius 13-14-15'); near(13 * 14 * 15 / (4 * A), 65 / 8, 'circumradius 13-14-15');
      const B = [0, 0], C = [4, 0], Ap = [1, 3], D = [1, 0], m = 1, n = 3, a = 4, c2 = (Ap[0] - B[0]) ** 2 + (Ap[1] - B[1]) ** 2, b2 = (Ap[0] - C[0]) ** 2 + (Ap[1] - C[1]) ** 2, d2 = (Ap[0] - D[0]) ** 2 + (Ap[1] - D[1]) ** 2;
      near(b2 * m + c2 * n, a * (d2 + m * n), 'Stewart theorem (b^2 m + c^2 n = a(d^2 + mn))'); }
    // grouped data mean, hemisphere
    near((2 * 5 + 5 * 15 + 3 * 25) / 10, 16, 'grouped mean'); near(0.5 * (4 / 3) * Math.PI, 2 * Math.PI / 3, 'hemisphere volume 2pi r^3/3 (r = 1)'); near(0.5 * 4 * Math.PI + Math.PI, 3 * Math.PI, 'hemisphere total area with base 3pi r^2 (r = 1)');
    // false "obvious" statements for select-all questions
    ok(Math.sqrt(3 * 3 + 4 * 4) !== 3 + 4, 'cheat-num', 'sqrt(a^2+b^2) != a+b'); ok(Math.log(2 + 3) !== Math.log(2) + Math.log(3), 'cheat-num', 'log(a+b) != log a + log b'); near(Math.log(2 * 3), Math.log(2) + Math.log(3), 'log(ab)');
    ok(Math.sin(2 * 1) !== 2 * Math.sin(1), 'cheat-num', 'sin 2x != 2 sin x'); near(Math.sin(2 * 1), 2 * Math.sin(1) * Math.cos(1), 'sin 2x = 2 sin x cos x'); ok(-2 > -3 && (-2) ** 2 < (-3) ** 2, 'cheat-num', 'a > b does not give a^2 > b^2: -2 > -3 but 4 < 9');
    { const f = x => x * x + x; ok(f(-1) !== f(1) && f(-1) !== -f(1), 'cheat-num', 'x^2 + x is neither even nor odd (f(-1) = 0, f(1) = 2)'); }
    eq(10 * (10 - 3) / 2, 35, '10-gon diagonals');
    // cmmdc(8,9)=1, 2026 in Roman numerals, hemisphere vs sphere
    { const g = (x, y) => y ? g(y, x % y) : x; eq(g(8, 9), 1, 'gcd(8,9)'); eq(2000 + 20 + 6, 2026, 'MMXXVI'); }
    // birthday formula wording (P(all different) = 365*364*...*(365-n+1)/365^n)
    { let pd = 1; for (let i = 0; i < 23; i++) pd *= (365 - i) / 365; ok(1 - pd > 0.5 && pd > 0.49, 'cheat-num', 'birthday 23: P(at least two) > 0.5'); }
    // two children: P(both girls | at least one girl) = 1/3
    { const cases = ['GG', 'GB', 'BG', 'BB'].filter(c => c.includes('G')); near(cases.filter(c => c === 'GG').length / cases.length, 1 / 3, 'two children'); }
    // Monty Hall by simulation of all 3 equally likely car positions with the player always choosing door 0
    { let stay = 0, swap = 0; for (let car = 0; car < 3; car++) { if (car === 0) stay++; else swap++; } near(stay / 3, 1 / 3, 'Monty Hall stay'); near(swap / 3, 2 / 3, 'Monty Hall swap'); }
  }
  { // geometry examples
    near(Math.abs(25) / Math.hypot(3, 4), 5, 'tangent line distance'); near(Math.hypot(6, 8), 10, 'rectangle diagonal'); near(Math.hypot(3, 4, 12), 13, 'box diagonal'); near(Math.sqrt(5 * 5 + 12 * 12), 13, '5-12-13');
    near(5 * 12 / 13, 60 / 13, 'altitude'); near((5 + 12 - 13) / 2, 2, 'inradius'); near(Math.sqrt(16 * 3), 4 * r3, 'cube diagonal 4');
    near(Math.PI * 3 * 3 * 4 / 3, 12 * Math.PI, 'cone volume'); near(Math.PI * 3 * 5, 15 * Math.PI, 'cone lateral'); near(4 / 3 * Math.PI * 27, 36 * Math.PI, 'sphere'); near(2 * Math.PI * 2 * (2 + 5), 28 * Math.PI, 'cylinder total');
    near((-4) * (-1) + 4 * (-1), 0, 'perpendicular vectors (-4,4) and (-1,-1)'); near(5 - 3, 2, 'distance between circles'); }
  near(Math.log(8) / Math.log(2), 3, 'log2 8'); near(Math.log10(2), 0.30102999566398114, 'log10 2'); near(Math.log10(3), 0.47712125471966244, 'log10 3'); near(Math.log(2), 0.6931471805599453, 'ln 2'); near(Math.log(10), 2.302585092994046, 'ln 10');
  near(47 * 53, 2491, '47*53'); near(47 * 47, 2209, '47^2'); near(35 * 35, 1225, '35^2'); near(2 ** 100, 1.2676506002282294e30, '2^100'); near(Math.floor(Math.log10(2 ** 100)) + 1, 31, 'digits of 2^100');
}

// ---------------------------------------------------------------- bank counts
const cnt = H.countBank();
console.log('\nBank (generators / fixed) per topic:');
let tg = 0, tf = 0;
for (const t of H.TOPICS) { console.log('  ' + t.id.padEnd(6) + String(cnt[t.id].gens).padStart(3) + ' / ' + String(cnt[t.id].fixed).padStart(2) + '   ' + t.ro); tg += cnt[t.id].gens; tf += cnt[t.id].fixed; }
console.log('  total ' + tg + ' generators, ' + tf + ' fixed questions');
console.log(failures ? '\nFAILED: ' + failures + ' problem(s)' : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
