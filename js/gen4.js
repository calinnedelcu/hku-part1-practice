/* gen4.js — generators: probability, statistics, combinatorics */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, n = H.n, F = H.F, R = H.reg, M = H.MINUS;
  const I = arr => arr.map(x => V.int(x));
  const fr = f => V.frOf(f);
  const PI = Math.PI;
  const perms = arr => { if (arr.length <= 1) return [arr.slice()]; const out = []; arr.forEach((x, i) => { const rest = arr.slice(0, i).concat(arr.slice(i + 1)); perms(rest).forEach(p => out.push([x].concat(p))); }); return out; };
  const combos = (arr, k) => { if (k === 0) return [[]]; if (arr.length < k) return []; const [h, ...t] = arr; return combos(t, k - 1).map(c => [h].concat(c)).concat(combos(t, k)); };
  const fracWrong = (c, tot, extra) => { const a = [F(c + 1, tot), F(Math.max(c - 1, 0), tot), F(c, tot / 2 | 0 || 1), F(c * 2, tot)].concat(extra || []); return a.map(fr); };

  // =============================== PROBABILITY ===============================
  R({ id: 'prob_two_dice', topic: 'prob', diff: 1, types: ['mc', 'fill'], make(r) {
    const kinds = ['sum', 'sumge', 'prodeven', 'same', 'atleast', 'sumprime', 'diff', 'max'];
    const kind = r.pick(kinds), s = r.int(2, 12), k = r.int(1, 6), d = r.int(1, 4);
    let pred, txt;
    switch (kind) {
      case 'sum': pred = (a, b) => a + b === s; txt = `the sum of the two numbers is ${s}`; break;
      case 'sumge': { const t = r.int(6, 11); pred = (a, b) => a + b >= t; txt = `the sum of the two numbers is at least ${t}`; break; }
      case 'prodeven': pred = (a, b) => (a * b) % 2 === 0; txt = 'the product of the two numbers is even'; break;
      case 'same': pred = (a, b) => a === b; txt = 'both dice show the same number'; break;
      case 'atleast': pred = (a, b) => a === k || b === k; txt = `at least one die shows a ${k}`; break;
      case 'sumprime': pred = (a, b) => H.isPrime(a + b); txt = 'the sum of the two numbers is a prime number'; break;
      case 'diff': pred = (a, b) => Math.abs(a - b) === d; txt = `the two numbers differ by exactly ${d}`; break;
      default: pred = (a, b) => Math.max(a, b) === k; txt = `the larger of the two numbers is ${k}`;
    }
    let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (pred(a, b)) c++;
    if (c === 0) return null;
    const ans = F(c, 36);
    return { stem: `Two fair six-sided dice are rolled. What is the probability that ${txt}?`, ans: fr(ans), brute: c / 36, wrong: fracWrong(c, 36, [F(1, 6)]),
      sol: `There are 36 equally likely outcomes. Counting the favourable ones gives ${c}, so the probability is ${c}/36 = ${ans.disp()}.` };
  } });

  const deck = []; for (let rk = 1; rk <= 13; rk++) for (let su = 0; su < 4; su++) deck.push({ rk, su });
  R({ id: 'prob_cards', topic: 'prob', diff: 1, types: ['mc', 'fill'], make(r) {
    const single = [['a heart', c => c.su === 0], ['an ace', c => c.rk === 1], ['a face card (jack, queen or king)', c => c.rk >= 11], ['a red king', c => c.rk === 13 && c.su < 2], ['not a heart', c => c.su !== 0], ['a black card or an ace', c => c.su >= 2 || c.rk === 1]];
    const pairs = [['both cards are hearts', (a, b) => a.su === 0 && b.su === 0], ['both cards are aces', (a, b) => a.rk === 1 && b.rk === 1], ['both cards are face cards', (a, b) => a.rk >= 11 && b.rk >= 11], ['both cards are red', (a, b) => a.su < 2 && b.su < 2], ['one card is an ace and the other is a king', (a, b) => (a.rk === 1 && b.rk === 13) || (a.rk === 13 && b.rk === 1)], ['the two cards are of the same suit', (a, b) => a.su === b.su]];
    if (r.chance(0.4)) {
      const [t, p] = r.pick(single); const c = deck.filter(p).length;
      return { stem: `One card is drawn at random from a standard 52-card deck. What is the probability that it is ${t}?`, ans: fr(F(c, 52)), brute: c / 52, wrong: fracWrong(c, 52), sol: `${c} of the 52 cards qualify, so the probability is ${c}/52 = ${F(c, 52).disp()}.` };
    }
    const [t, p] = r.pick(pairs); let c = 0, tot = 0;
    for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) { tot++; if (p(deck[i], deck[j])) c++; }
    return { stem: `Two cards are drawn at random, without replacement, from a standard 52-card deck. What is the probability that ${t}?`, ans: fr(F(c, tot)), brute: c / tot, wrong: [F(c + 1, tot), F(c, tot * 2), F(c * 2, tot), F(c, 52 * 52)].map(fr),
      sol: `Total pairs: C(52, 2) = ${tot}. Favourable pairs: ${c}. Probability = ${F(c, tot).disp()}.` };
  } });

  R({ id: 'prob_balls_two', topic: 'prob', diff: 1, types: ['mc', 'fill'], make(r) {
    const red = r.int(2, 6), white = r.int(2, 6), kind = r.pick(['both', 'one', 'atleast', 'same']);
    const balls = []; for (let i = 0; i < red; i++) balls.push('R'); for (let i = 0; i < white; i++) balls.push('W');
    let c = 0, tot = 0;
    for (let i = 0; i < balls.length; i++) for (let j = 0; j < balls.length; j++) if (i !== j) { tot++; const a = balls[i], b = balls[j]; if (kind === 'both' ? a === 'R' && b === 'R' : kind === 'one' ? a !== b : kind === 'atleast' ? (a === 'R' || b === 'R') : a === b) c++; }
    const txt = { both: 'both balls are red', one: 'one ball is red and the other is white', atleast: 'at least one ball is red', same: 'the two balls are the same colour' }[kind];
    return { stem: `A bag contains ${red} red balls and ${white} white balls. Two balls are drawn at random without replacement. What is the probability that ${txt}?`, ans: fr(F(c, tot)), brute: c / tot, wrong: [F(c + 1, tot), F(red * red, (red + white) ** 2), F(c, tot * 2), F(tot - c, tot)].map(fr),
      sol: `Total ordered draws: ${red + white}·${red + white - 1} = ${tot}. Favourable: ${c}. Probability = ${F(c, tot).disp()}.` };
  } });

  R({ id: 'prob_independent', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    const ps = [F(1, 2), F(1, 3), F(2, 3), F(1, 4), F(3, 4), F(1, 5), F(2, 5), F(3, 5), F(1, 6), F(5, 6)];
    const a = r.pick(ps), b = r.pick(ps), kind = r.pick(['and', 'or', 'one', 'none']);
    const both = a.mul(b), none = F(1).sub(a).mul(F(1).sub(b));
    const ans = { and: both, or: F(1).sub(none), one: a.mul(F(1).sub(b)).add(b.mul(F(1).sub(a))), none }[kind];
    const txt = { and: 'both events occur', or: 'at least one of the events occurs', one: 'exactly one of the events occurs', none: 'neither event occurs' }[kind];
    return { stem: `Events A and B are independent, with P(A) = ${a.disp()} and P(B) = ${b.disp()}. What is the probability that ${txt}?`, ans: fr(ans), brute: { and: a.val() * b.val(), or: a.val() + b.val() - a.val() * b.val(), one: a.val() * (1 - b.val()) + b.val() * (1 - a.val()), none: (1 - a.val()) * (1 - b.val()) }[kind],
      wrong: [fr(a.add(b)), fr(both), fr(none), fr(F(1).sub(both)), fr(a.mul(F(1).sub(b)))],
      sol: kind === 'and' ? `P(A ∩ B) = P(A)P(B) = ${both.disp()}.` : kind === 'or' ? `P(A ∪ B) = P(A) + P(B) − P(A)P(B) = ${ans.disp()}.` : kind === 'one' ? `P(A)(1 − P(B)) + P(B)(1 − P(A)) = ${ans.disp()}.` : `(1 − P(A))(1 − P(B)) = ${ans.disp()}.` };
  } });

  R({ id: 'prob_coin_tosses', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.int(3, 7), k = r.int(1, N - 1), kind = r.pick(['exact', 'atleast', 'atmost']);
    let c = 0; for (let m = 0; m < (1 << N); m++) { let h = 0; for (let b = 0; b < N; b++) if (m & (1 << b)) h++; if (kind === 'exact' ? h === k : kind === 'atleast' ? h >= k : h <= k) c++; }
    const tot = 1 << N, txt = { exact: `exactly ${k}`, atleast: `at least ${k}`, atmost: `at most ${k}` }[kind];
    return { stem: `A fair coin is tossed ${N} times. What is the probability of getting ${txt} head${k === 1 && kind === 'exact' ? '' : 's'}?`, ans: fr(F(c, tot)), brute: c / tot, wrong: [F(c + 1, tot), F(H.nCr(N, k) + (kind === 'exact' ? 1 : 0), tot * 2), F(k, N), F(c, tot / 2), F(H.nCr(N, k - 1), tot)].map(fr),
      sol: kind === 'exact' ? `C(${N}, ${k}) = ${H.nCr(N, k)} favourable sequences out of 2^{${N}} = ${tot}: ${F(c, tot).disp()}.` : `Add the binomial coefficients: ${c} favourable sequences out of ${tot}, i.e. ${F(c, tot).disp()}.` };
  } });

  R({ id: 'prob_binomial_biased', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.pick([F(2, 3), F(1, 3), F(3, 4), F(1, 4), F(3, 5), F(2, 5)]), N = r.int(3, 4), k = r.int(1, N - 1);
    let tot = F(0); for (let m = 0; m < (1 << N); m++) { let h = 0, pr = F(1); for (let b = 0; b < N; b++) { if (m & (1 << b)) { h++; pr = pr.mul(p); } else pr = pr.mul(F(1).sub(p)); } if (h === k) tot = tot.add(pr); }
    const name = r.pick(H.NAMES);
    return { stem: `${name} makes each free throw with probability ${p.disp()}, independently of the others. In ${N} attempts, what is the probability that ${name} makes exactly ${k}?`, ans: fr(tot), brute: tot.val(),
      wrong: [fr(p.pow(k)), fr(F(H.nCr(N, k)).mul(p.pow(k))), fr(p.pow(k).mul(F(1).sub(p).pow(N - k))), fr(F(H.nCr(N, k)).mul(p.pow(N - k)).mul(F(1).sub(p).pow(k)))],
      sol: `P = C(${N}, ${k})·(${p.disp()})^{${k}}·(${F(1).sub(p).disp()})^{${N - k}} = ${tot.disp()}.` };
  } });

  R({ id: 'prob_expected_value', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    if (r.chance(0.5)) {
      const loss = r.int(1, 4), mult = r.pick([1, 2]);
      let tot = 0; for (let f = 1; f <= 6; f++) tot += f % 2 === 0 ? mult * f : -loss;
      return { stem: `A fair six-sided die is rolled. If the result is even, you win ${mult === 1 ? 'that many' : mult + ' times that many'} dollars; if it is odd, you lose ${loss} dollar${loss === 1 ? '' : 's'}. What is your expected net gain, in dollars?`, ans: V.q(tot, 6), brute: tot / 6, wrong: [V.q(tot + 1, 6), V.q(-tot, 6), V.q(tot, 3), V.q(mult * 12 - 3 * loss, 3)],
        sol: `E = (1/6)(${[1, 2, 3, 4, 5, 6].map(f => n(f % 2 === 0 ? mult * f : -loss)).join(' + ')}) = ${n(tot)}/6 = ${V.q(tot, 6).canon.replace(/-/g, M)}.` };
    }
    const t = [[3, 1], [2, 5], [1, 10]], cnt = t.reduce((s, x) => s + x[0], 0), val = t.reduce((s, x) => s + x[0] * x[1], 0);
    const sc = r.int(1, 3);
    return { stem: `A box contains ${t[0][0] * sc} tickets worth $${t[0][1]}, ${t[1][0] * sc} tickets worth $${t[1][1]} and ${t[2][0] * sc} ticket${t[2][0] * sc > 1 ? 's' : ''} worth $${t[2][1]}. One ticket is drawn at random. What is the expected value of the ticket, in dollars?`, ans: V.q(val, cnt), brute: val / cnt,
      wrong: [V.q(16, 3), V.q(val, cnt + 1), V.int(5), V.q(val + 1, cnt)], sol: `E = (3·1 + 2·5 + 1·10)/6 = ${val}/${cnt} = ${V.q(val, cnt).canon}.` };
  } });

  R({ id: 'prob_geometric', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    const Rr = r.int(2, 6), rr = r.int(1, Rr - 1);
    if (r.chance(0.5)) return { stem: `A point is chosen at random inside a square of side ${2 * Rr}. What is the probability that it lies inside the circle of radius ${rr} centred at the centre of the square?`, ans: V.pi(rr * rr, 4 * Rr * Rr), brute: PI * rr * rr / (4 * Rr * Rr) * 1,
      wrong: [V.pi(rr, 2 * Rr), V.pi(rr * rr, 2 * Rr * Rr), V.fr(rr * rr, 4 * Rr * Rr), V.pi(rr * rr * 2, 4 * Rr * Rr)], sol: `Probability = area of circle / area of square = π·${rr}²/${2 * Rr}² = ${V.pi(rr * rr, 4 * Rr * Rr).canon}.`, _: 0 };
    return { stem: `A dartboard is a disc of radius ${Rr}. A dart lands at a random point of the board. What is the probability that it lands within ${rr} of the centre?`, ans: V.fr(rr * rr, Rr * Rr), brute: rr * rr / (Rr * Rr), wrong: [V.fr(rr, Rr), V.pi(rr * rr, Rr * Rr), V.fr(Rr * Rr - rr * rr, Rr * Rr), V.fr(rr * rr, Rr * Rr + 1)], sol: `Probability = π${rr}²/(π${Rr}²) = ${V.fr(rr * rr, Rr * Rr).canon}.` };
  } });

  R({ id: 'prob_three_dice', topic: 'prob', diff: 3, types: ['mc', 'fill'], make(r) {
    const kind = r.pick(['sum', 'alldiff', 'product']), s = r.int(6, 15);
    let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) { if (kind === 'sum' ? a + b + d === s : kind === 'alldiff' ? a !== b && b !== d && a !== d : a * b * d === 12 * 1 + 0) c++; }
    if (kind === 'product') { c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) if (a * b * d === 24) c++; }
    const txt = kind === 'sum' ? `the sum of the three numbers is ${s}` : kind === 'alldiff' ? 'the three numbers are all different' : 'the product of the three numbers is 24';
    return { stem: `Three fair dice are rolled. What is the probability that ${txt}?`, ans: fr(F(c, 216)), brute: c / 216, wrong: [F(c + 1, 216), F(c, 36), F(c * 2, 216), F(c - 1 > 0 ? c - 1 : c + 2, 216)].map(fr),
      sol: `There are 6³ = 216 outcomes, of which ${c} are favourable. Probability = ${F(c, 216).disp()}.` };
  } });

  R({ id: 'prob_digit_numbers', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    const digs = r.pick([[1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6], [2, 3, 4, 5, 6, 7]]), kind = r.pick(['even', 'gt', 'div5']);
    const thr = r.pick([30, 40, 50]); let c = 0, tot = 0;
    for (const a of digs) for (const b of digs) if (a !== b) { tot++; const v = 10 * a + b; if (kind === 'even' ? v % 2 === 0 : kind === 'gt' ? v > thr : v % 5 === 0) c++; }
    if (c === 0) return null;
    const txt = kind === 'even' ? 'even' : kind === 'gt' ? `greater than ${thr}` : 'divisible by 5';
    return { stem: `Two different digits are chosen at random from {${digs.join(', ')}} and written side by side (in the order chosen) to form a two-digit number. What is the probability that the number is ${txt}?`, ans: fr(F(c, tot)), brute: c / tot, wrong: [F(c + 1, tot), F(c, tot + digs.length), F(digs.length - 1, digs.length), F(c * 2, tot)].map(fr),
      sol: `${tot} equally likely numbers; ${c} are ${txt}. Probability = ${F(c, tot).disp()}.` };
  } });

  R({ id: 'prob_divisor', topic: 'prob', diff: 3, types: ['mc', 'fill'], make(r) {
    const N = r.pick([72, 180, 360, 120, 144, 240, 600, 540, 252]), kind = r.pick(['odd', 'square', 'mult6']);
    const divs = []; for (let d = 1; d <= N; d++) if (N % d === 0) divs.push(d);
    const pred = kind === 'odd' ? d => d % 2 === 1 : kind === 'square' ? d => H.isSq(d) : d => d % 6 === 0;
    const c = divs.filter(pred).length; if (c === 0) return null;
    const txt = kind === 'odd' ? 'odd' : kind === 'square' ? 'a perfect square' : 'a multiple of 6';
    return { stem: `A positive divisor of ${N} is chosen at random (all divisors equally likely). What is the probability that it is ${txt}?`, ans: fr(F(c, divs.length)), brute: c / divs.length, wrong: [F(c + 1, divs.length), F(c, divs.length + 1), F(divs.length - c, divs.length), F(c, N)].map(fr),
      sol: `${N} has ${divs.length} divisors; ${c} of them are ${txt}. Probability = ${F(c, divs.length).disp()}.` };
  } });

  R({ id: 'prob_conditional_table', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.int(30, 60), A = r.int(15, N - 8), B = r.int(10, N - 8), both = r.int(3, Math.min(A, B) - 1);
    if (A + B - both > N) return null;
    const ask = r.pick(['AgivenB', 'BgivenA']);
    const [x, y] = ask === 'AgivenB' ? [both, B] : [both, A];
    return { stem: `In a group of ${N} students, ${A} play football, ${B} play basketball and ${both} play both. A student is chosen at random from those who ${ask === 'AgivenB' ? 'play basketball' : 'play football'}. What is the probability that this student also ${ask === 'AgivenB' ? 'plays football' : 'plays basketball'}?`, ans: fr(F(x, y)), brute: x / y,
      wrong: [F(x, N), F(x, ask === 'AgivenB' ? A : B), F(y, N), F(x, y + 1)].map(fr), sol: `Restrict to the ${y} students in the given group; ${x} of them also play the other sport. Probability = ${F(x, y).disp()}.` };
  } });

  R({ id: 'prob_at_least_one', topic: 'prob', diff: 2, types: ['mc', 'fill'], make(r) {
    const p = r.pick([F(1, 2), F(1, 3), F(2, 3), F(1, 4), F(3, 4), F(1, 5)]), N = r.int(2, 4);
    const q = F(1).sub(p), ans = F(1).sub(q.pow(N));
    return { stem: `An archer hits the target with probability ${p.disp()} on each shot, independently. If the archer takes ${N} shots, what is the probability of at least one hit?`, ans: fr(ans), brute: 1 - Math.pow(1 - p.val(), N),
      wrong: [fr(p.pow(N)), fr(q.pow(N)), fr(F(N).mul(p)), fr(F(1).sub(p.pow(N)))], sol: `P(at least one) = 1 − P(no hits) = 1 − (${q.disp()})^{${N}} = ${ans.disp()}.` };
  } });

  R({ id: 'prob_derangement', topic: 'prob', diff: 3, types: ['mc', 'fill'], make(r) {
    const N = r.int(3, 5); let c = 0, tot = 0;
    perms([...Array(N).keys()]).forEach(p => { tot++; if (p.every((v, i) => v !== i)) c++; });
    return { stem: `${N} letters are placed at random into ${N} addressed envelopes, one letter per envelope. What is the probability that no letter is in its correct envelope?`, ans: fr(F(c, tot)), brute: c / tot,
      wrong: [F(1, N), F(c + 1, tot), F(tot - c, tot), F(1, tot)].map(fr), sol: `Of the ${N}! = ${tot} arrangements, ${c} have no fixed point (derangements). Probability = ${F(c, tot).disp()}.` };
  } });

  // =============================== STATISTICS ===============================
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const median = a => { const b = a.slice().sort((x, y) => x - y), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  const varp = a => { const m = mean(a); return a.reduce((s, v) => s + (v - m) ** 2, 0) / a.length; };
  const modes = a => { const c = {}; a.forEach(v => c[v] = (c[v] || 0) + 1); const mx = Math.max(...Object.values(c)); return Object.keys(c).filter(k => c[k] === mx).map(Number); };
  H.statFns = { mean, median, varp, modes };

  R({ id: 'stat_basic', topic: 'stat', diff: 1, types: ['mc', 'fill'], make(r) {
    const N = r.int(5, 9); let d = []; for (let i = 0; i < N; i++) d.push(r.int(1, 15));
    const kind = r.pick(['mean', 'median', 'mode', 'range']);
    if (kind === 'mean') { const s = d.reduce((a, b) => a + b, 0); d[N - 1] += (N - (s % N)) % N; }
    if (kind === 'mode') { const v = r.int(1, 15); d[0] = v; d[1] = v; d[2] = v; d = d.map((x, i) => (i > 2 && x === v ? (x % 15) + 1 : x)); if (modes(d).length !== 1) return null; }
    const sorted = d.slice().sort((a, b) => a - b); const stem = `Consider the data set ${d.join(', ')}.`;
    if (kind === 'mean') { const m = mean(d); return { stem: stem + ' Find the mean.', ans: V.int(m), brute: d.reduce((a, b) => a + b) / N, wrong: I([median(d) | 0, m + 1, m - 1, Math.max(...d) - Math.min(...d)]), sol: `Sum = ${d.reduce((a, b) => a + b)}, so the mean is ${d.reduce((a, b) => a + b)}/${N} = ${m}.` }; }
    if (kind === 'median') { const m = median(d); return { stem: stem + ' Find the median.', ans: V.q(m * 2, 2), brute: m, wrong: [V.q(Math.round(mean(d) * 100), 100), V.q(sorted[N >> 1] + 1, 1), V.q(d[N >> 1] * 2, 2), V.q(sorted[0] + sorted[N - 1], 2)], sol: `Sorted: ${sorted.join(', ')}. The middle ${N % 2 ? 'value' : 'two values average'} gives ${H.fmtDec(m)}.` }; }
    if (kind === 'mode') { const m = modes(d)[0]; return { stem: stem + ' Find the mode.', ans: V.int(m), brute: m, wrong: I([Math.round(mean(d)), median(d) | 0, Math.max(...d), m + 1]), sol: `${m} occurs most often.` }; }
    return { stem: stem + ' Find the range.', ans: V.int(sorted[N - 1] - sorted[0]), brute: Math.max(...d) - Math.min(...d), wrong: I([sorted[N - 1], sorted[N - 1] + sorted[0], sorted[N - 1] - sorted[0] + 1, sorted[N - 1] - sorted[0] - 1]), sol: `Range = max − min = ${sorted[N - 1]} − ${sorted[0]} = ${sorted[N - 1] - sorted[0]}.` };
  } });

  function intMeanData(r, N, spread) {
    const m = r.int(3, 12); const dev = []; let s = 0;
    for (let i = 0; i < N - 1; i++) { const v = r.int(-spread, spread); dev.push(v); s += v; }
    dev.push(-s); if (Math.abs(dev[N - 1]) > spread + 2) return null;
    return r.shuffle(dev).map(v => v + m);
  }
  R({ id: 'stat_variance', topic: 'stat', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 8), d = intMeanData(r, N, 3); if (!d || d.some(v => v < 0)) return null;
    const m = mean(d), vr = varp(d), v = F(Math.round(vr * N), N), kind = r.pick(['var', 'sd']);
    if (kind === 'sd' && !H.isSq(v.n) ) return null;
    if (kind === 'sd') { const sd = Math.sqrt(vr); if (!Number.isInteger(v.n / v.d) || !H.isSq(v.n / v.d)) { if (!(H.isSq(v.n) && H.isSq(v.d))) return null; } }
    const sample = d.reduce((s, x) => s + (x - m) ** 2, 0) / (N - 1);
    if (kind === 'var') return { stem: `Find the variance of the data set ${d.join(', ')} (treat it as the whole population, i.e. divide by ${N}).`, ans: V.q(v.n, v.d), brute: vr,
      wrong: [V.q(Math.round(sample * (N - 1) * 100), (N - 1) * 100), V.q(Math.round(vr * N), 1), V.q(Math.round(Math.sqrt(vr) * 1000), 1000), V.q(Math.round(vr * N * 100 / N + 100), 100)],
      sol: `Mean = ${H.fmtDec(m)}. Sum of squared deviations = ${H.fmtDec(vr * N)}. Variance = ${H.fmtDec(vr * N)}/${N} = ${V.q(v.n, v.d).canon}.` };
    const sd = Math.sqrt(vr);
    return { stem: `Find the (population) standard deviation of the data set ${d.join(', ')}.`, ans: V.num(sd, H.fmtDec(sd)), brute: sd, wrong: [V.q(Math.round(vr * 100), 100), V.num(sd + 1, H.fmtDec(sd + 1)), V.num(Math.sqrt(sample), H.fmtDec(Math.sqrt(sample), 3)), V.num(sd * 2, H.fmtDec(sd * 2))], sol: `Variance = ${V.q(v.n, v.d).canon}, so the standard deviation is its square root: ${H.fmtDec(sd)}.` };
  } });

  R({ id: 'stat_transform', topic: 'stat', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 6), d = intMeanData(r, N, 3); if (!d || d.some(v => v < 0)) return null;
    const a = r.pick([2, 3, -2, 4, 5]), b = r.int(-5, 8), kind = r.pick(['mean', 'var']);
    const m = mean(d), vr = varp(d), nd = d.map(x => a * x + b);
    const sv = F(Math.round(vr * N), N);
    if (kind === 'mean') return { stem: `A data set has ${N} values with mean ${H.fmtDec(m)} and variance ${sv.disp()}. Each value x is replaced by ${a < 0 ? M : ''}${Math.abs(a)}x ${b < 0 ? M + ' ' + (-b) : '+ ' + b}. What is the new mean?`.replace('+ 0', ''), ans: V.q(Math.round(mean(nd) * 100), 100), brute: mean(nd), wrong: [V.q(Math.round((a * m) * 100), 100), V.q(Math.round((m + b) * 100), 100), V.q(Math.round(m * 100), 100), V.q(Math.round((a * m + a * b) * 100), 100)], sol: `New mean = ${a}·${H.fmtDec(m)} + ${n(b)} = ${H.fmtDec(mean(nd))}.` };
    const nv = F(a * a * sv.n, sv.d);
    return { stem: `A data set has ${N} values with mean ${H.fmtDec(m)} and variance ${sv.disp()}. Each value x is replaced by ${a < 0 ? M : ''}${Math.abs(a)}x ${b < 0 ? M + ' ' + (-b) : '+ ' + b}. What is the new variance?`.replace('+ 0', ''), ans: V.q(nv.n, nv.d), brute: varp(nd), wrong: [V.q(Math.abs(a) * sv.n, sv.d), V.q(a * a * sv.n + b, sv.d), V.q(sv.n, sv.d), V.q((a * a + b * b) * sv.n, sv.d)].filter(w => Math.abs(w.v - nv.val()) > 1e-9), sol: `Adding ${n(b)} does not change the variance; multiplying by ${n(a)} multiplies it by ${a * a}. New variance = ${a * a}·${sv.disp()} = ${V.q(nv.n, nv.d).canon}.` };
  } });

  R({ id: 'stat_missing_value', topic: 'stat', diff: 1, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 6), m = r.int(5, 12), vals = []; for (let i = 0; i < N - 1; i++) vals.push(r.int(m - 4, m + 5));
    const last = m * N - vals.reduce((a, b) => a + b, 0); if (last < 1 || last > 25) return null;
    const all = vals.concat([last]), kind = r.pick(['last', 'median']);
    if (kind === 'last') return { stem: `The mean of ${N} numbers is ${m}. ${N - 1} of them are ${vals.join(', ')}. What is the remaining number?`, ans: V.int(last), brute: m * N - vals.reduce((a, b) => a + b), wrong: I([last + 1, last - 1, m, m * N]), sol: `Total = ${m}·${N} = ${m * N}. Remaining = ${m * N} − ${vals.reduce((a, b) => a + b)} = ${last}.` };
    return { stem: `The mean of ${N} numbers is ${m}. ${N - 1} of them are ${vals.join(', ')}. What is the median of all ${N} numbers?`, ans: V.q(median(all) * 2, 2), brute: median(all), wrong: [V.q(m * 2, 2), V.q(median(vals) * 2, 2), V.q(last * 2, 2), V.q(median(all) * 2 + 1, 2)], sol: `The missing number is ${last}. Sorted: ${all.slice().sort((a, b) => a - b).join(', ')}; the median is ${H.fmtDec(median(all))}.` };
  } });

  R({ id: 'stat_frequency_table', topic: 'stat', diff: 2, types: ['mc', 'fill'], make(r) {
    const vals = [1, 2, 3, 4, 5].map(v => v + r.int(0, 3) * 0), fr_ = vals.map(() => r.int(1, 8));
    const exp = []; vals.forEach((v, i) => { for (let k = 0; k < fr_[i]; k++) exp.push(v); });
    const kind = r.pick(['mean', 'median', 'mode']);
    const tbl = `Score:     ${vals.join('   ')}\nFrequency: ${fr_.join('   ')}`;
    if (kind === 'mode') { const m = modes(exp); if (m.length !== 1) return null; return { stem: `The table shows the scores of a quiz.\n${tbl}\nWhat is the mode?`, ans: V.int(m[0]), brute: m[0], wrong: I([Math.max(...fr_), Math.round(mean(exp)), median(exp) | 0, m[0] + 1]), sol: `The score with the largest frequency (${Math.max(...fr_)}) is ${m[0]}.` }; }
    if (kind === 'median') return { stem: `The table shows the scores of a quiz.\n${tbl}\nWhat is the median score?`, ans: V.q(median(exp) * 2, 2), brute: median(exp), wrong: [V.q(3 * 2, 2), V.q(Math.round(mean(exp) * 100), 100), V.q(median(exp) * 2 + 1, 2), V.q(exp.length, 1)], sol: `There are ${exp.length} scores. Listing them in order, the middle value${exp.length % 2 ? '' : 's'} give${exp.length % 2 ? 's' : ''} ${H.fmtDec(median(exp))}.` };
    const tot = exp.reduce((a, b) => a + b, 0);
    return { stem: `The table shows the scores of a quiz.\n${tbl}\nWhat is the mean score?`, ans: V.q(tot, exp.length), brute: mean(exp), wrong: [V.q(15, 5), V.q(tot, 5), V.q(tot + 1, exp.length), V.q(median(exp) * 2, 2)].filter(w => Math.abs(w.v - tot / exp.length) > 1e-9), sol: `Total = ${vals.map((v, i) => v + '·' + fr_[i]).join(' + ')} = ${tot}; number of scores = ${exp.length}; mean = ${V.q(tot, exp.length).canon}.` };
  } });

  R({ id: 'stat_combined_mean', topic: 'stat', diff: 2, types: ['mc', 'fill'], make(r) {
    const n1 = r.int(2, 8), n2 = r.int(2, 8), m1 = r.int(50, 90), m2 = r.int(50, 90); if (m1 === m2) return null;
    const tot = n1 * m1 + n2 * m2, N = n1 + n2;
    const a = Array(n1).fill(m1).concat(Array(n2).fill(m2));
    return { stem: `Class A has ${n1} students with mean score ${m1}. Class B has ${n2} students with mean score ${m2}. What is the mean score of all ${N} students together?`, ans: V.q(tot, N), brute: mean(a), wrong: [V.q(m1 + m2, 2), V.q(tot, N + 1), V.q(m1 * n1 + m2, N), V.q(Math.round((m1 + m2) / 2 * 100), 100)].filter(w => Math.abs(w.v - tot / N) > 1e-9),
      sol: `Total points = ${n1}·${m1} + ${n2}·${m2} = ${tot}. Mean = ${tot}/${N} = ${V.q(tot, N).canon}.` };
  } });

  R({ id: 'stat_add_remove', topic: 'stat', diff: 1, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 8), m = r.int(6, 14), add = r.chance(0.5);
    if (add) { const x = r.int(2, 30), nm = F(m * N + x, N + 1); return { stem: `The mean of ${N} numbers is ${m}. A new number ${x} is added to the list. What is the mean of the new list?`, ans: V.q(nm.n, nm.d), brute: (m * N + x) / (N + 1), wrong: [V.q(m + x, 2), V.q(m * N + x, N), V.q(m * (N + 1) + x, N + 1), V.q(m * N - x, N + 1)].filter(w => Math.abs(w.v - nm.val()) > 1e-9), sol: `New total = ${m}·${N} + ${x} = ${m * N + x}; new mean = ${m * N + x}/${N + 1} = ${V.q(nm.n, nm.d).canon}.` }; }
    const x = r.int(2, 30), nm = F(m * N - x, N - 1);
    return { stem: `The mean of ${N} numbers is ${m}. One of the numbers, ${x}, is removed. What is the mean of the remaining ${N - 1} numbers?`, ans: V.q(nm.n, nm.d), brute: (m * N - x) / (N - 1), wrong: [V.q(m * N - x, N), V.q(m - x, 1), V.q(m * N + x, N - 1), V.q(m, 1)].filter(w => Math.abs(w.v - nm.val()) > 1e-9), sol: `New total = ${m}·${N} − ${x} = ${m * N - x}; new mean = ${m * N - x}/${N - 1} = ${V.q(nm.n, nm.d).canon}.` };
  } });

  R({ id: 'stat_extreme_value', topic: 'stat', diff: 3, types: ['mc', 'fill'], make(r) {
    const m = r.int(8, 12), c = r.int(5, 8); if (c >= m) return null;
    const S = 5 * m; let best = -1;
    for (let a = 1; a < c; a++) for (let b = a + 1; b < c; b++) for (let d = c + 1; d < 80; d++) { const e = S - a - b - c - d; if (e > d && e > best) best = e; }
    if (best < 0) return null;
    return { stem: `Five distinct positive integers have mean ${m} and median ${c}. What is the largest possible value of the greatest of the five numbers?`, ans: V.int(best), brute: best,
      wrong: I([best + 1, best - 1, S - c - 3 - (c + 1), S - 1 - 2 - c - (c + 1) + 1]).filter(w => w.v !== best),
      sol: `The sum is ${S}. To make the largest number as big as possible, take the two smallest as 1 and 2, the median ${c}, and the fourth number as small as allowed, ${c + 1}. The largest is ${S} − 1 − 2 − ${c} − ${c + 1} = ${best}.` };
  } });

  // =============================== COMBINATORICS ===============================
  R({ id: 'comb_choose', topic: 'comb', diff: 1, types: ['mc', 'fill'], make(r) {
    const N = r.int(6, 12), k = r.int(2, 4), kind = r.pick(['choose', 'perm', 'roles']);
    if (kind === 'choose') return { stem: `In how many ways can a committee of ${k} people be chosen from ${N} people?`, ans: V.int(H.nCr(N, k)), brute: combos([...Array(N).keys()], k).length, wrong: I([H.nPr(N, k), H.nCr(N, k - 1), N * k, H.nCr(N + 1, k)]), sol: `C(${N}, ${k}) = ${H.nCr(N, k)}.` };
    if (kind === 'perm') return { stem: `${N} runners take part in a race. In how many ways can the gold, silver and bronze medals be awarded (no ties)?`, ans: V.int(H.nPr(N, 3)), brute: perms([...Array(N).keys()].slice(0, Math.min(N, 8))).length > 0 ? N * (N - 1) * (N - 2) : 0, wrong: I([H.nCr(N, 3), N * 3, H.nPr(N, 2), H.fact(N)]), sol: `Order matters: ${N}·${N - 1}·${N - 2} = ${H.nPr(N, 3)}.` };
    return { stem: `A club has ${N} members. In how many ways can a president, a vice-president and a treasurer be chosen, if no one holds two positions?`, ans: V.int(H.nPr(N, 3)), brute: N * (N - 1) * (N - 2), wrong: I([H.nCr(N, 3), N ** 3, H.nPr(N, 2) * 3, H.nCr(N, 3) * 3]), sol: `${N}·${N - 1}·${N - 2} = ${H.nPr(N, 3)}.` };
  } });

  const WORDS = ['LEVEL', 'BANANA', 'APPLE', 'SEVEN', 'BALLOON', 'LETTER', 'ALABAMA', 'PEPPER', 'STATISTICS', 'MISSISSIPPI', 'COMMITTEE', 'BOOK', 'ERROR', 'RADAR', 'ANAGRAM', 'TOMATO', 'COOKIE', 'SUCCESS'];
  R({ id: 'comb_word_arrangements', topic: 'comb', diff: 1, types: ['mc', 'fill'], make(r) {
    const w = r.pick(WORDS), cnt = {}; w.split('').forEach(c => cnt[c] = (cnt[c] || 0) + 1);
    let den = 1; Object.values(cnt).forEach(c => den *= H.fact(c));
    const ans = Math.round(H.fact(w.length) / den);
    let brute = ans; if (w.length <= 8) brute = new Set(perms(w.split('')).map(p => p.join(''))).size;
    return { stem: `How many different arrangements of the letters of the word ${w} are there?`, ans: V.int(ans), brute, wrong: I([H.fact(w.length), Math.round(ans / 2), ans * 2, H.fact(w.length - 1), Math.round(H.fact(w.length) / Math.max(...Object.values(cnt)))]),
      sol: `${w.length}! divided by the factorial of each repeated letter count (${Object.entries(cnt).filter(e => e[1] > 1).map(e => e[0] + '×' + e[1]).join(', ') || 'none'}): ${H.fact(w.length)}/${den} = ${ans}.` };
  } });

  R({ id: 'comb_row_restrictions', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 7), kind = r.pick(['adj', 'notadj', 'end', 'bothEnds']);
    const pred = { adj: p => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1, notadj: p => Math.abs(p.indexOf(0) - p.indexOf(1)) !== 1, end: p => p[0] === 0 || p[N - 1] === 0, bothEnds: p => (p[0] === 0 && p[N - 1] === 1) || (p[0] === 1 && p[N - 1] === 0) }[kind];
    const c = perms([...Array(N).keys()]).filter(pred).length;
    const txt = { adj: 'two particular people, Ann and Bob, sit next to each other', notadj: 'two particular people, Ann and Bob, do not sit next to each other', end: 'Ann sits at one of the two ends', bothEnds: 'Ann and Bob sit at the two ends' }[kind];
    return { stem: `${N} people sit in a row of ${N} chairs. In how many ways can they be seated so that ${txt}?`, ans: V.int(c), brute: c, wrong: I([H.fact(N), H.fact(N - 1), c + H.fact(N - 1), 2 * H.fact(N - 2) + 1, H.fact(N) - H.fact(N - 1)]).filter(w => w.v !== c),
      sol: { adj: `Glue the pair into one block: 2·${N - 1}! = ${c}.`, notadj: `Total ${N}! minus the adjacent arrangements 2·${N - 1}!: ${H.fact(N)} − ${2 * H.fact(N - 1)} = ${c}.`, end: `Choose the end (2 ways) and arrange the others: 2·${N - 1}! = ${c}.`, bothEnds: `2 ways to place them at the ends, then ${N - 2}! for the rest: ${c}.` }[kind] };
  } });

  R({ id: 'comb_digit_numbers', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const digs = r.pick([[1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 4], [1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], [1, 3, 5, 6, 7, 8]]), kind = r.pick(['even', 'div5', 'gt', 'all']), thr = r.pick([300, 400, 200]);
    let c = 0; for (const a of digs) for (const b of digs) for (const d of digs) { if (a === b || b === d || a === d || a === 0) continue; const v = 100 * a + 10 * b + d; if (kind === 'even' ? v % 2 === 0 : kind === 'div5' ? v % 5 === 0 : kind === 'gt' ? v > thr : true) c++; }
    if (c === 0) return null;
    const txt = { even: 'even', div5: 'divisible by 5', gt: `greater than ${thr}`, all: '' }[kind];
    return { stem: `How many three-digit numbers ${txt ? 'that are ' + txt + ' ' : ''}can be formed using the digits ${digs.join(', ')}, if no digit may be used more than once?`.replace('  ', ' '), ans: V.int(c), brute: c, wrong: I([c + digs.length, c - digs.length, digs.length ** 3, H.nPr(digs.length, 3), c + 6]).filter(w => w.v !== c),
      sol: `Count the choices position by position (the first digit cannot be 0${kind === 'even' ? ', the last must be even' : kind === 'div5' ? ', the last must be 0 or 5' : ''}); the total is ${c}.` };
  } });

  R({ id: 'comb_committee_condition', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const b = r.int(3, 6), g = r.int(3, 5), k = r.int(3, 4), kind = r.pick(['atleast', 'exact']);
    const people = [...Array(b + g).keys()]; let c = 0; combos(people, k).forEach(cm => { const gg = cm.filter(x => x >= b).length; if (kind === 'atleast' ? gg >= 1 : gg === 2) c++; });
    if (c === 0) return null;
    return { stem: `A group has ${b} boys and ${g} girls. In how many ways can a team of ${k} be chosen ${kind === 'atleast' ? 'so that it contains at least one girl' : 'so that it contains exactly 2 girls'}?`, ans: V.int(c), brute: c, wrong: I([H.nCr(b + g, k), H.nCr(g, 1) * H.nCr(b + g - 1, k - 1), c + 1, H.nCr(g, 2) * H.nCr(b, 2) + (kind === 'exact' ? 1 : 0)]).filter(w => w.v !== c),
      sol: kind === 'atleast' ? `Total C(${b + g}, ${k}) minus teams with no girls C(${b}, ${k}): ${H.nCr(b + g, k)} − ${H.nCr(b, k)} = ${c}.` : `C(${g}, 2)·C(${b}, ${k - 2}) = ${H.nCr(g, 2)}·${H.nCr(b, k - 2)} = ${c}.` };
  } });

  R({ id: 'comb_lattice_paths', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const a = r.int(3, 6), b = r.int(2, 5), through = r.chance(0.5);
    const dp = (A, B, forb) => { const g = Array.from({ length: A + 1 }, () => Array(B + 1).fill(0)); g[0][0] = 1; for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) { if (forb && forb[0] === i && forb[1] === j) { g[i][j] = 0; continue; } if (i) g[i][j] += g[i - 1][j]; if (j) g[i][j] += g[i][j - 1]; } return g[A][B]; };
    if (!through) return { stem: `A path goes from (0, 0) to (${a}, ${b}) using only unit steps to the right or up. How many different paths are there?`, ans: V.int(H.nCr(a + b, a)), brute: dp(a, b), wrong: I([H.nCr(a + b, a) + 1, a * b, H.nPr(a + b, a), H.nCr(a + b, a) - 1]), sol: `Choose which ${a} of the ${a + b} steps are "right": C(${a + b}, ${a}) = ${H.nCr(a + b, a)}.` };
    const pi = r.int(1, a - 1), pj = r.int(1, b - 1) || 1; if (pj >= b) return null;
    const ans = H.nCr(pi + pj, pi) * H.nCr(a - pi + b - pj, a - pi);
    const av = H.nCr(a + b, a) - ans;
    return { stem: `A path goes from (0, 0) to (${a}, ${b}) using only unit steps to the right or up. How many paths pass through the point (${pi}, ${pj})?`, ans: V.int(ans), brute: dp(pi, pj) * (() => { const g = dp(a - pi, b - pj); return g; })(), wrong: I([H.nCr(a + b, a), av, H.nCr(pi + pj, pi) + H.nCr(a - pi + b - pj, a - pi), ans + 1]).filter(w => w.v !== ans),
      sol: `Paths to (${pi}, ${pj}): C(${pi + pj}, ${pi}) = ${H.nCr(pi + pj, pi)}. From there to (${a}, ${b}): C(${a - pi + b - pj}, ${a - pi}) = ${H.nCr(a - pi + b - pj, a - pi)}. Multiply: ${ans}.` };
  } });

  R({ id: 'comb_diagonals_handshakes', topic: 'comb', diff: 1, types: ['mc', 'fill'], make(r) {
    const N = r.int(6, 20), kind = r.pick(['diag', 'hand', 'tri']);
    if (kind === 'diag') { let c = 0; for (let i = 0; i < N; i++) for (let j = i + 2; j < N; j++) if (!(i === 0 && j === N - 1)) c++; return { stem: `How many diagonals does a convex polygon with ${N} sides have?`, ans: V.int(c), brute: c, wrong: I([H.nCr(N, 2), c + N, N * (N - 3), N * (N - 3) / 2 + 1]).filter(w => w.v !== c), sol: `C(${N}, 2) − ${N} = ${c}.` }; }
    if (kind === 'hand') return { stem: `At a party, each of ${N} people shakes hands exactly once with every other person. How many handshakes take place?`, ans: V.int(N * (N - 1) / 2), brute: (() => { let c = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) c++; return c; })(), wrong: I([N * (N - 1), N * N, N * (N - 1) / 2 + N, N - 1]), sol: `C(${N}, 2) = ${N * (N - 1) / 2}.` };
    return { stem: `${N} points lie in a plane, no three of them on a line. How many triangles have their vertices among these points?`, ans: V.int(H.nCr(N, 3)), brute: (() => { let c = 0; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let k = j + 1; k < N; k++) c++; return c; })(), wrong: I([H.nPr(N, 3), H.nCr(N, 2), H.nCr(N, 3) + N, N * 3]), sol: `Any 3 points form a triangle: C(${N}, 3) = ${H.nCr(N, 3)}.` };
  } });

  R({ id: 'comb_divisors', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.pick([60, 72, 120, 180, 360, 420, 504, 540, 720, 900, 1260, 1800]), kind = r.pick(['all', 'odd', 'sqr', 'even']);
    const divs = []; for (let d = 1; d <= N; d++) if (N % d === 0) divs.push(d);
    const f = { all: () => true, odd: d => d % 2 === 1, sqr: d => H.isSq(d), even: d => d % 2 === 0 }[kind];
    const c = divs.filter(f).length;
    const txt = { all: '', odd: 'odd ', sqr: 'perfect-square ', even: 'even ' }[kind];
    return { stem: `How many positive ${txt}divisors does ${N} have?`, ans: V.int(c), brute: c, wrong: I([c + 1, c - 1, c + 2, divs.length - (kind === 'all' ? 2 : 0) + (kind === 'all' ? 0 : 1), N / 2 | 0]).filter(w => w.v !== c),
      sol: `Factorise ${N} = ${(() => { let m = N, out = []; for (let p = 2; p <= m; p++) { let e = 0; while (m % p === 0) { m /= p; e++; } if (e) out.push(p + (e > 1 ? '^{' + e + '}' : '')); } return out.join('·'); })()} and count the exponent choices: ${c} ${txt}divisors.` };
  } });

  R({ id: 'comb_stars_bars', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const s = r.int(5, 12), pos = r.chance(0.5);
    let c = 0; for (let x = pos ? 1 : 0; x <= s; x++) for (let y = pos ? 1 : 0; y <= s; y++) { const z = s - x - y; if (z >= (pos ? 1 : 0)) c++; }
    return { stem: `How many ordered triples (x, y, z) of ${pos ? 'positive' : 'non-negative'} integers satisfy x + y + z = ${s}?`, ans: V.int(c), brute: c, wrong: I([c + s, H.nCr(s, 3), H.nCr(s + 2, 3), pos ? H.nCr(s + 2, 2) : H.nCr(s - 1, 2), s * s]).filter(w => w.v !== c),
      sol: pos ? `Put x = x′ + 1 etc.: C(${s - 1}, 2) = ${c}.` : `Stars and bars: C(${s} + 2, 2) = ${c}.` };
  } });

  R({ id: 'comb_binomial_coeff', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 8), a = r.int(1, 3), b = r.nz(-2, 3), kind = r.pick(['coef', 'sum', 'const']);
    const mul = (p, q) => { const out = Array(p.length + q.length - 1).fill(0); p.forEach((x, i) => q.forEach((y, j) => out[i + j] += x * y)); return out; };
    if (kind === 'coef') { const k = r.int(2, N - 1); let p = [1]; for (let i = 0; i < N; i++) p = mul(p, [b, a]); const c = p[k]; return { stem: `Find the coefficient of x^{${k}} in the expansion of (${a === 1 ? '' : a}x ${b < 0 ? M + ' ' + (-b) : '+ ' + b})^{${N}}.`, ans: V.int(c), brute: c, wrong: I([H.nCr(N, k), H.nCr(N, k) * a ** k, H.nCr(N, k) * b ** (N - k), H.nCr(N, k - 1) * a ** (k - 1) * b ** (N - k + 1)]).filter(w => w.v !== c), sol: `The term is C(${N}, ${k})·(${a}x)^{${k}}·(${n(b)})^{${N - k}}, so the coefficient is ${n(c)}.` }; }
    if (kind === 'sum') { const c = (a + b) ** N; return { stem: `What is the sum of all the coefficients in the expansion of (${a === 1 ? '' : a}x ${b < 0 ? M + ' ' + (-b) : '+ ' + b})^{${N}}?`, ans: V.int(c), brute: (() => { let p = [1]; for (let i = 0; i < N; i++) p = mul(p, [b, a]); return p.reduce((s, v) => s + v, 0); })(), wrong: I([2 ** N, (a * b) ** N, (a + b) ** (N - 1), c + 1]).filter(w => w.v !== c), sol: `Put x = 1: (${a} + ${n(b)})^{${N}} = ${n(c)}.` }; }
    const m = 2 * r.int(1, 3), cc = r.int(1, 3), c = H.nCr(m, m / 2) * cc ** (m / 2);
    return { stem: `Find the constant term in the expansion of (x + ${cc}/x)^{${m}}.`, ans: V.int(c), brute: (() => { let p = { 0: 1 }; for (let i = 0; i < m; i++) { const q = {}; for (const [e, v] of Object.entries(p)) { q[+e + 1] = (q[+e + 1] || 0) + v; q[+e - 1] = (q[+e - 1] || 0) + v * cc; } p = q; } return p[0]; })(), wrong: I([H.nCr(m, m / 2), cc ** (m / 2), c + cc, H.nCr(m, m / 2 + 1) * cc]).filter(w => w.v !== c), sol: `The general term is C(${m}, k)x^{${m} − k}(${cc}/x)^{k}; the power of x is ${m} − 2k = 0 when k = ${m / 2}. The term is C(${m}, ${m / 2})·${cc}^{${m / 2}} = ${c}.` };
  } });

  R({ id: 'comb_no_consecutive_subsets', topic: 'comb', diff: 3, types: ['mc', 'fill'], make(r) {
    const N = r.int(5, 10); let c = 0; for (let m = 0; m < (1 << N); m++) if ((m & (m >> 1)) === 0) c++;
    return { stem: `How many subsets of {1, 2, …, ${N}} (including the empty set) contain no two consecutive integers?`, ans: V.int(c), brute: c, wrong: I([2 ** N, c - 1, c + 1, H.nCr(N, 2) + N + 1 - 0 + 3 * 0, c + 3]).filter(w => w.v !== c),
      sol: `If f(n) counts them, f(n) = f(n − 1) + f(n − 2) (n either is excluded or is included with n − 1 excluded), with f(0) = 1, f(1) = 2. This gives ${c} for n = ${N}.` };
  } });

  R({ id: 'comb_circular', topic: 'comb', diff: 2, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 7), adj = r.chance(0.5);
    const ps = perms([...Array(N).keys()].slice(1)).map(p => [0].concat(p)); // rotations fixed by seating person 0 first
    const c = ps.filter(p => !adj || (() => { const i = p.indexOf(1), j = p.indexOf(2); const d = Math.abs(i - j); return d === 1 || d === N - 1; })()).length;
    return { stem: `${N} people sit around a round table. Two seatings are considered the same if one can be rotated to give the other. ${adj ? 'In how many ways can they sit if two particular people, Ann and Bob, must sit next to each other?' : 'In how many different ways can they be seated?'}`, ans: V.int(c), brute: c, wrong: I([H.fact(N), adj ? H.fact(N - 1) : H.fact(N - 2), c * 2, adj ? 2 * H.fact(N - 1) : H.fact(N - 1) / 2]).filter(w => w.v !== c),
      sol: adj ? `Treat the pair as one block: (${N - 1} − 1)! = ${H.fact(N - 2)} circular arrangements, times 2 for the order inside the block: ${c}.` : `Fix one person to remove rotations: (${N} − 1)! = ${c}.` };
  } });

  R({ id: 'comb_balls_boxes', topic: 'comb', diff: 3, types: ['mc', 'fill'], make(r) {
    const N = r.int(4, 6), noEmpty = r.chance(0.5);
    let c = 0; const tot = 3 ** N; for (let m = 0; m < tot; m++) { let x = m; const used = [0, 0, 0]; for (let i = 0; i < N; i++) { used[x % 3]++; x = Math.floor(x / 3); } if (!noEmpty || used.every(u => u > 0)) c++; }
    return { stem: `${N} different balls are placed into 3 different boxes${noEmpty ? ', and no box may be left empty' : ''}. How many ways are there?`, ans: V.int(c), brute: c, wrong: I([N ** 3, 3 ** N, 3 ** N - 3 * 2 ** N, H.nCr(N + 2, 2), c + 3]).filter(w => w.v !== c),
      sol: noEmpty ? `Total 3^{${N}} minus those missing a box: 3^{${N}} − 3·2^{${N}} + 3 = ${c}.` : `Each ball has 3 choices: 3^{${N}} = ${c}.` };
  } });

  R({ id: 'comb_digits_increasing', topic: 'comb', diff: 3, types: ['mc', 'fill'], make(r) {
    const kind = r.pick(['inc', 'alldiff4', 'palin']);
    if (kind === 'inc') { let c = 0; for (let x = 100; x <= 999; x++) { const a = Math.floor(x / 100), b = Math.floor(x / 10) % 10, d = x % 10; if (a < b && b < d) c++; } return { stem: 'How many three-digit positive integers have digits in strictly increasing order from left to right (for example 135)?', ans: V.int(c), brute: c, wrong: I([c + 9, H.nCr(10, 3), H.nCr(9, 2) * 2, c - 1]).filter(w => w.v !== c), sol: `Choose 3 different digits from 1–9 (0 cannot be used); their increasing order is forced: C(9, 3) = ${c}.` }; }
    if (kind === 'alldiff4') { let c = 0; for (let x = 1000; x <= 9999; x++) { const s = String(x); if (new Set(s).size === 4) c++; } return { stem: 'How many four-digit positive integers have four different digits?', ans: V.int(c), brute: c, wrong: I([9 * 9 * 9 * 9, 10 * 9 * 8 * 7, 9 * 8 * 7 * 6, c + 504]).filter(w => w.v !== c), sol: `9 choices for the first digit, then 9, 8, 7: 9·9·8·7 = ${c}.` }; }
    let c = 0; for (let x = 1000; x <= 9999; x++) { const s = String(x); if (s === s.split('').reverse().join('')) c++; }
    return { stem: 'How many four-digit positive integers are palindromes (read the same forwards and backwards, such as 1221)?', ans: V.int(c), brute: c, wrong: I([100, 81, 900, 99]), sol: `The first two digits decide the number: 9·10 = ${c}.` };
  } });
})();
