/* checker.js — parses what the student types and compares it with the canonical answer. */
(function () {
  'use strict';
  const H = (window.HKU = window.HKU || {});

  // ---------- complex arithmetic: [re, im] ----------
  const C = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
    mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => {
      const d = b[0] * b[0] + b[1] * b[1];
      if (d === 0) throw new Error('div0');
      return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
    },
    neg: a => [-a[0], -a[1]],
    isReal: a => Math.abs(a[1]) < 1e-9
  };

  const NAMES = ['sqrt', 'cbrt', 'abs', 'sin', 'cos', 'tan', 'log', 'ln', 'pi', 'inf', 'e', 'x', 'i'];

  function normalize(s) {
    return String(s)
      .replace(/[−–—]/g, '-')
      .replace(/[×·⋅∙]/g, '*').replace(/÷/g, '/').replace(/√/g, 'sqrt').replace(/∛/g, 'cbrt')
      .replace(/π/g, 'pi').replace(/∞/g, 'inf').replace(/°/g, '')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/⁴/g, '^4')
      .replace(/ /g, ' ')
      .replace(/\s+/g, '').toLowerCase();
  }

  function lex(s) {
    const toks = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/[0-9.]/.test(ch)) {
        const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
        if (!m) throw new Error('num');
        toks.push({ t: 'n', v: parseFloat(m[1]) }); i += m[1].length;
      } else if (/[a-z]/.test(ch)) {
        const nm = NAMES.find(w => s.startsWith(w, i));
        if (!nm) throw new Error('name');
        toks.push({ t: 'id', v: nm }); i += nm.length;
      } else if ('+-*/^()!'.includes(ch)) { toks.push({ t: ch }); i++; }
      else throw new Error('char ' + ch);
    }
    return toks;
  }

  // evaluate an expression string. env: {x: number}. returns [re, im]
  function evalC(str, env) {
    const toks = lex(normalize(str)); let pos = 0;
    const peek = () => toks[pos];
    const startsAtom = t => t && (t.t === 'n' || t.t === 'id' || t.t === '(');
    function expr() {
      let v = term();
      while (peek() && (peek().t === '+' || peek().t === '-')) { const op = toks[pos++].t; const r = term(); v = op === '+' ? C.add(v, r) : C.sub(v, r); }
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        const t = peek(); if (!t) break;
        if (t.t === '*') { pos++; v = C.mul(v, unary()); }
        else if (t.t === '/') { pos++; v = C.div(v, unary()); }
        else if (startsAtom(t)) { v = C.mul(v, power()); }
        else break;
      }
      return v;
    }
    function unary() {
      const t = peek();
      if (t && t.t === '-') { pos++; return C.neg(unary()); }
      if (t && t.t === '+') { pos++; return unary(); }
      return power();
    }
    function power() {
      let b = atom();
      while (peek() && peek().t === '!') { pos++; if (!C.isReal(b) || b[0] < 0 || b[0] > 20 || !Number.isInteger(b[0])) throw new Error('fact'); b = [H.fact(b[0]), 0]; }
      if (peek() && peek().t === '^') {
        pos++; const e = unary();
        if (C.isReal(e) && Number.isInteger(e[0]) && Math.abs(e[0]) <= 64) {
          let r = [1, 0]; for (let k = 0; k < Math.abs(e[0]); k++) r = C.mul(r, b);
          return e[0] < 0 ? C.div([1, 0], r) : r;
        }
        if (C.isReal(b) && C.isReal(e) && b[0] >= 0) return [Math.pow(b[0], e[0]), 0];
        if (C.isReal(b) && C.isReal(e) && b[0] < 0) throw new Error('powneg');
        throw new Error('pow');
      }
      return b;
    }
    function real(v) { if (!C.isReal(v)) throw new Error('complex'); return v[0]; }
    function atom() {
      const t = toks[pos++];
      if (!t) throw new Error('eof');
      if (t.t === 'n') return [t.v, 0];
      if (t.t === '(') { const v = expr(); if (!peek() || peek().t !== ')') throw new Error('paren'); pos++; return v; }
      if (t.t === 'id') {
        switch (t.v) {
          case 'pi': return [Math.PI, 0];
          case 'e': return [Math.E, 0];
          case 'inf': return [Infinity, 0];
          case 'i': return [0, 1];
          case 'x': if (!env || env.x === undefined) throw new Error('novar'); return [env.x, 0];
          default: {
            const a = real(power());
            switch (t.v) {
              case 'sqrt': return a < 0 ? [0, Math.sqrt(-a)] : [Math.sqrt(a), 0];
              case 'cbrt': return [Math.cbrt(a), 0];
              case 'abs': return [Math.abs(a), 0];
              case 'sin': return [Math.sin(a), 0];
              case 'cos': return [Math.cos(a), 0];
              case 'tan': return [Math.tan(a), 0];
              case 'log': return [Math.log10(a), 0];
              case 'ln': return [Math.log(a), 0];
            }
          }
        }
      }
      throw new Error('atom');
    }
    const v = expr();
    if (pos < toks.length) throw new Error('trailing');
    return v;
  }
  const evalR = (s, env) => { const v = evalC(s, env); if (!C.isReal(v)) throw new Error('complex'); return v[0]; };

  // ---------- numeric prep ----------
  function stripLabel(s) { // "x = 3", "k=±25", "f^-1(x)=..." -> text after the last '='
    const k = s.lastIndexOf('=');
    return k >= 0 ? s.slice(k + 1) : s;
  }
  function prepNum(raw) {
    let s = String(raw).trim().replace(/^[≈~]\s*/, '');
    s = s.replace(/\$|€|%/g, '');
    s = stripLabel(s);
    s = s.replace(/[−–—]/g, '-').trim();
    // thousands separator / decimal comma
    if (/^-?\d{1,3}(,\d{3})+$/.test(s.replace(/\s/g, ''))) s = s.replace(/[,\s]/g, '');
    else if (/^-?\d+,\d+$/.test(s.replace(/\s/g, ''))) s = s.replace(/\s/g, '').replace(',', '.');
    s = s.replace(':', '/');
    s = s.replace(/(km\/h|m\/s|kmh|km|cm|mm|minutes?|mins?|hours?|hrs?|seconds?|secs?|degrees?|deg|units?|ways?|sides?|days?|people|persons?|terms?)\s*(\^?[23]|²|³)?\s*$/i, '');
    return s.trim();
  }
  function decCount(s) { const m = /^-?\d*\.(\d+)$/.exec(s.replace(/\s/g, '')); return m ? m[1].length : 0; }

  function numMatch(u, a, dec) {
    if (!isFinite(u) || !isFinite(a)) return false;
    if (Math.abs(u - a) <= 1e-9 * Math.max(1, Math.abs(a))) return true;
    if (dec >= 2) {
      const p = Math.pow(10, dec);
      if (Math.abs(u - Math.round(a * p) / p) < 1e-9) return true;
      if (Math.abs(u - Math.trunc(a * p) / p) < 1e-9) return true;
    }
    return false;
  }

  // ---------- intervals ----------
  function ivNorm(list) {
    list = list.filter(i => i.lo < i.hi || (i.lo === i.hi && i.lc && i.hc)).map(i => Object.assign({}, i));
    list.sort((a, b) => (a.lo - b.lo) || ((b.lc ? 1 : 0) - (a.lc ? 1 : 0)));
    const out = [];
    for (const it of list) {
      const last = out[out.length - 1];
      if (last && (it.lo < last.hi || (it.lo === last.hi && (it.lc || last.hc)))) {
        if (it.hi > last.hi) { last.hi = it.hi; last.hc = it.hc; }
        else if (it.hi === last.hi) last.hc = last.hc || it.hc;
      } else out.push(it);
    }
    return out;
  }
  function ivIntersect(A, B) {
    const out = [];
    for (const a of A) for (const b of B) {
      let lo, lc, hi, hc;
      if (a.lo > b.lo || (a.lo === b.lo && !a.lc)) { lo = a.lo; lc = a.lc; } else { lo = b.lo; lc = b.lc; }
      if (a.hi < b.hi || (a.hi === b.hi && !a.hc)) { hi = a.hi; hc = a.hc; } else { hi = b.hi; hc = b.hc; }
      if (a.lo === b.lo) lc = a.lc && b.lc;
      if (a.hi === b.hi) hc = a.hc && b.hc;
      out.push({ lo, hi, lc, hc });
    }
    return ivNorm(out);
  }
  const rnd = v => (v === Infinity ? 'inf' : v === -Infinity ? '-inf' : String(Math.round(v * 1e9) / 1e9));
  const ivKey = list => ivNorm(list).map(i => (i.lc ? '[' : '(') + rnd(i.lo) + ',' + rnd(i.hi) + (i.hc ? ']' : ')')).join('|');
  const ivContains = (list, x) => list.some(i => (x > i.lo || (x === i.lo && i.lc)) && (x < i.hi || (x === i.hi && i.hc)));
  const FULL = [{ lo: -Infinity, hi: Infinity, lc: false, hc: false }];

  function parseIV(raw) {
    let s = String(raw).trim()
      .replace(/[−–—]/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/≠/g, '!=')
      .replace(/∞/g, 'inf').replace(/√/g, 'sqrt').replace(/π/g, 'pi')
      .replace(/([)\]])\s*[uU∪]\s*([(\[])/g, '$1|$2').replace(/∪/g, '|')
      .replace(/\b(or|sau)\b/gi, '|').replace(/\b(and|și|si)\b/gi, '&')
      .replace(/\s+/g, '').toLowerCase();
    if (!s) return null;
    const mk = (lo, hi, lc, hc) => ({ lo, hi, lc: lc && isFinite(lo), hc: hc && isFinite(hi) });
    if (/^[(\[]/.test(s) && !/x/.test(s)) {
      const out = [];
      for (const p of s.split('|')) {
        const m = /^([(\[])(.+),(.+)([)\]])$/.exec(p); if (!m) return null;
        out.push(mk(evalR(m[2]), evalR(m[3]), m[1] === '[', m[4] === ']'));
      }
      return ivNorm(out);
    }
    let total = [];
    for (const u of s.split('|')) {
      let cur = FULL;
      for (const cond of u.split(/[&,;]/)) {
        if (!cond) return null;
        const parts = cond.split(/(<=|>=|!=|=|<|>)/);
        if (parts.length < 3 || parts.length % 2 === 0) return null;
        for (let i = 0; i + 2 < parts.length; i += 2) {
          let L = parts[i], op = parts[i + 1], R = parts[i + 2], c;
          if (R === 'x') { c = evalR(L); op = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '=': '=', '!=': '!=' }[op]; }
          else if (L === 'x') c = evalR(R);
          else return null;
          let piece;
          switch (op) {
            case '<': piece = [mk(-Infinity, c, false, false)]; break;
            case '<=': piece = [mk(-Infinity, c, false, true)]; break;
            case '>': piece = [mk(c, Infinity, false, false)]; break;
            case '>=': piece = [mk(c, Infinity, true, false)]; break;
            case '=': piece = [mk(c, c, true, true)]; break;
            default: piece = [mk(-Infinity, c, false, false), mk(c, Infinity, false, false)];
          }
          cur = ivIntersect(cur, ivNorm(piece));
        }
      }
      total = total.concat(cur);
    }
    return ivNorm(total);
  }

  // ---------- splitting helpers ----------
  function splitTop(s, sepRe) { // split on commas/semicolons at depth 0
    const out = []; let depth = 0, cur = '';
    for (const ch of s) {
      if ('([{'.includes(ch)) depth++;
      if (')]}'.includes(ch)) depth--;
      if (depth === 0 && sepRe.test(ch)) { out.push(cur); cur = ''; } else cur += ch;
    }
    out.push(cur); return out;
  }
  function stripVarLabel(p) { return p.replace(/^[a-zA-Z](\w*)?\s*=\s*/, ''); }

  function expandPM(piece) {
    const t = piece.replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/\+-|-\+/g, '±');
    if (!t.includes('±')) return [t];
    return [t.replace(/±/g, '+'), t.replace(/±/g, '-')];
  }

  // ---------- main entry ----------
  H.checkFill = function (q, input) {
    const a = q.ans; const raw = String(input === undefined || input === null ? '' : input).trim();
    if (!raw) return false;
    try {
      switch (a.k) {
        case 'num': {
          const s = prepNum(raw); if (!s) return false;
          return numMatch(evalR(s), a.v, decCount(s));
        }
        case 'set': {
          let pieces = raw.split(/\s*(?:,|;|\bor\b|\band\b|\bsau\b|\bși\b)\s*/i).filter(p => p.trim() !== '');
          const vals = [];
          for (const p0 of pieces) {
            let p = stripVarLabel(p0.trim());
            for (const e of expandPM(p)) vals.push({ v: evalR(prepNum(e)), dec: decCount(prepNum(e)) });
          }
          const target = a.vs.slice();
          // dedupe both
          const uniq = arr => { const o = []; arr.forEach(x => { if (!o.some(y => Math.abs(y.v - x.v) < 1e-9)) o.push(x); }); return o; };
          const U = uniq(vals);
          if (U.length !== target.length) return false;
          return target.every(t => U.some(u => numMatch(u.v, t, u.dec)));
        }
        case 'tuple': {
          let s = raw.trim().replace(/[−–—]/g, '-');
          if (/^[(\[].*[)\]]$/.test(s)) s = s.slice(1, -1);
          const parts = splitTop(s, /[,;]/).map(p => stripVarLabel(p.trim()));
          if (parts.length !== a.vs.length) return false;
          return parts.every((p, i) => { const t = prepNum(p); return numMatch(evalR(t), a.vs[i], decCount(t)); });
        }
        case 'iv': {
          const u = parseIV(raw); if (!u) return false;
          return ivKey(u) === ivKey(a.ivs);
        }
        case 'fn': {
          const s = stripLabel(raw);
          const xs = [-3.7, -2.3, -1.45, -0.6, 0.35, 0.8, 1.7, 2.45, 3.3, 4.6, 5.9, 7.1, -5.2, 9.3];
          let used = 0;
          for (const x of xs) {
            const want = a.f(x);
            if (!isFinite(want) || Math.abs(want) > 1e6) continue;
            let got; try { got = evalR(s, { x }); } catch (e) { got = NaN; }
            if (!isFinite(got)) return false;
            if (Math.abs(got - want) > 1e-6 * Math.max(1, Math.abs(want))) return false;
            used++;
          }
          return used >= 6;
        }
        case 'cx': {
          const s = stripLabel(raw);
          const v = evalC(s);
          return Math.abs(v[0] - a.re) < 1e-6 && Math.abs(v[1] - a.im) < 1e-6;
        }
        case 'text': {
          const nz = t => String(t).toLowerCase().replace(/[^a-z0-9ăâîșşțţ:/+]/g, '').replace(/-/g, '');
          const u = nz(raw);
          return a.accept.some(c => nz(c) === u);
        }
        case 'custom': return !!a.test(raw);
      }
    } catch (e) { return false; }
    return false;
  };

  H.checkMC = function (q, sel) {
    const s = (sel || []).slice().sort((x, y) => x - y).join(',');
    return s !== '' && s === q.correct.slice().sort((x, y) => x - y).join(',');
  };
  H.isCorrect = function (q, answer) { return q.type === 'mc' ? H.checkMC(q, answer) : H.checkFill(q, answer); };

  H.ivContains = ivContains;
  H.evalExpr = evalR;
  H.parseIV = parseIV;
  H.ivKey = ivKey;
})();
