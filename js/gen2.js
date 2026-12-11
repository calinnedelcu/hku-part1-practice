/* gen2.js — generators: algebra & numbers, trigonometry */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, n = H.n, F = H.F, R = H.reg, M = H.MINUS;
  const I = arr => arr.map(x => V.int(x));
  const sub = (a, b) => a + '_{' + b + '}';
  const PI = Math.PI, rad = d => d * PI / 180;

  // linear expression "2x − y + 3z"
  const linExpr = (coefs, vars) => {
    let out = '';
    coefs.forEach((c, i) => {
      if (c === 0) return;
      const ac = Math.abs(c), body = (ac === 1 ? '' : ac) + vars[i];
      out += out === '' ? (c < 0 ? M : '') + body : (c < 0 ? ' ' + M + ' ' : ' + ') + body;
    });
    return out || '0';
  };
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const cramer3 = (m, b) => {
    const D = det3(m); const out = [];
    for (let c = 0; c < 3; c++) { const mm = m.map((row, i) => row.map((v, j) => (j === c ? b[i] : v))); out.push(det3(mm) / D); }
    return out;
  };
  const modpow = (b, e, m) => { let r = 1n, bb = BigInt(b) % BigInt(m), ee = BigInt(e); const mm = BigInt(m); while (ee > 0n) { if (ee & 1n) r = r * bb % mm; bb = bb * bb % mm; ee >>= 1n; } return Number(r); };

  // =============================== ALGEBRA & NUMBERS ===============================
  R({ id: 'alg_system3', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const sol = [r.int(-3, 5), r.int(-3, 5), r.int(-3, 5)];
    const m = [0, 1, 2].map(() => [0, 1, 2].map(() => r.int(-2, 3)));
    if (m.some(row => row.every(v => v === 0))) return null;
    const D = det3(m); if (D === 0 || Math.abs(D) > 40) return null;
    const b = m.map(row => row[0] * sol[0] + row[1] * sol[1] + row[2] * sol[2]);
    const cr = cramer3(m, b); if (cr.some((v, i) => Math.abs(v - sol[i]) > 1e-9)) return null;
    const ask = r.pick(['xyz', 'x+y+z', 'x', 'y', 'z', '2x+y−z']);
    const val = { 'xyz': sol[0] * sol[1] * sol[2], 'x+y+z': sol[0] + sol[1] + sol[2], 'x': sol[0], 'y': sol[1], 'z': sol[2], '2x+y−z': 2 * sol[0] + sol[1] - sol[2] }[ask];
    const brute = { 'xyz': cr[0] * cr[1] * cr[2], 'x+y+z': cr[0] + cr[1] + cr[2], 'x': cr[0], 'y': cr[1], 'z': cr[2], '2x+y−z': 2 * cr[0] + cr[1] - cr[2] }[ask];
    const eqs = m.map((row, i) => linExpr(row, ['x', 'y', 'z']) + ' = ' + n(b[i]));
    return { stem: `Solve the system\n${eqs.join('\n')}\nFind ${ask === 'x+y+z' ? 'x + y + z' : ask === 'xyz' ? 'the product xyz' : ask === '2x+y−z' ? '2x + y ' + M + ' z' : 'the value of ' + ask}.`,
      ans: V.int(val), brute, wrong: I([val + 1, val - 1, -val, val + 2, sol[0] + sol[1], sol[1] * sol[2]]),
      sol: `Solving (e.g. by elimination) gives x = ${n(sol[0])}, y = ${n(sol[1])}, z = ${n(sol[2])}. Hence the requested quantity is ${n(val)}.` };
  } });

  R({ id: 'alg_system2', topic: 'alg', diff: 1, types: ['mc', 'fill'], make(r) {
    const x = r.int(-4, 8), y = r.int(-4, 8), a = r.nz(-3, 4), b = r.nz(-3, 4), c = r.nz(-3, 4), d = r.nz(-3, 4);
    if (a * d - b * c === 0) return null;
    const e1 = a * x + b * y, e2 = c * x + d * y, ask = r.pick(['x+y', 'x−y', 'x', 'y', 'xy']);
    const val = { 'x+y': x + y, 'x−y': x - y, 'x': x, 'y': y, 'xy': x * y }[ask];
    const D = a * d - b * c, xs = (e1 * d - b * e2) / D, ys = (a * e2 - c * e1) / D;
    const brute = { 'x+y': xs + ys, 'x−y': xs - ys, 'x': xs, 'y': ys, 'xy': xs * ys }[ask];
    return { stem: `If ${linExpr([a, b], ['x', 'y'])} = ${n(e1)} and ${linExpr([c, d], ['x', 'y'])} = ${n(e2)}, find ${ask === 'x+y' ? 'x + y' : ask === 'x−y' ? 'x ' + M + ' y' : ask === 'xy' ? 'xy' : ask}.`,
      ans: V.int(val), brute, wrong: I([val + 1, val - 1, -val, x + y + 1, x * y + 1]),
      sol: `Eliminating one unknown gives x = ${n(x)} and y = ${n(y)}. Therefore ${ask} = ${n(val)}.` };
  } });

  R({ id: 'alg_vieta', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const r1 = r.int(-5, 6), r2 = r.int(-5, 6), p = r1 + r2, q = r1 * r2;
    if (q === 0) return null;
    const kind = r.pick(['sq', 'recip', 'cube', 'diff']);
    const poly = H.poly([1, -p, q]);
    const items = {
      sq: { t: 'α² + β²', v: V.int(p * p - 2 * q), b: r1 * r1 + r2 * r2, w: I([p * p, p * p + 2 * q, p * p - q, q * q - 2 * p]), s: '(α + β)² − 2αβ' },
      recip: { t: '1/α + 1/β', v: V.q(p, q), b: 1 / r1 + 1 / r2, w: [V.q(q, p === 0 ? 1 : p), V.q(-p, q), V.int(p * q), V.q(p, 1)], s: '(α + β)/(αβ)' },
      cube: { t: 'α³ + β³', v: V.int(p * p * p - 3 * p * q), b: r1 ** 3 + r2 ** 3, w: I([p ** 3, p ** 3 + 3 * p * q, p ** 3 - p * q, p * p * p - 2 * p * q]), s: '(α + β)³ − 3αβ(α + β)' },
      diff: { t: '(α − β)²', v: V.int(p * p - 4 * q), b: (r1 - r2) ** 2, w: I([p * p - 2 * q, p * p + 4 * q, p * p, 4 * q - p * p]), s: '(α + β)² − 4αβ' }
    }[kind];
    if (kind === 'recip' && p === 0) return null;
    return { stem: `Let α and β be the roots of ${poly} = 0. Find ${items.t}.`, ans: items.v, brute: items.b, wrong: items.w,
      sol: `By Vieta: α + β = ${n(p)}, αβ = ${n(q)}. ${items.t} = ${items.s} = ${items.v.canon.replace(/-/g, M)}.` };
  } });

  R({ id: 'alg_remainder', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const b = r.int(2, 9), e = r.int(20, 400), m = r.pick([5, 7, 9, 11, 13]);
    let x = 1; for (let i = 0; i < e; i++) x = (x * b) % m;
    const ans = modpow(b, e, m);
    let ords = 1, y = b % m; while (y !== 1 && ords < 40) { y = (y * b) % m; ords++; }
    return { stem: `What is the remainder when ${b}^{${e}} is divided by ${m}?`,
      ans: V.int(ans), brute: x, wrong: I([(ans + 1) % m, (ans + 2) % m, (ans + m - 1) % m, b % m, (ans * 2) % m]),
      sol: `Powers of ${b} mod ${m} repeat with period ${ords}${ords >= 40 ? '' : ''}. Reduce the exponent modulo the period to get remainder ${ans}.` };
  } });

  R({ id: 'alg_gcd_lcm', topic: 'alg', diff: 1, types: ['mc', 'fill'], make(r) {
    const g = r.int(2, 9), a = g * r.int(2, 9), b = g * r.int(2, 9); if (a === b) return null;
    const kind = r.pick(['gcd', 'lcm', 'lcm3']);
    if (kind === 'lcm3') {
      const c = r.int(4, 20); let l = 1; for (let k = 1; ; k++) { if (k % a === 0 && k % b === 0 && k % c === 0) { l = k; break; } if (k > 200000) return null; }
      return { stem: `What is the smallest positive integer divisible by ${a}, ${b} and ${c}?`, ans: V.int(H.lcm(H.lcm(a, b), c)), brute: l, wrong: I([a * b * c, H.lcm(a, b), H.lcm(a, c), l * 2]), sol: `Take the least common multiple: lcm(${a}, ${b}, ${c}) = ${H.lcm(H.lcm(a, b), c)}.` };
    }
    let bg = 1; for (let k = Math.min(a, b); k >= 1; k--) if (a % k === 0 && b % k === 0) { bg = k; break; }
    const gg = H.gcd(a, b);
    if (kind === 'gcd') return { stem: `Find the greatest common divisor of ${a} and ${b}.`, ans: V.int(gg), brute: bg, wrong: I([gg * 2, a * b / gg, a - b > 0 ? a - b : b - a, gg + 1]), sol: `gcd(${a}, ${b}) = ${gg}.` };
    return { stem: `Find the least common multiple of ${a} and ${b}.`, ans: V.int(a * b / gg), brute: a * b / bg, wrong: I([a * b, gg, a * b / gg * 2, a + b]), sol: `lcm = ab/gcd = ${a}·${b}/${gg} = ${a * b / gg}.` };
  } });

  R({ id: 'alg_percent_chain', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const kind = r.pick(['updown', 'markup']);
    if (kind === 'updown') {
      const p = r.pick([10, 20, 25, 30, 40, 50]);
      const res = (100 + p) / 100 * (100 - p) / 100 * 100;
      return { stem: `The price of an item is increased by ${p}% and the new price is then decreased by ${p}%. The final price is what percent of the original price?`,
        ans: V.q(Math.round(res * 100), 100), brute: res, wrong: [V.int(100), V.q(Math.round((100 - p * p / 50) * 100), 100), V.q(Math.round((100 - p) * 100), 100), V.q(Math.round((100 + p * p / 100) * 100), 100)],
        sol: `Final = (1 + ${p}/100)(1 − ${p}/100) = 1 − ${(p * p) / 10000} = ${res / 100}, i.e. ${H.fmtDec(res)}% of the original.` };
    }
    const u = r.pick([20, 25, 30, 40, 50, 60, 80, 100]), d = r.pick([10, 20, 25, 30]);
    const prof = (100 + u) * (100 - d) / 100 - 100;
    if (Math.abs(prof) < 0.001) return null;
    return { stem: `A shop marks up the cost price of an item by ${u}% and then sells it at a ${d}% discount from the marked price. What is the profit as a percent of the cost price? (A negative answer means a loss.)`,
      ans: V.q(Math.round(prof * 100), 100), brute: prof, wrong: [V.q((u - d) * 100, 100), V.q(Math.round(-prof * 100), 100), V.q((u + d) * 100, 100), V.q(Math.round((prof + 5) * 100), 100)],
      sol: `Selling price = cost × ${(100 + u) / 100} × ${(100 - d) / 100} = ${H.fmtDec((100 + u) * (100 - d) / 10000, 4)} × cost, so the profit is ${H.fmtDec(prof)}%.` };
  } });

  R({ id: 'alg_ratio_chain', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 5), b = r.int(2, 7), c = r.int(1, 6), d = r.int(2, 7);
    if (a === b || c === d) return null;
    // x:y = a:b ; y:z = c:d  -> x:y:z = a*c : b*c : b*d
    const X = a * c, Y = b * c, Z = b * d, g = H.gcd(H.gcd(X, Y), Z);
    const x0 = (X / g) * r.int(2, 6);
    const z0 = Z / g * (x0 / (X / g));
    return { stem: `x : y = ${a} : ${b} and y : z = ${c} : ${d}. If x = ${x0}, find z.`,
      ans: V.int(z0), brute: x0 * (b * d) / (a * c), wrong: [V.q(x0 * d, 1), V.q(x0 * b, a), V.q(x0 * b * c, a * d), V.q(x0 * a * d, b * c)].filter(w => w.v !== z0),
      sol: `Combine: x : y : z = ${X} : ${Y} : ${Z}. So z = x·${Z}/${X} = ${z0}.` };
  } });

  R({ id: 'alg_consecutive', topic: 'alg', diff: 1, types: ['mc', 'fill'], make(r) {
    const kind = r.pick(['sum3', 'prod2']);
    if (kind === 'sum3') { const a = r.int(5, 60), S = 3 * a + 3; return { stem: `The sum of three consecutive integers is ${S}. What is the largest of them?`, ans: V.int(a + 2), brute: S / 3 + 1, wrong: I([a, a + 1, a + 3, S / 3 + 2]), sol: `The middle number is ${S}/3 = ${a + 1}, so the largest is ${a + 2}.` }; }
    const a = r.int(4, 30), P = a * (a + 1);
    return { stem: `The product of two consecutive positive integers is ${P}. What is their sum?`, ans: V.int(2 * a + 1), brute: (() => { for (let k = 1; k < 1000; k++) if (k * (k + 1) === P) return 2 * k + 1; return NaN; })(), wrong: I([2 * a, 2 * a + 2, a * a, P - a]), sol: `${a}·${a + 1} = ${P}, so the numbers are ${a} and ${a + 1}; their sum is ${2 * a + 1}.` };
  } });

  R({ id: 'alg_pow_ab', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const m = r.pick([3, 5, 6, 7]), k = r.pick([3, 5, 7, 9]); if (m === k) return null;
    const p = r.int(1, 3), q = r.int(-2, 2); if (q === 0) return null;
    const val = F(m).pow(p).mul(q > 0 ? F(k).pow(q) : F(1, 1).div(F(k).pow(-q)));
    return { stem: `If 2^{a} = ${m} and 2^{b} = ${k}, find the value of 2^{${p === 1 ? '' : p}a ${q < 0 ? M : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}b}.`,
      ans: V.q(val.n, val.d), brute: Math.pow(m, p) * Math.pow(k, q), wrong: [V.q(m * p + k * q), V.q(F(m).pow(p).add(q > 0 ? F(k).pow(q) : F(1, 1).div(F(k).pow(-q))).n, F(m).pow(p).add(q > 0 ? F(k).pow(q) : F(1, 1).div(F(k).pow(-q))).d), V.q(m ** p * k ** Math.abs(q)), V.q(m * p, k * Math.abs(q))],
      sol: `2^{${p}a ${q < 0 ? M : '+'} ${Math.abs(q)}b} = (2^{a})^{${p}}·(2^{b})^{${q}} = ${m}^{${p}}·${k}^{${n(q)}} = ${val.disp()}.` };
  } });

  R({ id: 'alg_radical_sum', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const m = r.pick([2, 3, 5, 6, 7]), cnt = 3;
    const cs = [], ss = [];
    for (let i = 0; i < cnt; i++) { cs.push(r.nz(-2, 3)); ss.push(r.int(1, 4)); }
    const tot = cs.reduce((s, c, i) => s + c * ss[i], 0); if (tot === 0) return null;
    const term = (c, s, first) => { const rad = s * s * m; const ac = Math.abs(c); return (first ? (c < 0 ? M : '') : (c < 0 ? ' ' + M + ' ' : ' + ')) + (ac === 1 ? '' : ac) + '√' + rad; };
    const ex = cs.map((c, i) => term(c, ss[i], i === 0)).join('');
    return { stem: `Simplify ${ex}. Write the result as k√${m}; what is k?`,
      ans: V.int(tot), brute: cs.reduce((s, c, i) => s + c * Math.sqrt(ss[i] * ss[i] * m), 0) / Math.sqrt(m), wrong: I([tot + 1, tot - 1, cs.reduce((s, c) => s + c, 0), -tot, tot + ss[0]]),
      sol: ss.map((s, i) => `√${s * s * m} = ${s}√${m}`).join(', ') + `. So k = ${cs.map((c, i) => `${n(c)}·${ss[i]}`).join(' + ')} = ${n(tot)}.` };
  } });

  R({ id: 'alg_x_plus_inv', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const k = r.int(3, 7), kind = r.pick(['sq', 'cube', 'diff']);
    const x = (k + Math.sqrt(k * k - 4)) / 2;
    if (kind === 'sq') return { stem: `If x + 1/x = ${k}, find x² + 1/x².`, ans: V.int(k * k - 2), brute: x * x + 1 / (x * x), wrong: I([k * k, k * k + 2, 2 * k, k * k - 4]), sol: `(x + 1/x)² = x² + 2 + 1/x², so x² + 1/x² = ${k * k} − 2 = ${k * k - 2}.` };
    if (kind === 'cube') return { stem: `If x + 1/x = ${k}, find x³ + 1/x³.`, ans: V.int(k ** 3 - 3 * k), brute: x ** 3 + 1 / x ** 3, wrong: I([k ** 3, k ** 3 - 3, k ** 3 - 2 * k, k * (k * k - 2)]), sol: `x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x) = ${k ** 3} − ${3 * k} = ${k ** 3 - 3 * k}.` };
    return { stem: `If x > 1 and x + 1/x = ${k}, find x ${M} 1/x.`, ans: V.rad(1, k * k - 4), brute: x - 1 / x, wrong: [V.int(k - 2), V.rad(1, k * k + 4), V.rad(1, k * k - 2), V.int(k * k - 4)], sol: `(x − 1/x)² = (x + 1/x)² − 4 = ${k * k - 4}, and x > 1 makes x − 1/x positive: ${V.rad(1, k * k - 4).canon}.` };
  } });

  R({ id: 'alg_venn', topic: 'alg', diff: 1, types: ['mc', 'fill'], make(r) {
    const N = r.int(30, 60), A = r.int(12, 28), B = r.int(10, 26), both = r.int(3, Math.min(A, B) - 2);
    const uni = A + B - both; if (uni >= N - 1) return null;
    const kind = r.pick(['neither', 'onlyA']);
    let ok = 0; for (let i = 0; i < N; i++) { /* bruteforce via membership sets */ }
    const inA = new Set(), inB = new Set(); for (let i = 0; i < A; i++) inA.add(i); for (let i = 0; i < both; i++) inB.add(i); for (let i = A; i < A + B - both; i++) inB.add(i);
    let neither = 0, onlyA = 0; for (let i = 0; i < N; i++) { if (!inA.has(i) && !inB.has(i)) neither++; if (inA.has(i) && !inB.has(i)) onlyA++; }
    const a1 = kind === 'neither' ? N - uni : A - both, b1 = kind === 'neither' ? neither : onlyA;
    return { stem: `In a class of ${N} students, ${A} study French, ${B} study Spanish and ${both} study both. How many students ${kind === 'neither' ? 'study neither language' : 'study French only'}?`,
      ans: V.int(a1), brute: b1, wrong: I([a1 + both, a1 + 1, kind === 'neither' ? N - A - B : A, N - uni + both]),
      sol: kind === 'neither' ? `Students studying at least one language: ${A} + ${B} − ${both} = ${uni}. So ${N} − ${uni} = ${a1} study neither.` : `French only = ${A} − ${both} = ${a1}.` };
  } });

  R({ id: 'alg_digits_count', topic: 'alg', diff: 3, types: ['mc', 'fill'], make(r) {
    const s = r.int(4, 12);
    let c = 0; for (let x = 100; x <= 999; x++) { const d = String(x).split('').reduce((u, v) => u + +v, 0); if (d === s) c++; }
    // formula: a>=1, b,c>=0 with a+b+c=s, each digit<=9
    let f = 0; for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) { const cc = s - a - b; if (cc >= 0 && cc <= 9) f++; }
    return { stem: `How many three-digit positive integers have digits that add up to ${s}?`,
      ans: V.int(f), brute: c, wrong: I([f + 1, f - 1, H.nCr(s + 1, 2), H.nCr(s - 1, 2)]),
      sol: `Count solutions of a + b + c = ${s} with 1 ≤ a ≤ 9 and 0 ≤ b, c ≤ 9: there are ${f}.` };
  } });

  R({ id: 'alg_diophantine', topic: 'alg', diff: 3, types: ['mc', 'fill'], make(r) {
    const a = r.int(2, 7), b = r.int(2, 9), c = r.int(40, 100); if (a === b) return null;
    let cnt = 0; for (let x = 1; x < c; x++) for (let y = 1; y < c; y++) if (a * x + b * y === c) cnt++;
    if (cnt < 2 || cnt > 9) return null;
    return { stem: `How many pairs of positive integers (x, y) satisfy ${a}x + ${b}y = ${c}?`,
      ans: V.int(cnt), brute: cnt, wrong: I([cnt + 1, cnt - 1, cnt + 2, Math.floor(c / a)]),
      sol: `Solve for y = (${c} − ${a}x)/${b} and test x = 1, 2, … : exactly ${cnt} values of x give a positive integer y.` };
  } });

  R({ id: 'alg_linear_eq', topic: 'alg', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(2, 9), c = r.int(-3, 6), b = r.int(-9, 9), d = r.int(-9, 12);
    if (a === c) return null;
    const x = F(d - b, a - c);
    return { stem: `Solve for x: ${H.poly([a, b])} = ${H.poly([c, d])}.`,
      ans: V.q(x.n, x.d), brute: (d - b) / (a - c), wrong: [V.q(F(b - d, a - c).n, F(b - d, a - c).d), V.q(F(d + b, a - c).n, F(d + b, a - c).d), V.q(F(d - b, a + c || 1).n, F(d - b, a + c || 1).d), V.q(F(d - b, c - a).n, F(d - b, c - a).d)],
      sol: `${a - c}x = ${d - b}, so x = ${x.disp()}.` };
  } });

  R({ id: 'alg_word_age', topic: 'alg', diff: 1, types: ['mc', 'fill'], make(r) {
    const son = r.int(6, 20), k = r.int(2, 4), fa = son * k; const years = r.int(2, 9);
    const nm = r.pick(H.MALE), nm2 = r.pick(H.FEMALE);
    const S = fa + son;
    return { stem: `The sum of the ages of ${nm2} and her father is ${S}. The father is ${k} times as old as ${nm2}. How old will the father be in ${years} years?`,
      ans: V.int(fa + years), brute: (() => { for (let a = 1; a < 100; a++) if (a + k * a === S) return k * a + years; return NaN; })(), wrong: I([fa, son + years, fa - years, S + years]),
      sol: `${nm2}'s age x satisfies x + ${k}x = ${S}, so x = ${son} and the father is ${fa}. In ${years} years he will be ${fa + years}.` };
  } });

  R({ id: 'alg_word_coins', topic: 'alg', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(3, 12), b = r.int(3, 12), vA = r.pick([1, 2]), vB = r.pick([5, 10]), tot = a * vA + b * vB;
    const cnt = a + b;
    return { stem: `A box holds only ${vA}-dollar coins and ${vB}-dollar coins. There are ${cnt} coins with a total value of ${tot} dollars. How many ${vB}-dollar coins are there?`,
      ans: V.int(b), brute: (() => { for (let y = 0; y <= cnt; y++) if ((cnt - y) * vA + y * vB === tot) return y; return NaN; })(), wrong: I([a, b + 1, b - 1, tot / vB | 0]),
      sol: `If y coins are worth ${vB}, then (${cnt} − y)·${vA} + ${vB}y = ${tot}, giving y = ${b}.` };
  } });

  // =============================== TRIGONOMETRY ===============================
  // exact values: [n, m, d] meaning n*sqrt(m)/d
  const SIN_REF = { 0: [0, 1, 1], 30: [1, 1, 2], 45: [1, 2, 2], 60: [1, 3, 2], 90: [1, 1, 1] };
  const COS_REF = { 0: [1, 1, 1], 30: [1, 3, 2], 45: [1, 2, 2], 60: [1, 1, 2], 90: [0, 1, 1] };
  const TAN_REF = { 0: [0, 1, 1], 30: [1, 3, 3], 45: [1, 1, 1], 60: [1, 3, 1] };
  const refOf = t => (t <= 90 ? t : t <= 180 ? 180 - t : t <= 270 ? t - 180 : 360 - t);
  const norm360 = t => ((t % 360) + 360) % 360;
  const sinEx = t => { t = norm360(t); const v = SIN_REF[refOf(t)].slice(); if (t > 180) v[0] = -v[0]; return v; };
  const cosEx = t => { t = norm360(t); const v = COS_REF[refOf(t)].slice(); if (t > 90 && t < 270) v[0] = -v[0]; return v; };
  const tanEx = t => { t = norm360(t); const v = TAN_REF[refOf(t)].slice(); const neg = (t > 90 && t < 180) || (t > 270); if (neg) v[0] = -v[0]; return v; };
  const exV = a => V.radFr(a[0], a[1], a[2]);
  H.trigEx = { sinEx, cosEx, tanEx };
  const degTxt = t => t + '°';

  R({ id: 'trig_special_value', topic: 'trig', diff: 1, types: ['mc', 'fill'], make(r) {
    const angs = [30, 45, 60, 120, 135, 150, 210, 225, 240, 300, 315, 330];
    const t = r.pick(angs), fn = r.pick(['sin', 'cos', 'tan']);
    const ex = fn === 'sin' ? sinEx(t) : fn === 'cos' ? cosEx(t) : tanEx(t);
    const fnv = fn === 'sin' ? Math.sin : fn === 'cos' ? Math.cos : Math.tan;
    const ans = exV(ex);
    const others = [sinEx(t), cosEx(t), tanEx(t), sinEx(refOf(norm360(t))), cosEx(refOf(norm360(t)))].map(exV);
    const wrong = [V.radFr(-ex[0], ex[1], ex[2])].concat(others);
    return { stem: `Find the exact value of ${fn} ${degTxt(t)}.`, ans, brute: fnv(rad(t)), wrong,
      sol: `The reference angle is ${refOf(norm360(t))}°; ${fn} has the sign of its quadrant. So ${fn} ${degTxt(t)} = ${ans.canon.replace(/-/g, M)}.` };
  } });

  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  R({ id: 'trig_given_one', topic: 'trig', diff: 1, types: ['mc', 'fill'], make(r) {
    const t = r.pick(TRIPLES), swap = r.chance(0.5), quad = r.int(1, 4);
    const [a0, b0, c] = t; const a = swap ? b0 : a0, b = swap ? a0 : b0;
    const x = (quad === 1 || quad === 4 ? 1 : -1) * a, y = (quad === 1 || quad === 2 ? 1 : -1) * b;
    const al = Math.atan2(y, x);
    const given = r.pick(['sin', 'cos']), ask = r.pick(['cos', 'sin', 'tan']);
    if (given === ask) return null;
    const fa = { sin: F(y, c), cos: F(x, c), tan: F(y, x) };
    const val = { sin: V.frOf(fa.sin), cos: V.frOf(fa.cos), tan: V.frOf(fa.tan) };
    const brute = { sin: Math.sin(al), cos: Math.cos(al), tan: Math.tan(al) }[ask];
    const qn = ['', 'first', 'second', 'third', 'fourth'][quad];
    const ak = fa[ask];
    return { stem: `${given} α = ${val[given].canon.replace(/-/g, M)} and α is in the ${qn} quadrant. Find ${ask} α.`,
      ans: val[ask], brute, wrong: [V.frOf(ak.mul(-1)), V.frOf(F(1).div(ak)), V.frOf(F(Math.abs(ak.n), ak.d)), V.frOf(F(Math.abs(x) + Math.abs(y), c)), val[given]],
      sol: `α corresponds to the point (${n(x)}, ${n(y)}) at distance ${c}. So sin α = ${n(y)}/${c}, cos α = ${n(x)}/${c}, tan α = ${val.tan.canon.replace(/-/g, M)}; the answer is ${val[ask].canon.replace(/-/g, M)}.` };
  } });

  R({ id: 'trig_double_from_sin', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const t = r.pick(TRIPLES), quad = r.int(1, 4), swap = r.chance(0.5);
    const a = swap ? t[1] : t[0], b = swap ? t[0] : t[1], c = t[2];
    const x = (quad === 1 || quad === 4 ? 1 : -1) * a, y = (quad === 1 || quad === 2 ? 1 : -1) * b;
    const al = Math.atan2(y, x), kind = r.pick(['sin2', 'cos2']);
    const qn = ['', 'first', 'second', 'third', 'fourth'][quad];
    const ans = kind === 'sin2' ? V.fr(2 * y * x, c * c) : V.fr(x * x - y * y, c * c);
    const alt = kind === 'sin2' ? V.fr(2 * Math.abs(y * x), c * c) : V.fr(y * y - x * x, c * c);
    return { stem: `sin α = ${V.fr(y, c).canon.replace(/-/g, M)} and α is in the ${qn} quadrant. Find ${kind === 'sin2' ? 'sin 2α' : 'cos 2α'}.`,
      ans, brute: kind === 'sin2' ? Math.sin(2 * al) : Math.cos(2 * al), wrong: [alt, V.fr(-ans.v * c * c, c * c), V.fr(2 * y, c), V.fr(y * y, c * c), V.fr(x * x + y * y - 2, c * c)],
      sol: kind === 'sin2' ? `cos α = ${V.fr(x, c).canon.replace(/-/g, M)}, so sin 2α = 2 sin α cos α = ${ans.canon.replace(/-/g, M)}.` : `cos 2α = 1 − 2sin²α = 1 − 2·(${V.fr(y, c).canon.replace(/-/g, M)})² = ${ans.canon.replace(/-/g, M)}.` };
  } });

  R({ id: 'trig_tan_double', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const t = r.pick([2, 3, 4, -2, -3, F(1, 2), F(1, 3), F(3, 4), F(2, 3), F(-1, 2)].map(v => (v instanceof H.Fr ? v : F(v))));
    const kind = r.pick(['sin2', 'cos2']);
    const den = F(1).add(t.mul(t));
    const ans = kind === 'sin2' ? F(2).mul(t).div(den) : F(1).sub(t.mul(t)).div(den);
    const al = Math.atan(t.val());
    return { stem: `If tan α = ${t.disp()}, find ${kind === 'sin2' ? 'sin 2α' : 'cos 2α'}.`,
      ans: V.frOf(ans), brute: kind === 'sin2' ? Math.sin(2 * al) : Math.cos(2 * al),
      wrong: [V.frOf(F(2).mul(t)), V.frOf(F(1).sub(t.mul(t))), V.frOf(kind === 'sin2' ? F(1).sub(t.mul(t)).div(den) : F(2).mul(t).div(den)), V.frOf(ans.mul(F(-1)))],
      sol: kind === 'sin2' ? `sin 2α = 2tan α/(1 + tan²α) = ${ans.disp()}.` : `cos 2α = (1 − tan²α)/(1 + tan²α) = ${ans.disp()}.` };
  } });

  R({ id: 'trig_ratio_tan', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const t = r.int(2, 6) * r.sign(), k = r.int(1, 4), m = r.int(1, 4); if (t === m) return null;
    const val = F(t + k, t - m);
    const th = Math.atan(t);
    return { stem: `If tan θ = ${n(t)}, find (sin θ + ${k === 1 ? '' : k}cos θ)/(sin θ ${M} ${m === 1 ? '' : m}cos θ).`.replace('sin θ + cos', 'sin θ + cos'),
      ans: V.frOf(val), brute: (Math.sin(th) + k * Math.cos(th)) / (Math.sin(th) - m * Math.cos(th)), wrong: [V.frOf(F(t - k, t + m || 1)), V.frOf(F(t + k, t + m || 1)), V.frOf(F(t - k, t - m)), V.int(t)],
      sol: `Divide the numerator and denominator by cos θ: (tan θ + ${k})/(tan θ − ${m}) = (${n(t)} + ${k})/(${n(t)} − ${m}) = ${val.disp()}.` };
  } });

  R({ id: 'trig_sin_plus_cos', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const s = r.pick([F(1, 5), F(1, 3), F(1, 2), F(3, 5), F(1, 4), F(2, 3), F(4, 5), F(2, 5)]);
    const ans = s.mul(s).sub(1);
    const al = Math.asin(s.val() / Math.SQRT2) - Math.PI / 4;
    if (Math.abs(Math.sin(al) + Math.cos(al) - s.val()) > 1e-9) return null;
    return { stem: `If sin α + cos α = ${s.disp()}, find sin 2α.`, ans: V.frOf(ans), brute: Math.sin(2 * al),
      wrong: [V.frOf(F(1).sub(s.mul(s))), V.frOf(s.mul(s).add(1)), V.frOf(ans.div(2)), V.frOf(F(2).mul(s))],
      sol: `Square both sides: 1 + sin 2α = (${s.disp()})², so sin 2α = ${ans.disp()}.` };
  } });

  R({ id: 'trig_deg_rad', topic: 'trig', diff: 1, types: ['mc', 'fill'], make(r) {
    if (r.chance(0.5)) {
      const deg = r.pick([15, 30, 45, 60, 72, 75, 90, 105, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330, 36, 18, 20]);
      const f = F(deg, 180);
      return { stem: `Convert ${deg}° to radians.`, ans: V.pi(f.n, f.d), brute: rad(deg), wrong: [V.pi(deg, 90), V.pi(f.d, f.n), V.pi(f.n * 2, f.d), V.pi(f.n, f.d * 2), V.pi(f.n + 1, f.d)],
        sol: `Multiply by π/180: ${deg}·π/180 = ${V.pi(f.n, f.d).canon}.` };
    }
    const d = r.pick([2, 3, 4, 5, 6, 9, 10, 12]), nn = r.int(1, 2 * d - 1); const f = F(nn, d); if (f.d === 1) return null;
    const deg = 180 * f.n / f.d;
    return { stem: `Convert ${V.pi(f.n, f.d).canon} radians to degrees.`, ans: V.int(deg), brute: f.val() * 180, wrong: I([deg / 2, deg * 2, 180 / f.val() | 0, deg + 30, deg - 15]),
      sol: `Multiply by 180/π: ${f.disp()}·180 = ${deg}°.` };
  } });

  R({ id: 'trig_period', topic: 'trig', diff: 1, types: ['mc', 'fill'], make(r) {
    const fn = r.pick(['sin', 'cos', 'tan']), k = r.pick([F(2), F(3), F(4), F(1, 2), F(1, 3), F(3, 2), F(6), F(2, 3)]);
    const base = fn === 'tan' ? 1 : 2; const T = F(base).div(k);
    const f = fn === 'sin' ? Math.sin : fn === 'cos' ? Math.cos : Math.tan;
    let brute = NaN; for (let j = 1; j <= 144 && Number.isNaN(brute); j++) { const TT = j * PI / 12; let okp = true; for (let x = 0.13; x < 6 && okp; x += 0.37) { const a = f(k.val() * x), b = f(k.val() * (x + TT)); if (Math.abs(a) > 20 || Math.abs(b) > 20) continue; if (Math.abs(a - b) > 1e-7) okp = false; } if (okp) brute = TT / PI; }
    const kt = k.d === 1 ? (k.n === 1 ? '' : k.n) + 'x' : '(' + (k.n === 1 ? '' : k.n) + 'x/' + k.d + ')';
    return { stem: `Find the smallest positive period of y = ${fn}${k.d === 1 ? ' ' : ''}${k.d === 1 ? kt : kt}.`,
      ans: V.pi(T.n, T.d), brute: brute * PI, wrong: [V.pi(base * k.n, k.d), V.pi(F(2).div(k).n, F(2).div(k).d), V.pi(F(1).div(k).n, F(1).div(k).d), V.pi(2, 1), V.pi(T.n * 2, T.d)],
      sol: `The period of ${fn}(kx) is ${fn === 'tan' ? 'π' : '2π'}/|k| = ${V.pi(T.n, T.d).canon}.` };
  } });

  R({ id: 'trig_amplitude_max', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-6, 6), b = r.nz(-6, 6); if (Math.abs(a) === 1 && Math.abs(b) === 1 && r.chance(0.5)) return null;
    let mx = -Infinity; for (let x = 0; x < 2 * PI; x += 0.0007) mx = Math.max(mx, a * Math.sin(x) + b * Math.cos(x));
    const ex = (a < 0 ? M : '') + (Math.abs(a) === 1 ? '' : Math.abs(a)) + 'sin x ' + (b < 0 ? M : '+') + ' ' + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'cos x';
    return { stem: `Find the maximum value of y = ${ex}.`, ans: V.rad(1, a * a + b * b), brute: mx, wrong: [V.int(Math.abs(a) + Math.abs(b)), V.int(a * a + b * b), V.rad(1, Math.abs(a * a - b * b) || 2), V.rad(2, a * a + b * b)],
      sol: `a sin x + b cos x = √(a² + b²)·sin(x + φ), so the maximum is √(${a * a} + ${b * b}) = ${V.rad(1, a * a + b * b).canon}.` };
  } });

  R({ id: 'trig_graph_max', topic: 'trig', diff: 1, types: ['mc', 'fill'], make(r) {
    const A = r.nz(-5, 5), k = r.int(1, 4), B = r.int(-4, 5), kind = r.pick(['max', 'min']);
    let ex = -Infinity, mn = Infinity; for (let x = 0; x < 2 * PI; x += 0.001) { const v = A * Math.sin(k * x) + B; ex = Math.max(ex, v); mn = Math.min(mn, v); }
    const ans = kind === 'max' ? Math.abs(A) + B : -Math.abs(A) + B;
    return { stem: `Find the ${kind === 'max' ? 'maximum' : 'minimum'} value of y = ${A < 0 ? M : ''}${Math.abs(A) === 1 ? '' : Math.abs(A)}sin(${k === 1 ? '' : k}x) ${B < 0 ? M + ' ' + (-B) : '+ ' + B}.`.replace(' + 0', ''),
      ans: V.int(ans), brute: kind === 'max' ? ex : mn, wrong: I([kind === 'max' ? -Math.abs(A) + B : Math.abs(A) + B, A + B, Math.abs(A) * k + B, ans + 1, B]),
      sol: `sin takes every value in [−1, 1], so y ranges over [${n(-Math.abs(A) + B)}, ${n(Math.abs(A) + B)}]. The ${kind} is ${n(ans)}.` };
  } });

  R({ id: 'trig_law_cosines', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const C = r.pick([60, 90, 120]); const pool = { 60: [[3, 8], [5, 8], [8, 15], [3, 5], [4, 6], [2, 3]], 90: [[3, 4], [5, 12], [6, 8], [2, 3]], 120: [[3, 5], [7, 8], [5, 16], [2, 3], [4, 5]] };
    const [a, b] = r.pick(pool[C]);
    const c2 = C === 60 ? a * a + b * b - a * b : C === 90 ? a * a + b * b : a * a + b * b + a * b;
    const c = V.rad(1, c2);
    const brute = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(rad(C)));
    return { stem: `In triangle ABC, AC = ${a}, BC = ${b} and ∠C = ${C}°. Find the length of AB.`, ans: c, brute,
      wrong: [V.rad(1, a * a + b * b), V.rad(1, a * a + b * b + (C === 120 ? -a * b : a * b)), V.rad(1, Math.abs(a * a - b * b) || 5), V.int(a + b)],
      sol: `Law of cosines: AB² = ${a}² + ${b}² − 2·${a}·${b}·cos ${C}° = ${c2}, so AB = ${c.canon}.` };
  } });

  R({ id: 'trig_law_sines', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const angs = [30, 45, 60, 120, 135, 150];
    const A = r.pick(angs), B = r.pick(angs); if (A === B || A + B >= 180) return null;
    const s2 = t => F(sinEx(t)[0] ** 2 * sinEx(t)[1], sinEx(t)[2] ** 2);
    const ratio = s2(B).div(s2(A)); const a = r.int(2, 9);
    const ans = V.radFr(a, ratio.n * ratio.d, ratio.d);
    return { stem: `In triangle ABC, ∠A = ${A}°, ∠B = ${B}° and BC = ${a}. Find the length of AC.`, ans, brute: a * Math.sin(rad(B)) / Math.sin(rad(A)),
      wrong: [V.radFr(a, ratio.d * ratio.n, ratio.n), V.int(a), V.radFr(a * 2, ratio.n * ratio.d, ratio.d), V.radFr(a, 3, 2)],
      sol: `Law of sines: AC/sin B = BC/sin A, so AC = ${a}·sin ${B}°/sin ${A}° = ${ans.canon}.` };
  } });

  R({ id: 'trig_triangle_area', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const C = r.pick([30, 45, 60, 120, 135, 150]), a = r.int(2, 10), b = r.int(2, 10);
    const s = sinEx(C); const ans = V.radFr(a * b * s[0], s[1], 2 * s[2]);
    return { stem: `A triangle has two sides of lengths ${a} and ${b} with an included angle of ${C}°. Find its area.`, ans, brute: 0.5 * a * b * Math.sin(rad(C)),
      wrong: [V.radFr(a * b * s[0], s[1], s[2]), V.int(a * b / 2), V.radFr(a * b * cosEx(C)[0], cosEx(C)[1], 2 * cosEx(C)[2]), V.int(a * b)],
      sol: `Area = ½ab sin C = ½·${a}·${b}·sin ${C}° = ${ans.canon.replace(/-/g, M)}.` };
  } });

  R({ id: 'trig_count_solutions', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const fn = r.pick(['sin', 'cos']), k = r.int(1, 3);
    const choice = r.pick([[0, '0'], [1, '1'], [-1, `${M}1`], [0.5, '1/2'], [-0.5, `${M}1/2`], [0.25, '1/4']]);
    const a = choice[0];
    const cnt = Math.abs(a) === 1 ? k : 2 * k;
    // brute: enumerate solutions of fn(kx)=a in [0, 2pi)
    const base = fn === 'sin' ? Math.asin(a) : Math.acos(a); const sols = [];
    for (let m = -10; m <= 10; m++) {
      const cands = fn === 'sin' ? [base + 2 * PI * m, PI - base + 2 * PI * m] : [base + 2 * PI * m, -base + 2 * PI * m];
      for (const c of cands) { const x = c / k; if (x >= -1e-12 && x < 2 * PI - 1e-12 && !sols.some(s => Math.abs(s - x) < 1e-9)) sols.push(x); }
    }
    return { stem: `How many solutions does the equation ${fn}(${k === 1 ? '' : k}x) = ${choice[1]} have in the interval [0, 2π)?`,
      ans: V.int(cnt), brute: sols.length, wrong: I([cnt + 1, cnt - 1, 2 * cnt, k, cnt + 2]),
      sol: `Let u = ${k === 1 ? '' : k}x, which runs over [0, ${2 * k}π). ${fn}(u) = ${choice[1]} has ${Math.abs(a) === 1 ? 'one solution' : 'two solutions'} in each turn of length 2π, so there are ${cnt} in total.` };
  } });

  R({ id: 'trig_quadrant', topic: 'trig', diff: 1, types: ['mc', 'fill'], make(r) {
    const s = r.pick([-1, 1]), c = r.pick([-1, 1]), kind = r.pick(['sc', 'tc', 'ts']);
    let sg;
    const sgn = v => (v > 0 ? 'positive' : 'negative');
    let cond, quad;
    if (kind === 'sc') { cond = `sin α is ${sgn(s)} and cos α is ${sgn(c)}`; quad = s > 0 ? (c > 0 ? 1 : 2) : (c > 0 ? 4 : 3); }
    else if (kind === 'tc') { const t = s * c; cond = `tan α is ${sgn(t)} and cos α is ${sgn(c)}`; quad = s > 0 ? (c > 0 ? 1 : 2) : (c > 0 ? 4 : 3); }
    else { const t = s * c; cond = `tan α is ${sgn(t)} and sin α is ${sgn(s)}`; quad = s > 0 ? (c > 0 ? 1 : 2) : (c > 0 ? 4 : 3); }
    const rom = ['', 'I', 'II', 'III', 'IV'];
    const al = [0, 0.7, PI - 0.7, PI + 0.7, 2 * PI - 0.7][quad];
    const chk = kind === 'sc' ? (Math.sign(Math.sin(al)) === s && Math.sign(Math.cos(al)) === c) : kind === 'tc' ? (Math.sign(Math.tan(al)) === s * c && Math.sign(Math.cos(al)) === c) : (Math.sign(Math.tan(al)) === s * c && Math.sign(Math.sin(al)) === s);
    return { stem: `${H.cap(cond)}. In which quadrant does α lie?`, ans: V.text(rom[quad], [String(quad), ['', 'first', 'second', 'third', 'fourth'][quad], 'quadrant ' + rom[quad], 'quadrant ' + quad]),
      brute: chk ? true : NaN, wrong: [1, 2, 3, 4].filter(q => q !== quad).map(q => V.text(rom[q])),
      sol: `Signs: sin > 0 in I, II; cos > 0 in I, IV; tan > 0 in I, III. The conditions give quadrant ${rom[quad]}.` };
  } });

  R({ id: 'trig_sum_formula', topic: 'trig', diff: 3, types: ['mc', 'fill'], make(r) {
    const items = [
      { t: 'sin 75°', c: '(√6+√2)/4', v: Math.sin(rad(75)) }, { t: 'cos 15°', c: '(√6+√2)/4', v: Math.cos(rad(15)) },
      { t: 'sin 15°', c: '(√6-√2)/4', v: Math.sin(rad(15)) }, { t: 'cos 75°', c: '(√6-√2)/4', v: Math.cos(rad(75)) },
      { t: 'tan 75°', c: '2+√3', v: Math.tan(rad(75)) }, { t: 'tan 15°', c: '2-√3', v: Math.tan(rad(15)) }];
    const it = r.pick(items);
    const ans = V.num(it.v, it.c);
    const pool = ['(√6+√2)/4', '(√6-√2)/4', '2+√3', '2-√3', '(√6+√2)/2', '√3/2', '(√3+1)/2'].filter(c => c !== it.c).map(c => V.num(0, c));
    return { stem: `Find the exact value of ${it.t}.`, ans, brute: it.v, wrong: pool.slice(0, 4),
      sol: `Write the angle as a sum or difference of 45° and 30° (or 60°) and use the addition formulas: ${it.t} = ${it.c.replace(/-/g, M)}.` };
  } });

  R({ id: 'trig_double_special', topic: 'trig', diff: 2, types: ['mc', 'fill'], make(r) {
    const th = r.pick([15, 22.5, 30, 60, 67.5, 75]), kind = r.pick(['sc', 'cc', 'sc2', 's22']);
    const t2 = th * 2; const disp = th + '°';
    let ans, brute, ex;
    if (kind === 'sc') { const s = sinEx(t2); ans = V.radFr(s[0], s[1], 2 * s[2]); brute = Math.sin(rad(th)) * Math.cos(rad(th)); ex = `sin ${disp} cos ${disp}`; }
    else if (kind === 'sc2') { const s = sinEx(t2); ans = exV(s); brute = 2 * Math.sin(rad(th)) * Math.cos(rad(th)); ex = `2 sin ${disp} cos ${disp}`; }
    else if (kind === 'cc') { ans = exV(cosEx(t2)); brute = Math.cos(rad(th)) ** 2 - Math.sin(rad(th)) ** 2; ex = `cos²${disp} ${M} sin²${disp}`; }
    else { const c = cosEx(t2); ans = V.radFr(-c[0], c[1], c[2]); brute = 2 * Math.sin(rad(th)) ** 2 - 1; ex = `2sin²${disp} ${M} 1`; }
    const wrong = [exV(sinEx(t2)), exV(cosEx(t2)), V.radFr(-cosEx(t2)[0], cosEx(t2)[1], cosEx(t2)[2]), V.radFr(sinEx(t2)[0], sinEx(t2)[1], 2 * sinEx(t2)[2]), V.radFr(-sinEx(t2)[0], sinEx(t2)[1], sinEx(t2)[2]), V.radFr(1, 3, 3)].filter(w => Math.abs(w.v - ans.v) > 1e-9);
    return { stem: `Find the exact value of ${ex}.`, ans, brute, wrong: wrong.filter((w, i, a) => a.findIndex(z => z.canon === w.canon) === i).slice(0, 4),
      sol: kind === 'sc' ? `sin θ cos θ = ½ sin 2θ = ½ sin ${t2}° = ${ans.canon.replace(/-/g, M)}.` : kind === 'sc2' ? `2 sin θ cos θ = sin 2θ = sin ${t2}°.` : kind === 'cc' ? `cos²θ − sin²θ = cos 2θ = cos ${t2}°.` : `2sin²θ − 1 = −cos 2θ = −cos ${t2}°.` };
  } });
})();
