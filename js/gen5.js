/* gen5.js — generators: solid geometry, polygons / plane geometry */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, n = H.n, F = H.F, R = H.reg, M = H.MINUS;
  const I = arr => arr.map(x => V.int(x));
  const PI = Math.PI, rad = d => d * PI / 180;
  const P3 = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20]];

  // =============================== SOLID GEOMETRY ===============================
  R({ id: 'solid_cube_diagonal', topic: 'solid', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = r.int(2, 9), kind = r.pick(['space', 'face', 'edgefrom']);
    if (kind === 'space') return { stem: `A cube has edge length ${a}. What is the length of its space diagonal (joining opposite vertices)?`, ans: V.rad(a, 3), brute: Math.hypot(a, a, a), wrong: [V.rad(a, 2), V.int(3 * a), V.rad(1, 3 * a), V.rad(a, 6)], sol: `d = √(a² + a² + a²) = a√3 = ${V.rad(a, 3).canon}.` };
    if (kind === 'face') return { stem: `A cube has edge length ${a}. What is the length of a diagonal of one of its faces?`, ans: V.rad(a, 2), brute: Math.hypot(a, a), wrong: [V.rad(a, 3), V.int(2 * a), V.rad(1, 2 * a), V.rad(a, 5)], sol: `d = √(a² + a²) = a√2 = ${V.rad(a, 2).canon}.` };
    return { stem: `The space diagonal of a cube has length ${V.rad(a, 3).canon}. What is the edge length of the cube?`, ans: V.int(a), brute: Math.hypot(a, a, a) / Math.sqrt(3), wrong: I([a * 3, a + 1, a * 2, a - 1]), sol: `space diagonal = a√3, so a = ${a}.` };
  } });

  R({ id: 'solid_volume_area', topic: 'solid', diff: 1, types: ['mc', 'fill'], make(r) {
    const kind = r.pick(['cyl_v', 'cone_v', 'sph_v', 'sph_s', 'cyl_lat', 'cone_lat']), rr = r.int(2, 9), h = r.int(2, 10);
    switch (kind) {
      case 'cyl_v': return { stem: `A cylinder has radius ${rr} and height ${h}. Find its volume.`, ans: V.pi(rr * rr * h), brute: PI * rr * rr * h, wrong: [V.pi(rr * rr * h, 3), V.pi(2 * rr * h), V.pi(rr * h * h), V.pi(2 * rr * rr * h)], sol: `V = πr²h = π·${rr * rr}·${h} = ${V.pi(rr * rr * h).canon}.` };
      case 'cone_v': return { stem: `A cone has base radius ${rr} and height ${h}. Find its volume.`, ans: V.pi(rr * rr * h, 3), brute: PI * rr * rr * h / 3, wrong: [V.pi(rr * rr * h), V.pi(rr * rr * h, 2), V.pi(rr * h, 3), V.pi(4 * rr * rr * h, 3)], sol: `V = (1/3)πr²h = ${V.pi(rr * rr * h, 3).canon}.` };
      case 'sph_v': return { stem: `A sphere has radius ${rr}. Find its volume.`, ans: V.pi(4 * rr ** 3, 3), brute: 4 / 3 * PI * rr ** 3, wrong: [V.pi(4 * rr * rr), V.pi(rr ** 3, 3), V.pi(4 * rr ** 3), V.pi(2 * rr ** 3, 3)], sol: `V = (4/3)πr³ = ${V.pi(4 * rr ** 3, 3).canon}.` };
      case 'sph_s': return { stem: `A sphere has radius ${rr}. Find its surface area.`, ans: V.pi(4 * rr * rr), brute: 4 * PI * rr * rr, wrong: [V.pi(4 * rr ** 3, 3), V.pi(rr * rr), V.pi(2 * rr * rr), V.pi(4 * rr)], sol: `S = 4πr² = ${V.pi(4 * rr * rr).canon}.` };
      case 'cyl_lat': return { stem: `A cylinder has radius ${rr} and height ${h}. Find its lateral (curved) surface area.`, ans: V.pi(2 * rr * h), brute: 2 * PI * rr * h, wrong: [V.pi(rr * rr * h), V.pi(2 * rr * h + 2 * rr * rr), V.pi(rr * h), V.pi(2 * rr * rr)], sol: `Lateral area = 2πrh = ${V.pi(2 * rr * h).canon}.` };
      default: { const t = r.pick(P3), R0 = t[0], hh = t[1], l = t[2]; return { stem: `A cone has base radius ${R0} and height ${hh}. Find its lateral surface area.`, ans: V.pi(R0 * l), brute: PI * R0 * Math.hypot(R0, hh), wrong: [V.pi(R0 * hh), V.pi(R0 * R0), V.pi(R0 * R0 + R0 * l), V.pi(2 * R0 * l)], sol: `Slant height l = √(${R0}² + ${hh}²) = ${l}. Lateral area = πrl = ${V.pi(R0 * l).canon}.` }; }
    }
  } });

  R({ id: 'solid_cuboid_diagonal', topic: 'solid', diff: 2, types: ['mc', 'fill'], make(r) {
    const q = r.pick([[1, 2, 2], [2, 3, 6], [4, 4, 7], [2, 6, 9], [1, 4, 8], [6, 6, 7], [2, 4, 4], [3, 4, 12], [5, 6, 2]]);
    const [a, b, c] = r.shuffle(q), s = a * a + b * b + c * c;
    return { stem: `A rectangular box has dimensions ${a} × ${b} × ${c}. What is the length of its space diagonal?`, ans: V.rad(1, s), brute: Math.hypot(a, b, c), wrong: [V.int(a + b + c), V.int(s), V.rad(1, a * a + b * b), V.rad(1, s + 1)], sol: `d = √(${a}² + ${b}² + ${c}²) = √${s} = ${V.rad(1, s).canon}.` };
  } });

  R({ id: 'solid_cube_sphere', topic: 'solid', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.pick([2, 4, 6, 8, 10, 12]), kind = r.pick(['insV', 'insS', 'circR', 'circS']);
    if (kind === 'insV') return { stem: `A sphere is inscribed in a cube of edge length ${a} (it touches all six faces). Find the volume of the sphere.`, ans: V.pi(4 * (a / 2) ** 3, 3), brute: 4 / 3 * PI * (a / 2) ** 3, wrong: [V.pi(4 * a ** 3, 3), V.pi(a ** 3, 6) && V.pi(a ** 3, 3), V.pi(4 * (a / 2) ** 2), V.pi(2 * (a / 2) ** 3, 3)], sol: `r = a/2 = ${a / 2}. V = (4/3)πr³ = ${V.pi(4 * (a / 2) ** 3, 3).canon}.` };
    if (kind === 'insS') return { stem: `A sphere is inscribed in a cube of edge length ${a} (it touches all six faces). Find the surface area of the sphere.`, ans: V.pi(a * a), brute: 4 * PI * (a / 2) ** 2, wrong: [V.pi(4 * a * a), V.pi(a * a, 3), V.pi(2 * a * a), V.pi(a * a, 4)], sol: `r = ${a / 2}. S = 4πr² = ${V.pi(a * a).canon}.` };
    if (kind === 'circR') return { stem: `A sphere passes through all eight vertices of a cube of edge length ${a}. Find the radius of the sphere.`, ans: V.radFr(a, 3, 2), brute: Math.hypot(a, a, a) / 2, wrong: [V.int(a / 2), V.radFr(a, 2, 2), V.rad(a, 3), V.int(a)], sol: `The diameter is the space diagonal a√3, so r = a√3/2 = ${V.radFr(a, 3, 2).canon}.` };
    return { stem: `A sphere passes through all eight vertices of a cube of edge length ${a}. Find the surface area of the sphere.`, ans: V.pi(3 * a * a), brute: 4 * PI * (Math.hypot(a, a, a) / 2) ** 2, wrong: [V.pi(a * a), V.pi(4 * a * a), V.pi(2 * a * a), V.pi(3 * a * a, 4)], sol: `r² = 3a²/4, so S = 4πr² = 3πa² = ${V.pi(3 * a * a).canon}.` };
  } });

  R({ id: 'solid_pyramid', topic: 'solid', diff: 2, types: ['mc', 'fill'], make(r) {
    const t = r.pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [4, 3, 5]]), half = t[0], h = t[1], l = t[2], a = 2 * half;
    const kind = r.pick(['vol', 'slant', 'lat']);
    if (kind === 'vol') return { stem: `A right square pyramid has a square base of side ${a} and height ${h}. Find its volume.`, ans: V.q(a * a * h, 3), brute: a * a * h / 3, wrong: [V.q(a * a * h, 1), V.q(a * h, 3), V.q(a * a * h, 2), V.q(a * a * l, 3)], sol: `V = (1/3)·base·height = (1/3)·${a * a}·${h} = ${V.q(a * a * h, 3).canon}.` };
    if (kind === 'slant') return { stem: `A right square pyramid has a square base of side ${a} and height ${h}. Find the slant height (the height of a triangular face).`, ans: V.int(l), brute: Math.hypot(half, h), wrong: I([Math.round(Math.hypot(a, h)), h + half, l + 1, l - 1]), sol: `Slant height = √(h² + (a/2)²) = √(${h * h} + ${half * half}) = ${l}.` };
    return { stem: `A right square pyramid has a square base of side ${a} and height ${h}. Find its total lateral area (the four triangular faces).`, ans: V.int(2 * a * l), brute: 4 * 0.5 * a * Math.hypot(half, h), wrong: I([a * l, a * a + 2 * a * l, 4 * a * l, 2 * a * h]), sol: `Each face has area ½·${a}·${l}; four faces: ${2 * a * l}.` };
  } });

  R({ id: 'solid_cube_skew', topic: 'solid', diff: 3, types: ['mc', 'fill'], make(r) {
    const v = []; for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) for (let z = 0; z < 2; z++) v.push([x, y, z]);
    const e = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) if (Math.abs(v[i][0] - v[j][0]) + Math.abs(v[i][1] - v[j][1]) + Math.abs(v[i][2] - v[j][2]) === 1) e.push([i, j]);
    const dir = ed => v[ed[1]].map((c, k) => c - v[ed[0]][k]);
    let skew = 0, par = 0, inter = 0;
    for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) { const share = e[i].some(p => e[j].includes(p)); const d1 = dir(e[i]), d2 = dir(e[j]); const parallel = d1.every((c, k) => c === d2[k]); if (share) inter++; else if (parallel) par++; else skew++; }
    const kind = r.pick(['skew', 'par', 'inter']);
    const val = { skew, par, inter }[kind];
    const txt = { skew: 'skew (neither parallel nor intersecting, even when extended)', par: 'parallel', inter: 'sharing a vertex' }[kind];
    return { stem: `A cube has 12 edges. How many unordered pairs of distinct edges are ${txt}?`, ans: V.int(val), brute: val, wrong: I([skew, par, inter, 66, 12, 36].filter(x => x !== val).slice(0, 5)), sol: `Total pairs C(12, 2) = 66. Pairs sharing a vertex: ${inter} (8 vertices × C(3, 2)); parallel pairs: ${par} (3 directions × C(4, 2)); skew pairs: 66 − ${inter} − ${par} = ${skew}.` };
  } });

  R({ id: 'solid_painted_cube', topic: 'solid', diff: 3, types: ['mc', 'fill'], make(r) {
    const a = r.int(3, 7), kind = r.pick([0, 1, 2, 3]);
    let c = 0; for (let x = 0; x < a; x++) for (let y = 0; y < a; y++) for (let z = 0; z < a; z++) { const k = [x, y, z].filter(t => t === 0 || t === a - 1).length; if (k === kind) c++; }
    const formula = [(a - 2) ** 3, 6 * (a - 2) ** 2, 12 * (a - 2), 8][kind];
    if (c !== formula) return null;
    return { stem: `A cube of edge ${a} is painted red on its whole outer surface and then cut into ${a * a * a} unit cubes. How many unit cubes have exactly ${kind} painted face${kind === 1 ? '' : 's'}?`, ans: V.int(c), brute: c, wrong: I([(a - 2) ** 3, 6 * (a - 2) ** 2, 12 * (a - 2), 8, a * a * a - (a - 2) ** 3].filter(x => x !== c).slice(0, 4)), sol: `${['Inside cubes', 'Face cubes', 'Edge cubes', 'Corner cubes'][kind]}: ${['(a−2)³', '6(a−2)²', '12(a−2)', '8'][kind]} = ${c}.` };
  } });

  R({ id: 'solid_melt_recast', topic: 'solid', diff: 2, types: ['mc', 'fill'], make(r) {
    const k = r.int(2, 5), s = r.int(1, 4), Rr = k * s;
    return { stem: `A solid metal sphere of radius ${Rr} is melted and recast into smaller solid spheres, each of radius ${s}. How many small spheres can be made (assume no metal is lost)?`, ans: V.int(k ** 3), brute: (4 / 3 * PI * Rr ** 3) / (4 / 3 * PI * s ** 3), wrong: I([k, k * k, k ** 3 - 1, Rr * Rr / (s * s) | 0, 3 * k]).filter(w => w.v !== k ** 3), sol: `Volume scales with the cube of the radius: (${Rr}/${s})³ = ${k ** 3}.` };
  } });

  R({ id: 'solid_similar_ratio', topic: 'solid', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(1, 4), b = a + r.int(1, 3); if (H.gcd(a, b) !== 1) return null;
    const kind = r.pick(['volume', 'area']);
    if (kind === 'area') return { stem: `Two similar solids have volumes in the ratio ${a ** 3} : ${b ** 3}. What is the ratio of their surface areas, as a fraction (smaller/larger)?`, ans: V.fr(a * a, b * b), brute: (a ** 3 / b ** 3) ** (2 / 3), wrong: [V.fr(a, b), V.fr(a ** 3, b ** 3), V.fr(a * a * a, b * b), V.fr(b * b, a * a)], sol: `The volume ratio is the cube of the length ratio: length ratio ${a}:${b}. Areas are in the square of that ratio: ${a * a}/${b * b}.` };
    return { stem: `Two similar solids have surface areas in the ratio ${a * a} : ${b * b}. What is the ratio of their volumes, as a fraction (smaller/larger)?`, ans: V.fr(a ** 3, b ** 3), brute: (a * a / (b * b)) ** 1.5, wrong: [V.fr(a * a, b * b), V.fr(a, b), V.fr(a ** 4, b ** 4), V.fr(a ** 3, b * b)], sol: `The length ratio is ${a}:${b}; volumes are in the cube of that ratio: ${a ** 3}/${b ** 3}.` };
  } });

  R({ id: 'solid_cone_unrolled', topic: 'solid', diff: 3, types: ['mc', 'fill'], make(r) {
    const Rr = r.pick([6, 9, 12, 15, 18, 24]), th = r.pick([60, 90, 120, 180, 240, 270]), base = Rr * th / 360;
    if (!Number.isInteger(base)) return null;
    const h2 = Rr * Rr - base * base; if (h2 <= 0) return null;
    return { stem: `A sector of a circle with radius ${Rr} and central angle ${th}° is rolled up to form the lateral surface of a cone. What is the height of the cone?`, ans: V.rad(1, h2), brute: Math.sqrt(Rr * Rr - (2 * PI * Rr * th / 360 / (2 * PI)) ** 2), wrong: [V.int(base), V.rad(1, Rr * Rr + base * base), V.int(Rr), V.rad(1, h2 + 1)],
      sol: `The arc length ${H.fmtDec(2 * Rr * th / 360)}π becomes the base circumference, so the base radius is ${base}. Height = √(${Rr}² − ${base}²) = √${h2} = ${V.rad(1, h2).canon}.` };
  } });

  R({ id: 'solid_tetrahedron', topic: 'solid', diff: 3, types: ['mc', 'fill'], make(r) {
    const a = r.pick([3, 6, 12, 2, 4]), kind = r.pick(['h', 'v']);
    const base = Math.sqrt(3) / 4 * a * a, rc = a / Math.sqrt(3), hh = Math.sqrt(a * a - rc * rc);
    if (kind === 'h') return { stem: `A regular tetrahedron has all edges of length ${a}. Find its height (from a vertex to the opposite face).`, ans: V.radFr(a, 6, 3), brute: hh, wrong: [V.radFr(a, 3, 2), V.radFr(a, 2, 2), V.rad(a, 3), V.radFr(a, 6, 2)], sol: `The foot of the height is the centroid of the base, at distance a/√3 from each base vertex, so h = √(a² − a²/3) = a√6/3 = ${V.radFr(a, 6, 3).canon}.` };
    return { stem: `A regular tetrahedron has all edges of length ${a}. Find its volume.`, ans: V.radFr(a ** 3, 2, 12), brute: base * hh / 3, wrong: [V.radFr(a ** 3, 3, 12), V.radFr(a ** 3, 2, 6), V.radFr(a ** 3, 6, 12), V.radFr(a ** 3, 2, 4)], sol: `V = (1/3)·(√3a²/4)·(a√6/3) = a³√2/12 = ${V.radFr(a ** 3, 2, 12).canon}.` };
  } });

  R({ id: 'solid_water_pour', topic: 'solid', diff: 2, types: ['mc', 'fill'], make(r) {
    const rr = r.int(2, 6), h = r.int(4, 12), a = r.int(3, 8), b = r.int(3, 8);
    return { stem: `A cylindrical tank of radius ${rr} and height ${h} is full of water. All the water is poured into an empty rectangular tank with a base of ${a} × ${b}. What is the height of the water in the rectangular tank?`, ans: V.pi(rr * rr * h, a * b), brute: PI * rr * rr * h / (a * b), wrong: [V.pi(rr * h, a * b), V.pi(rr * rr * h, a + b), V.q(rr * rr * h, a * b), V.pi(rr * rr * h, 3 * a * b)], sol: `Volume = π·${rr * rr}·${h} = ${V.pi(rr * rr * h).canon}. Height = volume/(${a}·${b}) = ${V.pi(rr * rr * h, a * b).canon}.` };
  } });

  // =============================== POLYGONS & PLANE GEOMETRY ===============================
  R({ id: 'plane_polygon_angles', topic: 'plane', diff: 1, types: ['mc', 'fill'], make(r) {
    const kind = r.pick(['sum', 'interior', 'exterior', 'sides']);
    const ns = [5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36];
    if (kind === 'sum') { const N = r.int(5, 14); return { stem: `What is the sum of the interior angles of a convex polygon with ${N} sides, in degrees?`, ans: V.int((N - 2) * 180), brute: (N - 2) * 180, wrong: I([(N - 1) * 180, N * 180, (N - 2) * 90, 360]), sol: `Sum = (n − 2)·180° = ${(N - 2) * 180}°.` }; }
    if (kind === 'interior') { const N = r.pick(ns); return { stem: `What is the size of each interior angle of a regular polygon with ${N} sides, in degrees?`, ans: V.int(180 - 360 / N), brute: (N - 2) * 180 / N, wrong: I([360 / N, 180 - 360 / N + 10, 180 - 180 / N, (N - 2) * 90 / N | 0]).filter(w => w.v !== 180 - 360 / N), sol: `Each interior angle = (n − 2)·180°/n = ${180 - 360 / N}°.` }; }
    if (kind === 'exterior') { const N = r.pick(ns); return { stem: `What is the size of each exterior angle of a regular polygon with ${N} sides, in degrees?`, ans: V.int(360 / N), brute: 360 / N, wrong: I([180 - 360 / N, 180 / N | 0, 360 / N + 10, (N - 2) * 180 / N]).filter(w => w.v !== 360 / N), sol: `The exterior angles add to 360°, so each is 360°/${N} = ${360 / N}°.` }; }
    const N = r.pick([5, 8, 9, 12, 15, 20, 36, 72, 180, 360, 720, 3600, 36000, 180000]);
    const ang = 180 - 360 / N, txt = String(+ang.toFixed(3));
    return { stem: `Every interior angle of a convex polygon measures ${txt}°. How many sides does the polygon have?`, ans: V.int(N), brute: Math.round(360 / (180 - +txt)), wrong: I([N / 10, N * 10, N * 2, N + 2, N / 2]).filter(w => w.v !== N && Number.isInteger(w.v)),
      sol: `Each exterior angle is 180° − ${txt}° = ${H.fmtDec(180 - +txt, 3)}°. The exterior angles add to 360°, so n = 360/${H.fmtDec(180 - +txt, 3)} = ${N}.` };
  } });

  R({ id: 'plane_angle_ratio', topic: 'plane', diff: 1, types: ['mc', 'fill'], make(r) {
    const ra = r.pick([[2, 3, 4], [1, 2, 3], [3, 4, 5], [1, 1, 2], [2, 3, 5], [1, 2, 6], [4, 5, 9], [1, 4, 7], [3, 5, 7], [1, 3, 5], [1, 2, 3]]), sum = ra[0] + ra[1] + ra[2];
    if (180 % sum !== 0 && (180 * ra[2]) % sum !== 0) return null;
    const big = r.chance(0.5); const val = 180 * (big ? ra[2] : ra[0]) / sum; if (!Number.isInteger(val)) return null;
    return { stem: `The angles of a triangle are in the ratio ${ra.join(' : ')}. What is the ${big ? 'largest' : 'smallest'} angle, in degrees?`, ans: V.int(val), brute: 180 / sum * (big ? Math.max(...ra) : Math.min(...ra)), wrong: I([180 * (big ? ra[0] : ra[2]) / sum, 180 * ra[1] / sum, val + 10, 180 / ra.length * (big ? 2 : 1)]).filter(w => Number.isInteger(w.v) && w.v !== val), sol: `The ratio parts add to ${sum}, so one part is ${H.fmtDec(180 / sum)}°. The ${big ? 'largest' : 'smallest'} angle is ${val}°.` };
  } });

  R({ id: 'plane_isosceles_bisector', topic: 'plane', diff: 3, types: ['mc', 'fill'], make(r) {
    const A = r.pick([20, 28, 32, 36, 40, 44, 52, 56, 64, 68, 76, 84]);
    const base = (180 - A) / 2, ans = 180 - 1.5 * base;
    // coordinates brute
    const Bp = [0, 0], Cp = [1, 0], bx = 0.5, by = 0.5 * Math.tan(rad(base)); const Ap = [bx, by];
    // D on AC with angle bisector from B: BD splits AC in ratio AB:BC
    const AB = Math.hypot(Ap[0] - Bp[0], Ap[1] - Bp[1]), BC = 1; const t = AB / (AB + BC);
    const D = [Ap[0] + t * (Cp[0] - Ap[0]), Ap[1] + t * (Cp[1] - Ap[1])];
    const v1 = [Bp[0] - D[0], Bp[1] - D[1]], v2 = [Cp[0] - D[0], Cp[1] - D[1]];
    const brute = Math.acos((v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2))) * 180 / PI;
    return { stem: `In triangle ABC, AB = AC and ∠A = ${A}°. The bisector of ∠B meets AC at D. Find ∠BDC, in degrees.`, ans: V.q(Math.round(ans * 100), 100), brute, wrong: [V.q(Math.round(base * 100), 100), V.q(Math.round((180 - base) * 100), 100), V.q(Math.round((ans - 10) * 100), 100), V.q(Math.round((90 + A / 2) * 100), 100)].filter(w => Math.abs(w.v - ans) > 1e-9),
      sol: `∠B = ∠C = (180° − ${A}°)/2 = ${base}°. ∠DBC = ${base / 2}°. In triangle BDC: ∠BDC = 180° − ${base / 2}° − ${base}° = ${H.fmtDec(ans)}°.` };
  } });

  R({ id: 'plane_right_triangle', topic: 'plane', diff: 2, types: ['mc', 'fill'], make(r) {
    const t = r.pick(P3), k = r.pick([1, 1, 2]), a = t[0] * k, b = t[1] * k, c = t[2] * k;
    const kind = r.pick(['hyp', 'area', 'inr', 'alt', 'circ']);
    if (kind === 'hyp') return { stem: `A right triangle has legs of length ${a} and ${b}. Find the length of the hypotenuse.`, ans: V.int(c), brute: Math.hypot(a, b), wrong: I([a + b, c + 1, c - 1, a * b / 2 | 0]), sol: `c = √(${a}² + ${b}²) = ${c}.` };
    if (kind === 'area') return { stem: `A right triangle has hypotenuse ${c} and one leg ${a}. Find its area.`, ans: V.q(a * b, 2), brute: 0.5 * a * Math.sqrt(c * c - a * a), wrong: [V.q(a * c, 2), V.q(a * b, 1), V.q(b * c, 2), V.q(a * b + 1, 2)], sol: `The other leg is √(${c * c} − ${a * a}) = ${b}. Area = ½·${a}·${b} = ${V.q(a * b, 2).canon}.` };
    if (kind === 'inr') return { stem: `A right triangle has sides ${a}, ${b} and ${c}. What is the radius of its inscribed circle?`, ans: V.q(a + b - c, 2), brute: (a * b / 2) / ((a + b + c) / 2), wrong: [V.q(a * b, a + b + c), V.q(c, 2), V.q(a + b + c, 4), V.q(a * b, 2 * c)], sol: `r = Area/s = ${a * b / 2}/${(a + b + c) / 2} = ${V.q(a + b - c, 2).canon}.` };
    if (kind === 'alt') return { stem: `A right triangle has legs ${a} and ${b}. Find the length of the altitude drawn to the hypotenuse.`, ans: V.q(a * b, c), brute: 2 * (a * b / 2) / c, wrong: [V.q(a * b, 2), V.q(a + b, 2), V.q(c, 2), V.q(a * a, c)], sol: `Area = ½ab = ½·c·h, so h = ab/c = ${a * b}/${c} = ${V.q(a * b, c).canon}.` };
    return { stem: `A right triangle has legs ${a} and ${b}. What is the radius of its circumscribed circle?`, ans: V.q(c, 2), brute: Math.hypot(a, b) / 2, wrong: [V.q(c, 1), V.q(a + b, 2), V.q(a * b, 2 * c), V.q(c + 1, 2)], sol: `The hypotenuse ${c} is a diameter of the circumcircle, so R = ${V.q(c, 2).canon}.` };
  } });

  R({ id: 'plane_similar_triangles', topic: 'plane', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.int(1, 5), q = r.int(1, 5), kind = r.pick(['area', 'perim', 'len']);
    const t = F(p, p + q), cross = (A, B, C) => Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2;
    const A = [0, 0], B = [7, 1], C = [2, 6], D = [t.val() * B[0], t.val() * B[1]], E = [t.val() * C[0], t.val() * C[1]];
    if (kind === 'area') return { stem: `In triangle ABC, D lies on AB and E lies on AC with DE ∥ BC. If AD = ${p} and DB = ${q}, what is the ratio area(ADE) : area(ABC), as a fraction?`, ans: V.frOf(t.mul(t)), brute: cross(A, D, E) / cross(A, B, C), wrong: [V.frOf(t), V.frOf(F(p, q)), V.frOf(F(p * p, q * q)), V.frOf(F(p, p + q).mul(F(p, q)))].filter(w => Math.abs(w.v - t.mul(t).val()) > 1e-9), sol: `Triangles ADE and ABC are similar with ratio AD/AB = ${t.disp()}. Areas are in the square of that ratio: ${t.mul(t).disp()}.` };
    if (kind === 'perim') { const P = r.int(2, 5) * (p + q); return { stem: `In triangle ABC, D lies on AB and E lies on AC with DE ∥ BC. If AD = ${p}, DB = ${q} and the perimeter of triangle ABC is ${P}, find the perimeter of triangle ADE.`, ans: V.q(P * p, p + q), brute: P * t.val(), wrong: [V.q(P * q, p + q), V.q(P * p * p, (p + q) ** 2), V.q(P, p + q), V.q(P - p, 1)].filter(w => Math.abs(w.v - P * t.val()) > 1e-9), sol: `The similarity ratio is ${t.disp()}, so the perimeter of ADE is ${P}·${t.disp()} = ${V.q(P * p, p + q).canon}.` }; }
    const BC = r.int(2, 5) * (p + q);
    return { stem: `In triangle ABC, D lies on AB and E lies on AC with DE ∥ BC. If AD = ${p}, DB = ${q} and BC = ${BC}, find DE.`, ans: V.q(BC * p, p + q), brute: Math.hypot(D[0] - E[0], D[1] - E[1]) / Math.hypot(B[0] - C[0], B[1] - C[1]) * BC, wrong: [V.q(BC * q, p + q), V.q(BC, 2), V.q(BC * p, q), V.q(BC - p, 1)].filter(w => Math.abs(w.v - BC * t.val()) > 1e-9), sol: `DE/BC = AD/AB = ${t.disp()}, so DE = ${V.q(BC * p, p + q).canon}.` };
  } });

  R({ id: 'plane_circle_arc_sector', topic: 'plane', diff: 2, types: ['mc', 'fill'], make(r) {
    const rr = r.int(2, 10), th = r.pick([30, 45, 60, 72, 90, 120, 135, 150, 240]), kind = r.pick(['arc', 'sector', 'inscribed']);
    if (kind === 'arc') return { stem: `A circle has radius ${rr}. What is the length of an arc subtending a central angle of ${th}°?`, ans: V.pi(th * rr, 180), brute: th / 360 * 2 * PI * rr, wrong: [V.pi(th * rr * rr, 360), V.pi(th * rr, 90), V.pi(th, 180), V.pi(2 * th * rr, 180) && V.pi(th * rr, 360)], sol: `Arc = (θ/360)·2πr = (${th}/360)·2π·${rr} = ${V.pi(th * rr, 180).canon}.` };
    if (kind === 'sector') return { stem: `A circle has radius ${rr}. What is the area of a sector with central angle ${th}°?`, ans: V.pi(th * rr * rr, 360), brute: th / 360 * PI * rr * rr, wrong: [V.pi(th * rr, 180), V.pi(th * rr * rr, 180), V.pi(rr * rr, 1), V.pi(th * rr * rr, 720)], sol: `Sector = (θ/360)·πr² = ${V.pi(th * rr * rr, 360).canon}.` };
    return { stem: `In a circle, an arc measures ${th}°. What is the size of an inscribed angle that subtends this arc, in degrees?`, ans: V.q(th, 2), brute: th / 2, wrong: [V.q(th, 1), V.q(th * 2, 1), V.q(180 - th, 2), V.q(360 - th, 2)], sol: `An inscribed angle is half the intercepted arc: ${th}/2 = ${V.q(th, 2).canon}°.` };
  } });

  const HERON = [[13, 14, 15, 84], [5, 5, 6, 12], [7, 15, 20, 42], [9, 10, 17, 36], [10, 13, 13, 60], [6, 25, 29, 60], [8, 15, 17, 60], [4, 13, 15, 24], [13, 13, 24, 60], [17, 25, 26, 204 / 2 * 1 + 0]].filter(t => true);
  R({ id: 'plane_heron', topic: 'plane', diff: 2, types: ['mc', 'fill'], make(r) {
    const t = r.pick([[13, 14, 15], [5, 5, 6], [7, 15, 20], [9, 10, 17], [10, 13, 13], [6, 25, 29], [8, 15, 17], [4, 13, 15], [13, 13, 24], [3, 4, 5], [17, 17, 16]]), k = r.pick([1, 1, 2]);
    const [a, b, c] = t.map(v => v * k), s = (a + b + c) / 2, ar2 = s * (s - a) * (s - b) * (s - c), ar = Math.round(Math.sqrt(ar2)); if (ar * ar !== ar2) return null;
    const x = (a * a + c * c - b * b) / (2 * a), y = Math.sqrt(Math.max(0, c * c - x * x));
    return { stem: `A triangle has side lengths ${a}, ${b} and ${c}. Find its area.`, ans: V.int(ar), brute: 0.5 * a * y, wrong: I([Math.round(a * b / 2), ar + a, Math.round(s * 2), ar - b, ar + 1]).filter(w => w.v !== ar), sol: `Heron: s = ${s}; area = √(${s}·${s - a}·${s - b}·${s - c}) = √${ar2} = ${ar}.` };
  } });

  R({ id: 'plane_quadrilateral', topic: 'plane', diff: 1, types: ['mc', 'fill'], make(r) {
    const kind = r.pick(['rhombusArea', 'rhombusSide', 'trapezoid', 'parallelogram']);
    if (kind === 'rhombusArea') { const p = r.int(4, 16), q = r.int(4, 16); return { stem: `A rhombus has diagonals of length ${p} and ${q}. Find its area.`, ans: V.q(p * q, 2), brute: p * q / 2, wrong: [V.q(p * q, 1), V.q(p + q, 1), V.q(p * q + 2, 2), V.q(p * q, 4)], sol: `Area = ½·d₁·d₂ = ½·${p}·${q} = ${V.q(p * q, 2).canon}.` }; }
    if (kind === 'rhombusSide') { const t = r.pick(P3.slice(0, 4)), p = 2 * t[0], q = 2 * t[1]; return { stem: `A rhombus has diagonals of length ${p} and ${q}. Find the length of one side.`, ans: V.int(t[2]), brute: Math.hypot(p / 2, q / 2), wrong: I([t[0] + t[1], (p + q) / 2, t[2] + 1, p * q / 2 | 0]).filter(w => w.v !== t[2]), sol: `The diagonals are perpendicular bisectors of each other: side = √(${p / 2}² + ${q / 2}²) = ${t[2]}.` }; }
    if (kind === 'trapezoid') { const a = r.int(3, 12), b = r.int(a + 1, 16), h = r.int(2, 9); return { stem: `A trapezoid has parallel sides of length ${a} and ${b} and height ${h}. Find its area.`, ans: V.q((a + b) * h, 2), brute: (a + b) / 2 * h, wrong: [V.q(a * b * h, 2), V.q((a + b) * h, 1), V.q((b - a) * h, 2), V.q((a + b) * h + 2, 2)], sol: `Area = ½(a + b)h = ½·${a + b}·${h} = ${V.q((a + b) * h, 2).canon}.` }; }
    const a = r.int(3, 12), b = r.int(3, 12), th = r.pick([30, 45, 60, 90, 120, 150]), s = H.trigEx.sinEx(th);
    return { stem: `A parallelogram has adjacent sides ${a} and ${b} with an angle of ${th}° between them. Find its area.`, ans: V.radFr(a * b * s[0], s[1], s[2]), brute: a * b * Math.sin(rad(th)), wrong: [V.radFr(a * b * H.trigEx.cosEx(th)[0], H.trigEx.cosEx(th)[1], H.trigEx.cosEx(th)[2]) || V.int(a * b), V.int(a * b), V.radFr(a * b * s[0], s[1], 2 * s[2]), V.int(a + b)].filter(w => Math.abs(w.v - a * b * Math.sin(rad(th))) > 1e-9), sol: `Area = ab sin θ = ${a}·${b}·sin ${th}° = ${V.radFr(a * b * s[0], s[1], s[2]).canon}.` };
  } });

  R({ id: 'plane_regular_figures', topic: 'plane', diff: 2, types: ['mc', 'fill'], make(r) {
    const s = r.int(2, 12), kind = r.pick(['sqInCircle', 'circInSq', 'triArea', 'hexArea', 'triCirc']);
    if (kind === 'sqInCircle') return { stem: `A square with side ${s} is inscribed in a circle. What is the area of the circle?`, ans: V.pi(s * s, 2), brute: PI * (Math.hypot(s, s) / 2) ** 2, wrong: [V.pi(s * s, 4), V.pi(s * s), V.pi(2 * s * s), V.pi(s, 2)], sol: `The diagonal ${s}√2 is a diameter, so r² = ${s * s}/2 and the area is ${V.pi(s * s, 2).canon}.` };
    if (kind === 'circInSq') return { stem: `A circle is inscribed in a square of side ${s} (it touches all four sides). What is the area of the circle?`, ans: V.pi(s * s, 4), brute: PI * (s / 2) ** 2, wrong: [V.pi(s * s, 2), V.pi(s * s), V.pi(s, 2), V.pi(s * s, 8)], sol: `r = ${s}/2, area = πr² = ${V.pi(s * s, 4).canon}.` };
    if (kind === 'triArea') return { stem: `An equilateral triangle has side length ${s}. Find its area.`, ans: V.radFr(s * s, 3, 4), brute: Math.sqrt(3) / 4 * s * s, wrong: [V.radFr(s * s, 3, 2), V.radFr(s * s, 2, 4), V.radFr(s, 3, 2), V.int(s * s / 2 | 0 || 3)], sol: `Area = (√3/4)s² = ${V.radFr(s * s, 3, 4).canon}.` };
    if (kind === 'hexArea') return { stem: `A regular hexagon has side length ${s}. Find its area.`, ans: V.radFr(3 * s * s, 3, 2), brute: 6 * Math.sqrt(3) / 4 * s * s, wrong: [V.radFr(s * s, 3, 4), V.radFr(3 * s * s, 3, 4), V.radFr(6 * s * s, 3, 2), V.int(6 * s * s)], sol: `The hexagon consists of 6 equilateral triangles: 6·(√3/4)s² = ${V.radFr(3 * s * s, 3, 2).canon}.` };
    return { stem: `An equilateral triangle with side ${s} is inscribed in a circle. Find the radius of the circle.`, ans: V.radFr(s, 3, 3), brute: s / Math.sqrt(3), wrong: [V.radFr(s, 3, 6), V.radFr(s, 3, 2), V.q(s, 2), V.rad(s, 3)], sol: `R = s/√3 = ${V.radFr(s, 3, 3).canon}.` };
  } });

  R({ id: 'plane_triangle_count', topic: 'plane', diff: 3, types: ['mc', 'fill'], make(r) {
    if (r.chance(0.5)) {
      const a = r.int(2, 9), b = r.int(a + 1, 14), cnt = (() => { let c = 0; for (let x = 1; x < 40; x++) if (x + a > b && x + b > a && a + b > x) c++; return c; })();
      return { stem: `Two sides of a triangle have lengths ${a} and ${b}. How many possible integer lengths are there for the third side?`, ans: V.int(cnt), brute: cnt, wrong: I([cnt + 1, cnt - 1, a + b, b - a, 2 * a]).filter(w => w.v !== cnt), sol: `The third side x satisfies ${b - a} < x < ${a + b}, so x = ${b - a + 1}, …, ${a + b - 1}: ${cnt} values.` };
    }
    const P = r.int(9, 24); let c = 0; for (let a = 1; a <= P; a++) for (let b = a; b <= P; b++) { const cc = P - a - b; if (cc >= b && a + b > cc) c++; }
    return { stem: `How many non-congruent triangles have integer side lengths and perimeter ${P}?`, ans: V.int(c), brute: c, wrong: I([c + 1, c - 1, c + 2, P / 3 | 0]).filter(w => w.v !== c), sol: `List the triples a ≤ b ≤ c with a + b + c = ${P} and a + b > c: there are ${c}.` };
  } });

  R({ id: 'plane_chords_tangents', topic: 'plane', diff: 3, types: ['mc', 'fill'], make(r) {
    if (r.chance(0.5)) {
      const t = r.pick(P3.slice(0, 4)), k = r.pick([1, 2]); const d = t[2] * k, rr = t[0] * k, len = t[1] * k;
      return { stem: `A point P is ${d} units from the centre of a circle of radius ${rr}. Find the length of a tangent segment from P to the circle.`, ans: V.int(len), brute: Math.sqrt(d * d - rr * rr), wrong: I([d - rr, d + rr, Math.round(Math.sqrt(d * d + rr * rr)), len + 1]).filter(w => w.v !== len), sol: `The tangent is perpendicular to the radius: length = √(${d}² − ${rr}²) = ${len}.` };
    }
    const a = r.int(2, 9), b = r.int(2, 9), prod = a * b, divs = []; for (let c = 2; c < prod; c++) if (prod % c === 0 && c !== a && c !== b && prod / c !== c) divs.push(c);
    if (!divs.length) return null; const c = r.pick(divs), d = prod / c;
    return { stem: `Two chords AB and CD of a circle meet at a point P inside the circle. If PA = ${a}, PB = ${b} and PC = ${c}, find PD.`, ans: V.int(d), brute: a * b / c, wrong: I([a + b - c > 0 ? a + b - c : d + 2, d + 1, d * 2, a * c / b | 0 || d + 3]).filter(w => w.v !== d), sol: `Intersecting chords: PA·PB = PC·PD, so PD = ${a}·${b}/${c} = ${d}.` };
  } });

  R({ id: 'plane_angles_supp', topic: 'plane', diff: 1, types: ['mc', 'fill'], make(r) {
    const k = r.int(2, 4), m = r.pick([10, 20, 30, 40, 50]), x = (180 - m) / (k + 1); if (!Number.isInteger(x)) return null;
    return { stem: `Two angles are supplementary (they add up to 180°). One of them is ${m}° more than ${k === 2 ? 'twice' : k + ' times'} the other. What is the size of the larger angle, in degrees?`, ans: V.int(k * x + m), brute: (() => { for (let y = 1; y < 180; y++) if (y + k * y + m === 180) return k * y + m; return NaN; })(), wrong: I([x, k * x, 180 - x, k * x + m + 10]), sol: `Let the smaller be x: x + (${k}x + ${m}) = 180, so x = ${x} and the larger is ${k * x + m}°.` };
  } });

  R({ id: 'plane_midsegment', topic: 'plane', diff: 1, types: ['mc', 'fill'], make(r) {
    const a = 2 * r.int(3, 10), b = 2 * r.int(3, 10), c = 2 * r.int(3, 10); if (a + b <= c || a + c <= b || b + c <= a) return null;
    const kind = r.pick(['seg', 'per']);
    if (kind === 'seg') return { stem: `In triangle ABC, M and N are the midpoints of AB and AC. If BC = ${a}, what is the length of MN?`, ans: V.int(a / 2), brute: a / 2, wrong: I([a, a * 2, a / 2 + 1, a / 4 | 0 || 5]), sol: `The midsegment is half the third side: ${a}/2 = ${a / 2}.` };
    return { stem: `The sides of triangle ABC are ${a}, ${b} and ${c}. The midpoints of the three sides are joined to form a smaller triangle. Find the perimeter of the smaller triangle.`, ans: V.int((a + b + c) / 2), brute: (a + b + c) / 2, wrong: I([a + b + c, (a + b + c) / 4 | 0, (a + b + c) / 2 + 2, (a + b + c) * 2]), sol: `Each side of the medial triangle is half of a side of ABC, so its perimeter is ${a + b + c}/2 = ${(a + b + c) / 2}.` };
  } });
})();
