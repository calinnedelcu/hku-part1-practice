/* fixed.js — the real (candidate-reported) questions and the written mock-test questions.
   tag 'real' = reported by candidates (some re-worded); tag 'mock' = written for the practice test. */
(function () {
  'use strict';
  const H = window.HKU, V = H.V, F = H.Fr;
  const MIN = H.MINUS;

  // fill-in item
  const fill = (id, topic, diff, tag, stem, ans, sol, cat) => H.fixed.push({ id, topic, diff, tag, cat: cat || null, stem, ans, sol });
  // multiple-choice item (options without letters; correct = indices)
  const mc = (id, topic, diff, tag, stem, options, correct, sol, multi, cat) => H.fixed.push({ id, topic, diff, tag, cat: cat || null, stem, options, correct, multi: !!multi, sol });
  const SEL = '\nSelect all that apply.';

  // =====================================================================  REAL (reported)
  fill('real_quad_abc', 'func', 1, 'real', 'The quadratic y = ax² + bx + c passes through (1, 3), (2, 5) and (' + MIN + '1, 9). Find a + b + c.', V.int(3),
    'a + b + c is just y(1), the value of the quadratic at x = 1. The curve passes through (1, 3), so a + b + c = 3. There is no need to find a, b and c separately.');
  fill('real_ap_sum', 'seq', 1, 'real', 'In an arithmetic sequence the first term is 5 and the common difference is 3. Find the sum of the first 20 terms.', V.int(670),
    'a₂₀ = 5 + 19·3 = 62. S₂₀ = 20·(5 + 62)/2 = 10·67 = 670.');
  fill('real_tangent_k', 'ageo', 2, 'real', 'The circle x² + y² = 25 is tangent to the line 3x + 4y = k. Find k.', V.pm(25),
    'The distance from the centre (0, 0) to the line 3x + 4y − k = 0 must equal the radius 5: |k|/√(3² + 4²) = |k|/5 = 5, so |k| = 25 and k = ±25.');
  fill('real_cos2a', 'trig', 2, 'real', 'sin α = 3/5 and α lies in the second quadrant. Find cos 2α.', V.fr(7, 25),
    'cos 2α = 1 − 2sin²α = 1 − 2·(9/25) = 7/25. (The quadrant does not matter for cos 2α, it only fixes the sign of cos α.)');
  fill('real_choose3', 'comb', 1, 'real', 'In how many ways can 3 people be chosen from a group of 8 people?', V.int(56),
    'C(8, 3) = 8·7·6/(3·2·1) = 56.');
  fill('real_dice7', 'prob', 1, 'real', 'Two fair dice are rolled. What is the probability that the sum is 7?', V.fr(1, 6),
    'There are 36 equally likely outcomes. The sum is 7 for (1,6), (2,5), (3,4), (4,3), (5,2), (6,1): 6 outcomes. Probability = 6/36 = 1/6.');
  fill('real_inverse', 'func', 2, 'real', 'Find the inverse function of f(x) = (x + 3)/(x ' + MIN + ' 2). Write f⁻¹(x) = ____.', V.fn(x => (2 * x + 3) / (x - 1), '(2x+3)/(x-1)'),
    'Let y = (x + 3)/(x − 2). Then y(x − 2) = x + 3, so yx − 2y = x + 3, x(y − 1) = 2y + 3 and x = (2y + 3)/(y − 1). Swapping the letters: f⁻¹(x) = (2x + 3)/(x − 1).');
  fill('real_cube_diag', 'solid', 1, 'real', 'A cube has edge length 4. Find the length of its space diagonal.', V.rad(4, 3),
    'The space diagonal of a cube with edge a is a√3. Here it is 4√3.');
  fill('real_recurrence', 'seq', 1, 'real', 'a₁ = 2 and aₙ₊₁ = 2aₙ + 1. Find a₅.', V.int(47),
    'a₂ = 2·2 + 1 = 5, a₃ = 2·5 + 1 = 11, a₄ = 2·11 + 1 = 23, a₅ = 2·23 + 1 = 47.');
  fill('real_abs_ineq', 'ineq', 1, 'real', 'Solve the inequality |2x ' + MIN + ' 5| < 3.', H.ivq([[1, 4, false, false]]),
    '|2x − 5| < 3 means −3 < 2x − 5 < 3. Add 5: 2 < 2x < 8, so 1 < x < 4.');
  mc('real_polygon', 'plane', 2, 'real', 'All interior angles of a polygon are 179.998°. How many sides does the polygon have?',
    ['18 000', '180 000', '1 800 000', '90 000'], [1],
    'Each exterior angle is 180° − 179.998° = 0.002°. The exterior angles of any convex polygon add up to 360°, so n = 360/0.002 = 180 000.');
  fill('real_dice_six', 'prob', 1, 'real', 'Two fair dice are rolled. The probability that at least one die shows a 6 is ____.', V.fr(11, 36),
    'P(no 6 at all) = (5/6)² = 25/36, so P(at least one 6) = 1 − 25/36 = 11/36.');

  // reported logic items (old format "Logic" and the 2026 reasoning items)
  mc('real_gears', 'logic', 1, 'real', 'A small gear with 20 teeth meshes with a large gear with 50 teeth. When the small gear makes 15 full turns, the large gear makes',
    ['5', '6', '7.5', '37.5'], [1],
    'The same number of teeth must pass the contact point: 20·15 = 50·x, so x = 300/50 = 6 turns.', false, 'gear');
  fill('real_avg_speed', 'logic', 2, 'real', 'A hiker walks up a hill at 4 km/h and returns along the same path at 2 km/h. The average speed for the whole trip is ____ km/h.', V.fr(8, 3),
    'Take the one-way distance d. Total time = d/4 + d/2 = 3d/4. Average speed = 2d/(3d/4) = 8/3 km/h. It is not the average of 4 and 2, which is 3.', 'speed');
  fill('real_series_42', 'logic', 1, 'real', 'What number comes next: 2, 6, 12, 20, 30, ____ ?', V.int(42),
    'The differences are 4, 6, 8, 10, so the next difference is 12 and the next term is 30 + 12 = 42. (Also: n(n + 1) for n = 1…6.)', 'series');
  fill('real_clock_overlap', 'logic', 2, 'real', 'At 12:00 the hour hand and the minute hand coincide. They next coincide after ____ minutes. (Give an exact fraction or a decimal.)', V.fr(720, 11),
    'The minute hand moves 6° per minute and the hour hand 0.5° per minute, so the minute hand gains 5.5° per minute. It must gain 360°: 360/5.5 = 720/11 ≈ 65.45 minutes.', 'clock');
  fill('real_qwerty', 'logic', 1, 'real', 'What letter comes next?\nQ, W, E, R, T, ?', V.text('Y'),
    'These are the keys of the top row of a QWERTY keyboard, in order. After T comes Y.', 'kb');
  mc('real_boxes', 'logic', 2, 'real', 'Three boxes are labelled "Apples", "Oranges" and "Mixed". Every label is wrong. You may take one fruit out of one box without looking inside, and then you must relabel all three boxes correctly. Which box should you take the fruit from?',
    ['The box labelled "Apples"', 'The box labelled "Oranges"', 'The box labelled "Mixed"', 'Any box — it makes no difference'], [2],
    'Because the label "Mixed" is wrong, that box contains only one kind of fruit. The fruit you take out tells you what it really is; the other two boxes then follow, since all labels are wrong.', false, 'box');
  fill('real_kinship_bil', 'logic', 2, 'real', 'John is Emily\'s brother. Lucas is the husband of Kate, and Kate is John\'s sister. How is Lucas related to John?', V.text('brother-in-law', ['brother in law', 'brotherinlaw']),
    'Kate is John\'s sister and Lucas is Kate\'s husband, so Lucas is John\'s brother-in-law.', 'kin');
  fill('real_apples_oranges', 'logic', 1, 'real', '3 apples cost $6 and 5 oranges cost $10. What is the ratio of the price of one apple to the price of one orange? (Give it as a single number, e.g. 2 for 2 : 1.)', V.int(1),
    'One apple costs $6/3 = $2 and one orange costs $10/5 = $2. The ratio is 2 : 2 = 1 : 1, i.e. 1.', 'ratio');
  fill('real_knight', 'logic', 3, 'real', 'A chess knight stands on the square (0, 0) of a very large board. What is the smallest number of moves it needs to reach the square (1, 1)?', V.int(4),
    'x + y changes parity with every knight move, and (0,0), (1,1) both have even x + y, so the number of moves is even. One or two moves cannot work, but four can: (0,0) → (1,2) → (2,4) → (3,2) → (1,1). The answer is 4.', 'knight');
  fill('real_water', 'logic', 1, 'real', 'Riddle: what gets dirtier the more you wash with it?', V.text('water', ['the water']),
    'Washing makes the water dirty: the answer is water.', 'puzzle');
  fill('real_13_threes', 'logic', 3, 'real', 'Use exactly thirteen 3s (digits may be joined, as in 33 or 333) together with +, −, ×, ÷ and brackets to make an expression equal to 100. Type your expression.',
    V.custom(s => {
      let t = String(s).replace(/[−–]/g, '-').replace(/[×x·]/gi, '*').replace(/÷/g, '/').replace(/\s+/g, '');
      if (!/^[3+\-*/()]+$/.test(t)) return false;
      if ((t.match(/3/g) || []).length !== 13) return false;
      try { const v = Function('"use strict";return (' + t + ')')(); return typeof v === 'number' && Math.abs(v - 100) < 1e-9; } catch (e) { return false; }
    }, '333/3 − 33/3 + (3 − 3) + (3 − 3) + (3 − 3)'),
    'For example 333/3 − 33/3 = 111 − 11 = 100 uses seven 3s; add (3 − 3) three times (six more 3s, value 0) to use exactly thirteen. Any correct expression with exactly thirteen 3s is accepted.', 'puzzle');

  // =====================================================================  MOCK (Part 1, 4, 5, 6)
  // ---- Part 1
  mc('mock_cx_modulus', 'cplx', 1, 'mock', 'The modulus of the complex number z = (3 + 4i)/(1 ' + MIN + ' 2i) is', ['1', '√5', '5', '5√5'], [1],
    '|z| = |3 + 4i|/|1 − 2i| = 5/√5 = √5. (Or: z = −1 + 2i, so |z| = √5.)');
  mc('mock_domain', 'func', 1, 'mock', 'The domain of f(x) = √(x ' + MIN + ' 1) + 1/(x ' + MIN + ' 3) is', ['x ≥ 1', 'x > 1', 'x ≥ 1 and x ≠ 3', 'x > 3'], [2],
    'The square root needs x − 1 ≥ 0, so x ≥ 1. The fraction needs x − 3 ≠ 0, so x ≠ 3.');
  mc('mock_perp_line', 'ageo', 1, 'mock', 'Which line passes through (1, 2) and is perpendicular to y = 2x + 5?',
    ['2x ' + MIN + ' y = 0', 'x + 2y ' + MIN + ' 5 = 0', 'x ' + MIN + ' 2y + 3 = 0', '2x + y ' + MIN + ' 4 = 0'], [1],
    'The given slope is 2, so the perpendicular slope is −1/2. Through (1, 2): y − 2 = −(x − 1)/2, i.e. 2y − 4 = −x + 1, so x + 2y − 5 = 0.');
  mc('mock_geo_term6', 'seq', 1, 'mock', 'In a geometric sequence, the first term is 3 and the common ratio is 2. The 6th term is', ['48', '64', '96', '192'], [2],
    'a₆ = 3·2⁵ = 3·32 = 96.');
  mc('mock_two_red', 'prob', 1, 'mock', 'A bag contains 3 red balls and 2 white balls. Two balls are drawn without replacement. The probability that both are red is', ['3/10', '9/25', '2/5', '3/5'], [0],
    'P = C(3,2)/C(5,2) = 3/10. (Or 3/5 · 2/4 = 3/10.)');
  mc('mock_vertex', 'func', 1, 'mock', 'The vertex of the parabola y = x² ' + MIN + ' 6x + 5 is', ['(3, 4)', '(' + MIN + '3, ' + MIN + '4)', '(3, ' + MIN + '4)', '(6, 5)'], [2],
    'x = −b/(2a) = 6/2 = 3, and y(3) = 9 − 18 + 5 = −4. The vertex is (3, −4).');
  mc('mock_log_sum', 'func', 1, 'mock', 'log₂ 8 + log₃ (1/9) =', [MIN + '1', '1', '5', '6'], [1],
    'log₂ 8 = 3 and log₃ (1/9) = −2, so the sum is 3 − 2 = 1.');
  mc('mock_odd_fn', 'func', 1, 'mock', 'Which of the following functions is odd?', ['y = x²', 'y = cos x', 'y = x³', 'y = eˣ'], [2],
    'A function is odd if f(−x) = −f(x). (−x)³ = −x³, so y = x³ is odd. x² and cos x are even; eˣ is neither.');
  fill('mock_ap_a10', 'seq', 1, 'mock', 'In an arithmetic sequence, a₃ = 7 and a₇ = 19. Then a₁₀ = ____.', V.int(28),
    '4d = a₇ − a₃ = 12, so d = 3. a₁₀ = a₇ + 3d = 19 + 9 = 28.');
  fill('mock_quad_ineq', 'ineq', 1, 'mock', 'The solution set of x² ' + MIN + ' 5x + 6 < 0 is ____.', H.ivq([[2, 3, false, false]]),
    'x² − 5x + 6 = (x − 2)(x − 3). The parabola opens upwards, so it is negative between the roots: 2 < x < 3.');
  fill('mock_level', 'comb', 1, 'mock', 'The number of different arrangements of the letters of the word LEVEL is ____.', V.int(30),
    'LEVEL has 5 letters, with L repeated twice and E repeated twice: 5!/(2!·2!) = 120/4 = 30.');
  fill('mock_point_line_dist', 'ageo', 1, 'mock', 'The distance from the point (1, 2) to the line 3x + 4y ' + MIN + ' 1 = 0 is ____.', V.int(2),
    'd = |3·1 + 4·2 − 1|/√(3² + 4²) = 10/5 = 2.');
  fill('mock_tan2', 'trig', 1, 'mock', 'If tan θ = 2, then (sin θ + cos θ)/(sin θ ' + MIN + ' cos θ) = ____.', V.int(3),
    'Divide the numerator and the denominator by cos θ: (tan θ + 1)/(tan θ − 1) = (2 + 1)/(2 − 1) = 3.');
  fill('mock_sphere_cube', 'solid', 1, 'mock', 'A sphere is inscribed in a cube with edge length 6. The volume of the sphere is ____.', V.pi(36),
    'The sphere touches all the faces, so its diameter is 6 and r = 3. V = (4/3)πr³ = (4/3)π·27 = 36π.');
  fill('mock_remainder_pow', 'alg', 2, 'mock', 'The remainder when 2¹⁰⁰ is divided by 7 is ____.', V.int(2),
    '2³ = 8 ≡ 1 (mod 7). 100 = 3·33 + 1, so 2¹⁰⁰ = (2³)³³·2 ≡ 1·2 = 2 (mod 7).');
  fill('mock_local_max', 'func', 2, 'mock', 'The local maximum value of f(x) = x³ ' + MIN + ' 3x is ____.', V.int(2),
    'f′(x) = 3x² − 3 = 0 gives x = ±1. f′ changes from + to − at x = −1, so that is the local maximum: f(−1) = −1 + 3 = 2.');

  // ---- Part 4 (extra topics from sessions 2–3)
  fill('mock_min_circle_dist', 'ageo', 3, 'mock', 'P is any point on the circle x² + y² = 4 and Q is any point on the circle (x ' + MIN + ' 6)² + (y ' + MIN + ' 8)² = 9. What is the minimum possible length of PQ?', V.int(5),
    'The centres are (0, 0) and (6, 8), at distance 10. The radii are 2 and 3 and the circles are far apart, so the minimum is 10 − 2 − 3 = 5.');
  fill('mock_system_xyz', 'alg', 2, 'mock', 'Solve x + y + z = 6, x ' + MIN + ' y + z = 2, 2x + y ' + MIN + ' z = 1. What is xyz?', V.int(6),
    'Subtracting the first two equations gives 2y = 4, so y = 2 and x + z = 4. The third equation: 2x − z = −1. Adding: 3x = 3, x = 1, z = 3. So xyz = 1·2·3 = 6.');
  fill('mock_variance', 'stat', 2, 'mock', 'The data set is 2, 4, 4, 4, 5, 5, 7, 9. Find the (population) variance.', V.int(4),
    'The mean is 40/8 = 5. The squared deviations are 9, 1, 1, 1, 0, 0, 4, 16, which add up to 32. Variance = 32/8 = 4.');
  fill('mock_at_least_red', 'prob', 1, 'mock', 'A bag has 3 red and 2 blue balls. Two are drawn without replacement. What is the probability that at least one is red?', V.fr(9, 10),
    'P(no red) = P(both blue) = C(2,2)/C(5,2) = 1/10, so P(at least one red) = 1 − 1/10 = 9/10.');
  fill('mock_coin_two_heads', 'prob', 1, 'mock', 'A fair coin is tossed 4 times. What is the probability of exactly 2 heads?', V.fr(3, 8),
    'C(4,2)·(1/2)⁴ = 6/16 = 3/8.');
  mc('mock_dataset_select', 'stat', 1, 'mock', 'For the data set {1, 2, 3, 10}:' + SEL,
    ['the median is 2.5', 'the mean is 4', 'the range is 9', 'the mode is 1'], [0, 1, 2],
    'Median = (2 + 3)/2 = 2.5 ✓. Mean = 16/4 = 4 ✓. Range = 10 − 1 = 9 ✓. Every value appears once, so there is no single mode (1 is not "the" mode) ✗.', true);
  mc('mock_circles_select', 'ageo', 2, 'mock', 'The circles x² + y² = 1 and (x ' + MIN + ' 3)² + y² = 4:' + SEL,
    ['intersect at two points', 'are externally tangent', 'have centres 3 units apart', 'none of the above'], [1, 2],
    'The centres are (0, 0) and (3, 0): 3 units apart ✓. The radii are 1 and 2 and 1 + 2 = 3, so the circles touch from outside: externally tangent ✓, touching at exactly one point, so they do not intersect at two points ✗. "None of the above" is false ✗.', true);

  // ---- Part 5 (extra maths)
  fill('mock_local_min', 'func', 2, 'mock', 'f(x) = x³ ' + MIN + ' 3x + 1. Find the local minimum value of f.', V.int(-1),
    'f′(x) = 3x² − 3 = 0 gives x = ±1. f′ goes from − to + at x = 1, so x = 1 is the local minimum: f(1) = 1 − 3 + 1 = −1.');
  fill('mock_v_asymptote', 'func', 1, 'mock', 'Find the vertical asymptote of y = (2x + 1)/(x ' + MIN + ' 3). (Write it as x = c, or just the number c.)', V.int(3),
    'The denominator is zero at x = 3 and the numerator is 7 there, so the line x = 3 is the vertical asymptote.');
  fill('mock_log_eq', 'func', 2, 'mock', 'Solve log₂(x ' + MIN + ' 1) + log₂(x + 1) = 3.', V.int(3),
    'log₂((x − 1)(x + 1)) = 3, so x² − 1 = 8 and x = ±3. The logarithms need x > 1, so x = −3 is rejected. x = 3.');
  fill('mock_similar_area', 'plane', 2, 'mock', 'In triangle ABC, DE ∥ BC with D on AB and E on AC. AD = 2 and DB = 3. What is the ratio of the area of triangle ADE to the area of triangle ABC?', V.fr(4, 25),
    'Triangles ADE and ABC are similar with ratio AD/AB = 2/5. The areas are in the ratio (2/5)² = 4/25.');
  fill('mock_row_adjacent', 'comb', 2, 'mock', 'In how many ways can 5 people sit in a row if two particular people must sit next to each other?', V.int(48),
    'Glue the two people together as one block: 4 objects can be arranged in 4! = 24 ways, and the pair can be ordered in 2 ways. 24·2 = 48.');
  fill('mock_geo_sum6', 'seq', 1, 'mock', 'Find the sum of the first 6 terms of the geometric sequence 3, 6, 12, …', V.int(189),
    'a = 3, r = 2: S₆ = 3(2⁶ − 1)/(2 − 1) = 3·63 = 189.');
  fill('mock_mean_median', 'stat', 2, 'mock', 'The mean of five numbers is 8. Four of them are 5, 7, 9 and 10. Find the fifth number and the median of the five. Give your answer as (fifth number, median).', V.tuple([9, 9]),
    'The five numbers add up to 40, and 5 + 7 + 9 + 10 = 31, so the fifth is 9. Ordered: 5, 7, 9, 9, 10, so the median is 9. Answer (9, 9).');
  mc('mock_quad_select', 'func', 1, 'mock', 'For f(x) = x² ' + MIN + ' 4x + 3:' + SEL,
    ['the vertex is (2, ' + MIN + '1)', 'f is increasing for x > 2', 'the roots are 1 and 3', 'the minimum value is ' + MIN + '1'], [0, 1, 2, 3],
    'f(x) = (x − 2)² − 1: vertex (2, −1) ✓, increasing for x > 2 ✓, roots from (x − 1)(x − 3) = 0 are 1 and 3 ✓, minimum value −1 ✓. All four are true.', true);
  fill('mock_abs_count', 'ineq', 2, 'mock', 'How many integers x satisfy |x ' + MIN + ' 2| ≤ 5?', V.int(11),
    '−5 ≤ x − 2 ≤ 5 gives −3 ≤ x ≤ 7. The integers from −3 to 7 number 7 − (−3) + 1 = 11.');
  fill('mock_circle_area', 'plane', 1, 'mock', 'A circle has circumference 10π. Find its area.', V.pi(25),
    '2πr = 10π, so r = 5 and the area is πr² = 25π.');

  // ---- Part 6 (logic / reasoning)
  fill('mock_seq_2n_minus1', 'logic', 1, 'mock', 'What comes next: 3, 5, 9, 17, 33, ?', V.int(65),
    'Each term is twice the previous one minus 1 (3·2 − 1 = 5, 5·2 − 1 = 9, …). The next term is 33·2 − 1 = 65. (Also: the differences 2, 4, 8, 16 double, so the next is 32 and 33 + 32 = 65.)', 'series');
  fill('mock_seq_squares', 'logic', 1, 'mock', 'What comes next: 1, 4, 9, 16, ?, 36. Find the missing term.', V.int(25),
    'These are the squares 1², 2², 3², 4², 5², 6². The missing term is 5² = 25.', 'series');
  fill('mock_months_letters', 'logic', 1, 'mock', 'What comes next: J, F, M, A, M, J, ?', V.text('J'),
    'These are the first letters of the months: January, February, March, April, May, June, then July: J.', 'kb');
  fill('mock_numbers_letters', 'logic', 1, 'mock', 'What comes next: O, T, T, F, F, S, S, ?', V.text('E'),
    'These are the first letters of One, Two, Three, Four, Five, Six, Seven, and next comes Eight: E.', 'kb');
  fill('mock_kin_uncle', 'logic', 2, 'mock', 'Anna\'s mother is the only daughter of Mark\'s father. How is Mark related to Anna?', V.text('uncle', ['her uncle', "anna's uncle"]),
    'The only daughter of Mark\'s father is Mark\'s sister. So Anna\'s mother is Mark\'s sister, and Mark is Anna\'s mother\'s brother: Anna\'s uncle.', 'kin');
  fill('mock_seat_five', 'logic', 2, 'mock', 'Five people A, B, C, D, E sit in a row (seats 1 to 5, left to right).\n• E is in the middle.\n• B sits immediately to the right of A.\n• C sits at one end.\n• D is not at an end.\n• C is somewhere to the left of D.\nWho sits at the right end?', V.text('B'),
    'C is left of D, so C is at the left end (seat 1). E is in seat 3. D is not at an end, so D is in seat 2 or 4. A and B must be neighbours with B on the right: only seats 4–5 are free next to each other, so A = 4, B = 5 and D = 2. The order is C, D, E, A, B; B is at the right end.', 'seat');
  fill('mock_liar_abc', 'logic', 2, 'mock', 'Each of A, B and C either always tells the truth or always lies.\n• A says: "B is a liar."\n• B says: "C is a liar."\n• C says: "A and B are both liars."\nWho tells the truth?', V.text('B', ['only B']),
    'Try B truthful: then C is a liar, so C\'s statement is false (fine: B is not a liar), and A\'s statement "B is a liar" is false, so A lies. That is consistent. If A were truthful, B would be a liar, so C would be truthful, but then C\'s "A and B are liars" is false: contradiction. So only B tells the truth.', 'liar');
  fill('mock_clock_340', 'logic', 2, 'mock', 'What is the angle between the hour hand and the minute hand at 3:40?', V.num(130, '130'),
    'Hour hand: 3·30° + 40·0.5° = 110°. Minute hand: 40·6° = 240°. The difference is 130° (less than 180°, so it is the smaller angle).', 'clock');
  fill('mock_work_6_3', 'logic', 1, 'mock', 'A can finish a job in 6 hours and B in 3 hours. How long do they take working together (in hours)?', V.int(2),
    '1/6 + 1/3 = 1/2 of the job per hour, so they need 2 hours.', 'work');
  mc('mock_syllogism', 'logic', 2, 'mock', 'All engineers are logical. Some logical people are musicians. Which must be true?',
    ['Some engineers are musicians', 'All musicians are logical', 'None of these must be true', 'All logical people are engineers'], [2],
    'The musicians who are logical need not be engineers (A can fail), other musicians need not be logical (B can fail), and logical people need not be engineers (D can fail). So none of the statements must be true.', false, 'logic');
  fill('mock_square_corner', 'logic', 1, 'mock', 'A square has one shaded corner. The shading moves top-left → top-right → bottom-right → ? Where is it next?', V.text('bottom-left', ['bottom left', 'lower left', 'lower-left', 'bottomleft']),
    'The shaded corner moves clockwise one corner at a time, so after bottom-right comes bottom-left.', 'figure');
  fill('mock_calendar_april', 'logic', 2, 'mock', 'In a non-leap year, 1 March is a Monday. What day of the week is 1 April?', V.text('Thursday'),
    'March has 31 days = 4 weeks + 3 days, so 1 April is 3 days after Monday: Thursday.', 'calendar');
  fill('mock_lilies_30', 'logic', 1, 'mock', 'A patch of water lilies doubles in size every day and covers the whole pond on day 30. On which day does it cover half the pond?', V.int(29),
    'On day 30 the pond is full. The patch doubles each day, so a day earlier it covered half the pond: day 29.', 'puzzle');
  fill('mock_train_tunnel', 'logic', 2, 'mock', 'A train 200 m long passes completely through a 400 m tunnel at 20 m/s. How many seconds does this take?', V.int(30),
    'From the moment the front enters until the rear leaves, the train covers its own length plus the tunnel: (200 + 400)/20 = 30 s.', 'speed');
})();
