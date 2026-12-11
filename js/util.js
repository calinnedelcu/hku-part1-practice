/* util.js — RNG, fraction math, value constructors, text helpers.
   Classic script (no modules) so index.html works from file://.  Also loaded by test/check.mjs. */
(function () {
  'use strict';
  const H = (window.HKU = window.HKU || {});

  // ---------- RNG (mulberry32) ----------
  H.makeRng = function (seed) {
    let a = (seed >>> 0) || 1;
    function next() {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    const r = {
      next,
      int(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick(arr) { return arr[Math.floor(next() * arr.length)]; },
      chance(p) { return next() < p; },
      sign() { return next() < 0.5 ? -1 : 1; },
      nz(lo, hi) { let v; do { v = r.int(lo, hi); } while (v === 0); return v; },
      shuffle(arr) {
        const b = arr.slice();
        for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; }
        return b;
      },
      sample(arr, k) { return r.shuffle(arr).slice(0, k); },
      weighted(items, wf) {
        let tot = 0; const ws = items.map(it => { const w = Math.max(0, wf(it)); tot += w; return w; });
        if (tot <= 0) return r.pick(items);
        let x = next() * tot;
        for (let i = 0; i < items.length; i++) { x -= ws[i]; if (x <= 0) return items[i]; }
        return items[items.length - 1];
      }
    };
    return r;
  };

  // ---------- number helpers ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const nCr = (n, k) => { if (k < 0 || k > n) return 0; k = Math.min(k, n - k); let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); };
  const nPr = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r *= (n - i); return r; };
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const isSq = n => n >= 0 && Number.isInteger(n) && Math.round(Math.sqrt(n)) ** 2 === n;
  const isqrt = n => Math.round(Math.sqrt(n));
  const simplifySqrt = n => { // n = a^2 * b, b squarefree
    let a = 1, b = n;
    for (let f = 2; f * f <= b; f++) while (b % (f * f) === 0) { b /= f * f; a *= f; }
    return [a, b];
  };
  const MINUS = '−';
  const n = x => (x < 0 ? MINUS + (-x) : String(x));          // display number with real minus
  const sgnTerm = x => (x < 0 ? ' ' + MINUS + ' ' + (-x) : ' + ' + x);
  const fmtDec = (v, dp = 4) => { if (Number.isInteger(v)) return String(v); return String(+v.toFixed(dp)); };
  Object.assign(H, { gcd, lcm, fact, nCr, nPr, isPrime, isSq, isqrt, simplifySqrt, n, sgnTerm, fmtDec, MINUS });

  // ---------- fractions ----------
  class Fr {
    constructor(a, b) {
      if (b === undefined) b = 1;
      if (b < 0) { a = -a; b = -b; }
      const g = gcd(a, b) || 1; this.n = a / g; this.d = b / g;
    }
    add(o) { o = F(o); return new Fr(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = F(o); return new Fr(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = F(o); return new Fr(this.n * o.n, this.d * o.d); }
    div(o) { o = F(o); return new Fr(this.n * o.d, this.d * o.n); }
    pow(k) { let r = new Fr(1); for (let i = 0; i < k; i++) r = r.mul(this); return r; }
    val() { return this.n / this.d; }
    eq(o) { o = F(o); return this.n === o.n && this.d === o.d; }
    str() { return this.d === 1 ? String(this.n) : this.n + '/' + this.d; }
    disp() { return this.d === 1 ? n(this.n) : n(this.n) + '/' + this.d; }
  }
  const F = (a, b) => (a instanceof Fr ? a : new Fr(a, b));
  H.Fr = Fr; H.F = F;

  // ---------- text helpers ----------
  // coefficients highest degree first: [1,-6,5] -> "x^{2} − 6x + 5"
  H.poly = function (coefs, v) {
    v = v || 'x';
    const deg = coefs.length - 1; let out = '';
    coefs.forEach((c, i) => {
      const p = deg - i; if (c === 0) return;
      const ac = Math.abs(c);
      let body = (ac === 1 && p > 0) ? '' : String(ac);
      if (p > 0) body += v + (p > 1 ? '^{' + p + '}' : '');
      if (out === '') out = (c < 0 ? MINUS : '') + body; else out += (c < 0 ? ' ' + MINUS + ' ' : ' + ') + body;
    });
    return out || '0';
  };
  H.pt = (a, b) => '(' + n(a) + ', ' + n(b) + ')';
  H.lineEq = (a, b, c) => { // ax + by = c
    let s = H.poly([a], 'x'); // reuse
    let out = '';
    if (a !== 0) out += (a === 1 ? '' : a === -1 ? MINUS : n(a)) + 'x';
    if (b !== 0) { const ab = Math.abs(b); out += (out ? (b < 0 ? ' ' + MINUS + ' ' : ' + ') : (b < 0 ? MINUS : '')) + (ab === 1 ? '' : ab) + 'y'; }
    return out + ' = ' + n(c);
  };
  H.ordinal = k => { const s = ['th', 'st', 'nd', 'rd']; const v = k % 100; return k + (s[(v - 20) % 10] || s[v] || s[0]); };
  H.cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  H.NAMES = ['Anna', 'Ben', 'Carla', 'David', 'Emma', 'Frank', 'Grace', 'Henry', 'Irene', 'Jack', 'Kate', 'Leo', 'Maria', 'Noah', 'Olivia', 'Paul', 'Quinn', 'Rita', 'Sam', 'Tina'];
  H.MALE = ['Ben', 'David', 'Frank', 'Henry', 'Jack', 'Leo', 'Noah', 'Paul', 'Sam', 'John', 'Lucas', 'Mark', 'Peter', 'Tom'];
  H.FEMALE = ['Anna', 'Carla', 'Emma', 'Grace', 'Irene', 'Kate', 'Maria', 'Olivia', 'Rita', 'Tina', 'Emily', 'Sara', 'Lily', 'Nina'];

  // ---------- Values (typed answers) ----------
  // Each value has: k (kind), canon (display / parseable canonical string)
  const V = {};
  V.num = (v, canon) => ({ k: 'num', v, canon: canon === undefined ? fmtDec(v) : canon });
  V.int = x => V.num(x, String(x));
  V.fr = (a, b) => { const f = new Fr(a, b === undefined ? 1 : b); return V.num(f.val(), f.str()); };
  V.frOf = f => V.num(f.val(), f.str());
  // rational shown as decimal when it terminates nicely (e.g. 9/2 -> 4.5)
  V.q = (a, b) => {
    const f = new Fr(a, b === undefined ? 1 : b);
    if (f.d === 1) return V.num(f.n, String(f.n));
    let d = f.d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5;
    if (d === 1 && f.d <= 100) return V.num(f.val(), fmtDec(f.val(), 4));
    return V.num(f.val(), f.str());
  };
  // (k * sqrt(m)) / d, simplified.  canon like  4√3,  √3/2,  2√3/3
  V.radFr = (k, m, d) => {
    d = d === undefined ? 1 : d;
    const [a, b] = simplifySqrt(m);
    let num = k * a;
    if (b === 1) return V.fr(num, d);
    const g = gcd(num, d); num /= g; d /= g;
    if (d < 0) { d = -d; num = -num; }
    const cn = num === 1 ? '' : num === -1 ? '-' : String(num);
    return V.num((num * Math.sqrt(b)) / d, cn + '√' + b + (d === 1 ? '' : '/' + d));
  };
  V.rad = (k, m) => V.radFr(k, m, 1);
  // (a/b) * pi, canon like 25π, 9π/4, π
  V.pi = (a, b) => {
    const f = new Fr(a, b === undefined ? 1 : b);
    if (f.n === 0) return V.num(0, '0');
    const cn = f.n === 1 ? '' : f.n === -1 ? '-' : String(f.n);
    return V.num((f.n / f.d) * Math.PI, cn + 'π' + (f.d === 1 ? '' : '/' + f.d));
  };
  V.set = (vs, canon) => ({ k: 'set', vs, canon: canon === undefined ? vs.map(x => fmtDec(x)).join(', ') : canon });
  V.pm = (a, canon) => ({ k: 'set', vs: [a, -a], canon: canon || '±' + fmtDec(a) });
  V.tuple = (vs, canon) => ({ k: 'tuple', vs, canon: canon === undefined ? '(' + vs.map(x => fmtDec(x)).join(', ') + ')' : canon });
  // intervals: list of [lo, hi, loClosed, hiClosed]
  V.iv = (list, canon) => ({ k: 'iv', ivs: list.map(a => ({ lo: a[0], hi: a[1], lc: !!a[2] && isFinite(a[0]), hc: !!a[3] && isFinite(a[1]) })), canon });
  V.fn = (f, canon) => ({ k: 'fn', f, canon });
  V.cx = (re, im, canon) => {
    if (canon === undefined) {
      const ri = Math.abs(im) === 1 ? (im < 0 ? '-i' : 'i') : im + 'i';
      canon = im === 0 ? String(re) : re === 0 ? ri : re + (im < 0 ? '' : '+') + ri;
    }
    return { k: 'cx', re, im, canon };
  };
  V.text = (canon, accept) => ({ k: 'text', canon, accept: (accept || []).concat([canon]) });
  V.custom = (test, canon) => ({ k: 'custom', test, canon });
  H.V = V;

  // ---------- registry ----------
  H.gens = [];          // parameterized generators
  H.fixed = [];         // fixed questions
  H.reg = spec => { H.gens.push(spec); };

  // topics (id, Romanian label)
  H.TOPICS = [
    { id: 'seq', ro: 'Șiruri' },
    { id: 'trig', ro: 'Trigonometrie' },
    { id: 'ageo', ro: 'Geometrie analitică' },
    { id: 'func', ro: 'Funcții și derivate' },
    { id: 'ineq', ro: 'Inecuații și modul' },
    { id: 'prob', ro: 'Probabilități' },
    { id: 'stat', ro: 'Statistică' },
    { id: 'comb', ro: 'Combinatorică' },
    { id: 'solid', ro: 'Geometrie în spațiu' },
    { id: 'plane', ro: 'Poligoane, unghiuri, geometrie plană' },
    { id: 'cplx', ro: 'Numere complexe' },
    { id: 'alg', ro: 'Algebră, sisteme, numere' },
    { id: 'logic', ro: 'Logică / IQ (rapid)' }
  ];
  H.topicRo = id => (H.TOPICS.find(t => t.id === id) || { ro: id }).ro;
})();
