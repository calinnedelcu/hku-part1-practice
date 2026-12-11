/* gen3.js — generators: analytic geometry, functions */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, n = H.n, F = H.F, R = H.reg, M = H.MINUS, ivq = H.ivq;
  const I = arr => arr.map(x => V.int(x));
  const PI = Math.PI;
  const P3 = [[3, 4], [5, 12], [6, 8], [8, 15], [4, 3], [12, 5], [8, 6], [15, 8]];
  const asc = (a, b) => { let s = ''; if (a !== 0) s += a === 1 ? 'x' : a === -1 ? '-x' : a + 'x'; if (b !== 0) s += (b > 0 && s ? '+' : '') + b; return s || '0'; };
  const fnWrong = (ans, list) => list.filter(w => { let diff = 0; for (const x of [-3.3, -1.7, 0.4, 2.2, 4.9, 6.1]) { const a = ans.f(x), b = w.f(x); if (isFinite(a) && isFinite(b) && Math.abs(a - b) > 1e-6) diff++; } return diff >= 2; });
  const inner = q => q.canon.replace(/-/g, M);

  // =============================== ANALYTIC GEOMETRY ===============================
  R({ id: 'ageo_distance_pts', topic: 'ageo', diff: 1, types: ['mc', 'fill'], make(r) {
    const t = r.pick(P3.concat([[1, 1], [2, 1], [1, 3], [2, 2], [3, 1]])), x1 = r.int(-5, 5), y1 = r.int(-5, 5);
    const x2 = x1 + r.sign() * t[0], y2 = y1 + r.sign() * t[1], d2 = t[0] * t[0] + t[1] * t[1];
    return { stem: `Find the distance between the points ${H.pt(x1, y1)} and ${H.pt(x2, y2)}.`, ans: V.rad(1, d2), brute: Math.hypot(x2 - x1, y2 - y1),
      wrong: [V.int(t[0] + t[1]), V.int(d2), V.rad(1, Math.abs(t[0] * t[0] - t[1] * t[1]) || 3), V.rad(1, d2 + 1)],
      sol: `d = √((Δx)² + (Δy)²) = √(${t[0] * t[0]} + ${t[1] * t[1]}) = ${V.rad(1, d2).canon}.` };
  } });

  R({ id: 'ageo_midpoint_slope', topic: 'ageo', diff: 1, types: ['mc', 'fill'], make(r) {
    const x1 = r.int(-6, 6), y1 = r.int(-6, 6), x2 = r.int(-6, 6), y2 = r.int(-6, 6);
    if (x1 === x2 || y1 === y2) return null;
    if (r.chance(0.5)) {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      return { stem: `Find the midpoint of the segment joining ${H.pt(x1, y1)} and ${H.pt(x2, y2)}.`, ans: V.tuple([mx, my]), brute: true,
        wrong: [V.tuple([my, mx]), V.tuple([(x1 - x2) / 2, (y1 - y2) / 2]), V.tuple([x1 + x2, y1 + y2]), V.tuple([mx + 1, my])],
        sol: `Midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2) = (${H.fmtDec(mx)}, ${H.fmtDec(my)}).`.replace(/-/g, M) };
    }
    const sl = F(y2 - y1, x2 - x1);
    return { stem: `Find the slope of the line through ${H.pt(x1, y1)} and ${H.pt(x2, y2)}.`, ans: V.frOf(sl), brute: (y2 - y1) / (x2 - x1),
      wrong: [V.frOf(sl.mul(-1)), V.frOf(F(x2 - x1, y2 - y1)), V.frOf(F(y2 + y1, x2 + x1 || 1)), V.frOf(F(-(x2 - x1), y2 - y1))],
      sol: `slope = (y₂ − y₁)/(x₂ − x₁) = ${n(y2 - y1)}/${n(x2 - x1)} = ${sl.disp()}.` };
  } });

  R({ id: 'ageo_line_intercept', topic: 'ageo', diff: 1, types: ['mc', 'fill'], make(r) {
    const m = r.nz(-4, 5), b = r.int(-8, 8), x1 = r.int(-3, 2), x2 = x1 + r.int(1, 4), kind = r.pick(['yint', 'xint']);
    if (kind === 'xint' && b === 0) return null;
    const ans = kind === 'yint' ? V.int(b) : V.frOf(F(-b, m));
    return { stem: `A line passes through ${H.pt(x1, m * x1 + b)} and ${H.pt(x2, m * x2 + b)}. What is its ${kind === 'yint' ? 'y' : 'x'}-intercept?`,
      ans, brute: kind === 'yint' ? (m * x1 + b) - m * x1 : -b / m,
      wrong: kind === 'yint' ? I([m, -b, b + m, m * x1 + b]) : [V.frOf(F(b, m)), V.int(b), V.frOf(F(-m, b)), V.frOf(F(-b, m).mul(-2))],
      sol: `slope = ${n(m)}, so y = ${H.poly([m, b])}. ${kind === 'yint' ? 'At x = 0: y = ' + n(b) : 'At y = 0: x = ' + F(-b, m).disp()}.` };
  } });

  R({ id: 'ageo_point_line_dist', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const [a, b] = r.pick(P3.concat([[1, 1], [1, 2], [2, 1], [1, 3]])).map(v => v * r.pick([1, 1, -1]));
    const c = r.int(-9, 9), x0 = r.int(-5, 5), y0 = r.int(-5, 5);
    const num = a * x0 + b * y0 + c; if (num === 0) return null;
    const h2 = a * a + b * b, ans = V.radFr(Math.abs(num), h2, h2);
    const t = num / h2, fx = x0 - t * a, fy = y0 - t * b;
    return { stem: `Find the distance from the point ${H.pt(x0, y0)} to the line ${linePoly(a, b, c)} = 0.`, ans, brute: Math.hypot(x0 - fx, y0 - fy),
      wrong: [V.int(Math.abs(num)), V.rad(Math.abs(num), h2), V.radFr(Math.abs(a * x0 + b * y0 - c), h2, h2), V.radFr(Math.abs(num) + 1, h2, h2)],
      sol: `d = |ax₀ + by₀ + c|/√(a² + b²) = |${n(num)}|/√${h2} = ${ans.canon}.` };
  } });
  function linePoly(a, b, c) {
    let s = '';
    if (a !== 0) s += a === 1 ? 'x' : a === -1 ? M + 'x' : n(a) + 'x';
    if (b !== 0) s += (s ? (b < 0 ? ' ' + M + ' ' : ' + ') : (b < 0 ? M : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y';
    if (c !== 0) s += (c < 0 ? ' ' + M + ' ' : ' + ') + Math.abs(c);
    return s;
  }

  R({ id: 'ageo_parallel_perp', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const a1 = r.nz(-4, 5), b1 = r.nz(-4, 5), b2 = r.nz(-4, 5), kind = r.pick(['perp', 'par']);
    const k = kind === 'perp' ? F(-b1 * b2, a1) : F(a1 * b2, b1);
    if (k.val() === 0) return null;
    const m1 = -a1 / b1, m2 = -k.val() / b2;
    const okk = kind === 'perp' ? Math.abs(m1 * m2 + 1) < 1e-9 : Math.abs(m1 - m2) < 1e-9;
    const c1 = r.int(-6, 6), c2 = r.int(-6, 6);
    return { stem: `The lines ${linePoly(a1, b1, 0)} = ${n(c1)} and kx ${b2 < 0 ? M + ' ' + (-b2) : '+ ' + b2}y = ${n(c2)} are ${kind === 'perp' ? 'perpendicular' : 'parallel'}. Find k.`.replace('+ 1y', '+ y'),
      ans: V.frOf(k), brute: okk ? k.val() : NaN, wrong: [V.frOf(k.mul(-1)), V.frOf(F(b1 * b2, a1)), V.frOf(F(a1, b1 * b2 || 1)), V.frOf(F(-a1 * b2, b1))],
      sol: kind === 'perp' ? `Slopes are ${M}${a1}/${b1} and ${M}k/${b2}; perpendicular means the product is ${M}1, so k = ${k.disp()}.` : `Parallel lines have equal slopes: ${M}${a1}/${b1} = ${M}k/${b2}, so k = ${k.disp()}.` };
  } });

  R({ id: 'ageo_perp_line_intercept', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.nz(-4, 4), q = r.int(1, 4), b = r.int(-6, 6), x0 = r.int(-4, 4), y0 = r.int(-4, 4);
    const m = F(p, q); if (m.val() === 0) return null;
    const s = F(-m.d, m.n); const yi = F(y0).sub(s.mul(x0));
    const mm = m.n === 1 && m.d === 1 ? '' : m.n === -1 && m.d === 1 ? M : m.disp();
    return { stem: `A line passes through ${H.pt(x0, y0)} and is perpendicular to the line y = ${m.d === 1 ? (m.n === 1 ? '' : m.n === -1 ? M : n(m.n)) + 'x' : '(' + m.disp() + ')x'} ${b < 0 ? M + ' ' + (-b) : '+ ' + b}. Find its y-intercept.`.replace('+ 0', '').replace(' x ', ' x'),
      ans: V.q(yi.n, yi.d), brute: y0 - (-1 / m.val()) * x0, wrong: [V.q(F(y0).add(s.mul(x0)).n, F(y0).add(s.mul(x0)).d), V.q(F(y0).sub(m.mul(x0)).n, F(y0).sub(m.mul(x0)).d), V.int(y0), V.q(F(y0).add(m.mul(x0)).n, F(y0).add(m.mul(x0)).d)],
      sol: `The perpendicular slope is ${s.disp()}. Using y − ${n(y0)} = ${s.disp()}(x − ${n(x0)}), the y-intercept is ${yi.disp()}.` };
  } });

  R({ id: 'ageo_circle_center_radius', topic: 'ageo', diff: 1, types: ['mc', 'fill'], make(r) {
    const h = r.int(-5, 5), k = r.int(-5, 5), rr = r.int(2, 7);
    const D = -2 * h, E = -2 * k, Fc = h * h + k * k - rr * rr;
    const eq = 'x^{2} + y^{2} ' + (D < 0 ? M + ' ' + (-D) : D > 0 ? '+ ' + D : '').trim() + (D !== 0 ? 'x ' : '') + (E < 0 ? M + ' ' + (-E) : E > 0 ? '+ ' + E : '') + (E !== 0 ? 'y ' : '') + (Fc < 0 ? M + ' ' + (-Fc) : Fc > 0 ? '+ ' + Fc : '') + ' = 0';
    const ask = r.pick(['center', 'radius', 'area']);
    const stemEq = eq.replace(/\s+/g, ' ').replace(' =', ' =');
    if (ask === 'center') return { stem: `Find the centre of the circle ${stemEq}.`, ans: V.tuple([h, k]), brute: true, wrong: [V.tuple([-h, -k]), V.tuple([k, h]), V.tuple([D, E]), V.tuple([h + 1, k])].filter(w => !(w.vs[0] === h && w.vs[1] === k)), sol: `Complete the squares: (x ${M} ${n(h)})² + (y ${M} ${n(k)})² = ${rr * rr}. Centre ${H.pt(h, k)}.` };
    if (ask === 'radius') return { stem: `Find the radius of the circle ${stemEq}.`, ans: V.int(rr), brute: Math.sqrt(D * D / 4 + E * E / 4 - Fc), wrong: I([rr * rr, rr + 1, rr - 1, Math.abs(Fc)]), sol: `r² = h² + k² − F = ${h * h} + ${k * k} − (${n(Fc)}) = ${rr * rr}, so r = ${rr}.` };
    return { stem: `Find the area of the circle ${stemEq}.`, ans: V.pi(rr * rr), brute: PI * (D * D / 4 + E * E / 4 - Fc), wrong: [V.pi(rr), V.pi(2 * rr), V.pi(rr * rr * 2), V.pi(rr * rr + 1)], sol: `r² = ${rr * rr}, so the area is πr² = ${rr * rr}π.` };
  } });

  R({ id: 'ageo_tangent_k', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const rr = r.int(1, 6), pq = r.pick([[3, 4], [4, 3], [5, 12], [1, 1], [1, 2], [2, 1], [1, -1], [3, -4]]);
    const [p, q] = pq, h2 = p * p + q * q; const kv = rr * Math.sqrt(h2);
    const both = r.chance(0.65);
    const radic = V.rad(rr, h2);
    const expr = (linePoly(p, q, 0)) + ' = k';
    if (both) return { stem: `The line ${expr} is tangent to the circle x^{2} + y^{2} = ${rr * rr}. Find all possible values of k.`,
      ans: V.pm(kv, '±' + radic.canon), brute: Math.abs(kv) / Math.sqrt(h2) - rr + 0 === 0 || Math.abs(Math.abs(kv) / Math.sqrt(h2) - rr) < 1e-9 ? kv : NaN,
      wrong: [V.pm(kv + 1, '±' + H.fmtDec(kv + 1)), V.pm(rr, '±' + rr), V.pm(rr * h2, '±' + rr * h2), V.pm(rr * (Math.abs(p) + Math.abs(q)), '±' + rr * (Math.abs(p) + Math.abs(q)))],
      sol: `The distance from the centre (0, 0) to the line equals the radius: |k|/√${h2} = ${rr}, so k = ±${radic.canon}.` };
    return { stem: `The line ${expr} is tangent to the circle x^{2} + y^{2} = ${rr * rr}. If k > 0, find k.`, ans: radic, brute: Math.abs(Math.abs(kv) / Math.sqrt(h2) - rr) < 1e-9 ? kv : NaN,
      wrong: [V.int(rr), V.int(rr * h2), V.rad(1, h2), V.rad(rr, h2 + 1)],
      sol: `|k|/√${h2} = ${rr}, so |k| = ${radic.canon}; with k > 0, k = ${radic.canon}.` };
  } });

  R({ id: 'ageo_circle_relation', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const t = r.pick([[3, 4], [6, 8], [5, 12], [4, 3], [8, 6]]), m = r.int(1, 2);
    const dx = t[0], dy = t[1]; const d = Math.hypot(dx, dy);
    const kinds = ['ext', 'tangExt', 'two', 'tangInt', 'inside'], kind = r.pick(kinds);
    let r1, r2;
    if (kind === 'ext') { r1 = r.int(1, Math.floor(d / 2)); r2 = r.int(1, Math.max(1, Math.ceil(d - r1) - 1)); if (r1 + r2 >= d) return null; }
    else if (kind === 'tangExt') { r1 = r.int(1, d - 1); r2 = d - r1; }
    else if (kind === 'two') { r1 = r.int(2, 10); r2 = r.int(2, 10); if (!(Math.abs(r1 - r2) < d && d < r1 + r2)) return null; }
    else if (kind === 'tangInt') { r1 = r.int(2, 10); r2 = r1 + d; if (r.chance(0.5)) { const t2 = r1; r1 = r2; r2 = t2; } }
    else { r1 = r.int(d + 2, d + 8); r2 = r.int(1, r1 - d - 1); }
    const pts = Math.abs(d - (r1 + r2)) < 1e-9 || Math.abs(d - Math.abs(r1 - r2)) < 1e-9 ? 1 : (d > r1 + r2 || d < Math.abs(r1 - r2)) ? 0 : 2;
    const cx2 = dx, cy2 = dy;
    return { stem: `Circle C₁ has centre (0, 0) and radius ${r1}. Circle C₂ has centre ${H.pt(cx2, cy2)} and radius ${r2}. How many points do the two circles have in common?`,
      ans: V.int(pts), brute: pts, wrong: I([0, 1, 2, 3, 4].filter(v => v !== pts)),
      sol: `The distance between the centres is √(${dx * dx} + ${dy * dy}) = ${d}. Compare with r₁ + r₂ = ${r1 + r2} and |r₁ − r₂| = ${Math.abs(r1 - r2)}: the circles have ${pts} common point${pts === 1 ? '' : 's'}.` };
  } });

  R({ id: 'ageo_circle_min_dist', topic: 'ageo', diff: 3, types: ['mc', 'fill'], make(r) {
    const t = r.pick([[3, 4], [6, 8], [5, 12], [8, 6], [9, 12]]), d = Math.hypot(t[0], t[1]);
    const r1 = r.int(1, 4), r2 = r.int(1, 4); if (r1 + r2 >= d) return null;
    const kind = r.pick(['min', 'max']);
    const ans = kind === 'min' ? d - r1 - r2 : d + r1 + r2;
    return { stem: `P is any point on the circle x^{2} + y^{2} = ${r1 * r1} and Q is any point on the circle (x ${M} ${t[0]})^{2} + (y ${M} ${t[1]})^{2} = ${r2 * r2}. What is the ${kind === 'min' ? 'minimum' : 'maximum'} possible length of PQ?`,
      ans: V.int(ans), brute: kind === 'min' ? Math.hypot(t[0], t[1]) - r1 - r2 : Math.hypot(t[0], t[1]) + r1 + r2, wrong: I([kind === 'min' ? d + r1 + r2 : d - r1 - r2, d, d - Math.abs(r1 - r2), ans + 1, d + r1 - r2]),
      sol: `The centres (0, 0) and (${t[0]}, ${t[1]}) are ${d} apart. The ${kind === 'min' ? 'closest' : 'farthest'} points lie on the line of centres: ${kind === 'min' ? `${d} − ${r1} − ${r2}` : `${d} + ${r1} + ${r2}`} = ${ans}.` };
  } });

  R({ id: 'ageo_lines_intersection', topic: 'ageo', diff: 1, types: ['mc', 'fill'], make(r) {
    const x = r.int(-5, 6), y = r.int(-5, 6), a1 = r.nz(-3, 4), b1 = r.nz(-3, 4), a2 = r.nz(-3, 4), b2 = r.nz(-3, 4);
    if (a1 * b2 - a2 * b1 === 0) return null;
    const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y, D = a1 * b2 - a2 * b1;
    const bx = (c1 * b2 - c2 * b1) / D, by = (a1 * c2 - a2 * c1) / D;
    return { stem: `Find the point of intersection of the lines ${linePoly(a1, b1, 0)} = ${n(c1)} and ${linePoly(a2, b2, 0)} = ${n(c2)}.`, ans: V.tuple([x, y]), brute: (Math.abs(bx - x) < 1e-9 && Math.abs(by - y) < 1e-9) ? true : NaN,
      wrong: [V.tuple([y, x]), V.tuple([-x, y]), V.tuple([x, -y]), V.tuple([x + 1, y - 1])].filter(w => !(w.vs[0] === x && w.vs[1] === y)),
      sol: `Solve the two equations simultaneously (elimination): x = ${n(x)}, y = ${n(y)}.` };
  } });

  R({ id: 'ageo_triangle_area', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const pts = [0, 1, 2].map(() => [r.int(-4, 6), r.int(-4, 6)]);
    const [A, B, C] = pts; const cross = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    if (cross === 0) return null;
    const ab = Math.hypot(B[0] - A[0], B[1] - A[1]), bc = Math.hypot(C[0] - B[0], C[1] - B[1]), ca = Math.hypot(A[0] - C[0], A[1] - C[1]), s = (ab + bc + ca) / 2;
    const heron = Math.sqrt(Math.max(0, s * (s - ab) * (s - bc) * (s - ca)));
    return { stem: `Find the area of the triangle with vertices A${H.pt(A[0], A[1])}, B${H.pt(B[0], B[1])} and C${H.pt(C[0], C[1])}.`, ans: V.q(Math.abs(cross), 2), brute: heron,
      wrong: [V.q(Math.abs(cross), 1), V.q(Math.abs(cross) + 1, 2), V.q(Math.abs(cross) - 1, 2), V.q(Math.abs(cross) + 2, 2)],
      sol: `Area = ½|(x_B − x_A)(y_C − y_A) − (y_B − y_A)(x_C − x_A)| = ½·${Math.abs(cross)} = ${V.q(Math.abs(cross), 2).canon}.` };
  } });

  R({ id: 'ageo_reflection', topic: 'ageo', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-6, 6), b = r.nz(-6, 6); if (a === b || a === -b) return null;
    const lines = [['the x-axis', [a, -b]], ['the y-axis', [-a, b]], ['the line y = x', [b, a]], ['the line y = ' + M + 'x', [-b, -a]], ['the origin', [-a, -b]]];
    const [nm, res] = r.pick(lines);
    const all = lines.map(l => l[1]);
    return { stem: `Find the reflection of the point ${H.pt(a, b)} in ${nm}.`, ans: V.tuple(res), brute: true, wrong: all.filter(v => v[0] !== res[0] || v[1] !== res[1]).map(v => V.tuple(v)),
      sol: `Reflection in ${nm} sends (x, y) to ${H.pt(res[0], res[1])}.` };
  } });

  R({ id: 'ageo_chord_length', topic: 'ageo', diff: 3, types: ['mc', 'fill'], make(r) {
    const rr = r.int(3, 8), c = r.int(1, 5 * rr - 1); if (25 * rr * rr - c * c <= 0) return null;
    const ans = V.radFr(2, 25 * rr * rr - c * c, 5);
    const d = c / 5; // brute: intersection points
    const xm = 3 * c / 25, ym = 4 * c / 25, half = Math.sqrt(rr * rr - d * d);
    return { stem: `The line 3x + 4y = ${c} intersects the circle x^{2} + y^{2} = ${rr * rr} at two points. Find the length of the chord.`, ans, brute: 2 * half,
      wrong: [V.int(2 * rr), V.radFr(2, rr * rr - c * c, 5), V.radFr(1, 25 * rr * rr - c * c, 5), V.radFr(2, rr * rr - 1, 1)],
      sol: `The distance from the centre to the line is ${c}/5. Half-chord = √(${rr * rr} − (${c}/5)²), so the chord length is 2√(${rr * rr} − ${c * c}/25) = ${ans.canon}.` };
  } });

  R({ id: 'ageo_ellipse', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const ab = r.pick([[5, 3], [5, 4], [13, 5], [10, 6], [10, 8], [17, 8], [13, 12], [15, 9], [25, 7], [20, 12]]);
    const [a, b] = ab, c = Math.sqrt(a * a - b * b), kind = r.pick(['c', 'e', 'focal', 'major']);
    const ell = `x^{2}/${a * a} + y^{2}/${b * b} = 1`;
    const ans = kind === 'c' ? V.int(c) : kind === 'e' ? V.frOf(F(c, a)) : kind === 'focal' ? V.int(2 * c) : V.int(2 * a);
    const txt = { c: 'the distance from the centre to each focus', e: 'the eccentricity', focal: 'the distance between the two foci', major: 'the length of the major axis' }[kind];
    return { stem: `For the ellipse ${ell}, find ${txt}.`, ans, brute: kind === 'c' ? Math.sqrt(a * a - b * b) : kind === 'e' ? Math.sqrt(a * a - b * b) / a : kind === 'focal' ? 2 * Math.sqrt(a * a - b * b) : 2 * a,
      wrong: kind === 'e' ? [V.frOf(F(c, b)), V.frOf(F(b, a)), V.frOf(F(a, c)), V.frOf(F(c, a * a))] : I([a, b, a + b, a * a - b * b, 2 * a, 2 * c + 1, c + 1]),
      sol: `a² = ${a * a}, b² = ${b * b}, so c = √(a² − b²) = ${c}. ${kind === 'c' ? 'c = ' + c : kind === 'e' ? 'e = c/a = ' + F(c, a).disp() : kind === 'focal' ? '2c = ' + 2 * c : '2a = ' + 2 * a}.` };
  } });

  R({ id: 'ageo_line_circle_count', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const pq = r.pick([[3, 4], [4, 3], [5, 12], [6, 8]]), rr = r.int(1, 6), kind = r.pick(['two', 'one', 'zero']);
    const h = Math.hypot(pq[0], pq[1]);
    let s;
    if (kind === 'one') s = rr * h; else if (kind === 'two') s = Math.floor(rr * h) - r.int(1, 3); else s = Math.ceil(rr * h) + r.int(1, 3);
    s = Math.round(s); const d = Math.abs(s) / h; const cnt = Math.abs(d - rr) < 1e-9 ? 1 : d < rr ? 2 : 0;
    return { stem: `How many points of intersection do the line ${linePoly(pq[0], pq[1], 0)} = ${s} and the circle x^{2} + y^{2} = ${rr * rr} have?`, ans: V.int(cnt), brute: cnt, wrong: I([0, 1, 2, 3].filter(v => v !== cnt)),
      sol: `The distance from the centre to the line is ${s}/${h} = ${H.fmtDec(d, 3)}; compare with r = ${rr}: ${cnt} intersection point${cnt === 1 ? '' : 's'}.` };
  } });

  R({ id: 'ageo_parabola', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.int(1, 5), kind = r.pick(['focus', 'directrix', 'dist']), axis = r.pick(['y', 'x']);
    const eq = axis === 'y' ? `y^{2} = ${4 * p}x` : `x^{2} = ${4 * p}y`;
    if (kind === 'focus') return { stem: `Find the focus of the parabola ${eq}.`, ans: V.tuple(axis === 'y' ? [p, 0] : [0, p]), brute: true, wrong: [V.tuple(axis === 'y' ? [0, p] : [p, 0]), V.tuple(axis === 'y' ? [-p, 0] : [0, -p]), V.tuple(axis === 'y' ? [2 * p, 0] : [0, 2 * p])],
      sol: `For ${axis}² = 4p${axis === 'y' ? 'x' : 'y'}, the focus is at distance p = ${p} from the vertex along the axis.`.replace('y² = 4px', 'y² = 4px') };
    if (kind === 'directrix') return { stem: `The directrix of the parabola ${eq} is the line ${axis === 'y' ? 'x' : 'y'} = c. Find c.`, ans: V.int(-p), brute: -p, wrong: I([p, 2 * p, -2 * p, 4 * p]), sol: `The directrix is ${axis === 'y' ? 'x' : 'y'} = ${M}p = ${M}${p}.` };
    return { stem: `Find the distance from the focus of the parabola ${eq} to its directrix.`, ans: V.int(2 * p), brute: 2 * p, wrong: I([p, 4 * p, p / 2 | 0 || 3, 2 * p + 1]), sol: `The focus is p = ${p} from the vertex and the directrix is also p from it, on the other side: distance 2p = ${2 * p}.` };
  } });

  R({ id: 'ageo_vectors', topic: 'ageo', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = [r.nz(-4, 5), r.nz(-4, 5)], b = [r.nz(-4, 5), r.nz(-4, 5)], kind = r.pick(['dot', 'mag', 'perp']);
    const vec = v => '(' + n(v[0]) + ', ' + n(v[1]) + ')';
    if (kind === 'dot') return { stem: `Let a = ${vec(a)} and b = ${vec(b)}. Find the dot product a · b.`, ans: V.int(a[0] * b[0] + a[1] * b[1]), brute: a[0] * b[0] + a[1] * b[1], wrong: I([a[0] * b[1] - a[1] * b[0], a[0] + b[0] + a[1] + b[1], a[0] * b[0] - a[1] * b[1], (a[0] * b[0]) * (a[1] * b[1])]), sol: `a · b = ${a[0]}·${n(b[0])} + ${n(a[1])}·${n(b[1])} = ${a[0] * b[0] + a[1] * b[1]}.`.replace(/-/g, M) };
    if (kind === 'mag') { const s = [a[0] + b[0], a[1] + b[1]]; return { stem: `Let a = ${vec(a)} and b = ${vec(b)}. Find |a + b|.`, ans: V.rad(1, s[0] * s[0] + s[1] * s[1]), brute: Math.hypot(s[0], s[1]), wrong: [V.int(Math.abs(s[0]) + Math.abs(s[1])), V.rad(1, a[0] * a[0] + a[1] * a[1] + b[0] * b[0] + b[1] * b[1]), V.rad(1, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + 0.0 || 7), V.int(s[0] * s[0] + s[1] * s[1])], sol: `a + b = ${vec(s)}, so |a + b| = √(${s[0] * s[0]} + ${s[1] * s[1]}) = ${V.rad(1, s[0] * s[0] + s[1] * s[1]).canon}.` }; }
    // perpendicular: a=(a0,a1), b=(k, b1): a.b=0 -> k = -a1*b1/a0
    const k = F(-a[1] * b[1], a[0]);
    return { stem: `Let a = ${vec(a)} and b = (k, ${n(b[1])}). The vectors are perpendicular. Find k.`, ans: V.frOf(k), brute: (a[0] * k.val() + a[1] * b[1]) === 0 || Math.abs(a[0] * k.val() + a[1] * b[1]) < 1e-9 ? k.val() : NaN,
      wrong: [V.frOf(k.mul(-1)), V.frOf(F(a[1] * b[1], a[0])), V.frOf(F(a[0] * b[1], a[1])), V.frOf(F(-a[0], a[1] * b[1]))], sol: `a · b = ${n(a[0])}k + ${n(a[1])}·${n(b[1])} = 0, so k = ${k.disp()}.` };
  } });

  // =============================== FUNCTIONS ===============================
  R({ id: 'func_inverse_value', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-3, 4), b = r.int(-5, 5), c = r.nz(-2, 3), d = r.int(-5, 5);
    if (a * d - b * c === 0) return null;
    const x0 = r.int(-6, 8); if (c * x0 + d === 0) return null;
    const t = (a * x0 + b) / (c * x0 + d); if (!Number.isInteger(t) || x0 === t) return null;
    let found = NaN; for (let x = -60; x <= 60; x++) if (c * x + d !== 0 && (a * x + b) / (c * x + d) === t) { found = x; break; }
    return { stem: `Let f(x) = (${H.poly([a, b])})/(${H.poly([c, d])}) and let f⁻¹ denote its inverse function. Find f⁻¹(${n(t)}).`, ans: V.int(x0), brute: found,
      wrong: I([t, -x0, x0 + 1, (b - d * t) / (t * c - a) === x0 ? x0 + 2 : Math.round((b - d * t) / (t * c - a)) + 1]), sol: `Solve f(x) = ${n(t)}: ${a}x + ${b} = ${n(t)}(${H.poly([c, d])}) gives x = ${n(x0)}. Hence f⁻¹(${n(t)}) = ${n(x0)}.` };
  } });

  R({ id: 'func_inverse_formula', topic: 'func', diff: 2, types: ['fill', 'mc'], make(r) {
    const a = r.int(1, 3), b = r.int(-5, 5), c = r.pick([1, 1, -1, 2]), d = r.int(-4, 4);
    if (a * d - b * c === 0) return null;
    const ans = V.fn(x => (d * x - b) / (-c * x + a), `(${asc(d, -b)})/(${asc(-c, a)})`);
    const w = fnWrong(ans, [V.fn(x => (d * x + b) / (-c * x + a), `(${asc(d, b)})/(${asc(-c, a)})`), V.fn(x => (d * x - b) / (c * x - a), `(${asc(d, -b)})/(${asc(c, -a)})`), V.fn(x => (a * x - b) / (-c * x + d), `(${asc(a, -b)})/(${asc(-c, d)})`), V.fn(x => (-d * x + b) / (c * x + a), `(${asc(-d, b)})/(${asc(c, a)})`), V.fn(x => (c * x + d) / (a * x + b), `(${asc(c, d)})/(${asc(a, b)})`)]);
    return { stem: `Find the inverse function f⁻¹(x) of f(x) = (${H.poly([a, b])})/(${H.poly([c, d])}).`, ans, wrong: w, brute: true,
      sol: `Swap x and y: x = (${asc(a, b)})/(${asc(c, d)}) (with y as the new unknown) and solve for y. Result: f⁻¹(x) = (${asc(d, -b)})/(${asc(-c, a)}).`.replace(/-/g, M) };
  } });

  R({ id: 'func_domain', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(-3, 4), b = a + r.int(1, 4) * r.sign();
    const kind = r.pick(['sqrt_frac', 'ln', 'sqrt_rev', 'sqrt_sq', 'frac_sq']);
    let ans, wrong, ex, truth, canon;
    const sg = v => (v < 0 ? '+ ' + (-v) : v === 0 ? '' : M + ' ' + v);
    const sgf = v => (v < 0 ? ` + ${-v}` : v === 0 ? '' : ` ${M} ${v}`);
    const X = v => 'x' + sgf(v);
    if (kind === 'sqrt_frac') {
      ex = `√(${X(a)}) + 1/(${X(b)})`; if (b > a) { ans = ivq([[a, b, true, false], [b, Infinity, false, false]]); canon = `x ≥ ${a} and x ≠ ${b}`; } else { ans = ivq([[a, Infinity, true, false]]); canon = `x ≥ ${a}`; }
      truth = x => { if (x === b) return false; return x - a >= 0; };
      wrong = [ivq([[a, Infinity, true, false]]), ivq([[a, Infinity, false, false]]), ivq([[b, Infinity, false, false]]), ivq([[a, b, true, true], [b, Infinity, true, false]])];
      if (b < a) wrong = [ivq([[a, Infinity, false, false]]), ivq([[-Infinity, a, false, true]]), ivq([[b, Infinity, false, false]]), ivq([[a, Infinity, true, false]]).k && ivq([[b, Infinity, true, false]])];
    } else if (kind === 'ln') {
      ex = `ln(${X(a)})`; ans = ivq([[a, Infinity, false, false]]); canon = `x > ${a}`; truth = x => x - a > 0;
      wrong = [ivq([[a, Infinity, true, false]]), ivq([[-Infinity, a, false, false]]), ivq([[-a, Infinity, false, false]]), ivq([[0, Infinity, false, false]])];
    } else if (kind === 'sqrt_rev') {
      ex = `√(${a} ${M} x)`; ans = ivq([[-Infinity, a, false, true]]); canon = `x ≤ ${a}`; truth = x => a - x >= 0;
      wrong = [ivq([[-Infinity, a, false, false]]), ivq([[a, Infinity, true, false]]), ivq([[-Infinity, -a, false, true]]), ivq([[a, Infinity, false, false]])];
    } else if (kind === 'sqrt_sq') {
      const c = r.int(1, 6); ex = `√(x^{2} ${M} ${c * c})`; ans = ivq([[-Infinity, -c, false, true], [c, Infinity, true, false]]); canon = `x ≤ ${-c} or x ≥ ${c}`; truth = x => x * x - c * c >= 0;
      wrong = [ivq([[-c, c, true, true]]), ivq([[c, Infinity, true, false]]), ivq([[-Infinity, -c, false, false], [c, Infinity, false, false]]), ivq([[-c, c, false, false]])];
    } else {
      const c = r.int(1, 6); ex = `1/(x^{2} ${M} ${c * c})`; ans = ivq([[-Infinity, -c, false, false], [-c, c, false, false], [c, Infinity, false, false]]); canon = `x ≠ ${-c} and x ≠ ${c}`; truth = x => x * x - c * c !== 0;
      wrong = [ivq([[c, Infinity, false, false]]), ivq([[-Infinity, -c, false, false], [c, Infinity, false, false]]), ivq([[-c, c, false, false]]), ivq([[-Infinity, c, false, false], [c, Infinity, false, false]])];
    }
    wrong = wrong.filter(w => w && w.ivs);
    const ansC = Object.assign({}, ans, { canon });
    const wrongC = wrong.map(w => Object.assign({}, w, { canon: w.canon }));
    return { stem: `Find the domain of f(x) = ${ex}.`, ans: ansC, wrong: wrongC, verify: () => H.ivGrid(ans, truth, -15, 15, 0.125) && H.parseIV(canon) && H.ivKey(H.parseIV(canon)) === H.ivKey(ans.ivs),
      sol: `Conditions: ${{ sqrt_frac: 'the radicand must be ≥ 0 and the denominator must not be 0', ln: 'the argument of ln must be positive', sqrt_rev: 'the radicand must be ≥ 0', sqrt_sq: 'the radicand x² − c² must be ≥ 0, so x is outside the roots', frac_sq: 'the denominator x² − c² must not be 0' }[kind]}. Answer: ${canon.replace(/-/g, M)}.` };
  } });

  R({ id: 'func_vertex', topic: 'func', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.pick([1, 1, 1, 2, -1, -2, 3]), h = r.int(-5, 6), k = r.int(-8, 8), b = -2 * a * h, c = a * h * h + k;
    const kind = r.pick(['vertex', 'axis', 'extreme']);
    const poly = H.poly([a, b, c]);
    if (kind === 'vertex') return { stem: `Find the vertex of the parabola y = ${poly}.`, ans: V.tuple([h, k]), brute: -b / (2 * a), wrong: [V.tuple([-h, k]), V.tuple([h, -k]), V.tuple([k, h]), V.tuple([-h, -k])].filter(w => !(w.vs[0] === h && w.vs[1] === k)), sol: `x = −b/(2a) = ${n(h)}; y = ${n(k)}. Vertex ${H.pt(h, k)}.` };
    if (kind === 'axis') return { stem: `The axis of symmetry of y = ${poly} is the line x = c. Find c.`, ans: V.int(h), brute: -b / (2 * a), wrong: I([-h, k, b, 2 * h]), sol: `c = −b/(2a) = ${n(h)}.` };
    return { stem: `Find the ${a > 0 ? 'minimum' : 'maximum'} value of y = ${poly}.`, ans: V.int(k), brute: c - b * b / (4 * a), wrong: I([h, -k, c, k + 1]), sol: `The vertex is ${H.pt(h, k)}, so the ${a > 0 ? 'minimum' : 'maximum'} is ${n(k)}.` };
  } });

  R({ id: 'func_roots', topic: 'func', diff: 1, types: ['mc', 'fill'], make(r) {
    const p = r.int(-6, 7), q = r.int(-6, 7), a = r.pick([1, 1, 2, -1]), kind = r.pick(['roots', 'sum', 'prod', 'larger']);
    if (p === q) return null;
    const lo = Math.min(p, q), hi = Math.max(p, q);
    const poly = H.poly([a, -a * (p + q), a * p * q]);
    const d = a * a * (p + q) ** 2 - 4 * a * a * p * q;
    const rt = [(a * (p + q) + Math.sqrt(d)) / (2 * a), (a * (p + q) - Math.sqrt(d)) / (2 * a)];
    if (kind === 'roots') return { stem: `Find all real solutions of ${poly} = 0.`, ans: V.set([lo, hi], lo + ', ' + hi), brute: Math.abs(Math.min(...rt) - lo) + Math.abs(Math.max(...rt) - hi), wrong: [V.set([-lo, -hi], -hi + ', ' + -lo), V.set([lo, -hi], lo + ', ' + -hi), V.set([lo + 1, hi], lo + 1 + ', ' + hi), V.set([-lo, hi], -lo + ', ' + hi)].filter(w => Math.abs(w.vs[0] - lo) + Math.abs(w.vs[1] - hi) > 0 && !(w.vs.includes(lo) && w.vs.includes(hi))), sol: `Factor: ${a === 1 ? '' : a === -1 ? M : a}(x ${M} ${n(p)})(x ${M} ${n(q)}) = 0, so x = ${n(lo)} or x = ${n(hi)}.` };
    if (kind === 'sum') return { stem: `Find the sum of the roots of ${poly} = 0.`, ans: V.int(p + q), brute: rt[0] + rt[1], wrong: I([-(p + q), p * q, a * (p + q), (p + q) + 1]), sol: `Sum of roots = −b/a = ${n(p + q)}.` };
    if (kind === 'prod') return { stem: `Find the product of the roots of ${poly} = 0.`, ans: V.int(p * q), brute: rt[0] * rt[1], wrong: I([-(p * q), p + q, a * p * q, p * q + 1]), sol: `Product of roots = c/a = ${n(p * q)}.` };
    return { stem: `Find the larger root of ${poly} = 0.`, ans: V.int(hi), brute: Math.max(...rt), wrong: I([lo, -hi, hi + 1, p + q]), sol: `The roots are ${n(lo)} and ${n(hi)}.` };
  } });

  R({ id: 'func_double_root_k', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const m = r.int(1, 7), pos = r.chance(0.35);
    if (pos) return { stem: `The equation x^{2} + kx + ${m * m} = 0 has exactly one real solution, and k > 0. Find k.`, ans: V.int(2 * m), brute: Math.sqrt(4 * m * m), wrong: I([m, 4 * m, m * m, -2 * m]), sol: `The discriminant k² − ${4 * m * m} = 0, so k = ${2 * m} (k > 0).` };
    return { stem: `The equation x^{2} + kx + ${m * m} = 0 has exactly one real solution. Find all possible values of k.`, ans: V.pm(2 * m), brute: Math.sqrt(4 * m * m), wrong: [V.pm(m, '±' + m), V.pm(4 * m, '±' + 4 * m), V.pm(m * m, '±' + m * m), V.int(2 * m)], sol: `The discriminant k² − ${4 * m * m} = 0, so k = ±${2 * m}.` };
  } });

  R({ id: 'func_three_points', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-3, 3), b = r.int(-5, 5), c = r.int(-6, 6), f = x => a * x * x + b * x + c, kind = r.pick(['a', 'y3', 'sum']);
    const stem = `A quadratic function y = ax² + bx + c passes through the points (0, ${n(f(0))}), (1, ${n(f(1))}) and (2, ${n(f(2))}).`;
    if (kind === 'a') return { stem: stem + ' Find a.', ans: V.int(a), brute: (f(2) - 2 * f(1) + f(0)) / 2, wrong: I([-a, b, f(2) - f(1), a + 1]), sol: `c = ${n(f(0))}; then a + b = ${n(f(1) - f(0))} and 4a + 2b = ${n(f(2) - f(0))}, so 2a = ${n(f(2) - 2 * f(1) + f(0))} and a = ${n(a)}.` };
    if (kind === 'y3') return { stem: stem + ' Find the value of y when x = 3.', ans: V.int(f(3)), brute: 3 * f(2) - 3 * f(1) + f(0), wrong: I([f(2) + (f(2) - f(1)), f(3) + a, f(3) - a, f(2) * 3 - f(1) * 2]), sol: `Solve for a, b, c: a = ${n(a)}, b = ${n(b)}, c = ${n(c)}. Then y(3) = ${n(f(3))}.` };
    return { stem: stem.replace(/\(1, [^)]*\) and /, '(1, ' + n(f(1)) + ') and ') + ' Find a + b + c.', ans: V.int(f(1)), brute: a + b + c, wrong: I([f(2), f(0), a + b, f(1) + 1]), sol: `a + b + c = y(1) = ${n(f(1))}.` };
  } });

  R({ id: 'func_log_eval', topic: 'func', diff: 1, types: ['mc', 'fill'], make(r) {
    const b = r.pick([2, 3, 5, 10]), kind = r.pick(['sum', 'diff', 'base']);
    if (kind === 'sum') { const p = r.int(1, 3), q = r.int(1, 3); const x = Math.pow(b, p), y = Math.pow(b, q) * r.pick([1, 1, 1]); return { stem: `Evaluate log_{${b}} ${x} + log_{${b}} ${y}.`, ans: V.int(p + q), brute: Math.log(x) / Math.log(b) + Math.log(y) / Math.log(b), wrong: I([p * q, x + y, p + q + 1, p + q - 1]), sol: `log_{${b}} ${x} = ${p} and log_{${b}} ${y} = ${q}; the sum is ${p + q}.` }; }
    if (kind === 'diff') { const p = r.int(3, 6), q = r.int(1, 2), m = r.int(2, 3), x = m * Math.pow(b, p), y = m * Math.pow(b, q); return { stem: `Evaluate log_{${b}} ${x} ${M} log_{${b}} ${y}.`, ans: V.int(p - q), brute: Math.log(x / y) / Math.log(b), wrong: I([p + q, x / y, p - q + 1, p]), sol: `log_{${b}} ${x} − log_{${b}} ${y} = log_{${b}}(${x}/${y}) = log_{${b}} ${x / y} = ${p - q}.` }; }
    const p = r.int(1, 3), q = r.int(1, 5); if (p === q) return null; const base = Math.pow(b, p), arg = Math.pow(b, q);
    return { stem: `Evaluate log_{${base}} ${arg}.`, ans: V.q(q, p), brute: Math.log(arg) / Math.log(base), wrong: [V.q(p, q), V.int(q - p), V.int(q), V.q(q + 1, p)], sol: `log_{${b}^{${p}}} ${b}^{${q}} = ${q}/${p} = ${F(q, p).disp()}.`.replace('^{1}', '') };
  } });

  // precompute valid (b, k, p, x) for log equations
  const LOGEQ = [];
  for (const b of [2, 3, 5]) for (let k = 1; k <= 4; k++) for (let p = 1; p <= 12; p++) { const t = Math.pow(b, k) + p * p, x = Math.round(Math.sqrt(t)); if (x * x === t && x > p) LOGEQ.push([b, k, p, x]); }
  R({ id: 'func_log_equation', topic: 'func', diff: 3, types: ['mc', 'fill'], make(r) {
    const [b, k, p, x] = r.pick(LOGEQ);
    return { stem: `Solve log_{${b}}(x ${M} ${p}) + log_{${b}}(x + ${p}) = ${k}.`, ans: V.int(x), brute: (() => { let lo = p + 1e-9, hi = 1000; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; const g = (Math.log(mid - p) + Math.log(mid + p)) / Math.log(b) - k; if (g < 0) lo = mid; else hi = mid; } return lo; })(), wrong: I([-x, x + 1, Math.pow(b, k), p, Math.round(Math.sqrt(Math.pow(b, k) - p * p) || 7) ]).filter(w => w.v !== x),
      sol: `Combine: log_{${b}}(x² − ${p * p}) = ${k}, so x² − ${p * p} = ${Math.pow(b, k)}, x² = ${x * x}. Need x > ${p}, so x = ${x}.` };
  } });

  R({ id: 'func_exp_equation', topic: 'func', diff: 1, types: ['mc', 'fill'], make(r) {
    const base = r.pick([2, 3, 5]), p = r.int(1, 4), q = r.int(-3, 3), x = r.int(-2, 4), rhs = p * x + q;
    if (rhs < 0 || rhs > 6) return null;
    return { stem: `Solve ${base}^{${p === 1 ? '' : p}x ${q < 0 ? M + ' ' + (-q) : '+ ' + q}} = ${Math.pow(base, rhs)}.`.replace('+ 0', '').replace(' }', '}'), ans: V.int(x), brute: (rhs - q) / p,
      wrong: I([x + 1, x - 1, rhs, -x, (rhs + q) / p | 0]), sol: `${Math.pow(base, rhs)} = ${base}^{${rhs}}, so ${p}x ${q < 0 ? M : '+'} ${Math.abs(q)} = ${rhs}, giving x = ${n(x)}.` };
  } });

  R({ id: 'func_exp_quadratic', topic: 'func', diff: 3, types: ['mc', 'fill'], make(r) {
    const s = r.int(0, 3), t = r.int(0, 3); if (s >= t) return null;
    const S = Math.pow(2, s) + Math.pow(2, t), P = Math.pow(2, s + t);
    return { stem: `Find all real solutions of 4^{x} ${M} ${S}·2^{x} + ${P} = 0.`, ans: V.set([s, t], s + ', ' + t), brute: true, wrong: [V.set([2 ** s, 2 ** t], 2 ** s + ', ' + 2 ** t), V.set([s + 1, t], s + 1 + ', ' + t), V.set([s, t + 1], s + ', ' + (t + 1)), V.set([-s, -t], -s + ', ' + -t)].filter(w => w && !(w.vs.includes(s) && w.vs.includes(t))),
      sol: `Let u = 2^{x}: u² − ${S}u + ${P} = 0, so u = ${2 ** s} or u = ${2 ** t}. Hence x = ${s} or x = ${t}.` };
  } });

  R({ id: 'func_asymptote', topic: 'func', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-4, 5), b = r.int(-5, 5), c = r.nz(-3, 4), d = r.int(-6, 6), kind = r.pick(['vert', 'horiz']);
    if (a * d - b * c === 0) return null;
    const ans = kind === 'vert' ? V.frOf(F(-d, c)) : V.frOf(F(a, c));
    return { stem: `The graph of y = (${H.poly([a, b])})/(${H.poly([c, d])}) has a ${kind === 'vert' ? 'vertical' : 'horizontal'} asymptote ${kind === 'vert' ? 'x' : 'y'} = ${kind === 'vert' ? 'p' : 'q'}. Find ${kind === 'vert' ? 'p' : 'q'}.`.replace('+ 0', ''), ans,
      brute: kind === 'vert' ? -d / c : (a * 1e7 + b) / (c * 1e7 + d), wrong: kind === 'vert' ? [V.frOf(F(d, c)), V.frOf(F(-b, a)), V.frOf(F(-c, d || 1)), V.frOf(F(a, c))] : [V.frOf(F(-a, c)), V.frOf(F(b, d || 1)), V.frOf(F(c, a)), V.frOf(F(-d, c))],
      sol: kind === 'vert' ? `The denominator vanishes at x = ${F(-d, c).disp()}.` : `As x → ±∞, y → ${n(a)}/${n(c)} = ${F(a, c).disp()}.` };
  } });

  const cubic = (p, q, r, s) => x => p * x * x * x + q * x * x + r * x + s;
  const cubicTxt = (p, q, r, s) => H.poly([p, q, r, s]);
  R({ id: 'func_derivative_value', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.nz(-3, 4), q = r.int(-4, 5), rr = r.int(-5, 6), s = r.int(-6, 6), x0 = r.int(-3, 4);
    const f = cubic(p, q, rr, s), h = 1e-5, ans = 3 * p * x0 * x0 + 2 * q * x0 + rr;
    return { stem: `Let f(x) = ${cubicTxt(p, q, rr, s)}. Find f′(${n(x0)}).`, ans: V.int(ans), brute: (f(x0 + h) - f(x0 - h)) / (2 * h), wrong: I([f(x0), 3 * p * x0 * x0 + 2 * q * x0, ans + rr, 3 * p * x0 * x0 + q * x0 + rr, ans - 1]),
      sol: `f′(x) = ${H.poly([3 * p, 2 * q, rr])}. At x = ${n(x0)}: ${n(ans)}.` };
  } });

  R({ id: 'func_tangent_intercept', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.int(1, 3), q = r.int(-4, 4), rr = r.int(-5, 5), s = r.int(-6, 6), a = r.int(-2, 3), f = cubic(p, q, rr, s), h = 1e-5;
    const fp = 3 * p * a * a + 2 * q * a + rr, ans = f(a) - a * fp;
    const m = (f(a + h) - f(a - h)) / (2 * h);
    return { stem: `Let f(x) = ${cubicTxt(p, q, rr, s)}. The tangent line to the graph at x = ${n(a)} crosses the y-axis at the point (0, c). Find c.`, ans: V.int(ans), brute: f(a) - a * m, wrong: I([f(a), fp, f(a) + a * fp, s, ans + 1]),
      sol: `f(${n(a)}) = ${n(f(a))} and f′(${n(a)}) = ${n(fp)}. The tangent is y = ${n(f(a))} + ${n(fp)}(x ${M} ${n(a)}); at x = 0 this gives ${n(ans)}.` };
  } });

  R({ id: 'func_extrema', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.int(-3, 1), q = p + r.int(1, 4);
    if ((p + q) % 2 !== 0) return null;
    const A = -3 * (p + q) / 2, B = 3 * p * q, C = r.int(-4, 5), f = cubic(1, A, B, C);
    const kind = r.pick(['max', 'min', 'maxx', 'sumx']);
    const fp = x => (f(x + 1e-6) - f(x - 1e-6)) / 2e-6;
    // numeric: find sign changes of f'
    const ex = []; for (let x = -10; x < 10; x += 0.001) { const a1 = fp(x), a2 = fp(x + 0.001); if (a1 > 0 && a2 <= 0) ex.push({ t: 'max', x: x + 0.0005 }); if (a1 < 0 && a2 >= 0) ex.push({ t: 'min', x: x + 0.0005 }); }
    const mx = ex.find(e => e.t === 'max'), mn = ex.find(e => e.t === 'min');
    const stem = `Let f(x) = ${cubicTxt(1, A, B, C)}.`;
    if (kind === 'max') return { stem: stem + ' Find the local maximum value of f.', ans: V.int(f(p)), brute: f(Math.round(mx.x)), wrong: I([f(q), f(p) + 1, -f(p), p]), sol: `f′(x) = ${H.poly([3, 2 * A, B])} = 3(x ${M} ${n(p)})(x ${M} ${n(q)}). f′ changes from + to − at x = ${n(p)}, so the local maximum value is f(${n(p)}) = ${n(f(p))}.` };
    if (kind === 'min') return { stem: stem + ' Find the local minimum value of f.', ans: V.int(f(q)), brute: f(Math.round(mn.x)), wrong: I([f(p), f(q) + 1, -f(q), q]), sol: `f′(x) = 3(x ${M} ${n(p)})(x ${M} ${n(q)}). f′ changes from − to + at x = ${n(q)}, so the local minimum value is f(${n(q)}) = ${n(f(q))}.` };
    if (kind === 'maxx') return { stem: stem + ' At what value of x does f have a local maximum?', ans: V.int(p), brute: Math.round(mx.x), wrong: I([q, -p, p + q, p + 1]), sol: `f′(x) = 3(x ${M} ${n(p)})(x ${M} ${n(q)}); the sign of f′ goes + , −, + so the local maximum is at the smaller root x = ${n(p)}.` };
    return { stem: stem + ' The function is decreasing exactly on an interval (a, b). Find a + b.', ans: V.int(p + q), brute: Math.round(mx.x) + Math.round(mn.x), wrong: I([q - p, p * q, -(p + q), p + q + 1]), sol: `f′(x) < 0 exactly between the roots ${n(p)} and ${n(q)}, so a + b = ${n(p + q)}.` };
  } });

  R({ id: 'func_quadratic_interval', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.pick([1, 1, -1, 2, -2]), h = r.int(-3, 4), k = r.int(-5, 5), lo = r.int(-5, 2), hi = lo + r.int(3, 7), kind = r.pick(['max', 'min']);
    const f = x => a * (x - h) * (x - h) + k; const poly = H.poly([a, -2 * a * h, a * h * h + k]);
    let mx = -Infinity, mn = Infinity; for (let x = lo; x <= hi + 1e-9; x += 0.01) { mx = Math.max(mx, f(x)); mn = Math.min(mn, f(x)); }
    const ans = kind === 'max' ? Math.max(f(lo), f(hi), (h >= lo && h <= hi && a < 0) ? f(h) : -Infinity) : Math.min(f(lo), f(hi), (h >= lo && h <= hi && a > 0) ? f(h) : Infinity);
    return { stem: `Find the ${kind === 'max' ? 'maximum' : 'minimum'} value of f(x) = ${poly} on the interval [${n(lo)}, ${n(hi)}].`, ans: V.int(ans), brute: kind === 'max' ? mx : mn, wrong: I([f(lo), f(hi), k, f(h) === ans ? ans + 3 : f(h), kind === 'max' ? mn : mx]),
      sol: `The vertex is at x = ${n(h)} with value ${n(k)}. Compare f at the endpoints (${n(f(lo))} and ${n(f(hi))}) and at the vertex if it lies inside [${n(lo)}, ${n(hi)}]: the ${kind} is ${n(ans)}.` };
  } });

  R({ id: 'func_composite', topic: 'func', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.nz(-3, 4), b = r.int(-5, 5), c = r.nz(-2, 3), d = r.int(-5, 5), t = r.int(-3, 4), kind = r.pick(['fg', 'gf']);
    const f = x => a * x + b, g = x => c * x * x + d;
    const ans = kind === 'fg' ? f(g(t)) : g(f(t));
    return { stem: `Let f(x) = ${H.poly([a, b])} and g(x) = ${H.poly([c, 0, d])}. Find ${kind === 'fg' ? 'f(g(' + n(t) + '))' : 'g(f(' + n(t) + '))'}.`, ans: V.int(ans), brute: kind === 'fg' ? f(g(t)) : g(f(t)), wrong: I([kind === 'fg' ? g(f(t)) : f(g(t)), f(t) * g(t), f(t) + g(t), ans + 1]),
      sol: kind === 'fg' ? `g(${n(t)}) = ${n(g(t))}, then f(${n(g(t))}) = ${n(ans)}.` : `f(${n(t)}) = ${n(f(t))}, then g(${n(f(t))}) = ${n(ans)}.` };
  } });

  R({ id: 'func_abs_roots_count', topic: 'func', diff: 3, types: ['mc', 'fill'], make(r) {
    const c = r.int(1, 6), k = r.pick([-1, 0, 1, 2, 3, c, c + 2, c * 2 - 1, c - 1].filter(v => v >= 0));
    const sols = new Set(); [c + k, c - k].forEach(v => { if (v > 0) { sols.add(+Math.sqrt(v).toFixed(9)); sols.add(-(+Math.sqrt(v).toFixed(9))); } else if (v === 0) sols.add(0); });
    const cnt = sols.size;
    return { stem: `How many real solutions does the equation |x² ${M} ${c}| = ${k} have?`, ans: V.int(cnt), brute: cnt, wrong: I([0, 1, 2, 3, 4].filter(v => v !== cnt)),
      sol: `x² − ${c} = ${k} or x² − ${c} = ${M}${k}, i.e. x² = ${c + k} or x² = ${c - k}. Count the real x: ${cnt}.` };
  } });

  R({ id: 'func_shift_substitution', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 3), p = r.int(1, 3), q = r.int(-4, 4), c = r.int(2, 7);
    // f(x + a) = p x^2 + q x   => f(c) with x = c - a
    const x = c - a, ans = p * x * x + q * x;
    return { stem: `A function f satisfies f(x + ${a}) = ${H.poly([p, q, 0])} for all real x. Find f(${c}).`, ans: V.int(ans), brute: p * (c - a) ** 2 + q * (c - a), wrong: I([p * c * c + q * c, p * (c + a) ** 2 + q * (c + a), ans + 1, ans - p]),
      sol: `Put x + ${a} = ${c}, i.e. x = ${x}: f(${c}) = ${p}·${x}² + ${n(q)}·${x} = ${n(ans)}.` };
  } });

  R({ id: 'func_power_function', topic: 'func', diff: 2, types: ['mc', 'fill'], make(r) {
    const [pp, qq] = r.pick([[1, 2], [3, 2], [1, 3], [2, 3], [3, 1], [2, 1], [-1, 1], [-1, 2], [-2, 1]]), m = r.int(2, 3), k = r.int(2, 5); if (k === m) return null;
    const x0 = Math.pow(m, qq), y0 = F(m).pow(Math.abs(pp)); const y0f = pp > 0 ? y0 : F(1).div(y0);
    const x1 = Math.pow(k, qq), ans = pp > 0 ? F(k).pow(pp) : F(1).div(F(k).pow(-pp));
    return { stem: `The graph of the power function f(x) = x^{a} passes through the point (${x0}, ${y0f.disp()}). Find f(${x1}).`, ans: V.frOf(ans), brute: Math.pow(x1, Math.log(y0f.val()) / Math.log(x0)), wrong: [V.frOf(F(x1).mul(y0f)), V.frOf(F(1).div(ans)), V.int(x1 + 1), V.frOf(ans.mul(2))],
      sol: `From ${y0f.disp()} = ${x0}^{a} we get a = ${F(pp, qq).disp()}. So f(${x1}) = ${x1}^{${F(pp, qq).disp()}} = ${ans.disp()}.` };
  } });

  R({ id: 'func_odd_even_value', topic: 'func', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 5), v = r.nz(-8, 9), odd = r.chance(0.6), w = r.int(1, 3);
    if (odd) return { stem: `f is an odd function defined on all real numbers, and f(${a}) = ${n(v)}. Find f(${M}${a}) + ${w}f(0).`, ans: V.int(-v), brute: -v, wrong: I([v, 0, v + w, -v + w, w * v]), sol: `An odd function satisfies f(−x) = −f(x) and f(0) = 0. So f(−${a}) + ${w}f(0) = ${n(-v)} + 0 = ${n(-v)}.` };
    return { stem: `f is an even function defined on all real numbers, and f(${a}) = ${n(v)}. Find f(${M}${a}) ${M} ${w}f(${a}).`, ans: V.int(v - w * v), brute: v - w * v, wrong: I([-v - w * v, 0, v + w * v, v, w * v]), sol: `An even function satisfies f(−x) = f(x), so f(−${a}) = ${n(v)}. The value is ${n(v)} − ${w}·${n(v)} = ${n(v - w * v)}.` };
  } });
})();
