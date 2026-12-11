/* build.js — turns generator specs / fixed items into question objects; picks exams. */
(function () {
  'use strict';
  const H = (window.HKU = window.HKU || {});
  const LET = 'ABCDE';
  H.LET = LET;

  const numEq = (a, b) => a.k === 'num' && b.k === 'num' && Math.abs(a.v - b.v) < 1e-9 * Math.max(1, Math.abs(a.v));
  const sameVal = (a, b) => a.canon === b.canon || numEq(a, b);

  function padWrong(ans, wrong) {
    if (ans.k !== 'num') return wrong;
    const v = ans.v, cands = [v + 1, v - 1, v * 2, v / 2, v + 2, v - 2, -v, v + 10, v * 3, v + 5, v - 5, v * 10];
    const out = wrong.slice();
    for (const c of cands) {
      if (out.length >= 4) break;
      if (!isFinite(c)) continue;
      const cv = H.V.num(c, H.fmtDec(c));
      if (sameVal(cv, ans) || out.some(o => sameVal(o, cv))) continue;
      out.push(cv);
    }
    return out;
  }


  // Display text: x^{2} -> x², a_{n} -> aₙ (falls back to ^(…) / _(…) when a character has no Unicode form).
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '(': '⁽', ')': '⁾', '=': '⁼', a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ', n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ' };
  const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '−': '₋', '(': '₍', ')': '₎', a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ' };
  const conv = (map, body, fb) => { const t = body.replace(/\s+/g, ''); let out = ''; for (const ch of t) { if (!(ch in map)) return fb + '(' + body + ')'; out += map[ch]; } return out; };
  H.pretty = function (str) {
    if (typeof str !== 'string') return str;
    let prev;
    do { prev = str; str = str.replace(/\^\{([^{}]*)\}/g, (m, b) => conv(SUP, b, '^')).replace(/_\{([^{}]*)\}/g, (m, b) => conv(SUB, b, '_')); } while (str !== prev);
    return H.tidy(str);
  };
  // cosmetic clean-up of generated text: "x − −4" -> "x + 4", "5k + −3" -> "5k − 3", "1x" -> "x", "3x + 0" -> "3x", "-3" -> "−3"
  H.tidy = function (str) {
    const M = H.MINUS;
    str = str.replace(/(^|[\s(=,;:×·\/\[|])-(?=[\d(])/g, '$1' + M);
    for (let k = 0; k < 3; k++) {
      str = str.replace(new RegExp(' ' + M + ' ' + M + '(?=[\\d(a-zA-Z√π])', 'g'), ' + ').replace(new RegExp(' \\+ ' + M + '(?=[\\d(a-zA-Z√π])', 'g'), ' ' + M + ' ');
    }
    str = str.replace(/(^|[^\w.])1(?=[xy])/g, '$1').replace(/\(x \)/g, 'x').replace(/ \+ 0(?![\d.\w·])/g, '');
    return str;
  };

  const disp = s => String(s).replace(/-/g, H.MINUS);
  H.dispCanon = (a) => (a.k === 'text' ? a.canon : disp(a.canon));

  // Build a question from a core produced by spec.make(rng, type).
  // Returns null if the core is unusable (caller retries with another RNG state).
  H.fromCore = function (spec, core, type, rng) {
    if (!core) return null;
    const q = { gid: spec.id, topic: spec.topic, diff: spec.diff, cat: spec.cat || null, tag: spec.tag || null, stem: core.stem, sol: core.sol || '', verify: core.verify || null, brute: core.brute };
    if (core.mc) {
      type = 'mc';
      const opts = core.mc.options.slice();
      const tail = opts.filter(o => /^(All|None) of the above/.test(o.t));
      const body = rng.shuffle(opts.filter(o => !/^(All|None) of the above/.test(o.t)));
      const all = body.concat(tail);
      q.type = 'mc'; q.options = all.map(o => o.t); q.correct = all.map((o, i) => (o.ok ? i : -1)).filter(i => i >= 0);
      q.multi = !!core.mc.multi;
      if (q.multi && !/select all/i.test(q.stem)) q.stem += '\nSelect all that apply.';
      q.canon = q.correct.map(i => LET[i] + '. ' + q.options[i]).join('; ');
      q.padded = false;
    } else if (type === 'mc') {
      let wrong = [];
      for (const w of core.wrong || []) if (!sameVal(w, core.ans) && !wrong.some(o => sameVal(o, w))) wrong.push(w);
      let padded = false;
      if (wrong.length < 3) { wrong = padWrong(core.ans, wrong); padded = true; }
      if (wrong.length < 3) return null;
      wrong = rng.shuffle(wrong).slice(0, 3);
      q.ansv = core.ans;
      const all = rng.shuffle([{ v: core.ans, ok: true }].concat(wrong.map(w => ({ v: w, ok: false }))));
      q.type = 'mc'; q.options = all.map(o => H.dispCanon(o.v)); q.correct = all.map((o, i) => (o.ok ? i : -1)).filter(i => i >= 0);
      q.multi = false; q.padded = padded;
      q.canon = q.correct.map(i => LET[i] + '. ' + q.options[i]).join('; ');
    } else {
      q.type = 'fill'; q.ans = core.ans; q.ansv = core.ans; q.canon = H.dispCanon(core.ans);
    }
    q.stem = H.pretty(q.stem); q.sol = H.pretty(q.sol);
    if (q.options) { q.options = q.options.map(H.pretty); q.canon = q.correct.map(i => LET[i] + '. ' + q.options[i]).join('; '); }
    // sanity
    const txt = [q.stem, q.sol].concat(q.options || [], [q.canon]).join(' ');
    if (/NaN|undefined|Infinity|\[object|null/.test(txt)) return null;
    if (q.type === 'mc') {
      const set = new Set(q.options.map(o => o.replace(/\s+/g, '').toLowerCase()));
      if (set.size !== q.options.length || !q.correct.length) return null;
      if (!q.multi && q.correct.length !== 1) return null;
    }
    return q;
  };

  H.makeFromSpec = function (spec, type, seed) {
    if (!spec.types.includes(type)) type = spec.types[0];
    for (let k = 0; k < 40; k++) {
      const rng = H.makeRng((seed + k * 7919) >>> 0);
      let core = null;
      try { core = spec.make(rng, type); } catch (e) { if (e !== H.RETRY && !(e && e.retry)) throw e; core = null; }
      const q = H.fromCore(spec, core, type, rng);
      if (q) { q.seed = seed; q.tries = k + 1; return q; }
    }
    throw new Error('generator ' + spec.id + ' failed to build');
  };
  H.RETRY = { retry: true };

  H.makeFromFixed = function (f) {
    const q = { gid: f.id, topic: f.topic, diff: f.diff, cat: f.cat || null, tag: f.tag, fixed: true, stem: H.pretty(f.stem), sol: H.pretty(f.sol || ''), verify: null, seed: 0 };
    if (f.options) {
      q.type = 'mc'; q.options = f.options.slice(); q.correct = f.correct.slice(); q.multi = !!f.multi;
      q.canon = q.correct.map(i => LET[i] + '. ' + q.options[i]).join('; ');
    } else { q.type = 'fill'; q.ans = f.ans; q.canon = H.dispCanon(f.ans); }
    return q;
  };

  // ---------- selection ----------
  const TOPIC_W = { seq: 2, trig: 2, ageo: 2, func: 3, ineq: 1.5, prob: 2, stat: 1.5, comb: 1.5, solid: 1.2, plane: 1.3, cplx: 1.2, alg: 2, logic: 0.6 };

  function entries() {
    return H.gens.map(g => ({ spec: g, fixed: false })).concat(H.fixed.map(f => ({ fixedItem: f, fixed: true })));
  }
  const eTopic = e => (e.fixed ? e.fixedItem.topic : e.spec.topic);
  const eDiff = e => (e.fixed ? e.fixedItem.diff : e.spec.diff);
  const eType = e => (e.fixed ? (e.fixedItem.options ? ['mc'] : ['fill']) : e.spec.types);
  const eId = e => (e.fixed ? e.fixedItem.id : e.spec.id);
  function realize(e, type, rng) {
    return e.fixed ? H.makeFromFixed(e.fixedItem) : H.makeFromSpec(e.spec, type, rng.int(1, 2147483646));
  }
  H.entries = entries;

  // Full simulation: 10 MC + 13 fill, ~20% AMC-style (diff 3).
  H.pickExam = function (seed, opts) {
    opts = opts || {};
    const rng = H.makeRng(seed);
    const all = entries();
    const used = new Set(); const stems = new Set();
    const topicCount = {}; const diffLeft = { 1: 7, 2: 11, 3: 5 };
    const slots = [];
    for (let i = 0; i < 10; i++) slots.push('mc');
    for (let i = 0; i < 13; i++) slots.push('fill');
    const out = { mc: [], fill: [] };
    let nReal = 0, nMock = 0;
    const maxReal = opts.includeFixed === false ? 0 : 3, maxMock = opts.includeFixed === false ? 0 : 1;
    let logicCount = 0;
    for (const type of rng.shuffle(slots)) {
      let cands = all.filter(e => !used.has(eId(e)) && eType(e).includes(type) && !(eTopic(e) === 'logic' && logicCount >= 2));
      cands = cands.filter(e => {
        if (!e.fixed) return true;
        if (e.fixedItem.tag === 'real') return nReal < maxReal;
        return nMock < maxMock;
      });
      const pick = rng.weighted(cands, e => {
        const t = eTopic(e);
        let w = (TOPIC_W[t] || 1) / Math.pow(1 + 1.8 * (topicCount[t] || 0), 1.4);
        const d = eDiff(e); w *= diffLeft[d] > 0 ? 0.3 + diffLeft[d] : 0.05;
        if (e.fixed) w *= e.fixedItem.tag === 'real' ? 3.2 : 1.2;
        return w;
      });
      let q = null;
      for (let tr = 0; tr < 6 && !q; tr++) {
        const cand = realize(pick, type, rng);
        if (!stems.has(cand.stem)) q = cand;
      }
      if (!q) q = realize(pick, type, rng);
      if (!q) continue;
      stems.add(q.stem); used.add(eId(pick)); topicCount[eTopic(pick)] = (topicCount[eTopic(pick)] || 0) + 1;
      if (eTopic(pick) === 'logic') logicCount++;
      diffLeft[eDiff(pick)]--;
      if (pick.fixed) { if (pick.fixedItem.tag === 'real') nReal++; else nMock++; }
      out[q.type === 'mc' ? 'mc' : 'fill'].push(q);
    }
    return out.mc.concat(out.fill);
  };

  // Old-format logic sprint: 3 quick questions from different categories.
  H.pickSprint = function (seed, opts) {
    opts = opts || {}; const mode = opts.mode || 'mc';
    const rng = H.makeRng(seed);
    const all = entries().filter(e => eTopic(e) === 'logic');
    const cats = {};
    all.forEach(e => { const c = e.fixed ? e.fixedItem.cat : e.spec.cat; (cats[c || 'misc'] = cats[c || 'misc'] || []).push(e); });
    const catNames = rng.shuffle(Object.keys(cats));
    const out = [];
    // first question: a series or puzzle with high probability, as in the reports
    if (cats.series && rng.chance(0.7)) catNames.splice(catNames.indexOf('series'), 1), catNames.unshift('series');
    for (const c of catNames) {
      if (out.length >= 3) break;
      let pool = cats[c].filter(e => mode === 'mixed' || eType(e).includes(mode));
      if (!pool.length) continue;
      const pick = rng.pick(pool);
      const type = mode === 'mixed' ? rng.pick(eType(pick)) : mode;
      out.push(realize(pick, type, rng));
    }
    return out;
  };

  // Topic practice: infinite stream of questions for one topic.
  H.pickTopicQuestion = function (topic, rng, filt) {
    filt = filt || {};
    let pool = entries().filter(e => eTopic(e) === topic);
    if (filt.diff && filt.diff !== 'all') pool = pool.filter(e => eDiff(e) === +filt.diff);
    if (filt.type && filt.type !== 'all') pool = pool.filter(e => eType(e).includes(filt.type));
    if (filt.cat && filt.cat !== 'all') pool = pool.filter(e => (e.fixed ? e.fixedItem.cat : e.spec.cat) === filt.cat);
    if (!pool.length) return null;
    const recent = filt.recent || [];
    const fresh = pool.filter(e => !recent.includes(eId(e)));
    const pick = rng.pick(fresh.length ? fresh : pool);
    let type = (filt.type && filt.type !== 'all') ? filt.type : rng.pick(eType(pick));
    return realize(pick, type, rng);
  };

  H.countBank = function () {
    const res = {};
    H.TOPICS.forEach(t => { res[t.id] = { gens: 0, fixed: 0 }; });
    H.gens.forEach(g => { res[g.topic].gens++; });
    H.fixed.forEach(f => { res[f.topic].fixed++; });
    return res;
  };
  H.newSeed = () => ((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0) % 2147483646 + 1;
})();
