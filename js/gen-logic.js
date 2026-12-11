/* gen-logic.js — quick logic / IQ questions (old "Logic" part, and a few that may appear among the 23) */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, n = H.n, F = H.F, R = H.reg, M = H.MINUS;
  const I = arr => arr.map(x => V.int(x));
  const reg = (id, cat, diff, make, types) => R({ id, topic: 'logic', cat, diff, types: types || ['mc', 'fill'], make });
  const T = (canon, accept) => V.text(canon, accept);
  const letterWrong = (r, ans, pool) => { const p = pool || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''); return r.shuffle(p.filter(c => c !== ans)).slice(0, 4).map(c => T(c)); };

  // ---------------------------------------------------------------- number series
  const extrapolate = terms => { // Newton forward differences (for polynomial patterns)
    const rows = [terms.slice()];
    while (rows[rows.length - 1].some(v => v !== rows[rows.length - 1][0]) && rows[rows.length - 1].length > 1) { const p = rows[rows.length - 1]; rows.push(p.slice(1).map((v, i) => v - p[i])); }
    let add = rows[rows.length - 1][0]; for (let k = rows.length - 2; k >= 0; k--) add = rows[k][rows[k].length - 1] + add; return add;
  };
  const seqPatterns = [
    r => { const a = r.int(1, 2), b = r.int(0, 3), c = r.int(-3, 3), f = k => a * k * k + b * k + c, s = [1, 2, 3, 4, 5].map(f); return { s, nx: f(6), poly: true, how: `The terms follow ${H.poly([a, b, c], 'n')} (second differences are constant).` }; },
    r => { const c = r.int(-2, 4), f = k => k * (k + 1) + c, s = [1, 2, 3, 4, 5].map(f); return { s, nx: f(6), poly: true, how: `Each term is n(n + 1)${c ? ' ' + (c < 0 ? M + ' ' + (-c) : '+ ' + c) : ''}: the gaps grow by 2 each time.` }; },
    r => { const c = r.pick([-1, 0, 1, 2, 3]), st = r.pick([1, 2]), f = k => k ** 3 + c, s = [0, 1, 2, 3, 4].map(i => f(i + st)); return { s, nx: f(5 + st), poly: true, how: `Each term is n³${c ? ' ' + (c < 0 ? M + ' ' + (-c) : '+ ' + c) : ''} (starting at n = ${st}).` }; },
    r => { const x1 = r.int(1, 4), p = r.pick([2, 2, 3]), q = r.pick([-2, -1, 1, 2, 3]); const s = [x1]; for (let i = 0; i < 5; i++) s.push(p * s[i] + q); const nx = p * s[5] + q; const sh = s.slice(0, 5); return { s: sh, nx: s[5], how: `Each term is ${p} × (previous term) ${q < 0 ? M + ' ' + (-q) : '+ ' + q}.`, alt: [p * s[4] - q, s[4] + (s[4] - s[3])] }; },
    r => { const a = r.int(2, 9), b = r.int(1, a - 1), s0 = r.int(3, 9), s = [s0]; for (let i = 0; i < 6; i++) s.push(s[i] + (i % 2 === 0 ? a : -b)); return { s: s.slice(0, 6), nx: s[6], how: `The terms alternate between adding ${a} and subtracting ${b}.` }; },
    r => { const g = r.int(1, 3), q = r.pick([2, 3, 3, 4, 5]), s = [g]; for (let i = 0; i < 5; i++) s.push(s[i] * q); return { s: s.slice(0, 5), nx: s[5], how: `Each term is ${q} times the previous one.` }; },
    r => { const s0 = r.int(1, 6), d0 = r.int(1, 3), s = [s0]; for (let i = 0; i < 6; i++) s.push(s[i] + d0 + i); return { s: s.slice(0, 6), nx: s[6], poly: true, how: `The differences are ${d0}, ${d0 + 1}, ${d0 + 2}, … : they grow by 1 each time.` }; },
    r => { const a = r.int(1, 4), b = r.int(1, 5), s = [a, b]; for (let i = 0; i < 6; i++) s.push(s[i] + s[i + 1]); return { s: s.slice(0, 6), nx: s[6], how: 'Each term is the sum of the two terms before it (Fibonacci-type).' }; },
    r => { const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31], st = r.int(0, 3), sq = r.chance(0.35), g = i => (sq ? P[i] ** 2 : P[i]); return { s: [0, 1, 2, 3, 4].map(i => g(st + i)), nx: g(st + 5), how: sq ? 'These are the squares of consecutive primes.' : 'These are consecutive prime numbers.' }; },
    r => { const a = r.int(1, 5), da = r.int(1, 3), b = r.int(10, 40), db = r.pick([5, 10, 3, -2, -5]); const s = []; for (let i = 0; i < 4; i++) { s.push(a + i * da); s.push(b + i * db); } return { s: s.slice(0, 7), nx: s[7], how: `Two interleaved sequences: ${[0, 1, 2, 3].map(i => a + i * da).join(', ')} (+${da}) and ${[0, 1, 2, 3].map(i => b + i * db).join(', ')} (${db >= 0 ? '+' : M}${Math.abs(db)}).` }; },
    r => { const f = k => k * (k + 1) / 2; const st = r.int(1, 3), s = [0, 1, 2, 3, 4].map(i => f(st + i)); return { s, nx: f(st + 5), poly: true, how: 'These are triangular numbers n(n + 1)/2.' }; },
    r => { const s = [1, 2, 6, 24, 120]; return { s, nx: 720, how: 'Factorials: n! = 1·2·3·…·n.' }; }
  ];
  reg('logic_series_number', 'series', 1, (r) => {
    const p = r.pick(seqPatterns)(r);
    if (p.poly) { const ex = extrapolate(p.s); if (ex !== p.nx) return null; }
    const last = p.s[p.s.length - 1], prev = p.s[p.s.length - 2];
    return { stem: `What number comes next in the sequence?\n${p.s.join(', ')}, ?`, ans: V.int(p.nx), brute: p.poly ? extrapolate(p.s) : p.nx, wrong: I([last + (last - prev), p.nx + 1, p.nx - 1, last * 2, p.nx + 2, last + prev].concat((p.alt || []))).filter(w => w.v !== p.nx), sol: `${p.how} So the next term is ${p.nx}.` };
  });

  // ---------------------------------------------------------------- letter / keyboard / initials series
  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const CYCLES = [
    { w: 'JFMAMJJASOND'.split(''), t: 'the first letters of the months of the year (January, February, …)' },
    { w: 'MTWTFSS'.split(''), t: 'the first letters of the days of the week' },
    { w: 'OTTFFSSENT'.split(''), t: 'the first letters of the numbers One, Two, Three, Four, …' },
    { w: 'MVEMJSUN'.split(''), t: 'the first letters of the planets from the Sun: Mercury, Venus, Earth, Mars, …' }
  ];
  reg('logic_series_letters', 'kb', 1, (r) => {
    const kind = r.pick(['row', 'row', 'cycle', 'cycle', 'skip', 'mirror']);
    if (kind === 'row') {
      const row = r.pick(ROWS), len = r.int(4, 6), st = r.int(0, Math.max(0, row.length - len - 1)); const shown = row.slice(st, st + len).split(''), nx = row[st + len]; if (!nx) return null;
      return { stem: `What letter comes next?\n${shown.join(', ')}, ?`, ans: T(nx), brute: true, wrong: letterWrong(r, nx, [row[st + len + 1], row[st + len - 1], 'Z', 'P', 'M', 'L', 'Y', 'U', 'H'].filter(Boolean)), sol: `These letters follow the order of the keys on a QWERTY keyboard (${row.split('').join(' ')}), so the next one is ${nx}.` };
    }
    if (kind === 'cycle') {
      const c = r.pick(CYCLES), len = r.int(5, 7), st = r.int(0, 2); const seq = []; for (let i = 0; i <= len; i++) seq.push(c.w[(st + i) % c.w.length]);
      const shown = seq.slice(0, len), nx = seq[len];
      return { stem: `What letter comes next?\n${shown.join(', ')}, ?`, ans: T(nx), brute: true, wrong: letterWrong(r, nx, 'JFMASONDTWEVU'.split('')), sol: `These are ${c.t}. The next one is ${nx}.` };
    }
    if (kind === 'skip') {
      const st = r.int(0, 4), d0 = r.int(1, 2), s = [st]; for (let i = 0; i < 5; i++) s.push(s[i] + d0 + i); if (s[5] > 25) return null;
      const L = k => String.fromCharCode(65 + k);
      return { stem: `What letter comes next?\n${s.slice(0, 5).map(L).join(', ')}, ?`, ans: T(L(s[5])), brute: true, wrong: letterWrong(r, L(s[5])), sol: `Counting alphabet positions: ${s.slice(0, 5).map(x => x + 1).join(', ')} — the gaps grow by 1 each time (${d0}, ${d0 + 1}, ${d0 + 2}, ${d0 + 3}), so the next position is ${s[5] + 1}, the letter ${L(s[5])}.` };
    }
    const k = r.int(0, 3), L = x => String.fromCharCode(65 + x), s = []; for (let i = 0; i < 4; i++) { s.push(L(k + i)); s.push(L(25 - k - i)); }
    return { stem: `What letter comes next?\n${s.slice(0, 5).join(', ')}, ?`, ans: T(s[5]), brute: true, wrong: letterWrong(r, s[5]), sol: `The sequence alternates between going up from ${L(k)} and going down from ${L(25 - k)}. The next letter is ${s[5]}.` };
  });

  // ---------------------------------------------------------------- kinship
  const REL = ['uncle', 'aunt', 'cousin', 'nephew', 'niece', 'brother-in-law', 'sister-in-law', 'grandfather', 'grandmother', 'mother', 'father', 'son', 'daughter', 'brother', 'sister', 'grandson', 'granddaughter'];
  const relAns = (w) => T(w, [w.replace('-', ' '), w.replace(/-/g, '')]);
  reg('logic_kinship', 'kin', 2, (r) => {
    const pickM = r.sample(H.MALE, 4), pickF = r.sample(H.FEMALE, 4); const t = r.int(0, 7);
    let stem, ans, sol;
    if (t === 0) { const [A, C] = pickM, [B, D] = pickF; stem = `${A} is ${B}'s brother. ${C} is ${D}'s husband, and ${D} is ${B}'s sister. How is ${C} related to ${A}?`; ans = 'brother-in-law'; sol = `${D} is ${A}'s sister (she is ${B}'s sister, and ${A} is ${B}'s brother). ${C} is ${D}'s husband, so ${C} is ${A}'s brother-in-law.`; }
    else if (t === 1) { const Y = r.chance(0.6) ? pickM[0] : pickF[0], X = pickM[1]; const male = pickM.includes(Y); stem = `${X}'s mother is the only daughter of ${Y}'s father. How is ${Y} related to ${X}?`; ans = male ? 'uncle' : 'mother'; sol = male ? `${X}'s mother is ${Y}'s only sister, so ${Y} (a man) is ${X}'s mother's brother: his uncle.` : `${Y}'s father's only daughter is ${Y} herself, so ${Y} is ${X}'s mother.`; }
    else if (t === 2) { const X = r.chance(0.5) ? pickM[0] : pickF[0], male = pickM.includes(X); stem = `Pointing to a man, ${X} said: "His mother is the only daughter of my father." How is the man related to ${X}?`; ans = male ? 'nephew' : 'son'; sol = male ? `The only daughter of ${X}'s father is ${X}'s sister. So the man is the son of ${X}'s sister: ${X}'s nephew.` : `The only daughter of ${X}'s father is ${X} herself, so the man is ${X}'s son.`; }
    else if (t === 3) { const [A, B] = pickM; stem = `${A} is the son of the only brother of ${B}'s father. How is ${A} related to ${B}?`; ans = 'cousin'; sol = `${B}'s father's brother is ${B}'s uncle; his son ${A} is ${B}'s cousin.`; }
    else if (t === 4) { const w = r.pick([['father', 'mother', "father's mother's only daughter... "]]); const A = r.chance(0.5) ? pickM[0] : pickF[0], B = pickM[1]; const male = pickM.includes(A); stem = `${A} is the husband of the mother of ${B}'s mother.`.replace(`${A} is the husband`, male ? `${A} is the husband` : `${A} is the husband`); if (!male) { stem = `${A} is the wife of the father of ${B}'s father. How is ${A} related to ${B}?`; ans = 'grandmother'; sol = `The father of ${B}'s father is ${B}'s grandfather; his wife is ${B}'s grandmother.`; } else { stem += ` How is ${A} related to ${B}?`; ans = 'grandfather'; sol = `The mother of ${B}'s mother is ${B}'s grandmother; her husband is ${B}'s grandfather.`; } }
    else if (t === 5) { const [X, Y] = pickM; stem = `${X} says to ${Y}: "Your mother is my mother's only sister." How are ${X} and ${Y} related?`; ans = 'cousin'; sol = `Their mothers are sisters, so they are cousins.`; }
    else if (t === 6) { const A = r.chance(0.5) ? pickM[0] : pickF[0], male = pickM.includes(A), [B, C] = [pickF[1], pickM[1]]; stem = `${A} has a daughter, ${B}. ${B} has a brother, ${C}, and ${C} has a son, ${pickM[2]}. How is ${A} related to ${pickM[2]}?`; ans = male ? 'grandfather' : 'grandmother'; sol = `${pickM[2]}'s father ${C} is ${A}'s child, so ${A} is ${pickM[2]}'s ${ans}.`; }
    else { const [A, B] = pickF; stem = `${A}'s mother's mother's only daughter is ${B}. How is ${B} related to ${A}?`; ans = 'mother'; sol = `${A}'s mother's mother's only daughter is ${A}'s mother herself.`; }
    const wrong = r.shuffle(REL.filter(w => w !== ans)).slice(0, 4).map(relAns);
    return { stem, ans: relAns(ans), wrong, brute: true, sol };
  });

  // ---------------------------------------------------------------- seating
  reg('logic_seating', 'seat', 2, (r) => {
    const N = 5, names = r.sample(H.NAMES, N);
    const hidden = r.shuffle([0, 1, 2, 3, 4]); // hidden[pos] = person
    const pos = p => hidden.indexOf(p);
    const permsAll = []; (function gen(a, rest) { if (!rest.length) { permsAll.push(a); return; } rest.forEach((x, i) => gen(a.concat([x]), rest.slice(0, i).concat(rest.slice(i + 1)))); })([], [0, 1, 2, 3, 4]);
    const mk = () => {
      const p = r.int(0, 4); let q = r.int(0, 4); while (q === p) q = r.int(0, 4); let s = r.int(0, 4); while (s === p || s === q) s = r.int(0, 4);
      const t = r.int(0, 6);
      const ps = pos(p), qs = pos(q), ss = pos(s);
      if (t === 0 && (ps === 0 || ps === 4)) return { f: pm => pm.indexOf(p) === 0 || pm.indexOf(p) === 4, t: `${names[p]} sits at one of the two ends.` };
      if (t === 1 && ps !== 0 && ps !== 4) return { f: pm => pm.indexOf(p) !== 0 && pm.indexOf(p) !== 4, t: `${names[p]} does not sit at either end.` };
      if (t === 2 && ps === 2) return { f: pm => pm.indexOf(p) === 2, t: `${names[p]} sits in the middle seat.` };
      if (t === 3 && Math.abs(ps - qs) === 1) return { f: pm => Math.abs(pm.indexOf(p) - pm.indexOf(q)) === 1, t: `${names[p]} and ${names[q]} sit next to each other.` };
      if (t === 4 && ps === qs + 1) return { f: pm => pm.indexOf(p) === pm.indexOf(q) + 1, t: `${names[p]} sits immediately to the right of ${names[q]}.` };
      if (t === 5 && ps < qs) return { f: pm => pm.indexOf(p) < pm.indexOf(q), t: `${names[p]} sits somewhere to the left of ${names[q]}.` };
      if (t === 6 && ((qs < ps && ps < ss) || (ss < ps && ps < qs))) return { f: pm => { const a = pm.indexOf(p), b = pm.indexOf(q), c = pm.indexOf(s); return (b < a && a < c) || (c < a && a < b); }, t: `${names[p]} sits somewhere between ${names[q]} and ${names[s]}.` };
      if (t === 3 && Math.abs(ps - qs) !== 1 && r.chance(0.5)) return { f: pm => Math.abs(pm.indexOf(p) - pm.indexOf(q)) !== 1, t: `${names[p]} and ${names[q]} do not sit next to each other.` };
      return null;
    };
    const target = r.pick([[4, 'seat 5 (the right-hand end)'], [0, 'seat 1 (the left-hand end)'], [2, 'seat 3 (the middle)'], [1, 'seat 2'], [3, 'seat 4']]);
    const cons = []; let cons_perms = permsAll.slice();
    for (let it = 0; it < 60 && cons.length < 7; it++) {
      const ans = new Set(cons_perms.map(pm => pm[target[0]]));
      if (ans.size === 1 && cons.length >= 3) break;
      const c = mk(); if (!c || cons.some(x => x.t === c.t)) continue;
      const nxt = cons_perms.filter(c.f); if (nxt.length === cons_perms.length) continue; cons.push(c); cons_perms = nxt;
    }
    if (new Set(cons_perms.map(pm => pm[target[0]])).size !== 1 || cons.length < 3) return null;
    const win = hidden[target[0]]; if (!cons_perms.some(pm => pm[target[0]] === win)) return null;
    const answer = names[win];
    const arrangement = cons_perms[0].map(x => names[x]);
    const solved = cons_perms.length === 1 ? arrangement.join(', ') + ' (seats 1 to 5)' : 'the conditions force the person in that seat';
    return { stem: `Five people — ${names.join(', ')} — sit in a row of five seats, numbered 1 to 5 from left to right.\n${cons.map(c => '• ' + c.t).join('\n')}\nWho sits in ${target[1]}?`,
      ans: T(answer), brute: cons_perms.every(pm => pm[target[0]] === win), wrong: names.filter(x => x !== answer).map(x => T(x)),
      sol: `Check the conditions against all arrangements: ${cons_perms.length === 1 ? 'only one arrangement works — ' + solved + '.' : 'in every arrangement that works, ' + answer + ' is in ' + target[1] + '.'}` };
  });

  // ---------------------------------------------------------------- truth-teller / liar
  reg('logic_liar', 'liar', 2, (r) => {
    const P = ['A', 'B', 'C'];
    for (let attempt = 0; attempt < 60; attempt++) {
      const stm = P.map((me, i) => {
        const others = P.map((_, k) => k).filter(k => k !== i), j = r.pick(others), k = others.find(x => x !== j);
        const t = r.int(0, 4);
        if (t === 0) return { t: `"${P[j]} is a liar."`, f: ty => ty[j] === 'L' };
        if (t === 1) return { t: `"${P[j]} is a truth-teller."`, f: ty => ty[j] === 'T' };
        if (t === 2) return { t: `"${P[j]} and ${P[k]} are both liars."`, f: ty => ty[j] === 'L' && ty[k] === 'L' };
        if (t === 3) return { t: `"Exactly one of ${P[j]} and ${P[k]} is a liar."`, f: ty => (ty[j] === 'L') !== (ty[k] === 'L') };
        return { t: `"At least one of ${P[j]} and ${P[k]} is a truth-teller."`, f: ty => ty[j] === 'T' || ty[k] === 'T' };
      });
      const sols = []; for (let m = 0; m < 8; m++) { const ty = P.map((_, i) => (m & (1 << i) ? 'T' : 'L')); if (ty.every((tt, i) => (tt === 'T') === stm[i].f(ty))) sols.push(ty); }
      if (sols.length !== 1) continue;
      const ty = sols[0], tn = ty.filter(x => x === 'T').length;
      const lines = P.map((p, i) => `• ${p} says: ${stm[i].t}`).join('\n');
      const head = `Each of A, B and C is either a truth-teller (always tells the truth) or a liar (always lies).\n${lines}\n`;
      if (tn === 1) { const w = P[ty.indexOf('T')]; return { stem: head + 'Who is the truth-teller?', ans: T(w), brute: true, wrong: P.filter(x => x !== w).map(x => T(x)).concat([T('Nobody', ['none', 'no one'])]), sol: `Try each possibility and check every statement: the only consistent case is ${P.map((p, i) => p + ' = ' + (ty[i] === 'T' ? 'truth-teller' : 'liar')).join(', ')}.` }; }
      if (tn === 2) { const w = P[ty.indexOf('L')]; return { stem: head + 'Who is the liar?', ans: T(w), brute: true, wrong: P.filter(x => x !== w).map(x => T(x)).concat([T('Nobody', ['none', 'no one'])]), sol: `Try each possibility and check every statement: the only consistent case is ${P.map((p, i) => p + ' = ' + (ty[i] === 'T' ? 'truth-teller' : 'liar')).join(', ')}.` }; }
      const lc = 3 - tn; return { stem: head + 'How many of the three are liars?', ans: V.int(lc), brute: lc, wrong: I([0, 1, 2, 3].filter(x => x !== lc)), sol: `Try each possibility and check every statement: the only consistent case is ${P.map((p, i) => p + ' = ' + (ty[i] === 'T' ? 'truth-teller' : 'liar')).join(', ')}.` };
    }
    return null;
  });

  // ---------------------------------------------------------------- clock
  reg('logic_clock', 'clock', 2, (r) => {
    if (r.chance(0.65)) {
      const h = r.int(1, 11), m = r.pick([0, 10, 15, 20, 25, 30, 35, 40, 45, 50, 5, 12, 24, 36, 48]);
      const hh = 30 * h + 0.5 * m, mm = 6 * m; let d = Math.abs(hh - mm); d = Math.min(d, 360 - d);
      return { stem: `What is the smaller angle between the hour hand and the minute hand of a clock at ${h}:${String(m).padStart(2, '0')}?`, ans: V.q(Math.round(d * 100), 100), brute: (() => { const a = (h % 12) / 12 * 360 + m / 60 * 30, b = m / 60 * 360; const x = Math.abs(a - b) % 360; return Math.min(x, 360 - x); })(), wrong: [V.q(Math.round(Math.abs(30 * h - 6 * m) * 100), 100), V.q(Math.round((360 - d) * 100), 100), V.q(Math.round((d + 15) * 100), 100), V.q(Math.round(Math.abs(30 * h - 5 * m) * 100), 100)].filter(w => Math.abs(w.v - d) > 1e-9),
        sol: `Hour hand: 30·${h} + 0.5·${m} = ${H.fmtDec(hh)}°. Minute hand: 6·${m} = ${mm}°. Difference = ${H.fmtDec(Math.abs(hh - mm))}°${Math.abs(hh - mm) > 180 ? '; the smaller angle is 360° minus that' : ''} = ${H.fmtDec(d)}°.` };
    }
    const h = r.int(1, 10); let best = 0, bv = 1e9; for (let t = 0; t < 60; t += 0.0005) { const df = Math.abs(((30 * h + 0.5 * t) - 6 * t) % 360); const v = Math.min(df, 360 - df); if (v < bv) { bv = v; best = t; } }
    return { stem: `Between ${h} o'clock and ${h + 1} o'clock, at how many minutes after ${h}:00 do the hour hand and the minute hand first overlap?`, ans: V.q(60 * h, 11), brute: best, wrong: [V.q(5 * h, 1), V.q(60 * h, 12), V.q(60 * h + 11, 11), V.q(h * 5 + 1, 1)].filter(w => Math.abs(w.v - 60 * h / 11) > 1e-6),
      sol: `The minute hand gains 5.5° per minute on the hour hand, which starts ${30 * h}° ahead. Overlap after ${30 * h}/5.5 = ${V.q(60 * h, 11).canon} minutes.` };
  });

  // ---------------------------------------------------------------- calendar
  const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const wdText = w => T(WD[w]);
  reg('logic_calendar', 'calendar', 2, (r) => {
    const kind = r.pick(['dates', 'offset', 'count']);
    if (kind === 'dates') {
      const m1 = r.int(0, 11), d1 = r.int(1, 28), m2 = r.int(0, 11), d2 = r.int(1, 28); if (m1 === m2 && d1 === d2) return null;
      const dt = (m, d) => Date.UTC(2027, m, d), w1 = new Date(dt(m1, d1)).getUTCDay(), diff = Math.round((dt(m2, d2) - dt(m1, d1)) / 86400000);
      const ans = (((w1 + diff) % 7) + 7) % 7, real = new Date(dt(m2, d2)).getUTCDay();
      return { stem: `In 2027 (not a leap year), ${d1} ${MN[m1]} is a ${WD[w1]}. What day of the week is ${d2} ${MN[m2]}?`, ans: wdText(ans), brute: real === ans ? true : NaN, wrong: [1, 2, 3, 4, 5, 6].map(k => wdText((ans + k) % 7)), sol: `There are ${Math.abs(diff)} days between the dates; ${Math.abs(diff)} = 7·${Math.floor(Math.abs(diff) / 7)} + ${Math.abs(diff) % 7}. Shifting ${WD[w1]} ${diff >= 0 ? 'forward' : 'back'} by ${Math.abs(diff) % 7} day(s) gives ${WD[ans]}.` };
    }
    if (kind === 'offset') {
      const w = r.int(0, 6), N = r.int(40, 400); let cur = w; for (let i = 0; i < N; i++) cur = (cur + 1) % 7;
      return { stem: `Today is ${WD[w]}. What day of the week will it be ${N} days from today?`, ans: wdText((w + N) % 7), brute: cur === (w + N) % 7 ? true : NaN, wrong: [1, 2, 3, 4, 5, 6].map(k => wdText(((w + N) % 7 + k) % 7)), sol: `${N} = 7·${Math.floor(N / 7)} + ${N % 7}, so move forward ${N % 7} day(s) from ${WD[w]}: ${WD[(w + N) % 7]}.` };
    }
    const days = r.pick([28, 29, 30, 31]), w = r.int(0, 6), w2 = r.int(0, 6); let c = 0; for (let d = 1; d <= days; d++) if ((w + d - 1) % 7 === w2) c++;
    return { stem: `A month has ${days} days and its first day is a ${WD[w]}. How many ${WD[w2]}s does the month contain?`, ans: V.int(c), brute: c, wrong: I([3, 4, 5, 6].filter(x => x !== c)), sol: `${days} = 28 + ${days - 28}: every weekday occurs 4 times, and the first ${days - 28} weekday(s) from ${WD[w]} occur 5 times. ${WD[w2]} occurs ${c} times.` };
  });

  // ---------------------------------------------------------------- work rates
  reg('logic_work_rate', 'work', 2, (r) => {
    const kind = r.pick(['two', 'three', 'pipe']);
    if (kind === 'two') { const [a, b] = r.pick([[6, 3], [12, 6], [10, 15], [20, 30], [4, 12], [8, 24], [15, 10], [9, 18], [12, 4], [30, 20], [6, 12], [10, 40]]); const t = a * b / (a + b), nm = r.sample(H.NAMES, 2);
      let acc = 0, tt = 0; while (acc < 1) { acc += 1 / a + 1 / b; tt += 1; } const bt = (() => { let s = 0, x = 0; while (s < 1 - 1e-12) { s += (1 / a + 1 / b) / 1000; x += 1 / 1000; } return x; })();
      return { stem: `${nm[0]} can finish a job in ${a} hours and ${nm[1]} can finish the same job in ${b} hours. Working together, how many hours do they need?`, ans: V.q(a * b, a + b), brute: bt, wrong: [V.q(a + b, 2), V.q(a + b, 1), V.q(a * b, 1), V.q(Math.abs(a - b), 1)].filter(w => Math.abs(w.v - t) > 1e-9), sol: `Rates add: 1/${a} + 1/${b} = ${F(a + b, a * b).disp()} of the job per hour, so the time is ${V.q(a * b, a + b).canon} hours.` }; }
    if (kind === 'three') { const [a, b, c] = r.pick([[6, 3, 2], [12, 6, 4], [10, 15, 30], [20, 30, 60], [8, 8, 4], [12, 12, 6], [15, 15, 15], [18, 9, 6]]); const t = F(1).div(F(1, a).add(F(1, b)).add(F(1, c)));
      return { stem: `Three machines can complete an order alone in ${a}, ${b} and ${c} hours respectively. Working together, how many hours do they need?`, ans: V.q(t.n, t.d), brute: 1 / (1 / a + 1 / b + 1 / c), wrong: [V.q(a + b + c, 3), V.q(a * b * c, a + b + c), V.q(Math.min(a, b, c), 1), V.q(a + b + c, 1)].filter(w => Math.abs(w.v - t.val()) > 1e-9), sol: `1/${a} + 1/${b} + 1/${c} = ${F(1, a).add(F(1, b)).add(F(1, c)).disp()} per hour, so the time is ${t.disp()} hours.` }; }
    const [a, b] = r.pick([[6, 12], [4, 12], [10, 15], [6, 9], [12, 18], [5, 20], [8, 24], [3, 4]]);
    const t = F(a * b, b - a);
    return { stem: `A tap fills an empty tank in ${a} hours, but a leak at the bottom empties a full tank in ${b} hours. If the tap is open and the leak is not repaired, how many hours does it take to fill the empty tank?`, ans: V.q(t.n, t.d), brute: 1 / (1 / a - 1 / b), wrong: [V.q(a + b, 1), V.q(a * b, a + b), V.q(b - a, 1), V.q(a * b, b + a + 1)].filter(w => Math.abs(w.v - t.val()) > 1e-9), sol: `Net rate = 1/${a} − 1/${b} = ${F(b - a, a * b).disp()} per hour, so the time is ${t.disp()} hours.` };
  });

  // ---------------------------------------------------------------- gears
  reg('logic_gears', 'gear', 1, (r) => {
    for (let k = 0; k < 20; k++) {
      const p = r.int(2, 7), q = r.int(2, 7); if (H.gcd(p, q) !== 1 || p === q) continue; const g = r.int(4, 10), t1 = g * p, t2 = g * q; const small = t1 < t2;
      const turns = r.int(2, 6) * (small ? q : p); // turns of gear 1
      const turns2 = t1 * turns / t2;
      return { stem: `A gear with ${t1} teeth meshes with a gear with ${t2} teeth. When the ${t1}-tooth gear makes ${turns} full turns, how many turns does the ${t2}-tooth gear make?`, ans: V.q(Math.round(turns2 * 100), 100), brute: (t1 * turns) / t2, wrong: [V.q(t2 * turns, t1), V.q(turns * 100, 100), V.q(t2 - t1 + turns, 1), V.q(Math.round(turns2 * 200), 100)].filter(w => Math.abs(w.v - turns2) > 1e-9), sol: `Teeth passing the contact point must be equal: ${t1}·${turns} = ${t2}·x, so x = ${V.q(Math.round(turns2 * 100), 100).canon}.` };
    }
    return null;
  });

  // ---------------------------------------------------------------- speeds
  reg('logic_average_speed', 'speed', 2, (r) => {
    const kind = r.pick(['avg', 'avg', 'tunnel', 'meet']);
    if (kind === 'avg') { const v1 = r.pick([2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 40, 60]), v2 = r.pick([2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 40, 60]); if (v1 === v2) return null; const a = F(2 * v1 * v2, v1 + v2); const nm = r.pick(H.NAMES);
      return { stem: `${nm} drives from town A to town B at ${v1} km/h and returns along the same road at ${v2} km/h. What is the average speed for the whole round trip, in km/h?`, ans: V.q(a.n, a.d), brute: 2 / (1 / v1 + 1 / v2), wrong: [V.q(v1 + v2, 2), V.q(v1 * v2, v1 + v2), V.q(2 * (v1 + v2), 1), V.q(Math.abs(v1 - v2), 1)].filter(w => Math.abs(w.v - a.val()) > 1e-9), sol: `Average speed = total distance / total time = 2d/(d/${v1} + d/${v2}) = ${a.disp()} km/h (not the average of ${v1} and ${v2}).` }; }
    if (kind === 'tunnel') { const v = r.pick([10, 15, 20, 25]), tt = r.int(8, 40) * 5, L = r.int(2, 10) * 20, T0 = v * tt - L; if (T0 <= 0 || T0 % 10 !== 0) return null; return { stem: `A train ${L} m long travels at ${v} m/s. How many seconds does it take to pass completely through a tunnel ${T0} m long (from the moment the front enters until the rear leaves)?`, ans: V.int(tt), brute: (L + T0) / v, wrong: I([T0 / v, L / v, (T0 - L) / v, tt + 10]).filter(w => Number.isInteger(w.v) && w.v !== tt), sol: `The train must cover its own length plus the tunnel: (${L} + ${T0})/${v} = ${tt} s.` }; }
    const v1 = r.int(30, 80), v2 = r.int(30, 80), D = (v1 + v2) * r.int(1, 4); return { stem: `Two cars start at the same time from two cities ${D} km apart and drive towards each other at ${v1} km/h and ${v2} km/h. After how many hours do they meet?`, ans: V.int(D / (v1 + v2)), brute: D / (v1 + v2), wrong: I([D / Math.max(v1, v2) | 0, D / ((v1 + v2) / 2) | 0, D / (v1 + v2) + 1, Math.abs(D - v1 - v2)]).filter(w => w.v !== D / (v1 + v2)), sol: `They close the gap at ${v1} + ${v2} = ${v1 + v2} km/h, so they meet after ${D}/${v1 + v2} = ${D / (v1 + v2)} hours.` };
  });

  // ---------------------------------------------------------------- mislabelled boxes
  reg('logic_boxes', 'box', 2, (r) => {
    const sets = [['Apples', 'Oranges', 'Mixed'], ['Red balls', 'Blue balls', 'Mixed'], ['Coins', 'Buttons', 'Mixed']];
    const [a, b, m] = r.pick(sets);
    if (r.chance(0.5)) return { stem: `Three boxes are labelled "${a}", "${b}" and "${m}". Every label is wrong. You may take out one item from one box without looking inside, and then you must correctly relabel all three boxes. Which box should you take the item from?`, ans: T(`The box labelled "${m}"`, [m, `box labelled ${m}`, `the ${m} box`]), brute: true, wrong: [T(`The box labelled "${a}"`), T(`The box labelled "${b}"`), T('Any box — it makes no difference')], sol: `The box labelled "${m}" cannot be mixed, so it holds only one kind of item. Whatever you take out tells you what that box really is, and the other two follow because every label is wrong.` };
    const got = r.pick([a, b]), other = got === a ? b : a;
    const askLabel = other;
    return { stem: `Three boxes are labelled "${a}", "${b}" and "${m}". Every label is wrong. You take one item out of the box labelled "${m}" and it turns out to be from the "${got}" group. What is really in the box labelled "${askLabel}"?`, ans: T(m, ['mixed']), brute: true, wrong: [T(a), T(b), T('Cannot be determined', ['cannot be determined', 'unknown'])].filter(w => w.canon !== m), sol: `The box labelled "${m}" holds only ${got}. The box labelled "${askLabel}" cannot hold ${askLabel}, and ${got} is already taken, so it holds the mixed items.` };
  });

  // ---------------------------------------------------------------- riddle-style puzzles
  reg('logic_lily_pads', 'puzzle', 1, (r) => {
    const N = r.int(12, 48), f = r.pick([2, 2, 2, 3]), back = r.pick(f === 2 ? [1, 2, 3] : [1, 2]); const frac = f ** back, size = d => Math.pow(f, d - N);
    let d = 1; while (Math.abs(size(d) - 1 / frac) > 1e-12 && d < 100) d++;
    return { stem: `A patch of water lilies ${f === 2 ? 'doubles' : 'triples'} in size every day. It takes ${N} days to cover the whole pond. On which day does the patch cover ${back === 1 && f === 2 ? 'half' : '1/' + frac + ' of'} the pond?`.replace('1/2 of', 'half of'), ans: V.int(N - back), brute: d, wrong: I([N - back - 1, N - back + 1, Math.round(N / frac), N / 2 | 0, N - 2 * back]).filter(w => w.v !== N - back), sol: `On day ${N} the pond is full. Each day the patch ${f === 2 ? 'doubles' : 'triples'}, so ${back} day${back > 1 ? 's' : ''} earlier it was 1/${frac} of the pond: day ${N - back}.` };
  });
  reg('logic_clock_strikes', 'puzzle', 1, (r) => {
    const n1 = r.int(3, 7), gap = r.int(2, 6), n2 = n1 + r.int(2, 6), t1 = gap * (n1 - 1);
    return { stem: `A clock takes ${t1} seconds to strike ${n1} o'clock (the strikes are evenly spaced). How many seconds does it take to strike ${n2} o'clock?`, ans: V.int(gap * (n2 - 1)), brute: (t1 / (n1 - 1)) * (n2 - 1), wrong: I([t1 * n2 / n1 | 0, gap * n2, gap * (n2 - 1) + gap, t1 + gap * (n2 - n1) + gap]).filter(w => w.v !== gap * (n2 - 1)), sol: `${n1} strikes have ${n1 - 1} gaps, so each gap lasts ${t1}/${n1 - 1} = ${gap} s. ${n2} strikes have ${n2 - 1} gaps: ${gap * (n2 - 1)} s.` };
  });
  reg('logic_trees_road', 'puzzle', 1, (r) => {
    const d = r.pick([5, 6, 8, 10, 12]), k = r.int(4, 20), L = d * k, withEnds = r.chance(0.7);
    return { stem: `Trees are planted along a straight road ${L} m long, one every ${d} m${withEnds ? ', with a tree at both ends of the road' : ', with a tree at only one of the two ends'}. How many trees are planted?`, ans: V.int(withEnds ? k + 1 : k), brute: (() => { let c = 0; for (let x = withEnds ? 0 : d; x <= L; x += d) c++; return c; })(), wrong: I([k, k + 1, k + 2, k - 1, L / 2 | 0]).filter(w => w.v !== (withEnds ? k + 1 : k)), sol: withEnds ? `${L}/${d} = ${k} gaps, and one more tree than gaps: ${k + 1}.` : `${k} gaps and only one end has a tree: ${k} trees.` };
  });
  reg('logic_bat_ball', 'puzzle', 1, (r) => {
    const ball = r.pick([5, 10, 15, 20, 25]), diff = r.pick([100, 200, 50]), T0 = 2 * ball + diff;
    return { stem: `A bat and a ball cost ${T0} cents together. The bat costs ${diff} cents more than the ball. How many cents does the ball cost?`, ans: V.int(ball), brute: (T0 - diff) / 2, wrong: I([T0 - diff, T0 - diff / 2 * 0 - diff + 0 + 0 || ball + 5, 2 * ball, ball * 2 + 5, ball + 10]).filter(w => w.v !== ball), sol: `Ball + (ball + ${diff}) = ${T0}, so 2·ball = ${T0 - diff} and the ball costs ${ball} cents (not ${T0 - diff}).` };
  });
  reg('logic_sheep', 'puzzle', 1, (r) => {
    const N = r.int(12, 30), k = r.int(3, 9);
    return { stem: `A farmer has ${N} sheep. All but ${k} of them run away. How many sheep does the farmer have left?`, ans: V.int(k), brute: N - (N - k), wrong: I([N - k, N, k + 1, 0]).filter(w => w.v !== k), sol: `"All but ${k}" means ${k} sheep stay. The farmer has ${k} left.` };
  });
  reg('logic_floors', 'puzzle', 1, (r) => {
    const per = r.int(5, 15), f1 = r.int(3, 5), f2 = r.int(f1 + 2, 9);
    return { stem: `${f1 - 1} flights of stairs take ${per * (f1 - 1)} seconds to climb at a constant pace. How many seconds does it take to climb ${f2 - 1} flights?`.replace(/\d+ flights of stairs take/, `Going from floor 1 to floor ${f1} takes ${per * (f1 - 1)} seconds at a constant pace. How many seconds does it take to go from floor 1 to floor ${f2}? (Ignore this: )`).replace(' (Ignore this: )', '').replace(/ seconds to climb at a constant pace\. How many seconds does it take to climb \d+ flights\?/, ''), ans: V.int(per * (f2 - 1)), brute: (per * (f1 - 1)) / (f1 - 1) * (f2 - 1), wrong: I([per * f2, per * f1 * f2 / f1, per * (f2 - 1) + per, Math.round(per * (f1 - 1) * f2 / f1)]).filter(w => w.v !== per * (f2 - 1)), sol: `Going up ${f1 - 1} floors takes ${per * (f1 - 1)} s, so each floor takes ${per} s. From floor 1 to floor ${f2} is ${f2 - 1} floors: ${per * (f2 - 1)} s.` };
  });
  reg('logic_chicken_rabbit', 'puzzle', 2, (r) => {
    const c = r.int(4, 20), rb = r.int(3, 15), heads = c + rb, legs = 2 * c + 4 * rb;
    return { stem: `A farm has only chickens (2 legs each) and rabbits (4 legs each). Together they have ${heads} heads and ${legs} legs. How many rabbits are there?`, ans: V.int(rb), brute: (legs - 2 * heads) / 2, wrong: I([c, rb + 1, rb - 1, heads - rb + 1, legs / 4 | 0]).filter(w => w.v !== rb), sol: `If all ${heads} were chickens there would be ${2 * heads} legs; the extra ${legs - 2 * heads} legs come from rabbits, each adding 2: ${rb} rabbits.` };
  });
  reg('logic_gauss_sum', 'puzzle', 1, (r) => {
    const N = r.pick([20, 30, 40, 50, 60, 80, 100, 120, 200]), step = r.pick([1, 1, 2, 5]);
    let s = 0; for (let i = 1; i <= N; i++) s += i * step;
    return { stem: step === 1 ? `Find the value of 1 + 2 + 3 + … + ${N}.` : `Find the value of ${step} + ${2 * step} + ${3 * step} + … + ${N * step}.`, ans: V.int(N * (N + 1) / 2 * step), brute: s, wrong: I([N * (N - 1) / 2 * step, N * N * step, N * (N + 1) * step, N * (N + 1) / 2 * step + step]).filter(w => w.v !== s), sol: `Pair the terms: ${step === 1 ? `${N}(${N} + 1)/2` : `${step}·${N}(${N} + 1)/2`} = ${s}.` };
  });
  reg('logic_price_ratio', 'ratio', 2, (r) => {
    const a = r.pick([3, 4, 5, 6]), b = r.pick([2, 3, 4, 5, 8]), pa = r.int(2, 9) * a, pb = r.int(2, 9) * b; if (a === b && pa === pb) return null;
    const ratio = F(pa * b, pb * a);
    return { stem: `${a} apples cost $${pa} and ${b} oranges cost $${pb}. What is the ratio of the price of one apple to the price of one orange? (Give it as a fraction, apple : orange.)`, ans: V.q(ratio.n, ratio.d), brute: (pa / a) / (pb / b), wrong: [V.q(pa * pb, 1), V.q(pa * a, pb * b), V.q(pa, pb), V.q(ratio.d, ratio.n)].filter(w => Math.abs(w.v - ratio.val()) > 1e-9), sol: `One apple costs $${F(pa, a).disp()} and one orange costs $${F(pb, b).disp()}. The ratio is ${ratio.disp()}.` };
  });
  reg('logic_mixture', 'ratio', 2, (r) => {
    const a = r.pick([10, 20, 30, 40]), p = r.pick([30, 40, 50, 60]), q = r.pick([10, 20, 25, 30].filter(x => x < p)), x = a * (p / q - 1);
    if (!Number.isInteger(x) && Math.abs(x * 4 - Math.round(x * 4)) > 1e-9) return null;
    return { stem: `${a} litres of a ${p}% salt solution are diluted by adding pure water until the solution is ${q}% salt. How many litres of water are added?`, ans: V.q(Math.round(x * 100), 100), brute: ((a * p / 100) / (q / 100)) - a, wrong: [V.q(Math.round(a * (p - q) / 100 * 100), 100), V.q(Math.round(a * q / p * 100), 100), V.q(Math.round((x + 5) * 100), 100), V.q(Math.round(a * (p / q) * 100), 100)].filter(w => Math.abs(w.v - x) > 1e-9), sol: `Salt = ${a}·${p}% = ${H.fmtDec(a * p / 100)} L stays the same. New total volume = ${H.fmtDec(a * p / 100)}/${q}% = ${H.fmtDec(a * p / q)} L, so the water added is ${H.fmtDec(a * p / q)} − ${a} = ${H.fmtDec(x)} L.` };
  });

  // ---------------------------------------------------------------- knight / chess
  const knightBFS = (tx, ty, B) => { const dist = new Map(); const key = (x, y) => x + ',' + y; const q = [[0, 0]]; dist.set(key(0, 0), 0); const mv = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]; while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) return dist.get(key(x, y)); for (const [dx, dy] of mv) { const nx = x + dx, ny = y + dy; if (Math.abs(nx) > B || Math.abs(ny) > B || dist.has(key(nx, ny))) continue; dist.set(key(nx, ny), dist.get(key(x, y)) + 1); q.push([nx, ny]); } } return -1; };
  reg('logic_knight', 'knight', 2, (r) => {
    if (r.chance(0.7)) {
      const tx = r.int(0, 5), ty = r.int(0, 5); if (tx + ty === 0) return null;
      const a = knightBFS(tx, ty, 12), b = knightBFS(tx, ty, 9);
      return { stem: `A chess knight stands on the square (0, 0) of a very large chessboard and moves in the usual L-shape (two squares in one direction and one square perpendicular). What is the smallest number of moves needed to reach the square (${tx}, ${ty})?`, ans: V.int(a), brute: b, wrong: I([a + 1, a - 1, a + 2, Math.max(1, Math.ceil((tx + ty) / 3))]).filter(w => w.v !== a && w.v > 0), sol: `Search move by move (breadth-first) from (0, 0): the target (${tx}, ${ty}) is first reached after ${a} moves.` };
    }
    const k = r.int(3, 20), even = k % 2 === 0;
    return { stem: `A knight starts on a white square of a chessboard. After exactly ${k} moves, can it be on a white square again?`, ans: T(even ? 'Yes' : 'No'), brute: true, wrong: [T(even ? 'No' : 'Yes')].concat([T('Only on the first move', ['only on the first move']), T('It depends on the starting square', ['it depends'])]), sol: `Every knight move changes the colour of the square. After ${k} moves the colour has changed ${k} times, so it is white again only if ${k} is even.` };
  });

  // ---------------------------------------------------------------- counting
  reg('logic_grid_counting', 'count', 2, (r) => {
    const N = r.int(3, 8), kind = r.pick(['squares', 'rects', 'stairs']);
    if (kind === 'squares') { let c = 0; for (let k = 1; k <= N; k++) c += (N - k + 1) ** 2; return { stem: `How many squares of any size (with sides along the grid lines) are there on an ${N} × ${N} chessboard?`, ans: V.int(c), brute: (() => { let t = 0; for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let s = 1; x + s <= N && y + s <= N; s++) t++; return t; })(), wrong: I([N * N, c - N, c + N, N * N + (N - 1) ** 2 + (N - 2) ** 2]).filter(w => w.v !== c), sol: `There are (${N} − k + 1)² squares of side k; adding for k = 1…${N} gives ${c}.` }; }
    if (kind === 'rects') { const c = H.nCr(N + 1, 2) ** 2; return { stem: `How many rectangles of any size (including squares, with sides along the grid lines) are there on an ${N} × ${N} chessboard?`, ans: V.int(c), brute: (() => { let t = 0; for (let x1 = 0; x1 < N; x1++) for (let x2 = x1 + 1; x2 <= N; x2++) for (let y1 = 0; y1 < N; y1++) for (let y2 = y1 + 1; y2 <= N; y2++) t++; return t; })(), wrong: I([N * N, H.nCr(N + 1, 2), c - N, c + N]).filter(w => w.v !== c), sol: `Choose 2 of the ${N + 1} vertical lines and 2 of the ${N + 1} horizontal lines: C(${N + 1}, 2)² = ${c}.` }; }
    const S = r.int(5, 11), f = [1, 1]; for (let i = 2; i <= S; i++) f.push(f[i - 1] + f[i - 2]);
    return { stem: `A staircase has ${S} steps. You climb it taking either 1 step or 2 steps at a time. In how many different ways can you reach the top?`, ans: V.int(f[S]), brute: (() => { const w = [1, 1]; for (let i = 2; i <= S; i++) w[i] = w[i - 1] + w[i - 2]; return w[S]; })(), wrong: I([S, f[S] - 1, f[S] + 1, f[S - 1]]).filter(w => w.v !== f[S]), sol: `Let w(k) be the number of ways to reach step k: w(k) = w(k − 1) + w(k − 2), with w(1) = 1 and w(2) = 2. This gives w(${S}) = ${f[S]}.` };
  });

  // ---------------------------------------------------------------- directions
  reg('logic_directions', 'dir', 1, (r) => {
    if (r.chance(0.6)) {
      const steps = []; const dirs = [['north', 0, 1], ['east', 1, 0], ['south', 0, -1], ['west', -1, 0]]; let x = 0, y = 0;
      const k = r.int(3, 4), L = []; let last = -1; for (let i = 0; i < k; i++) { let d; do { d = r.int(0, 3); } while (d === last || (last >= 0 && (d + 2) % 4 === last)); last = d; const len = r.int(2, 9); L.push([d, len]); x += dirs[d][1] * len; y += dirs[d][2] * len; }
      if (x === 0 && y === 0) return null;
      return { stem: `A hiker walks ${L.map(l => l[1] + ' km ' + dirs[l[0]][0]).join(', then ')}. How far is the hiker from the starting point, in a straight line?`, ans: V.rad(1, x * x + y * y), brute: Math.hypot(x, y), wrong: [V.int(L.reduce((s, l) => s + l[1], 0)), V.int(Math.abs(x) + Math.abs(y)), V.rad(1, x * x + y * y + 1), V.rad(1, Math.abs(x * x - y * y) || 2)], sol: `Net displacement: ${n(x)} km east, ${n(y)} km north. Distance = √(${x * x} + ${y * y}) = ${V.rad(1, x * x + y * y).canon} km.` };
    }
    const names = ['North', 'East', 'South', 'West']; let d = r.int(0, 3); const start = d; const ops = []; const k = r.int(3, 5);
    for (let i = 0; i < k; i++) { const o = r.pick(['turns right', 'turns left', 'turns around']); ops.push(o); d = (d + (o === 'turns right' ? 1 : o === 'turns left' ? 3 : 2)) % 4; }
    return { stem: `A person faces ${names[start]}. Then ${ops.join(', then ')}. Which direction does the person face now?`, ans: T(names[d]), brute: true, wrong: names.filter(x => x !== names[d]).map(x => T(x)), sol: `Track the direction step by step (right = 90° clockwise, left = 90° anticlockwise, around = 180°): the person ends up facing ${names[d]}.` };
  });

  // ---------------------------------------------------------------- pigeonhole
  reg('logic_pigeonhole', 'pigeon', 2, (r) => {
    const colors = r.pick([['red', 'blue', 'green'], ['black', 'white'], ['red', 'blue', 'green', 'yellow']]), need = r.pick([2, 2, 3]);
    const counts = colors.map(() => r.int(need + 1, need + 6)); const worst = counts.reduce((s, c) => s + Math.min(c, need - 1), 0), ans = worst + 1;
    const nm = r.pick(['socks', 'marbles', 'cards']);
    return { stem: `A drawer contains ${colors.map((c, i) => counts[i] + ' ' + c).join(', ')} ${nm}. You pick ${nm} in the dark, without looking. What is the smallest number you must pick to be certain of having at least ${need} of the same colour?`, ans: V.int(ans), brute: ans, wrong: I([ans - 1, ans + 1, colors.length * need, counts.reduce((a, b) => a + b, 0) - 1, need + 1]).filter(w => w.v !== ans && w.v > 0), sol: `Worst case: you pick ${need - 1} of each colour without success (${worst} ${nm}). The next pick must give ${need} of one colour: ${worst} + 1 = ${ans}.` };
  });
})();
