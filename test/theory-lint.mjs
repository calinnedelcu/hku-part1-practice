// theory-lint.mjs — structural checks for the theory question bank (js/quiz-*.js).
// CLI:  node test/theory-lint.mjs js/quiz-1.js [js/quiz-2.js ...]      (no arguments: every js/quiz-*.js)
// Also imported by check.mjs. Exit code 1 when any ERROR is found; WARN lines are advice.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');

export const SECTIONS = ['plan', 'map', 'read', 'alg', 'wp', 'func', 'ineq', 'seq', 'trig', 'ageo', 'plane', 'solid', 'cplx', 'comb', 'prob', 'stat', 'logic', 'traps', 'quick', 'tables'];

const BAD_MARKUP = /\^\{|_\{|\\frac|\\sqrt|\\cdot|\$\{|undefined|NaN|\[object|\bnull\b|\$\$/;
const norm = s => String(s).replace(/[\u27E6\u27E7]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();

export function lint(list, label = 'bank', mxCheck = () => '') {
  const errors = [], warns = [];
  const err = (i, m) => errors.push(`[${label} #${i}] ${m}`);
  const warn = (i, m) => warns.push(`[${label} #${i}] ${m}`);
  const seenQ = new Map();
  const seenId = new Set();
  const bySec = {};
  let longestCorrect = 0, singles = 0; const idx = {};
  list.forEach((t, i) => {
    const where = i + 1;
    if (!t || typeof t !== 'object') return err(where, 'not an object');
    if (!SECTIONS.includes(t.sec)) err(where, 'unknown section "' + t.sec + '" (allowed: ' + SECTIONS.join(', ') + ')');
    if (typeof t.q !== 'string' || t.q.trim().length < 12 || t.q.length > 420) err(where, 'question text missing, too short or too long (12–420 chars): ' + String(t.q).slice(0, 60));
    if (!Array.isArray(t.opts) || t.opts.length < 3 || t.opts.length > 5) { err(where, 'needs 3–5 options: ' + String(t.q).slice(0, 60)); return; }
    t.opts.forEach((o, k) => { if (typeof o !== 'string' || !o.trim() || o.length > 170) err(where, 'option ' + k + ' empty or longer than 170 chars: ' + String(o).slice(0, 60)); });
    const set = new Set(t.opts.map(norm));
    if (set.size !== t.opts.length) err(where, 'duplicate options: ' + String(t.q).slice(0, 60));
    if (t.opts.some(o => /^\s*(toate (cele )?de mai sus|niciuna? (dintre )?(cele )?de mai sus|all of the above|none of the above)\s*\.?$/i.test(o))) err(where, 'avoid "all/none of the above" options (the display order is shuffled): ' + String(t.q).slice(0, 60));
    const multi = Array.isArray(t.ans);
    if (multi) {
      const a = t.ans;
      if (a.length < 2 || a.length >= t.opts.length || new Set(a).size !== a.length || a.some(v => !Number.isInteger(v) || v < 0 || v >= t.opts.length)) err(where, 'bad multi-answer array: ' + String(t.q).slice(0, 60));
      if (!/selectează toate|select all/i.test(t.q)) err(where, 'a select-all question must say "Selectează toate variantele corecte": ' + String(t.q).slice(0, 60));
    } else {
      if (!Number.isInteger(t.ans) || t.ans < 0 || t.ans >= t.opts.length) err(where, 'answer index out of range: ' + String(t.q).slice(0, 60));
      else {
        singles++; idx[t.ans] = (idx[t.ans] || 0) + 1;
        const lens = t.opts.map(o => o.length), maxL = Math.max(...lens);
        if (lens[t.ans] === maxL && lens.filter(l => l === maxL).length === 1 && maxL - [...lens].sort((a, b) => b - a)[1] >= 6) longestCorrect++;
      }
      if (/selectează toate|select all/i.test(t.q)) err(where, 'question says "select all" but ans is a single index: ' + String(t.q).slice(0, 60));
    }
    if (typeof t.why !== 'string' || t.why.trim().length < 15 || t.why.length > 600) err(where, 'explanation (why) missing, shorter than 15 or longer than 600 chars: ' + String(t.q).slice(0, 60));
    for (const [name, v] of [['q', t.q], ['why', t.why], ...((t.opts || []).map((o, k) => ['opt' + k, o]))]) if (typeof v === 'string' && BAD_MARKUP.test(v)) err(where, 'leftover markup / placeholder in ' + name + ': ' + v.slice(0, 60));
    for (const [name, v] of [['q', t.q], ['why', t.why], ...((t.opts || []).map((o, k) => ['opt' + k, o]))]) { const m = typeof v === 'string' ? mxCheck(v) : ''; if (m) err(where, 'fraction mark in ' + name + ': ' + m); }
    if (t.id !== undefined && (typeof t.id !== 'string' || !/^[a-z]+:[0-9a-z]+$/.test(t.id) || t.id.split(':')[0] !== t.sec)) err(where, 'bad id ' + JSON.stringify(t.id) + ' (expected "<sec>:<hash>"): ' + String(t.q).slice(0, 60));
    if (t.id !== undefined) { if (seenId.has(t.id)) err(where, 'duplicate id ' + t.id); else seenId.add(t.id); }
    const key = norm(t.q);
    if (seenQ.has(key)) err(where, 'duplicate question (same text as #' + seenQ.get(key) + ')'); else seenQ.set(key, where);
    bySec[t.sec] = (bySec[t.sec] || 0) + 1;
  });
  if (singles >= 20) {
    if (longestCorrect / singles > 0.34) warn('*', 'the correct option is clearly the longest in ' + Math.round(100 * longestCorrect / singles) + '% of the single-answer questions (aim for < 25%): make distractors as long and as specific as the right answer');
    for (const k of Object.keys(idx)) if (idx[k] / singles > 0.45) warn('*', 'answer index ' + k + ' is used in ' + Math.round(100 * idx[k] / singles) + '% of questions: vary the position of the right answer');
  }
  return { errors, warns, bySec, count: list.length };
}

export function loadBank(files) {
  const sandbox = { window: {} };
  sandbox.window.HKU = {};
  sandbox.HKU = sandbox.window.HKU;
  vm.createContext(sandbox);
  for (const f of files) vm.runInContext(fs.readFileSync(f, 'utf8'), sandbox, { filename: f });
  const list = sandbox.window.HKU.THEORY || [];
  list.mxCheck = sandbox.window.HKU.mxCheck;
  return list;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  let files = process.argv.slice(2);
  if (!files.length) files = fs.readdirSync(path.join(root, 'js')).filter(f => /^quiz-.*\.js$/.test(f)).map(f => path.join(root, 'js', f));
  files = files.map(f => path.resolve(f));
  const list = loadBank([path.join(root, 'js', 'mx.js'), ...files]);
  const r = lint(list, files.map(f => path.basename(f)).join('+'), list.mxCheck);
  console.log(`Theory bank: ${r.count} questions from ${files.length} file(s)`);
  console.log(Object.entries(r.bySec).map(([k, v]) => k + ' ' + v).join(' · '));
  r.warns.slice(0, 20).forEach(w => console.log('  WARN ' + w));
  r.errors.slice(0, 60).forEach(e => console.log('  ERROR ' + e));
  console.log(r.errors.length ? `\nFAILED: ${r.errors.length} error(s)` : '\nOK: no errors' + (r.warns.length ? ` (${r.warns.length} warning(s))` : ''));
  process.exit(r.errors.length ? 1 : 0);
}
