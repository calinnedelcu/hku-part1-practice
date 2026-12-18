/* cheat-d.js — cheat sheet, part D: top traps, mental-math shortcuts, reference tables, final checklist. */
(function () {
  'use strict';
  const H = window.HKU = window.HKU || {};
  H.CHEAT = H.CHEAT || [];

  // Reference tables are generated, not typed, so they cannot contain typos.
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const primes = n => { const out = []; for (let k = 2; out.length < n; k++) { let p = true; for (let d = 2; d * d <= k; d++) if (k % d === 0) { p = false; break; } if (p) out.push(k); } return out; };
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
  const choose = (n, r) => { let x = 1; for (let i = 1; i <= r; i++) x = x * (n - r + i) / i; return Math.round(x); };
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const fib = [1, 1]; while (fib.length < 20) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  const cat = [1, 1, 2, 5, 14, 42, 132, 429, 1430];

  H.CHEAT.push(

  // ====================================================================================================
  { id: 'traps', title: `The most common traps (read them the night before)`, sub: `Most marks are lost here, not on the hard maths.`, blocks: [
    ['h', `What is actually being asked`],
    ['ul', [
      `Is it asking for the VALUE of x, of x + y, of k, the SUM of all solutions, their NUMBER, or the POINT where the maximum is reached? Circle it.`,
      `“Maximum value” ≠ “x at which the maximum is reached”.`,
      `“Sum of all possible values”: do not forget the second case (±, two triangles, two positions of a point, a circle tangent internally and externally).`,
      `“At least / at most / exactly” and “strict / inclusive”.`,
      `Multiple-choice question: almost certainly one of the options is the result of a wrong intermediate step (S₇ instead of a₇; 56 instead of 14).`,
    ]],
    ['h', `Algebra and functions`],
    ['ul', [
      `√(x²) = |x|, not x.  (a + b)² ≠ a² + b².  −2² = −4, (−2)² = 4.`,
      `Did you square both sides? Check the solutions in the original equation.`,
      `Did you divide by an expression? You may have lost the solution where it was 0.`,
      `Did you multiply an inequality by a negative number? Reverse the sign.`,
      `Logarithm: argument > 0; base > 0 and ≠ 1.`,
      `The domain is lost when simplifying: ⟦(x² − 1)/(x − 1)⟧ = x + 1, but x ≠ 1.`,
      `Inverse: its domain = the range of the function.`,
      `|f| = g requires g ≥ 0.`,
      `Quadratic equation with a parameter: do not forget the case a = 0.`,
      `Extrema on a closed interval can occur at the endpoints.`,
    ]],
    ['h', `Sequences`],
    ['ul', [
      `Sₙ is not aₙ. aₙ = Sₙ − Sₙ₋₁ (n ≥ 2), and a₁ = S₁ separately.`,
      `The number of terms from a to b inclusive is b − a + 1 (not b − a).`,
      `An infinite sum exists only if |r| < 1.`,
      `General term: aₙ = a₁ + (n − 1)d, not a₁ + nd.`,
    ]],
    ['h', `Trigonometry`],
    ['ul', [
      `RAD or DEG mode on the calculator.`,
      `Sign by quadrant: sin α = ⟦3/5⟧ in quadrant II ⇒ cos α < 0.`,
      `tan has period π; sin x = a has two families of solutions.`,
      `sin(A + B) ≠ sin A + sin B.`,
      `arcsin(sin x) = x only on [⟦−π/2⟧, ⟦π/2⟧].`,
    ]],
    ['h', `Geometry`],
    ['ul', [
      `Free vectors: “perpendicular” does not require them to start at the origin.`,
      `Polygon: interior vs exterior angle; n = ⟦360°/exterior⟧.`,
      `Shaded area: usually large area minus cut-out area (do not add).`,
      `TWO tangent lines can be drawn from an external point.`,
      `Face diagonal a√2, diagonal of the cube a√3.`,
      `Scale factor k: areas k², volumes k³.`,
      `On a circle: angle at the centre = 2 × inscribed angle on the same arc.`,
      `Pythagoras only for a right-angled triangle (otherwise, the cosine rule).`,
    ]],
    ['h', `Counting and probability`],
    ['ul', [
      `Order or not? Repetition or not? With / without replacement?`,
      `“At least one” ⇒ the complement.`,
      `Round table (n − 1)!.`,
      `Independent ≠ mutually exclusive.`,
      `P(A | B) ≠ P(B | A).`,
      `Dice: 36 equally likely outcomes, not 11 sums.`,
      `A probability cannot exceed 1; the number of ways is an integer.`,
    ]],
    ['h', `Complex numbers, statistics`],
    ['ul', [
      `√(−a)·√(−b) ≠ √(ab). iⁿ: n mod 4. |z|² = z·z̄.`,
      `The mean of the means is not the overall mean (weights).`,
      `Variance does not change under x + b, but is multiplied by a² under ax.`,
    ]],
    ['h', `“Almost true” statements (for “select all that apply”)`],
    ['ul', [
      `For “select all that apply”: check EACH statement separately, with a numerical example or a counterexample. One, several, all or none may be correct.`,
      `False: √(a² + b²) = a + b;  √(a + b) = √a + √b;  (a + b)² = a² + b²;  ⟦1/(a + b)⟧ = ⟦1/a⟧ + ⟦1/b⟧;  log(a + b) = log a + log b.  Correct: log(ab) = log a + log b;  √(ab) = √a·√b (a, b ≥ 0).`,
      `False: sin 2x = 2 sin x;  sin²x = sin x²;  cos 2x = 2 cos x.  Correct: sin 2x = 2 sin x cos x;  cos 2x = 2cos²x − 1.`,
      `a > b does not imply a² > b² (−2 > −3, but 4 < 9).  x² > 4 means x > 2 OR x < −2.  x² = 4 ⇒ x = ±2.  x² = x ⇒ x = 0 or x = 1.`,
      `Functions: x² + x is neither even nor odd;  x³ − x is odd and not increasing;  x² + 1 is even;  |x| is even and not increasing on ℝ;  tan x and sin x are odd;  2ˣ is increasing everywhere and neither even nor odd;  x³ and x³ + x are increasing on ℝ.`,
      `Numbers: 0 is even;  1 is not prime;  2 is the only even prime;  0 is neither positive nor negative;  gcd(8, 9) = 1, but neither 8 nor 9 is a prime number (they are “coprime”).`,
      `Geometry: a square is both a rhombus and a rectangle (rhombus ≠ square);  the diagonals of a rhombus are perpendicular, not equal;  the diagonals of a rectangle are equal, not perpendicular;  a general trapezium is not a parallelogram (only one pair of parallel sides is guaranteed).  A convex polygon with n sides has ⟦n(n − 3)/2⟧ diagonals (10 sides: 35).`,
      `The angles 40°, 60°, 80° can be those of a triangle (sum 180°); 50°, 60°, 80° cannot (190°).`,
    ]],
    ['h', `Logic and word problems`],
    ['ul', [
      `Average speed ≠ the average of the speeds.`,
      `+20% and −20% do not cancel out (×0.96).`,
      `The ratio 1 : 2 means ⟦1/3⟧ and ⟦2/3⟧.`,
      `Clock: the angle is min(θ, 360° − θ).`,
      `Fence: n sections ⇒ n + 1 posts.`,
      `Leap year: 1900 no, 2000 yes.`,
      `Read exactly what the question says, not what you think it says.`,
    ]],
  ]},

  // ====================================================================================================
  { id: 'quick', title: `Mental arithmetic and estimation`, sub: `If you have a calculator you may use it; if not, these shortcuts matter.`, blocks: [
    ['f', [
      [`× 11`, `12 × 11: 1 (1+2) 2 = 132;  47 × 11: 4 (4+7) 7 = 517`],
      [`× 5, × 25`, `n × 5 = n × ⟦10 / 2⟧;  n × 25 = n × ⟦100 / 4⟧`],
      [`Square ending in 5`, `(10a + 5)² = a(a + 1)·100 + 25;  35² = 3·4 | 25 = 1225`],
      [`Squares near 50`, `(50 + k)² = 2500 + 100k + k²;  47² = 2209`],
      [`Difference of squares`, `47·53 = 50² − 3² = 2491`],
      [`(a + b)(a − b)`, `a² − b²`],
      [`Decompose`, `27 × 14 = 27 × 10 + 27 × 4 = 270 + 108 = 378`],
      [`× 9, × 99`, `n × 9 = 10n − n;  n × 99 = 100n − n`],
      [`Dividing by 5`, `⟦n/5⟧ = ⟦2n/10⟧`],
      [`Percentages`, `10%: move the decimal point;  5% = half of 10%;  15% = 10% + 5%;  1% = ⟦n/100⟧;  p% of q = q% of p`],
      [`Common percentages`, `12,5% = ⟦1/8⟧;  16,67% ≈ ⟦1/6⟧;  33,3% = ⟦1/3⟧;  37,5% = ⟦3/8⟧;  62,5% = ⟦5/8⟧;  66,7% = ⟦2/3⟧`],
      [`Fractions → decimals`, `⟦1/3⟧ = 0,333;  ⟦1/6⟧ = 0,1667;  ⟦1/7⟧ = 0,142857;  ⟦1/8⟧ = 0,125;  ⟦1/9⟧ = 0,111;  ⟦1/11⟧ = 0,0909;  ⟦1/12⟧ = 0,0833;  ⟦1/16⟧ = 0,0625`],
      [`Estimation`, `√2 ≈ 1,414;  √3 ≈ 1,732;  √5 ≈ 2,236;  π ≈ 3,1416;  π² ≈ 9,87;  e ≈ 2,718;  2¹⁰ = 1024;  log₁₀ 2 ≈ 0,301;  log₁₀ 3 ≈ 0,477`],
      [`Square root of n`, `between two perfect squares: √50 ≈ 7.07;  √90 ≈ 9.49`],
      [`Power of 2`, `2¹⁰ ≈ 10³;  2²⁰ ≈ 10⁶;  2³⁰ ≈ 10⁹;  2¹⁰⁰ ≈ 1,27 × 10³⁰`],
      [`Order of magnitude`, `eliminate the multiple-choice options that are too large / too small / negative`],
      [`Casting out nines (mod 9)`, `to check a multiplication: digit sum of the product ≡ product of the digit sums (mod 9)`],
    ]],
    ['h', `Quick checks for multiple-choice questions`],
    ['ul', [
      `Substitute the options into the equation (especially for equations with radicals, logarithms, absolute values).`,
      `Pick simple values (x = 0, 1, 2) to test a formula; if one of the options fails the check, eliminate it.`,
      `Parity, last digit, divisibility by 3 or 9.`,
      `Units and order of magnitude: a probability is not 1.3; a length is not negative; the area is not larger than that of the square it is inscribed in.`,
      `Symmetry: if the question is symmetric in x and y, the answer is symmetric.`,
      `Extreme case: if r → 0 or n = 1, what should the result be?`,
      `If you are choosing between two options, check the “simpler” one first, then the other.`,
    ]],
  ]},

  // ====================================================================================================
  { id: 'tables', title: `Reference tables`, sub: `To memorise or to look up: squares, cubes, powers, primes, factorials, Pascal, Fibonacci.`, blocks: [
    ['h', `Squares and cubes`],
    ['tbl', [`n`, ...range(1, 15).map(String)], [
      [`n²`, ...range(1, 15).map(n => String(n * n))],
      [`n³`, ...range(1, 15).map(n => String(n ** 3))],
    ]],
    ['tbl', [`n`, ...range(16, 30).map(String)], [
      [`n²`, ...range(16, 30).map(n => String(n * n))],
    ]],
    ['h', `Powers of 2, 3, 5`],
    ['tbl', [`k`, ...range(0, 16).map(String)], [
      [`2ᵏ`, ...range(0, 16).map(k => String(2 ** k))],
    ]],
    ['tbl', [`k`, ...range(0, 8).map(String)], [
      [`3ᵏ`, ...range(0, 8).map(k => String(3 ** k))],
      [`5ᵏ`, ...range(0, 8).map(k => String(5 ** k))],
      [`7ᵏ`, ...range(0, 6).map(k => String(7 ** k)), `—`, `—`],
    ]],
    ['h', `Prime numbers`],
    ['p', `Up to 100 (25 numbers): ` + primes(25).join(', ') + `.  Between 100 and 400 (53 more): ` + primes(78).slice(25).join(', ') + '.'],
    ['ul', [
      `Composite numbers often mistaken for primes: 51 = 3·17, 57 = 3·19, 87 = 3·29, 91 = 7·13, 119 = 7·17, 133 = 7·19, 143 = 11·13, 161 = 7·23, 187 = 11·17, 203 = 7·29, 209 = 11·19, 221 = 13·17, 247 = 13·19, 253 = 11·23, 259 = 7·37, 289 = 17², 299 = 13·23, 301 = 7·43, 319 = 11·29, 323 = 17·19, 341 = 11·31, 343 = 7³, 361 = 19², 377 = 13·29, 391 = 17·23.`,
      `Primality test: divide by the primes ≤ √n (for n < 200: 2, 3, 5, 7, 11, 13; for n < 400: also 17, 19).`,
    ]],
    ['h', `Factorials`],
    ['tbl', [`n`, ...range(0, 10).map(String)], [
      [`n!`, ...range(0, 10).map(n => fmt(fact(n)))],
    ]],
    ['h', `Pascal's triangle (C(n, k))`],
    ['tbl', [`n \\ k`, ...range(0, 10).map(String)], range(0, 10).map(n => [String(n), ...range(0, 10).map(k => (k <= n ? String(choose(n, k)) : ''))])],
    ['h', `Fibonacci, Catalan, triangular numbers`],
    ['p', `Fibonacci (F₁, F₂, …): ` + fib.join(', ')],
    ['p', `Catalan (C₀, C₁, …): ` + cat.join(', ')],
    ['p', `Triangular (T₁, …): ` + range(1, 20).map(n => n * (n + 1) / 2).join(', ')],
    ['h', `Quadrants and special angles`],
    ['tbl', [`Degrees`, `0°`, `30°`, `45°`, `60°`, `90°`, `120°`, `135°`, `150°`, `180°`, `270°`, `360°`], [
      [`Radians`, `0`, `⟦π/6⟧`, `⟦π/4⟧`, `⟦π/3⟧`, `⟦π/2⟧`, `⟦2π/3⟧`, `⟦3π/4⟧`, `⟦5π/6⟧`, `π`, `⟦3π/2⟧`, `2π`],
      [`sin`, `0`, `⟦1/2⟧`, `⟦√2/2⟧`, `⟦√3/2⟧`, `1`, `⟦√3/2⟧`, `⟦√2/2⟧`, `⟦1/2⟧`, `0`, `−1`, `0`],
      [`cos`, `1`, `⟦√3/2⟧`, `⟦√2/2⟧`, `⟦1/2⟧`, `0`, `⟦−1/2⟧`, `⟦−√2/2⟧`, `⟦−√3/2⟧`, `−1`, `0`, `1`],
      [`tan`, `0`, `⟦√3/3⟧`, `1`, `√3`, `—`, `−√3`, `−1`, `⟦−√3/3⟧`, `0`, `—`, `0`],
    ]],
    ['h', `Formulas in a table (areas and perimeters)`],
    ['tbl', [`Shape`, `Perimeter`, `Area`], [
      [`Square (side s)`, `4s`, `s²`],
      [`Rectangle (a, b)`, `2(a + b)`, `ab`],
      [`Triangle`, `a + b + c`, `½·base·height`],
      [`Equilateral (a)`, `3a`, `⟦a²√3/4⟧`],
      [`Parallelogram`, `2(a + b)`, `base × height`],
      [`Rhombus`, `4a`, `⟦d₁d₂/2⟧`],
      [`Trapezium`, `sum of the sides`, `⟦(a + b)h/2⟧`],
      [`Circle (r)`, `2πr`, `πr²`],
      [`Sector (θ)`, `2r + θ r`, `½r²θ`],
      [`Ellipse (a, b)`, `—`, `πab`],
      [`Regular hexagon (s)`, `6s`, `3√3 ⟦s²/2⟧`],
    ]],
    ['h', `Short formulas, the most needed`],
    ['tbl', [`What`, `Formula`], [
      [`Distance between two points`, `√((x₂ − x₁)² + (y₂ − y₁)²)`],
      [`Midpoint of a line segment`, `(⟦(x₁ + x₂)/2⟧, ⟦(y₁ + y₂)/2⟧)`],
      [`Point–line distance`, `⟦|Ax₀ + By₀ + C|/√(A² + B²)⟧`],
      [`Area of a triangle with vertices in the plane`, `½|x₁(y₂−y₃) + x₂(y₃−y₁) + x₃(y₁−y₂)|`],
      [`Roots of a quadratic equation`, `⟦(−b ± √(b² − 4ac))/(2a)⟧`],
      [`Sum of an arithmetic sequence`, `⟦n(a₁ + aₙ)/2⟧`],
      [`Sum of a geometric sequence`, `⟦a₁(rⁿ − 1)/(r − 1)⟧`],
      [`Cosine rule`, `c² = a² + b² − 2ab cos C`],
      [`Combinations`, `⟦n!/(r!(n − r)!)⟧`],
      [`Binomial`, `C(n, k) pᵏ(1 − p)ⁿ⁻ᵏ`],
      [`Variance`, `E[X²] − (E[X])²`],
      [`Derivative of a product`, `u′v + uv′`],
      [`De Moivre`, `(cos θ + i sin θ)ⁿ = cos nθ + i sin nθ`],
    ]],
  ]},

  // ====================================================================================================
  { id: 'final', title: `Final checklist (before and during the test)`, sub: `Read it 10 minutes before you start.`, blocks: [
    ['h', `Before the test`],
    ['ul', [
      `Physical calculator, paper, pen; camera, microphone, internet connection and battery checked; test window ready.`,
      `Calculator in the correct mode (RAD / DEG). Check it with sin 30° or sin(⟦π/6⟧).`,
      `Re-read: the one-page sheet, the traps and the “if you see X, try Y” table.`,
      `Sleep, water, a breakfast. Mistakes in maths come more often from tiredness than from lack of knowledge.`,
    ]],
    ['h', `During the test`],
    ['ul', [
      `First 2 minutes: skim all the questions.`,
      `Multiple-choice questions (10) first: eliminate, substitute, estimate.`,
      `Fill-in questions (13): exact and simplified; write your steps on paper.`,
      `20 seconds with no idea ⇒ flag it and move on. ~2 minutes maximum per question on the first pass.`,
      `Leave nothing blank. A reasonable answer is better than none.`,
      `Save every answer (Save button).`,
      `Last 3–5 minutes: go back to the flagged ones; check signs, what is asked, domains.`,
    ]],
    ['h', `Self-check questions before you press Save`],
    ['ul', [
      `Did I answer what was asked (the value, the sum, the number, the point)?`,
      `Is the form simplified (fraction in lowest terms, simplified radical, π left as is)?`,
      `Is the sign correct? Is the domain respected?`,
      `Does the answer make sense (probability ≤ 1, length > 0, integer where required)?`,
      `On multiple-choice: did I check all the options, including “all / none of the above”?`,
    ]],
    ['tip', [`If you have a free hour: do a full mock test on the site, without a break, timed at 35 minutes, then read the solutions to the questions you got wrong. That is when repeated mistakes show up.`, `If you get stuck in the middle of the test, breathe for 5 seconds and go on to the next question. A single question costs you no more than ⟦1/23⟧.`]],
  ]},

  );
})();
