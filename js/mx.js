/* mx.js — tiny formula typesetter (no dependencies, no DOM: returns an HTML string).
   The cheat-sheet and quiz texts are plain strings. A fraction is marked by wrapping the ORIGINAL text of the
   fraction in ⟦ ⟧, e.g.  x₁x₂ = ⟦c/a⟧  or  ⟦−b/(2a)⟧. Taking the marks away gives back the original text, so
   searching, ids and the plain-text fallback keep working (H.mxFlat).
   Besides the marked fractions the typesetter draws:  √3, √(a² + b²) with a bar over the radicand,
   x^2, a^(log_a x) as superscripts, and log_a, a_n as subscripts. */
(function () {
  'use strict';
  const H = window.HKU = window.HKU || {};
  const OPEN = '⟦', CLOSE = '⟧';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const flat = s => String(s).replace(/[⟦⟧]/g, '');
  const SCR = '₀₁₂₃₄₅₆₇₈₉⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵏₙₖₘᵢⱼ′';

  // index of the bracket closing the one at s[i] ('(' or '[' or the fraction mark), or -1
  function close(s, i) {
    const o = s[i];
    const pair = o === '(' ? ['(', ')'] : o === '[' ? ['[', ']'] : [OPEN, CLOSE];
    let d = 0;
    for (let k = i; k < s.length; k++) {
      if (s[k] === pair[0]) d++;
      else if (s[k] === pair[1] && --d === 0) return k;
    }
    return -1;
  }
  // position of the top-level "/" of a marked fraction, or -1
  function slashAt(s) {
    for (let k = 0; k < s.length; k++) {
      const c = s[k];
      if (c === '(' || c === '[' || c === OPEN) { const e = close(s, k); if (e < 0) return -1; k = e; }
      else if (c === '/') return k;
    }
    return -1;
  }
  const unwrap = t => { t = t.trim(); return t[0] === '(' && close(t, 0) === t.length - 1 ? t.slice(1, -1).trim() : t; };

  function rad(inner) { return '<span class="mx-rd">√<span class="mx-ov">' + inner + '</span></span>'; }

  function rend(s) {
    let out = '', i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === OPEN) {
        const j = close(s, i);
        if (j < 0) { i++; continue; }
        const inner = s.slice(i + 1, j), k = slashAt(inner);
        if (k < 0) out += rend(inner);
        else out += '<span class="mx-fr"><span class="mx-fn">' + rend(unwrap(inner.slice(0, k))) + '</span><span class="mx-fd">' + rend(unwrap(inner.slice(k + 1))) + '</span></span>';
        i = j + 1;
      } else if (c === CLOSE) { i++; }
      else if (c === '√') {
        const n = s[i + 1];
        if (n === '(') {
          const j = close(s, i + 1);
          if (j > 0) { out += rad(rend(s.slice(i + 2, j))); i = j + 1; continue; }
        }
        const m = /^(?:[0-9]+(?:[.,][0-9]+)?|[A-Za-zΑ-Ωα-ω][₀-₉⁰-⁹ⁿᵏₙₖₘ]*)/.exec(s.slice(i + 1));
        if (m) { out += rad(esc(m[0])); i += 1 + m[0].length; } else { out += '√'; i++; }
      } else if (c === '^' || c === '_') {
        const t = c === '^' ? 'sup' : 'sub', n = s[i + 1];
        if (n === '(') {
          const j = close(s, i + 1);
          if (j > 0) { out += '<' + t + '>' + rend(s.slice(i + 2, j)) + '</' + t + '>'; i = j + 1; continue; }
        }
        const m = /^[−-]?[A-Za-z0-9α-ωΑ-Ω]+/.exec(s.slice(i + 1));
        if (m) { out += '<' + t + '>' + esc(m[0]) + '</' + t + '>'; i += 1 + m[0].length; } else { out += esc(c); i++; }
      } else { out += esc(c); i++; }
    }
    return out;
  }

  // '' when every mark is balanced and holds exactly one top-level slash, else a short description
  function check(s) {
    s = String(s);
    let d = 0;
    for (const c of s) { if (c === OPEN) d++; else if (c === CLOSE && --d < 0) return 'unbalanced ⟧'; }
    if (d) return 'unbalanced ⟦';
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== OPEN) continue;
      const j = close(s, i), inner = s.slice(i + 1, j), k = slashAt(inner);
      if (k < 0) return 'no slash inside ⟦' + inner + '⟧';
      const num = unwrap(inner.slice(0, k)), den = unwrap(inner.slice(k + 1));
      if (!num || !den) return 'empty numerator/denominator in ⟦' + inner + '⟧';
    }
    return '';
  }
  H.mxCheck = check;
  H.mxHTML = s => rend(String(s));
  H.mxFlat = flat;
  H.mxHas = s => typeof s === 'string' && /[⟦√^_]/.test(s);
  H.MX = { OPEN, CLOSE, SCR, close, slashAt, unwrap };
})();
