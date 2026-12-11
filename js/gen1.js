/* gen1.js — generators: sequences, inequalities, complex numbers */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, n = H.n, F = H.F, R = H.reg, M = H.MINUS;
  const I = arr => arr.map(x => V.int(x));
  const sub = (a, b) => a + '_{' + b + '}';

  // interval helper: items = [[lo, hi, loClosed, hiClosed], ...] with Fr | number | ±Infinity bounds
  H.ivq = function (items) {
    const val = b => (b instanceof H.Fr ? b.val() : b);
    const str = b => (b instanceof H.Fr ? b.str() : String(b));
    const parts = items.map(([lo, hi, lc, hc]) => {
      if (lo === -Infinity) return 'x ' + (hc ? '≤' : '<') + ' ' + str(hi);
      if (hi === Infinity) return 'x ' + (lc ? '≥' : '>') + ' ' + str(lo);
      return str(lo) + ' ' + (lc ? '≤' : '<') + ' x ' + (hc ? '≤' : '<') + ' ' + str(hi);
    });
    return V.iv(items.map(([lo, hi, lc, hc]) => [val(lo), val(hi), lc, hc]), parts.join(' or '));
  };
  const ivq = H.ivq;
  // grid check that an interval value matches a truth function
  H.ivGrid = function (iv, truth, lo, hi, step) {
    for (let x = lo; x <= hi; x += step) {
      const t = truth(x); if (t === null) continue;
      if (H.ivContains(iv.ivs, x) !== t) return false;
    }
    return true;
  };

  // =============================== SEQUENCES ===============================
  R({ id: 'seq_ap_nth', topic: 'seq', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(-9, 15), d = r.nz(-7, 9), k = r.int(8, 40);
    let b = a; for (let i = 1; i < k; i++) b += d;
    return { stem: `An arithmetic sequence has first term ${n(a)} and common difference ${n(d)}. What is the ${H.ordinal(k)} term?`,
      ans: V.int(a + (k - 1) * d), brute: b, wrong: I([a + k * d, a + (k - 2) * d, k * d, a * k + d]),
      sol: `a_{n} = a_{1} + (n − 1)d, so a_{${k}} = ${n(a)} + ${k - 1}·(${n(d)}) = ${n(a + (k - 1) * d)}.` };
  } });

  R({ id: 'seq_ap_sum', topic: 'seq', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(-5, 12), d = r.nz(-4, 8), k = r.int(10, 30);
    let s = 0; for (let i = 0; i < k; i++) s += a + i * d;
    const ans = k * (2 * a + (k - 1) * d) / 2;
    return { stem: `The first term of an arithmetic sequence is ${n(a)} and the common difference is ${n(d)}. Find the sum of the first ${k} terms.`,
      ans: V.int(ans), brute: s, wrong: I([k * (a + (k - 1) * d), (k - 1) * (2 * a + (k - 2) * d) / 2, a + (k - 1) * d, k * (2 * a + k * d) / 2]),
      sol: `S_{n} = n(2a_{1} + (n − 1)d)/2 = ${k}·(${n(2 * a)} + ${k - 1}·${n(d)})/2 = ${n(ans)}.` };
  } });

  R({ id: 'seq_ap_two_terms', topic: 'seq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a1 = r.int(-6, 10), d = r.nz(-5, 7), p = r.int(2, 5), q = p + r.int(2, 5), t = q + r.int(1, 5);
    const A = a1 + (p - 1) * d, B = a1 + (q - 1) * d;
    const dd = (B - A) / (q - p);
    return { stem: `In an arithmetic sequence, ${sub('a', p)} = ${n(A)} and ${sub('a', q)} = ${n(B)}. Find ${sub('a', t)}.`,
      ans: V.int(a1 + (t - 1) * d), brute: A + (t - p) * dd, wrong: I([B + (t - q) * dd + dd, A + (t - p) * dd - dd, A + B, B + (t - p) * dd]),
      sol: `d = (${n(B)} − ${n(A)})/(${q} − ${p}) = ${n(d)}. Then ${sub('a', t)} = ${n(B)} + (${t} − ${q})·${n(d)} = ${n(a1 + (t - 1) * d)}.` };
  } });

  R({ id: 'seq_gp_nth', topic: 'seq', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.pick([1, 2, 3, 4, 5, -1, -2]), q = r.pick([2, 3, -2, 4, 5]), k = r.int(4, 7);
    let b = a; for (let i = 1; i < k; i++) b *= q;
    const ans = a * Math.pow(q, k - 1);
    return { stem: `A geometric sequence has first term ${n(a)} and common ratio ${n(q)}. Find the ${H.ordinal(k)} term.`,
      ans: V.int(ans), brute: b, wrong: I([a * Math.pow(q, k), a * Math.pow(q, k - 2), a * q * (k - 1), a + (k - 1) * q]),
      sol: `a_{n} = a_{1}q^{n−1}, so a_{${k}} = ${n(a)}·(${n(q)})^{${k - 1}} = ${n(ans)}.` };
  } });

  R({ id: 'seq_gp_sum', topic: 'seq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 5), q = r.pick([2, 3, 4, -2]), k = r.int(4, 7);
    let s = 0, t = a; for (let i = 0; i < k; i++) { s += t; t *= q; }
    const ans = a * (Math.pow(q, k) - 1) / (q - 1);
    return { stem: `Find the sum of the first ${k} terms of the geometric sequence ${a}, ${a * q}, ${a * q * q}, …`,
      ans: V.int(ans), brute: s, wrong: I([a * (Math.pow(q, k - 1) - 1) / (q - 1), a * (Math.pow(q, k + 1) - 1) / (q - 1), a * Math.pow(q, k - 1), a * Math.pow(q, k)]),
      sol: `S_{n} = a_{1}(q^{n} − 1)/(q − 1) = ${a}·(${n(q)}^{${k}} − 1)/(${n(q)} − 1) = ${n(ans)}.` };
  } });

  R({ id: 'seq_recursive_lin', topic: 'seq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a1 = r.int(1, 5), p = r.pick([2, 3, -1, 2, 3]), q = r.int(-3, 5), k = r.int(4, 7);
    const s = [0, a1]; for (let i = 1; i <= k + 1; i++) s.push(p * s[i] + q);
    return { stem: `A sequence satisfies ${sub('a', 1)} = ${a1} and ${sub('a', 'n+1')} = ${n(p)}${sub('a', 'n')} ${q < 0 ? M + ' ' + (-q) : '+ ' + q} for n ≥ 1. Find ${sub('a', k)}.`,
      ans: V.int(s[k]), brute: s[k], wrong: I([s[k + 1], s[k - 1], s[k] + q, p * s[k]]),
      sol: 'Compute term by term: ' + s.slice(1, k + 1).map(n).join(', ') + `. So ${sub('a', k)} = ${n(s[k])}.` };
  } });

  R({ id: 'seq_recursive_add', topic: 'seq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a1 = r.int(1, 6), c = r.int(1, 4), k = r.int(6, 12);
    const s = [0, a1]; for (let i = 1; i <= k + 1; i++) s.push(s[i] + c * i);
    return { stem: `A sequence satisfies ${sub('a', 1)} = ${a1} and ${sub('a', 'n+1')} = ${sub('a', 'n')} + ${c === 1 ? '' : c}n. Find ${sub('a', k)}.`,
      ans: V.int(s[k]), brute: s[k], wrong: I([s[k + 1], s[k - 1], s[k] - a1, a1 + c * k * (k + 1) / 2]),
      sol: `${sub('a', k)} = ${a1} + ${c}(1 + 2 + … + ${k - 1}) = ${a1} + ${c}·${(k - 1) * k / 2} = ${s[k]}.` };
  } });

  R({ id: 'seq_which_term', topic: 'seq', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(-5, 9), d = r.nz(-4, 7), k = r.int(8, 40), X = a + (k - 1) * d;
    return { stem: `Which term of the arithmetic sequence ${n(a)}, ${n(a + d)}, ${n(a + 2 * d)}, … is equal to ${n(X)}? (Give the position n.)`,
      ans: V.int(k), brute: (X - a) / d + 1, wrong: I([k - 1, k + 1, k + 2, k * 2]),
      sol: `${n(a)} + (n − 1)·${n(d)} = ${n(X)} ⇒ n − 1 = ${k - 1}, so n = ${k}.` };
  } });

  R({ id: 'seq_count_terms', topic: 'seq', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 9), d = r.int(2, 7), k = r.int(10, 40), L = a + (k - 1) * d;
    let c = 0; for (let x = a; x <= L; x += d) c++;
    return { stem: `How many terms does the arithmetic sequence ${a}, ${a + d}, ${a + 2 * d}, …, ${L} have?`,
      ans: V.int(k), brute: c, wrong: I([k - 1, k + 1, (L - a) / d, k + 2]),
      sol: `n = (${L} − ${a})/${d} + 1 = ${k}.` };
  } });

  R({ id: 'seq_sn_formula', topic: 'seq', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.int(1, 3), q = r.int(-3, 5), k = r.int(6, 15);
    const S = m => p * m * m + q * m;
    return { stem: `The sum of the first n terms of a sequence is S_{n} = ${H.poly([p, q, 0], 'n')}. Find ${sub('a', k)}.`,
      ans: V.int(p * (2 * k - 1) + q), brute: S(k) - S(k - 1), wrong: I([S(k), p * k + q, p * (2 * k + 1) + q, S(k) + S(k - 1)]),
      sol: `${sub('a', k)} = S_{${k}} − S_{${k - 1}} = ${n(S(k))} − ${n(S(k - 1))} = ${n(S(k) - S(k - 1))}.` };
  } });

  R({ id: 'seq_infinite_gp', topic: 'seq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.pick([1, 2, 3, 4, 6, 8, 9, 12]), m = r.int(2, 5), sg = r.sign();
    const q = new H.Fr(sg, m);
    const t = [F(a), F(a).mul(q), F(a).mul(q).mul(q)];
    let s = 0, x = a; for (let i = 0; i < 300; i++) { s += x; x *= q.val(); }
    const ans = F(a).div(F(1).sub(q));
    return { stem: `Find the sum of the infinite geometric series ${t[0].disp()} + ${t[1].val() < 0 ? '(' + t[1].disp() + ')' : t[1].disp()} + ${t[2].disp()} + …`,
      ans: V.q(ans.n, ans.d), brute: s, wrong: [V.q(F(a).div(F(1).add(q)).n, F(a).div(F(1).add(q)).d), V.q(F(a).mul(q).div(F(1).sub(q)).n, F(a).mul(q).div(F(1).sub(q)).d), V.int(a), V.int(a * m)],
      sol: `|q| = 1/${m} < 1, so S = a_{1}/(1 − q) = ${a}/(1 − (${q.disp()})) = ${ans.disp()}.` };
  } });

  R({ id: 'seq_geo_mean', topic: 'seq', diff: 1, types: ['mc', 'fill'], make(r) {
    const u = r.int(1, 6), q = r.int(2, 5), x = u * q, b = u * q * q;
    return { stem: `The positive numbers ${u}, x, ${b} form a geometric sequence. Find x.`,
      ans: V.int(x), brute: Math.sqrt(u * b), wrong: I([(u + b) / 2 | 0, u * b, b - u, x + q]),
      sol: `x² = ${u}·${b} = ${u * b}, so x = ${x} (positive).` };
  } });

  R({ id: 'seq_ap_symmetry', topic: 'seq', diff: 3, types: ['mc', 'fill'], make(r) {
    const m = r.pick([7, 9, 11, 13]), c = (m + 1) / 2, t = r.int(1, c - 1);
    const a1 = r.int(-5, 8), d = r.nz(-3, 5);
    const a = i => a1 + (i - 1) * d;
    const K = a(c - t) + a(c + t); let S = 0; for (let i = 1; i <= m; i++) S += a(i);
    return { stem: `In an arithmetic sequence, ${sub('a', c - t)} + ${sub('a', c + t)} = ${n(K)}. Find the sum of the first ${m} terms.`,
      ans: V.q(m * K, 2), brute: S, wrong: [V.q(m * K, 4), V.q(m * K, 1), V.q((m - 1) * K, 2), V.q((m + 1) * K, 2)],
      sol: `${sub('a', c - t)} + ${sub('a', c + t)} = 2${sub('a', c)}, so ${sub('a', c)} = ${K}/2. S_{${m}} = ${m}·${sub('a', c)} = ${m}·${K}/2 = ${H.fmtDec(m * K / 2)}.` };
  } });

  R({ id: 'seq_sum_multiples', topic: 'seq', diff: 2, types: ['mc', 'fill'], make(r) {
    const k = r.int(3, 9), N = r.int(60, 200);
    let s = 0, cnt = 0; for (let x = k; x < N; x += k) { s += x; cnt++; }
    const last = k * cnt;
    return { stem: `Find the sum of all positive multiples of ${k} that are less than ${N}.`,
      ans: V.int(s), brute: k * cnt * (cnt + 1) / 2, wrong: I([s + (last + k <= N ? last + k : N), s - last, k * cnt * (cnt - 1) / 2, cnt * (k + N) / 2 | 0]),
      sol: `The multiples are ${k}, ${2 * k}, …, ${last} (${cnt} terms). Sum = ${cnt}(${k} + ${last})/2 = ${s}.` };
  } });

  R({ id: 'seq_block_sums', topic: 'seq', diff: 3, types: ['mc', 'fill'], make(r) {
    const a1 = r.int(-4, 8), d = r.nz(-3, 6);
    const S = m => { let s = 0; for (let i = 0; i < m; i++) s += a1 + i * d; return s; };
    return { stem: `For an arithmetic sequence, the sum of the first 3 terms is ${n(S(3))} and the sum of the first 6 terms is ${n(S(6))}. Find the sum of the first 9 terms.`,
      ans: V.int(S(9)), brute: 3 * S(6) - 3 * S(3), wrong: I([2 * S(6) - S(3), S(6) + S(3), S(6) * 3 / 2 | 0, 3 * S(6) - 2 * S(3)]),
      sol: `S_{3}, S_{6} − S_{3}, S_{9} − S_{6} form an arithmetic sequence, so S_{9} = 3S_{6} − 3S_{3} = ${n(3 * S(6))} − ${n(3 * S(3))} = ${n(S(9))}.` };
  } });

  // =============================== INEQUALITIES ===============================
  R({ id: 'ineq_linear_count', topic: 'ineq', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(2, 5), b = r.int(-8, 8), c = r.int(10, 40);
    let cnt = 0; for (let x = 1; x < 200; x++) if (a * x + b < c) cnt++;
    if (cnt < 2 || cnt > 14) return null;
    return { stem: `How many positive integers x satisfy ${a}x ${b < 0 ? M + ' ' + (-b) : '+ ' + b} < ${c}?`,
      ans: V.int(cnt), brute: cnt, wrong: I([cnt + 1, cnt - 1, cnt + 2, cnt * 2]),
      sol: `${a}x < ${c - b}, so x < ${H.fmtDec((c - b) / a)}. The positive integers are 1, …, ${cnt}, so there are ${cnt}.` };
  } });

  R({ id: 'ineq_abs_linear', topic: 'ineq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.pick([1, 2, 3, 4]), b = r.int(-9, 9), c = r.int(1, 9), kind = r.pick(['<', '≤', '>', '≥']);
    const lo = F(-c - b, a), hi = F(c - b, a);
    const inside = kind === '<' || kind === '≤', closed = kind === '≤' || kind === '≥';
    const mk = (l, h, ins, cl) => ins ? ivq([[l, h, cl, cl]]) : ivq([[-Infinity, l, false, cl], [h, Infinity, cl, false]]);
    const ans = mk(lo, hi, inside, closed);
    const wrong = [
      mk(F(-c + b, a), F(c + b, a), inside, closed),
      mk(lo, hi, !inside, closed),
      mk(lo, hi, inside, !closed),
      mk(F(-c - b), F(c - b), inside, closed)
    ];
    const ex = a === 1 ? 'x' : a + 'x';
    return { stem: `Solve |${ex} ${b < 0 ? M + ' ' + (-b) : '+ ' + b}| ${kind} ${c}.`.replace('+ 0', '').replace(/\|([^|]*?) \+ 0\|/, '|$1|'),
      ans, wrong, verify: () => H.ivGrid(ans, x => { const v = Math.abs(a * x + b); return kind === '<' ? v < c : kind === '≤' ? v <= c : kind === '>' ? v > c : v >= c; }, -30, 30, 0.125),
      sol: inside ? `${M}${c} ${closed ? '≤' : '<'} ${H.poly([a, b])} ${closed ? '≤' : '<'} ${c}, so ${lo.disp()} ${closed ? '≤' : '<'} x ${closed ? '≤' : '<'} ${hi.disp()}.`
        : `${H.poly([a, b])} ${closed ? '≤' : '<'} ${M}${c} or ${H.poly([a, b])} ${closed ? '≥' : '>'} ${c}, so x ${closed ? '≤' : '<'} ${lo.disp()} or x ${closed ? '≥' : '>'} ${hi.disp()}.` };
  } });

  R({ id: 'ineq_quadratic', topic: 'ineq', diff: 1, types: ['mc', 'fill'], make(r) {
    const p = r.int(-6, 3), q = p + r.int(1, 7), a = r.pick([1, 1, 1, -1]), op = r.pick(['<', '>', '≤', '≥']);
    const poly = H.poly([a, -a * (p + q), a * p * q]);
    const closed = op === '≤' || op === '≥';
    const between = (a > 0) === (op === '<' || op === '≤');
    const mk = (btw, cl) => btw ? ivq([[p, q, cl, cl]]) : ivq([[-Infinity, p, false, cl], [q, Infinity, cl, false]]);
    const ans = mk(between, closed);
    return { stem: `Solve ${poly} ${op} 0.`, ans,
      wrong: [mk(!between, closed), mk(between, !closed), mk(!between, !closed), between ? ivq([[-q, -p, closed, closed]]) : ivq([[-Infinity, -q, false, closed], [-p, Infinity, closed, false]])],
      verify: () => H.ivGrid(ans, x => { const v = a * (x - p) * (x - q); return op === '<' ? v < 0 : op === '>' ? v > 0 : op === '≤' ? v <= 0 : v >= 0; }, -20, 20, 0.125),
      sol: `${poly} = ${a < 0 ? M : ''}(x ${p < 0 ? '+ ' + (-p) : p === 0 ? '' : M + ' ' + p})(x ${M} ${q}) has roots ${n(p)} and ${q}. ${between ? 'The solution lies between the roots' : 'The solution lies outside the roots'}.` };
  } });

  R({ id: 'ineq_abs_count', topic: 'ineq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(-5, 6), b = r.int(2, 8), strict = r.chance(0.5);
    let c = 0; for (let x = -100; x <= 100; x++) if (strict ? Math.abs(x - a) < b : Math.abs(x - a) <= b) c++;
    return { stem: `How many integers x satisfy |x ${a < 0 ? '+ ' + (-a) : a === 0 ? '' : M + ' ' + a}| ${strict ? '<' : '≤'} ${b}?`.replace('|x |', '|x|'),
      ans: V.int(c), brute: c, wrong: I([c + 1, c - 1, 2 * b, strict ? 2 * b + 1 : 2 * b - 1]),
      sol: `${M}${b} ${strict ? '<' : '≤'} x ${M} ${n(a)} ${strict ? '<' : '≤'} ${b}, so x runs from ${n(a - b + (strict ? 1 : 0))} to ${n(a + b - (strict ? 1 : 0))}: ${c} integers.` };
  } });

  R({ id: 'ineq_rational', topic: 'ineq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(-5, 5), b = r.int(-5, 5); if (a === b) return null;
    const op = r.pick(['≥', '>', '≤', '<']);
    const lo = Math.min(a, b), hi = Math.max(a, b);
    const numRoot = a, denRoot = b; // (x-a)/(x-b)
    const truth = x => { if (x === b) return null; const v = (x - a) / (x - b); return op === '≥' ? v >= 0 : op === '>' ? v > 0 : op === '≤' ? v <= 0 : v < 0; };
    const nonStrict = op === '≥' || op === '≤';
    const outside = op === '≥' || op === '>';
    const mkIv = (out, closedFn) => (out ? ivq([[-Infinity, lo, false, closedFn(lo)], [hi, Infinity, closedFn(hi), false]]) : ivq([[lo, hi, closedFn(lo), closedFn(hi)]]));
    const trueClosed = r => nonStrict && r === numRoot;
    const ans = mkIv(outside, trueClosed);
    const wrong = [mkIv(outside, () => nonStrict), mkIv(!outside, trueClosed), mkIv(outside, r => !trueClosed(r) && nonStrict), mkIv(outside, () => !nonStrict)];
    return { stem: `Solve (x ${a < 0 ? '+ ' + (-a) : a === 0 ? '' : M + ' ' + a})/(x ${b < 0 ? '+ ' + (-b) : b === 0 ? '' : M + ' ' + b}) ${op} 0.`.replace('(x )', 'x'), ans, wrong,
      verify: () => H.ivGrid(ans, truth, -20, 20, 0.125),
      sol: `The numerator is 0 at x = ${a}; the denominator is 0 at x = ${b} (never allowed). Check the sign on each side of ${lo} and ${hi}.` };
  } });

  R({ id: 'ineq_amgm_min', topic: 'ineq', diff: 3, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 6), b = r.int(1, 12), v = H.V.rad(2, a * b);
    let mn = Infinity; for (let x = 0.01; x < 60; x += 0.001) mn = Math.min(mn, a * x + b / x);
    return { stem: `For x > 0, find the minimum value of ${a === 1 ? '' : a}x + ${b}/x.`,
      ans: v, brute: mn, wrong: [V.int(a + b), V.int(2 * (a + b)), V.rad(1, a * b), V.rad(4, a * b)],
      sol: `By AM–GM, ${a === 1 ? '' : a}x + ${b}/x ≥ 2√(${a}·${b}) = ${v.canon}, with equality when ${a}x² = ${b}.` };
  } });

  R({ id: 'ineq_max_product', topic: 'ineq', diff: 3, types: ['mc', 'fill'], make(r) {
    const k = r.int(1, 4), S = r.pick([8, 12, 16, 20, 24, 6, 10]);
    let mx = -Infinity; for (let x = 0; x <= S; x += 0.0005) mx = Math.max(mx, x * (S - x) / k);
    const ans = F(S * S, 4 * k);
    return { stem: `Positive numbers x and y satisfy x + ${k === 1 ? '' : k}y = ${S}. Find the maximum value of xy.`,
      ans: V.q(ans.n, ans.d), brute: mx, wrong: [V.q(S * S, 4), V.q(S * S, 2 * k), V.q(S * S, 8 * k), V.int(S * k)],
      sol: `xy = ${k === 1 ? '' : '(1/' + k + ')·'}x·${k === 1 ? '' : k}y ≤ ${k === 1 ? '' : '(1/' + k + ')·'}((x + ${k === 1 ? '' : k}y)/2)² = ${ans.disp()}.` };
  } });

  R({ id: 'ineq_abs_sum_min', topic: 'ineq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(-6, 4), b = a + r.int(2, 9);
    let mn = Infinity; for (let x = -30; x <= 30; x += 0.25) mn = Math.min(mn, Math.abs(x - a) + Math.abs(x - b));
    return { stem: `Find the minimum value of |x ${a < 0 ? '+ ' + (-a) : a === 0 ? '' : M + ' ' + a}| + |x ${b < 0 ? '+ ' + (-b) : M + ' ' + b}| over all real x.`.replace('|x |', '|x|'),
      ans: V.int(b - a), brute: mn, wrong: I([b + a, b - a + 1, (b - a) / 2 | 0, Math.abs(a) + Math.abs(b)]),
      sol: `The sum of distances from x to ${a} and to ${b} is smallest when x is between them, and equals ${b} − (${n(a)}) = ${b - a}.` };
  } });

  R({ id: 'ineq_abs_sum_count', topic: 'ineq', diff: 3, types: ['mc', 'fill'], make(r) {
    const a = r.int(-4, 2), b = a + r.int(2, 6), c = (b - a) + r.int(1, 6);
    let cnt = 0; for (let x = -60; x <= 60; x++) if (Math.abs(x - a) + Math.abs(x - b) <= c) cnt++;
    return { stem: `How many integers x satisfy |x ${a < 0 ? '+ ' + (-a) : a === 0 ? '' : M + ' ' + a}| + |x ${M} ${b}| ≤ ${c}?`.replace('|x |', '|x|'),
      ans: V.int(cnt), brute: cnt, wrong: I([cnt + 1, cnt - 1, c, c + 1]),
      sol: `The solution set is the interval [${H.fmtDec((a + b - c) / 2)}, ${H.fmtDec((a + b + c) / 2)}]; count the integers in it: ${cnt}.` };
  } });

  R({ id: 'ineq_sum_integer_solutions', topic: 'ineq', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.int(-5, 1), q = p + r.int(3, 8);
    let s = 0; for (let x = -50; x <= 50; x++) if (x * x - (p + q) * x + p * q <= 0) s += x;
    return { stem: `Find the sum of all integers x that satisfy ${H.poly([1, -(p + q), p * q])} ≤ 0.`,
      ans: V.int(s), brute: s, wrong: I([s - q, s + q + 1, s - p, (p + q)]),
      sol: `The roots are ${n(p)} and ${q}, so ${n(p)} ≤ x ≤ ${q}. The sum of the integers from ${n(p)} to ${q} is ${n(s)}.` };
  } });

  R({ id: 'ineq_discriminant_k', topic: 'ineq', diff: 3, types: ['mc', 'fill'], make(r) {
    const c = r.int(3, 30);
    let cnt = 0; for (let k = -100; k <= 100; k++) if (k * k - 4 * c < 0) cnt++;
    return { stem: `For how many integer values of k is x² + kx + ${c} > 0 true for every real number x?`,
      ans: V.int(cnt), brute: cnt, wrong: I([cnt + 1, cnt - 1, cnt + 2, Math.floor(Math.sqrt(4 * c))]),
      sol: `We need the discriminant k² − ${4 * c} < 0, i.e. |k| < ${H.fmtDec(Math.sqrt(4 * c), 3)}. Count the integers k: ${cnt}.` };
  } });

  R({ id: 'ineq_system_count', topic: 'ineq', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 3), b = r.int(-6, 4), d = r.int(1, 3), e = r.int(0, 10), f = r.int(10, 30);
    let cnt = 0; for (let x = -100; x <= 100; x++) if (a * x + b > 0 && d * x + e < f) cnt++;
    if (cnt < 2 || cnt > 10) return null;
    return { stem: `How many integers x satisfy both ${a === 1 ? '' : a}x ${b < 0 ? M + ' ' + (-b) : '+ ' + b} > 0 and ${d === 1 ? '' : d}x + ${e} < ${f}?`.replace('+ 0 >', '>'),
      ans: V.int(cnt), brute: cnt, wrong: I([cnt + 1, cnt - 1, cnt + 2, cnt * 2]),
      sol: `First: x > ${H.fmtDec(-b / a, 3)}. Second: x < ${H.fmtDec((f - e) / d, 3)}. Count the integers in between: ${cnt}.` };
  } });

  R({ id: 'ineq_abs_equation', topic: 'ineq', diff: 3, types: ['mc', 'fill'], make(r) {
    const a = r.int(-4, 6), b = r.int(-6, 8); if (b - a === (a + b) / 3) return null;
    const s1 = b - a, s2 = F(a + b, 3);
    const sum = F(s1).add(s2);
    const ok = x => Math.abs(Math.abs(x - a) - Math.abs(2 * x - b)) < 1e-9;
    if (!ok(s1) || !ok(s2.val())) return null;
    return { stem: `Find the sum of all real solutions of |x ${a < 0 ? '+ ' + (-a) : a === 0 ? '' : M + ' ' + a}| = |2x ${b < 0 ? '+ ' + (-b) : b === 0 ? '' : M + ' ' + b}|.`.replace('|x |', '|x|').replace('|2x |', '|2x|'),
      ans: V.q(sum.n, sum.d), brute: s1 + s2.val(), wrong: [V.q(s1), V.q(s2.n, s2.d), V.q(F(s1).sub(s2).n, F(s1).sub(s2).d), V.q(F(s1).mul(s2).n, F(s1).mul(s2).d)],
      sol: `Either x ${M} ${n(a)} = 2x ${M} ${n(b)} ⇒ x = ${n(s1)}, or x ${M} ${n(a)} = ${M}(2x ${M} ${n(b)}) ⇒ x = ${s2.disp()}. The sum is ${sum.disp()}.` };
  } });

  // =============================== COMPLEX NUMBERS ===============================
  const cs = (a, b) => (b === 0 ? String(n(a)) : (a === 0 ? '' : n(a)) + (b < 0 ? ' ' + M + ' ' : (a === 0 ? '' : ' + ')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i').replace(/^− /, M);
  const csn = (a, b) => (a === 0 && b < 0 ? M + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'i' : cs(a, b));
  H.cstr = csn;

  R({ id: 'cx_modulus', topic: 'cplx', diff: 1, types: ['mc', 'fill'], make(r) {
    const t = r.pick([[3, 4], [5, 12], [8, 6], [1, 1], [2, 1], [1, 3], [2, 3], [6, 8], [4, 3], [12, 5], [1, 2]]);
    const a = t[0] * r.sign(), b = t[1] * r.sign();
    return { stem: `Find the modulus of the complex number z = ${csn(a, b)}.`,
      ans: V.rad(1, a * a + b * b), brute: Math.hypot(a, b), wrong: [V.int(a * a + b * b), V.int(Math.abs(a) + Math.abs(b)), V.rad(1, Math.abs(a * a - b * b) || 7), V.rad(1, a * a + b * b + 1)],
      sol: `|z| = √(a² + b²) = √(${a * a} + ${b * b}) = ${V.rad(1, a * a + b * b).canon}.` };
  } });

  R({ id: 'cx_product', topic: 'cplx', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-4, 5), b = r.nz(-4, 5), c = r.nz(-4, 5), d = r.nz(-4, 5);
    const re = a * c - b * d, im = a * d + b * c;
    return { stem: `Write (${csn(a, b)})(${csn(c, d)}) in the form x + yi.`,
      ans: V.cx(re, im), brute: re, wrong: [V.cx(a * c + b * d, a * d - b * c), V.cx(a * c - b * d, a * d - b * c), V.cx(a * c + b * d, a * d + b * c), V.cx(a * c, b * d)],
      sol: `(a + bi)(c + di) = (ac − bd) + (ad + bc)i = ${csn(re, im)}.` };
  } });

  R({ id: 'cx_quotient', topic: 'cplx', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.nz(-4, 4), q = r.nz(-4, 4), c = r.nz(-3, 3), d = r.nz(-3, 3);
    const A = p * c - q * d, B = p * d + q * c;
    return { stem: `Write (${csn(A, B)})/(${csn(c, d)}) in the form x + yi.`,
      ans: V.cx(p, q), brute: p, wrong: [V.cx(p, -q), V.cx(-p, q), V.cx(q, p), V.cx(p + 1, q)],
      sol: `Multiply top and bottom by the conjugate ${csn(c, -d)}: the denominator becomes ${c * c + d * d}, and the numerator becomes ${csn(A * c + B * d, B * c - A * d)}. Result: ${csn(p, q)}.` };
  } });

  R({ id: 'cx_quotient_modulus', topic: 'cplx', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.nz(-4, 4), q = r.nz(-4, 4), c = r.nz(-3, 3), d = r.nz(-3, 3);
    const A = p * c - q * d, B = p * d + q * c;
    return { stem: `Find the modulus of the complex number z = (${csn(A, B)})/(${csn(c, d)}).`,
      ans: V.rad(1, p * p + q * q), brute: Math.hypot(A, B) / Math.hypot(c, d), wrong: [V.rad(1, A * A + B * B), V.rad(1, c * c + d * d), V.int(Math.abs(p) + Math.abs(q)), V.rad(1, (A * A + B * B) + (c * c + d * d))],
      sol: `|z| = |${csn(A, B)}| / |${csn(c, d)}| = √${A * A + B * B} / √${c * c + d * d} = ${V.rad(1, p * p + q * q).canon}.` };
  } });

  R({ id: 'cx_powers_i', topic: 'cplx', diff: 1, types: ['mc', 'fill'], make(r) {
    const k = r.int(20, 2100); const tab = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const t = tab[k % 4];
    return { stem: `Find the value of i^{${k}}, where i² = ${M}1.`,
      ans: V.cx(t[0], t[1]), brute: k % 4, wrong: tab.filter((_, i) => i !== k % 4).map(x => V.cx(x[0], x[1])),
      sol: `The powers of i repeat with period 4 (1, i, ${M}1, ${M}i). ${k} = 4·${Math.floor(k / 4)} + ${k % 4}, so i^{${k}} = i^{${k % 4}} = ${csn(t[0], t[1])}.` };
  } });

  R({ id: 'cx_conj_prod', topic: 'cplx', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-6, 6), b = r.nz(-6, 6), kind = r.pick(['prod', 'sum', 'imconj']);
    const z = csn(a, b);
    if (kind === 'prod') return { stem: `If z = ${z}, find z · z̄ (z̄ is the conjugate of z).`, ans: V.int(a * a + b * b), brute: a * a + b * b, wrong: I([a * a - b * b, a + b, (a + b) ** 2, a * a + b * b + 2 * a * b]), sol: `z · z̄ = |z|² = ${a}² + ${b}² = ${a * a + b * b}.` };
    if (kind === 'sum') return { stem: `If z = ${z}, find z + z̄ (z̄ is the conjugate of z).`, ans: V.int(2 * a), brute: 2 * a, wrong: I([2 * b, 0, a + b, -2 * a]), sol: `z + z̄ = 2·Re(z) = ${2 * a}.` };
    return { stem: `If z = ${z}, what is the imaginary part of z̄ (the conjugate of z)?`, ans: V.int(-b), brute: -b, wrong: I([b, a, -a, b * b]), sol: `z̄ = ${csn(a, -b)}, so its imaginary part is ${n(-b)}.` };
  } });

  R({ id: 'cx_quadratic_roots', topic: 'cplx', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.nz(-4, 4), q = r.int(1, 5);
    return { stem: `The equation ${H.poly([1, -2 * p, p * p + q * q])} = 0 has two non-real roots. Find the root whose imaginary part is positive.`,
      ans: V.cx(p, q), brute: q, wrong: [V.cx(p, -q), V.cx(-p, q), V.cx(p * 2, q), V.cx(p, q * q)],
      sol: `x = (${n(2 * p)} ± √(${4 * p * p} − ${4 * (p * p + q * q)}))/2 = ${n(p)} ± ${q}i. The root with positive imaginary part is ${csn(p, q)}.` };
  } });

  R({ id: 'cx_power_1pi', topic: 'cplx', diff: 2, types: ['mc', 'fill'], make(r) {
    const sg = r.sign(), k = r.int(2, 9);
    let z = [1, 0]; for (let i = 0; i < k; i++) z = [z[0] - sg * z[1], z[0] * sg + z[1]];
    return { stem: `Compute (1 ${sg < 0 ? M : '+'} i)^{${k}} and write it in the form x + yi.`,
      ans: V.cx(z[0], z[1]), brute: z[0], wrong: [V.cx(z[1], z[0]), V.cx(-z[0], z[1]), V.cx(z[0], -z[1]), V.cx(z[0] * 2 || 2, z[1] * 2 || 2)],
      sol: `(1 ${sg < 0 ? M : '+'} i)² = ${sg < 0 ? M : ''}2i, so the power follows from repeated squaring: the result is ${csn(z[0], z[1])}.` };
  } });

  R({ id: 'cx_param_condition', topic: 'cplx', diff: 2, types: ['mc', 'fill'], make(r) {
    const c = r.int(1, 3), d = r.nz(-3, 3), t = r.nz(-3, 3), kind = r.pick(['imag', 'real']);
    let a, m;
    if (kind === 'imag') { a = c * t; m = d * t; } else { a = d * t; m = -c * t; }
    const ci = x => (x < 0 ? M : '+') + ' ' + (Math.abs(x) === 1 ? '' : Math.abs(x)) + 'i';
    const re = m * c - a * d, im = m * d + a * c;
    const okk = kind === 'imag' ? (re === 0 && im !== 0) : im === 0;
    return { stem: `The complex number (m ${ci(a)})(${c} ${ci(d)}) is ${kind === 'imag' ? 'purely imaginary (its real part is 0 and it is not 0)' : 'a real number'}, where m is real. Find m.`,
      ans: V.int(m), brute: okk ? m : NaN, wrong: I([-m, a, d, m + 1, c * t]),
      sol: kind === 'imag' ? `Real part: ${c}m − (${n(a)})(${n(d)}) = 0, so m = ${n(m)}.` : `Imaginary part: m·${n(d)} + ${n(a)}·${c} = 0, so m = ${n(m)}.` };
  } });

  R({ id: 'cx_max_distance', topic: 'cplx', diff: 3, types: ['mc', 'fill'], make(r) {
    const t = r.pick([[3, 4], [5, 12], [6, 8], [1, 1], [2, 2]]);
    const rr = r.int(1, 4), kind = r.pick(['max', 'min']);
    const d = Math.hypot(t[0], t[1]);
    const v = kind === 'max' ? V.rad(1, t[0] * t[0] + t[1] * t[1]) : V.rad(1, t[0] * t[0] + t[1] * t[1]);
    let ans;
    if (kind === 'max') ans = H.isSq(t[0] * t[0] + t[1] * t[1]) ? V.int(d + rr) : V.num(d + rr, V.rad(1, t[0] * t[0] + t[1] * t[1]).canon + '+' + rr);
    else { if (d <= rr) return null; ans = H.isSq(t[0] * t[0] + t[1] * t[1]) ? V.int(d - rr) : V.num(d - rr, V.rad(1, t[0] * t[0] + t[1] * t[1]).canon + '-' + rr); }
    return { stem: `Complex numbers z satisfy |z| = ${rr}. What is the ${kind === 'max' ? 'maximum' : 'minimum'} value of |z ${M} (${csn(t[0], t[1])})|?`,
      ans, brute: kind === 'max' ? d + rr : d - rr, wrong: [V.int(rr), V.int(Math.round(d)), V.num(d, H.fmtDec(d)), V.int(Math.round(d) + 2 * rr)],
      sol: `z lies on a circle of radius ${rr} about 0; the point ${csn(t[0], t[1])} is at distance ${H.fmtDec(d, 3)} from 0. So the ${kind} distance is ${kind === 'max' ? 'd + r' : 'd − r'}.` };
  } });
})();
