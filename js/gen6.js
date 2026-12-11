/* gen6.js — statement-style multiple choice: "select all that apply", "all of the above", "none of the above" */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, n = H.n, F = H.F, R = H.reg, M = H.MINUS;
  const PI = Math.PI;

  // pool: [{t, ok, why}] ; builds a core with either multi-select (checkboxes) or single-choice with All/None of the above
  function stmtCore(r, stem, pool) {
    const seen = new Set(); pool = pool.filter(p => { if (seen.has(p.t)) return false; seen.add(p.t); return true; });
    const T = r.shuffle(pool.filter(p => p.ok)), Fs = r.shuffle(pool.filter(p => !p.ok));
    const style = r.pick(['multi', 'multi', 'single']);
    let chosen, options, multi;
    if (style === 'multi') {
      const kOpts = [0, 1, 1, 2, 2, 2, 3, 3, 4].filter(k => k <= T.length && 4 - k <= Fs.length);
      if (!kOpts.length) return null;
      const k = r.pick(kOpts);
      chosen = T.slice(0, k).concat(Fs.slice(0, 4 - k));
      options = chosen.map(p => ({ t: p.t, ok: p.ok }));
      if (k === 0) options.push({ t: 'None of the above', ok: true });
      else if (r.chance(0.25)) options.push({ t: 'None of the above', ok: false });
      multi = true; stem += ' Select all that apply.';
    } else {
      const pats = ['all', 'none', 'one', 'one'].filter(p => (p === 'all' ? T.length >= 3 : p === 'none' ? Fs.length >= 3 : T.length >= 1 && Fs.length >= 2));
      if (!pats.length) return null;
      const pat = r.pick(pats);
      chosen = pat === 'all' ? T.slice(0, 3) : pat === 'none' ? Fs.slice(0, 3) : [T[0], Fs[0], Fs[1]];
      options = chosen.map(p => ({ t: p.t, ok: pat === 'one' && p.ok }));
      options.push({ t: 'All of the above', ok: pat === 'all' }); options.push({ t: 'None of the above', ok: pat === 'none' });
      multi = false; stem += ' Which of the following is correct?';
    }
    const sol = 'Check each statement:\n' + chosen.map(p => `• ${p.t} — ${p.ok ? 'TRUE' : 'FALSE'}${p.why ? ' (' + p.why + ')' : ''}`).join('\n');
    return { stem, mc: { options, multi }, sol };
  }

  // ---- data set statements
  R({ id: 'stmt_dataset', topic: 'stat', diff: 2, types: ['mc'], make(r) {
    const N = r.int(5, 8), d = []; for (let i = 0; i < N; i++) d.push(r.int(1, 12));
    const S = d.slice().sort((a, b) => a - b), mean = d.reduce((a, b) => a + b) / N, med = H.statFns.median(d), mo = H.statFns.modes(d), rng = S[N - 1] - S[0];
    const pool = [];
    const add = (t, ok, why) => pool.push({ t, ok, why });
    const fmt = x => H.fmtDec(+x.toFixed(2));
    add(`The mean is ${fmt(mean)}`, true, `sum/${N}`); add(`The mean is ${fmt(mean + r.pick([1, 2, 0.5]))}`, false, `the mean is ${fmt(mean)}`);
    add(`The median is ${fmt(med)}`, true, `sorted: ${S.join(', ')}`); add(`The median is ${fmt(med + r.pick([1, 2, -1]))}`, false, `the median is ${fmt(med)}`);
    add(`The range is ${rng}`, true, `${S[N - 1]} − ${S[0]}`); add(`The range is ${rng + r.pick([1, 2, -1])}`, false, `the range is ${rng}`);
    if (mo.length === 1) { add(`The mode is ${mo[0]}`, true, ''); add(`The mode is ${mo[0] + r.pick([1, 2, -1])}`, false, `the mode is ${mo[0]}`); }
    else { add('The data set has more than one mode', true, `modes: ${mo.join(', ')}`); add(`The mode is ${mo[0]} only`, false, `modes: ${mo.join(', ')}`); }
    add(mean > med ? 'The mean is greater than the median' : 'The mean is less than or equal to the median', true, `${fmt(mean)} vs ${fmt(med)}`);
    add(mean > med ? 'The mean is less than or equal to the median' : 'The mean is greater than the median', false, `${fmt(mean)} vs ${fmt(med)}`);
    return stmtCore(r, `Consider the data set ${d.join(', ')}.`, pool);
  } });

  // ---- quadratic statements
  R({ id: 'stmt_quadratic', topic: 'func', diff: 2, types: ['mc'], make(r) {
    const p = r.int(-4, 3), q = p + r.int(1, 6), a = r.pick([1, 1, 2, -1]);
    const b = -a * (p + q), c = a * p * q, h = (p + q) / 2, k = a * (h - p) * (h - q);
    const f = H.poly([a, b, c]);
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    const vertex = `(${F(p + q, 2).disp()}, ${H.fmtDec(k)})`.replace(/-/g, M);
    add(`The roots are ${n(p)} and ${n(q)}`, true, `factor ${a === 1 ? '' : a}(x − ${n(p)})(x − ${n(q)})`); add(`The roots are ${n(-p)} and ${n(-q)}`, false, `the roots are ${n(p)} and ${n(q)}`);
    add(`The y-intercept is ${n(c)}`, true, 'f(0) = c'); add(`The y-intercept is ${n(c + r.pick([1, 2, -1]))}`, false, `f(0) = ${n(c)}`);
    add(`The vertex is ${vertex}`, true, `x = −b/2a = ${F(p + q, 2).disp()}`); add(`The vertex is (${F(-(p + q), 2).disp()}, ${H.fmtDec(k)})`.replace(/-/g, M), false, `the vertex is ${vertex}`);
    add(a > 0 ? `The minimum value of f is ${n(k)}` : `The maximum value of f is ${n(k)}`, true, 'value at the vertex'); add(a > 0 ? `The maximum value of f is ${n(k)}` : `The minimum value of f is ${n(k)}`, false, `the parabola opens ${a > 0 ? 'upward' : 'downward'}`);
    add(a > 0 ? `f is increasing for x > ${F(p + q, 2).disp()}` : `f is decreasing for x > ${F(p + q, 2).disp()}`, true, ''); add(a > 0 ? `f is decreasing for x > ${F(p + q, 2).disp()}` : `f is increasing for x > ${F(p + q, 2).disp()}`, false, '');
    add(`The axis of symmetry is x = ${F(p + q, 2).disp()}`.replace(/-/g, M), true, 'x = −b/2a'); add(`The axis of symmetry is x = ${F(p + q + 2, 2).disp()}`.replace(/-/g, M), false, `the axis is x = ${F(p + q, 2).disp()}`);
    return stmtCore(r, `Consider the function f(x) = ${f}.`, pool);
  } });

  // ---- two circles
  R({ id: 'stmt_circles', topic: 'ageo', diff: 2, types: ['mc'], make(r) {
    const t = r.pick([[3, 4], [6, 8], [5, 12], [4, 3]]), d = Math.hypot(t[0], t[1]);
    const r1 = r.int(1, 9), r2 = r.int(1, 9);
    const rel = d > r1 + r2 ? 'sep' : d === r1 + r2 ? 'ext' : Math.abs(r1 - r2) < d && d < r1 + r2 ? 'int2' : d === Math.abs(r1 - r2) ? 'tint' : 'inside';
    const tang = { sep: 4, ext: 3, int2: 2, tint: 1, inside: 0 }[rel], pts = { sep: 0, ext: 1, int2: 2, tint: 1, inside: 0 }[rel];
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    add(`The centres are ${d} units apart`, true, `√(${t[0]}² + ${t[1]}²)`); add(`The centres are ${d + r.pick([1, 2])} units apart`, false, `the distance is ${d}`);
    add(`The circles intersect at exactly two points`, rel === 'int2', `r₁ + r₂ = ${r1 + r2}, |r₁ − r₂| = ${Math.abs(r1 - r2)}, d = ${d}`);
    add(`The circles are externally tangent`, rel === 'ext', ''); add(`The circles are internally tangent`, rel === 'tint', '');
    add(`The circles have no common point`, pts === 0, ''); add(`The circles have exactly ${tang} common tangent line${tang === 1 ? '' : 's'}`, true, `${['one circle inside the other', 'internally tangent', 'two intersection points', 'externally tangent', 'separate'][tang]}`);
    add(`The circles have exactly ${(tang + 1) % 5} common tangent line${(tang + 1) % 5 === 1 ? '' : 's'}`, false, `there are ${tang}`);
    add(`One circle lies completely inside the other`, rel === 'inside', '');
    return stmtCore(r, `Circle C₁ has centre (0, 0) and radius ${r1}. Circle C₂ has centre (${t[0]}, ${t[1]}) and radius ${r2}.`, pool);
  } });

  // ---- sequences
  R({ id: 'stmt_sequence', topic: 'seq', diff: 2, types: ['mc'], make(r) {
    const a = r.int(-4, 8), d = r.nz(-4, 5), N = r.int(6, 14), an = k => a + (k - 1) * d, S = k => k * (2 * a + (k - 1) * d) / 2;
    const k1 = r.int(4, 9), k2 = r.int(8, N + 4);
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    add(`${'a_{' + k1 + '}'} = ${n(an(k1))}`, true, `a₁ + ${k1 - 1}d`); add(`${'a_{' + k1 + '}'} = ${n(an(k1) + r.pick([d, -d, 1, 2]))}`, false, `a_{${k1}} = ${n(an(k1))}`);
    add(`The sum of the first ${k2} terms is ${n(S(k2))}`, true, `n(2a₁ + (n−1)d)/2`); add(`The sum of the first ${k2} terms is ${n(S(k2) + r.pick([d, a, 10]))}`, false, `S = ${n(S(k2))}`);
    add(d > 0 ? 'The sequence is increasing' : 'The sequence is decreasing', true, `d = ${n(d)}`); add(d > 0 ? 'The sequence is decreasing' : 'The sequence is increasing', false, `d = ${n(d)}`);
    add('The sequence is geometric', a !== 0 && an(2) * an(2) === an(1) * an(3) && an(3) * an(3) === an(2) * an(4), 'a geometric sequence needs a constant ratio');
    add(`a_{${k1 + 1}} − a_{${k1}} = ${n(d)}`, true, 'common difference'); add(`a_{${k1 + 1}} − a_{${k1}} = ${n(-d)}`, d === 0, 'common difference');
    return stmtCore(r, `An arithmetic sequence has first term ${n(a)} and common difference ${n(d)}.`, pool);
  } });

  // ---- lines
  R({ id: 'stmt_line', topic: 'ageo', diff: 2, types: ['mc'], make(r) {
    const m = r.pick([F(1, 2), F(2), F(-1, 2), F(-2), F(3), F(-3), F(2, 3), F(-3, 2)]), b = r.int(-5, 5), x0 = r.int(-3, 3), y0 = m.mul(x0).add(b);
    if (y0.d !== 1) return null; const x1 = x0 + m.d, y1 = y0.n + m.n;
    const mt = m.d === 1 ? n(m.n) : m.disp();
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    add(`The slope is ${m.disp()}`, true, `(${n(y1)} − ${n(y0.n)})/(${n(x1)} − ${n(x0)})`); add(`The slope is ${m.mul(-1).disp()}`, false, `the slope is ${m.disp()}`);
    add(`The y-intercept is ${n(b)}`, true, 'set x = 0'); add(`The y-intercept is ${n(b + r.pick([1, 2, -1]))}`, false, `the y-intercept is ${n(b)}`);
    const perpM = F(-m.d, m.n), parM = m;
    add(`It is perpendicular to every line with slope ${perpM.disp()}`, true, 'product of slopes = −1'); add(`It is perpendicular to every line with slope ${m.mul(-1).disp()}`, m.mul(m).val() === 1, 'product of slopes must be −1');
    add(`It is parallel to every line with slope ${parM.disp()}`, true, 'equal slopes'); add(`It is parallel to every line with slope ${perpM.disp()}`, perpM.eq(parM), 'equal slopes needed');
    const xi = F(-b).div(m);
    add(`The x-intercept is ${xi.disp()}`, true, 'set y = 0'); add(`The x-intercept is ${xi.mul(-1).disp()}`, xi.n === 0, 'set y = 0');
    return stmtCore(r, `A line passes through the points ${H.pt(x0, y0.n)} and ${H.pt(x1, y1)}.`, pool);
  } });

  // ---- function properties
  const FUNS = [
    ['x³', x => x ** 3, 'x^{3}'], ['x²', x => x * x, 'x^{2}'], ['|x|', x => Math.abs(x), '|x|'], ['x³ + x', x => x ** 3 + x, 'x^{3} + x'], ['x² + 1', x => x * x + 1, 'x^{2} + 1'],
    ['sin x', Math.sin, 'sin x'], ['cos x', Math.cos, 'cos x'], ['2^x', x => 2 ** x, '2^{x}'], ['x + 1', x => x + 1, 'x + 1'], ['x³ − x', x => x ** 3 - x, 'x^{3} − x'], ['x⁴ − x²', x => x ** 4 - x * x, 'x^{4} − x^{2}'], ['x(x² + 1)', x => x * (x * x + 1), 'x(x^{2} + 1)'], ['x² + x', x => x * x + x, 'x^{2} + x'], ['tan x', Math.tan, 'tan x']
  ];
  const props = {
    odd: { n: 'odd', f: fn => [0.5, 1.3, 2.1, 3.7].every(x => Math.abs(fn(-x) + fn(x)) < 1e-9) },
    even: { n: 'even', f: fn => [0.5, 1.3, 2.1, 3.7].every(x => Math.abs(fn(-x) - fn(x)) < 1e-9) },
    inc: { n: 'increasing on all real numbers', f: fn => { let ok = true, prev = fn(-5); for (let x = -4.99; x <= 5; x += 0.01) { const v = fn(x); if (!isFinite(v) || v < prev - 1e-12) { ok = false; break; } prev = v; } return ok; } }
  };
  R({ id: 'stmt_function_props', topic: 'func', diff: 2, types: ['mc'], make(r) {
    const pk = r.pick(['odd', 'even', 'inc']); const pr = props[pk];
    const pick = r.shuffle(FUNS).slice(0, 7).filter(f => !(pk === 'inc' && /tan/.test(f[0])));
    const pool = pick.map(f => { const ok = pr.f(f[1]); return { t: `f(x) = ${f[2]} is ${pr.n}`, ok, why: '' }; });
    return stmtCore(r, 'Consider the following claims about functions defined for real x.', pool);
  } });

  // ---- number properties
  R({ id: 'stmt_numbers', topic: 'alg', diff: 2, types: ['mc'], make(r) {
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    const used = new Set();
    for (let i = 0; i < 12 && pool.length < 12; i++) {
      const kind = r.pick(['prime', 'div', 'sq', 'gcd', 'rem']);
      if (kind === 'prime') { const x = r.pick([51, 57, 87, 91, 119, 133, 143, 161, 169, 187, 221, 241, 251, 257, 263, 271, 277, 283, 289, 301, 307]); if (used.has('p' + x)) continue; used.add('p' + x); add(`${x} is a prime number`, H.isPrime(x), H.isPrime(x) ? 'no divisor up to its square root' : `${x} = ${(() => { for (let d = 2; d * d <= x; d++) if (x % d === 0) return d + '·' + x / d; return x; })()}`); }
      else if (kind === 'div') { const k = r.pick([3, 7, 9, 11, 13]), x = r.int(60, 400); if (used.has('d' + x + k)) continue; used.add('d' + x + k); add(`${x} is divisible by ${k}`, x % k === 0, `${x} = ${k}·${Math.floor(x / k)} + ${x % k}`); }
      else if (kind === 'sq') { const x = r.pick([144, 150, 196, 200, 225, 250, 256, 300, 324, 361, 400, 441, 500]); if (used.has('s' + x)) continue; used.add('s' + x); add(`${x} is a perfect square`, H.isSq(x), `√${x} ≈ ${H.fmtDec(Math.sqrt(x), 2)}`); }
      else if (kind === 'gcd') { const a = r.int(12, 90), b = r.int(12, 90), g = r.chance(0.5) ? H.gcd(a, b) : H.gcd(a, b) + r.pick([1, 2, 3]); if (a === b || used.has('g' + a + b)) continue; used.add('g' + a + b); add(`gcd(${a}, ${b}) = ${g}`, g === H.gcd(a, b), `gcd(${a}, ${b}) = ${H.gcd(a, b)}`); }
      else { const a = r.int(2, 5), e = r.int(5, 40), m = r.pick([3, 5, 7]), v = Number((() => { let x = 1n; for (let k = 0; k < e; k++) x = x * BigInt(a) % BigInt(m); return x; })()), claim = r.chance(0.5) ? v : (v + 1) % m; if (used.has('r' + a + e + m)) continue; used.add('r' + a + e + m); add(`The remainder when ${a}^{${e}} is divided by ${m} is ${claim}`, claim === v, `the remainder is ${v}`); }
    }
    return stmtCore(r, 'Consider the following statements about integers.', pool);
  } });

  // ---- polygons / solids facts
  R({ id: 'stmt_geometry_facts', topic: 'plane', diff: 2, types: ['mc'], make(r) {
    const N = r.int(5, 12), a = r.int(2, 6);
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    const D = N * (N - 3) / 2, S = (N - 2) * 180;
    add(`A convex polygon with ${N} sides has ${D} diagonals`, true, 'n(n−3)/2'); add(`A convex polygon with ${N} sides has ${D + N} diagonals`, false, `n(n−3)/2 = ${D}`);
    add(`The interior angles of a convex ${N}-gon add up to ${S}°`, true, '(n−2)·180°'); add(`The interior angles of a convex ${N}-gon add up to ${S + 180}°`, false, `(n−2)·180° = ${S}°`);
    if (360 % N === 0) { add(`Each exterior angle of a regular ${N}-gon is ${360 / N}°`, true, '360°/n'); add(`Each exterior angle of a regular ${N}-gon is ${180 - 360 / N}°`, false, `it is ${360 / N}°`); }
    add(`A cube of edge ${a} has volume ${a ** 3}`, true, 'a³'); add(`A cube of edge ${a} has surface area ${4 * a * a}`, false, `6a² = ${6 * a * a}`);
    add(`A cube of edge ${a} has surface area ${6 * a * a}`, true, '6a²'); add(`The space diagonal of a cube of edge ${a} is ${a}√3`, true, '√(3a²)'); add(`The space diagonal of a cube of edge ${a} is ${a}√2`, false, `it is ${a}√3`);
    add(`Every triangle with angles 30°, 60° and 90° is a right triangle`, true, 'one angle is 90°'); add(`The angles 50°, 60° and 80° can be the angles of a triangle`, false, 'they add up to 190°');
    add(`The angles 40°, 60° and 80° can be the angles of a triangle`, true, 'they add up to 180°');
    return stmtCore(r, 'Consider the following statements about geometry.', pool);
  } });

  // ---- complex numbers
  R({ id: 'stmt_complex', topic: 'cplx', diff: 2, types: ['mc'], make(r) {
    const a = r.nz(-5, 5), b = r.nz(-5, 5), c = H.cstr;
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    add(`|z| = ${V.rad(1, a * a + b * b).canon}`, true, '√(a² + b²)'); add(`|z| = ${V.rad(1, a * a + b * b + 3).canon}`, false, `|z| = ${V.rad(1, a * a + b * b).canon}`);
    add(`The conjugate of z is ${c(a, -b)}`, true, 'change the sign of the imaginary part'); add(`The conjugate of z is ${c(-a, b)}`, false, `the conjugate is ${c(a, -b)}`);
    add(`z² = ${c(a * a - b * b, 2 * a * b)}`, true, '(a + bi)² = a² − b² + 2abi'); add(`z² = ${c(a * a + b * b, 2 * a * b)}`, false, `z² = ${c(a * a - b * b, 2 * a * b)}`);
    add(`z · z̄ = ${a * a + b * b}`, true, '|z|²'); add(`z · z̄ = ${a * a - b * b}`, a * a - b * b === a * a + b * b, '|z|²');
    add(`The real part of z is ${n(a)}`, true, ''); add(`The imaginary part of z is ${n(b)}i`, false, 'the imaginary part is the real number b, without i');
    add('i⁴ = 1', true, 'i² = −1'); add('i³ = i', false, 'i³ = −i');
    return stmtCore(r, `Let z = ${c(a, b)}.`, pool);
  } });

  // ---- dice probabilities
  R({ id: 'stmt_dice', topic: 'prob', diff: 2, types: ['mc'], make(r) {
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    const P = pred => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (pred(a, b)) c++; return F(c, 36); };
    const defs = [
      ['the sum is 7', (a, b) => a + b === 7], ['the sum is 9', (a, b) => a + b === 9], ['both numbers are equal', (a, b) => a === b], ['the sum is at least 10', (a, b) => a + b >= 10], ['the product is odd', (a, b) => (a * b) % 2 === 1],
      ['at least one die shows a 6', (a, b) => a === 6 || b === 6], ['the two numbers differ by 2', (a, b) => Math.abs(a - b) === 2], ['the sum is a prime number', (a, b) => H.isPrime(a + b)]
    ];
    r.shuffle(defs).slice(0, 5).forEach(([t, f]) => { const p = P(f); add(`P(${t}) = ${p.disp()}`, true, `${Math.round(p.val() * 36)} of the 36 outcomes`); const wrong = F(Math.round(p.val() * 36) + r.pick([1, 2, 3]), 36); if (Math.abs(wrong.val() - p.val()) > 1e-9) add(`P(${t}) = ${wrong.disp()}`, false, `it is ${p.disp()}`); });
    return stmtCore(r, 'Two fair six-sided dice are rolled.', pool);
  } });

  // ---- inequalities
  R({ id: 'stmt_inequality', topic: 'ineq', diff: 2, types: ['mc'], make(r) {
    const a = r.int(-3, 3), b = r.int(2, 6), lo = a - b, hi = a + b;
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    const abs = x => Math.abs(x - a) < b;
    const xs = r.shuffle([lo - 1, lo, lo + 1, a, hi - 1, hi, hi + 1, hi + 2, lo - 2]);
    xs.slice(0, 7).forEach(x => add(`x = ${n(x)} is a solution`, abs(x), `|${n(x)} ${M} ${n(a)}| = ${Math.abs(x - a)} ${abs(x) ? '<' : '≥'} ${b}`));
    return stmtCore(r, `Consider the inequality |x ${a < 0 ? '+ ' + (-a) : a === 0 ? '' : M + ' ' + a}| < ${b}.`.replace('|x |', '|x|'), pool);
  } });

  // ---- trigonometric facts
  R({ id: 'stmt_trig', topic: 'trig', diff: 2, types: ['mc'], make(r) {
    const pool = []; const add = (t, ok, why) => pool.push({ t, ok, why });
    const angs = r.shuffle([30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315]);
    const T = H.trigEx;
    angs.slice(0, 6).forEach(a => {
      const fn = r.pick(['sin', 'cos', 'tan']), ex = fn === 'sin' ? T.sinEx(a) : fn === 'cos' ? T.cosEx(a) : T.tanEx(a);
      const good = V.radFr(ex[0], ex[1], ex[2]), bad = r.chance(0.5) ? V.radFr(-ex[0], ex[1], ex[2]) : V.radFr(ex[0], ex[1], ex[2] * 2);
      add(`${fn} ${a}° = ${good.canon.replace(/-/g, M)}`, true, 'special angle'); if (Math.abs(bad.v - good.v) > 1e-9) add(`${fn} ${a}° = ${bad.canon.replace(/-/g, M)}`, false, `${fn} ${a}° = ${good.canon.replace(/-/g, M)}`);
    });
    add('sin²x + cos²x = 1 for every real x', true, 'Pythagorean identity'); add('sin 2x = 2 sin x for every real x', false, 'sin 2x = 2 sin x cos x'); add('cos 2x = 2cos²x − 1 for every real x', true, 'double-angle formula'); add('cos 2x = cos²x + sin²x for every real x', false, 'cos 2x = cos²x − sin²x');
    return stmtCore(r, 'Consider the following statements.', pool);
  } });
})();
