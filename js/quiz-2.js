/* quiz-2.js — theory questions: alg (algebră și numere), ineq (ecuații, sisteme, inegalități) */
(function () {
  'use strict';
  const H = (window.HKU = window.HKU || {});
  const T = (H.THEORY = H.THEORY || []);
  const add = (sec, q, opts, ans, why) => T.push({ sec, q, opts, ans, why });
  // ---- alg ----
  add('alg', 'Care este dezvoltarea corectă a lui (a − b)³?',
    ['a³ − 3a²b − 3ab² − b³', 'a³ − b³ − 3ab(a + b)', 'a³ − 3a²b + 3ab² − b³', 'a³ − 3a²b + 3ab² + b³'],
    2, '(a − b)³ = a³ − 3a²b + 3ab² − b³: semnele alternează, iar ultimul termen este −b³. Forma cu produs este a³ − b³ − 3ab(a − b), nu cu (a + b).');
  add('alg', 'Care egalitate este adevărată pentru orice numere reale a și b?',
    ['(a − b)² = a² − 2ab + b²', '(a + b)² = a² + b²', '(a − b)² = a² − b²', '(a + b)(a − b) = a² + b²'],
    0, '(a − b)² = a² − 2ab + b²: termenul de mijloc nu dispare. Diferența de pătrate este (a + b)(a − b) = a² − b² (cu minus). Test: a = 3, b = 1 dă (a + b)² = 16, dar a² + b² = 10.');
  add('alg', 'Care descompunere este corectă?',
    ['a³ − b³ = (a − b)(a² − ab + b²)', 'a³ + b³ = (a + b)(a² + ab + b²)', 'a² + b² = (a + b)(a − b)', 'a³ − b³ = (a − b)(a² + ab + b²)'],
    3, 'La diferența de cuburi trinomul are + ab; la suma de cuburi are − ab: a³ + b³ = (a + b)(a² − ab + b²). Produsul (a + b)(a − b) este a² − b², nu a² + b².');
  add('alg', 'Care este dezvoltarea corectă a lui (a + b + c)²?',
    ['a² + b² + c² + ab + bc + ca', 'a² + b² + c² + 2(ab + bc + ca)', 'a² + b² + c² + 2abc', 'a² + b² + c² + 2(a + b + c)'],
    1, 'Fiecare produs încrucișat apare de două ori: (a + b + c)² = a² + b² + c² + 2ab + 2bc + 2ca. Celelalte variante nu verifică la a = 1, b = 2, c = 3, unde (a + b + c)² = 36 = 14 + 22.');
  add('alg', 'Dacă a + b + c = 0, cât este a³ + b³ + c³?',
    ['0', '3abc', 'abc', '−3abc'],
    1, 'Din a³ + b³ + c³ − 3abc = (a + b + c)(a² + b² + c² − ab − bc − ca) și a + b + c = 0 rezultă a³ + b³ + c³ = 3abc. Test: 1, 1, −2 dă 1 + 1 − 8 = −6 = 3·1·1·(−2).');
  add('alg', 'Pentru orice n ≥ 1, cu ce expresie se împarte exact aⁿ − bⁿ (ca expresie în a și b)?',
    ['a + b', 'a² + b²', 'a² − b²', 'a − b'],
    3, 'aⁿ − bⁿ = (a − b)(aⁿ⁻¹ + aⁿ⁻²b + … + bⁿ⁻¹), deci a − b este factor pentru orice n. Factorul a + b apare doar când n e par. Consecință: 7ⁿ − 1 se împarte la 7 − 1 = 6.');
  add('alg', 'Cu s = a + b și p = ab, cum se scrie a³ + b³?',
    ['s³ − 3ps', 's³ − 3p', 's³ − 2ps', 's³ + 3ps'],
    0, '(a + b)³ = a³ + b³ + 3ab(a + b) ⇒ a³ + b³ = s³ − 3ps. În același stil, a² + b² = s² − 2p.');
  add('alg', 'Dacă x + 1/x = 3, cât este x³ + 1/x³?',
    ['24', '27', '18', '36'],
    2, 'x³ + 1/x³ = (x + 1/x)³ − 3(x + 1/x) = 27 − 9 = 18. 24 vine din 27 − 3 (lipsește factorul x + 1/x), iar 27 uită complet corecția.');
  add('alg', 'Cum se rezolvă în numere întregi ecuația xy + x + y = 20?',
    ['Adaugi 1: (x + 1)(y + 1) = 21, apoi cauți divizorii lui 21', 'Scazi 1: (x − 1)(y − 1) = 19, apoi cauți divizorii lui 19', 'Adaugi 1: (x + 1)(y + 1) = 20, apoi cauți divizorii lui 20', 'Aplici AM-GM: x + y ≥ 2√(xy), apoi cauți x = y'],
    0, 'xy + x + y + 1 = (x + 1)(y + 1): trebuie să adaugi 1 în AMBII membri, deci (x + 1)(y + 1) = 21 = 3·7. Pentru numere pozitive: (x, y) = (2, 6) sau (6, 2).');
  add('alg', 'Cum se scrie xy − 2x − 3y în forma (x − ?)(y − ?) − ?',
    ['(x − 2)(y − 3) − 6', '(x − 3)(y − 2) + 6', '(x − 3)(y − 2) − 6', '(x − 2)(y − 3) + 6'],
    2, '(x − 3)(y − 2) = xy − 2x − 3y + 6, deci xy − 2x − 3y = (x − 3)(y − 2) − 6. Regula: xy − ax − by = (x − b)(y − a) − ab; a și b se schimbă între paranteze.');
  add('alg', 'Cum se descompune x⁴ + 4y⁴ (identitatea Sophie Germain)?',
    ['(x² + 2y²)(x² − 2y²)', '(x² + 2xy + 2y²)(x² − 2xy + 2y²)', '(x² + 2y²)²', '(x² + 2xy + y²)(x² − 2xy + y²)'],
    1, 'x⁴ + 4y⁴ = (x² + 2y²)² − (2xy)²: completezi pătratul și aplici diferența de pătrate. (x² + 2y²)(x² − 2y²) ar da x⁴ − 4y⁴.');
  add('alg', 'Care egalitate este FALSĂ în general (a ≠ 0, m și n numere naturale ≥ 2)?',
    ['aᵐ · aⁿ = aᵐ⁺ⁿ', '(ab)ⁿ = aⁿ · bⁿ', 'a⁻ⁿ = 1/aⁿ', '(aᵐ)ⁿ = a^(mⁿ)'],
    3, '(aᵐ)ⁿ = aᵐⁿ (se înmulțesc exponenții), nu a^(mⁿ). Ex.: (a²)³ = a⁶, dar a^(2³) = a⁸.');
  add('alg', 'Care egalități sunt adevărate pentru orice n natural? Selectează toate variantele corecte.',
    ['2ⁿ · 3ⁿ = 6ⁿ', '2ⁿ + 3ⁿ = 5ⁿ', '(2³)ⁿ = 2³ⁿ', '2^(3ⁿ) = 8ⁿ'],
    [0,2], 'aⁿ·bⁿ = (ab)ⁿ și (aᵐ)ⁿ = aᵐⁿ. Suma 2ⁿ + 3ⁿ nu se simplifică (e 5ⁿ doar pentru n = 1), iar 2^(3ⁿ) ≠ (2³)ⁿ = 2^(3n): la n = 2 dă 512, respectiv 64.');
  add('alg', 'Cât este −3² + (−3)²?',
    ['18', '−18', '−9', '0'],
    3, '−3² = −(3²) = −9 (exponentul se aplică lui 3, nu semnului), iar (−3)² = 9. Suma este 0.');
  add('alg', 'Care este valoarea lui √((x − 3)²) când x < 3?',
    ['x − 3', '3 − x', '|x| − 3', '±(x − 3)'],
    1, '√(t²) = |t|, iar pentru t = x − 3 < 0 avem |x − 3| = 3 − x. Rădăcina pătrată nu dă niciodată ±, ci o valoare ≥ 0.');
  add('alg', 'Care afirmație despre radicali este FALSĂ în general?',
    ['pentru a, b ≥ 0: √(ab) = √a · √b', 'pentru orice a real: √(a²) = |a|', 'pentru a, b ≥ 0: √(a² + b²) = a + b', '√72 = 6√2'],
    2, '(a + b)² = a² + 2ab + b² ≠ a² + b² (decât dacă ab = 0), deci suma de pătrate nu iese de sub radical. Ex.: √(9 + 16) = 5, nu 3 + 4 = 7.');
  add('alg', 'Prin ce se amplifică fracția 1/(√a + √b) pentru a raționaliza numitorul?',
    ['√a − √b', '√a + √b', '√a · √b', 'a + b'],
    0, '(√a + √b)(√a − √b) = a − b, număr rațional (diferență de pătrate). Cu √a + √b ai obține a + 2√(ab) + b, care păstrează radicalul.');
  add('alg', 'Vrei să scrii √(a + 2√b) = √x + √y. Ce condiții trebuie să verifice x și y?',
    ['x + y = a și xy = 2b', 'x + y = b și xy = a', 'x + y = a și xy = b', 'x + y = 2a și xy = b'],
    2, '(√x + √y)² = x + y + 2√(xy). Identificând cu a + 2√b obții x + y = a și xy = b. Ex.: √(5 + 2√6): x + y = 5, xy = 6 ⇒ √3 + √2.');
  add('alg', 'Care dintre aproximările următoare este corectă?',
    ['√7 ≈ 2,646', '√7 ≈ 2,449', '√5 ≈ 2,646', '√6 ≈ 2,236'],
    0, '√5 ≈ 2,236, √6 ≈ 2,449, √7 ≈ 2,646 (verifici: 2,646² ≈ 7,0). Valorile se confundă ușor între ele; √2 ≈ 1,414 și √3 ≈ 1,732.');
  add('alg', 'Care este formula de rezolvare a ecuației ax² + bx + c = 0?',
    ['x = (−b ± √(b² − 4ac)) / a', 'x = (b ± √(b² − 4ac)) / (2a)', 'x = (−b ± √(b² + 4ac)) / (2a)', 'x = (−b ± √(b² − 4ac)) / (2a)'],
    3, 'Δ = b² − 4ac, iar împărțirea se face la 2a (nu la a). Semnul lui b este minus, iar sub radical este − 4ac. Test: x² − 3x + 2 = 0 dă (3 ± 1)/2.');
  add('alg', 'Ce se întâmplă când Δ = 0 pentru ax² + bx + c = 0 (coeficienți reali)?',
    ['are rădăcina dublă x = −b/a', 'are rădăcina dublă x = −b/(2a)', 'are două rădăcini complexe conjugate', 'nu are nicio rădăcină'],
    1, 'Formula dă x = (−b ± 0)/(2a) = −b/(2a): o singură valoare, rădăcină dublă. −b/a este suma celor două rădăcini (egale), nu rădăcina. Complexe conjugate apar la Δ < 0.');
  add('alg', 'Dacă Δ < 0 și coeficienții sunt reali, ce sunt rădăcinile ecuației de gradul 2 în mulțimea ℂ?',
    ['două numere reale distincte', 'două numere complexe conjugate', 'o rădăcină reală dublă', 'nu există rădăcini, nici în ℂ'],
    1, 'Pentru Δ < 0, √Δ = i·√(−Δ), deci x = (−b ± i√(−Δ))/(2a): perechea z, z̄. Doar în ℝ nu există rădăcini; în ℂ ecuația de gradul 2 are mereu două rădăcini (numărate cu multiplicitate).');
  add('alg', 'Pentru ecuația ax² + bx + c = 0, care sunt suma și produsul rădăcinilor?',
    ['S = b/a și P = c/a', 'S = −b/a și P = −c/a', 'S = −b/a și P = a/c', 'S = −b/a și P = c/a'],
    3, 'Vieta: x₁ + x₂ = −b/a și x₁·x₂ = c/a. Atenție la semnul din sumă și la c/a (nu a/c). Test: x² − 5x + 6 = 0 are S = 5 și P = 6.');
  add('alg', 'Fie S = x₁ + x₂ și P = x₁x₂ pentru rădăcinile unei ecuații de gradul 2. Care egalități sunt adevărate? Selectează toate variantele corecte.',
    ['x₁³ + x₂³ = S³ − 3P', 'x₁² + x₂² = S² − 2P', '|x₁ − x₂| = S² − 4P', '(x₁ − x₂)² = S² − 4P'],
    [1,3], 'x₁² + x₂² = S² − 2P și (x₁ − x₂)² = S² − 4P. Corect este x₁³ + x₂³ = S³ − 3PS (lipsește factorul S), iar |x₁ − x₂| = √(S² − 4P) (lipsește rădăcina).');
  add('alg', 'Pentru ax² + bx + c = 0 cu rădăcinile x₁, x₂ nenule, cât este 1/x₁ + 1/x₂?',
    ['−b/c', '−b/a', 'b/c', '−c/b'],
    0, '1/x₁ + 1/x₂ = (x₁ + x₂)/(x₁x₂) = (−b/a)/(c/a) = −b/c. −b/a este chiar suma rădăcinilor, nu suma inverselor.');
  add('alg', 'Cât este |x₁ − x₂| pentru ax² + bx + c = 0 cu Δ ≥ 0?',
    ['√Δ/(2|a|)', 'Δ/|a|', '√Δ/|a|', '√Δ/a²'],
    2, '(x₁ − x₂)² = S² − 4P = (b² − 4ac)/a² = Δ/a², deci |x₁ − x₂| = √Δ/|a|. Varianta cu 2|a| e distanța de la o rădăcină la axa de simetrie, adică jumătate din diferență.');
  add('alg', 'Care ecuație de gradul 2 are rădăcinile p și q?',
    ['x² − (p + q)x + pq = 0', 'x² + (p + q)x + pq = 0', 'x² − (p + q)x − pq = 0', 'x² − pqx + (p + q) = 0'],
    0, '(x − p)(x − q) = x² − (p + q)x + pq: suma cu minus, produsul cu plus. Pentru rădăcinile 2 și 3 obții x² − 5x + 6 = 0.');
  add('alg', 'Care este forma canonică a lui ax² + bx + c (a ≠ 0), obținută prin completarea pătratului?',
    ['a(x + b/a)² + c − b²/(4a)', 'a(x + b/(2a))² + c − b²/(2a)', 'a(x + b/(2a))² + c − b²/(4a)', 'a(x − b/(2a))² + c − b²/(4a)'],
    2, 'a(x + b/(2a))² = ax² + bx + b²/(4a), deci trebuie scăzut b²/(4a): ax² + bx + c = a(x + b/(2a))² + c − b²/(4a). Vârful parabolei are abscisa −b/(2a).');
  add('alg', 'Ce condiții garantează că ax² + bx + c = 0 are două rădăcini reale pozitive?',
    ['Δ ≥ 0, −b/a > 0 și c/a < 0', 'Δ ≥ 0, −b/a > 0 și c/a > 0', 'Δ ≥ 0, −b/a < 0 și c/a > 0', 'Δ > 0, b/a > 0 și c/a < 0'],
    1, 'Rădăcini pozitive: suma −b/a > 0 și produsul c/a > 0, plus Δ ≥ 0 pentru ca rădăcinile să fie reale. Produs negativ înseamnă semne opuse; sumă negativă cu produs pozitiv înseamnă ambele negative.');
  add('alg', 'Ce condiție este suficientă pentru ca ax² + bx + c = 0 să aibă rădăcini reale de semne opuse?',
    ['c/a > 0 și Δ > 0', '−b/a > 0 și Δ > 0', '−b/a < 0 și c/a > 0', 'c/a < 0'],
    3, 'Produsul rădăcinilor c/a < 0 înseamnă semne opuse. Atunci ac < 0 ⇒ Δ = b² − 4ac > 0 automat, deci rădăcinile sunt reale și distincte; suma nu mai contează.');
  add('alg', 'Care sunt condițiile ca ax² + bx + c > 0 pentru orice x real (a ≠ 0)?',
    ['a > 0 și Δ > 0', 'a > 0 și Δ ≤ 0', 'a < 0 și Δ < 0', 'a > 0 și Δ < 0'],
    3, 'Parabola cu ramurile în sus (a > 0) nu trebuie să atingă axa Ox: Δ < 0. Cu Δ = 0 expresia se anulează în vârf, deci > 0 nu mai e valabil pentru orice x. Cu a < 0 expresia e negativă peste tot.');
  add('alg', 'Pentru ax³ + bx² + cx + d = 0 cu rădăcinile x₁, x₂, x₃, cât este produsul x₁x₂x₃?',
    ['d/a', '−d/a', '−c/a', '−b/a'],
    1, 'Relațiile lui Vieta de gradul 3: x₁ + x₂ + x₃ = −b/a, x₁x₂ + x₁x₃ + x₂x₃ = c/a, x₁x₂x₃ = −d/a. Semnele alternează; la gradul 2 produsul era +c/a.');
  add('alg', 'Prin substituția t = √x ai ajuns la t = −2 sau t = 3. Ce faci în continuare?',
    ['Păstrezi ambele: t = −2 ⇒ x = 4 și t = 3 ⇒ x = 9', 'Concluzionezi că ecuația nu are soluții, fiindcă t e negativ', 'Păstrezi doar t = 3 (fiindcă √x ≥ 0) și revii la x: x = 9', 'Păstrezi doar t = 3 și răspunzi direct x = 3'],
    2, 'După aflarea lui t revii la x și verifici domeniul: t = √x trebuie să fie ≥ 0, deci t = −2 se respinge; apoi x = t² = 9. Ridicarea lui −2 la pătrat ar da x = 4, soluție falsă (√4 = 2 ≠ −2).');
  add('alg', 'Ce substituție reduce 4ˣ − 3·2ˣ + 2 = 0 la o ecuație de gradul 2?',
    ['t = 2ˣ, fiindcă 4ˣ = (2ˣ)² = t²', 't = 4ˣ, fiindcă 2ˣ = t/2', 't = x², fiindcă apar puteri pătrate', 't = x + 1/x, fiindcă apar puteri și inverse'],
    0, '4ˣ = (2ˣ)² = t², deci ecuația devine t² − 3t + 2 = 0, cu t = 1 sau t = 2; revii: 2ˣ = 1 ⇒ x = 0, 2ˣ = 2 ⇒ x = 1. Dacă ai nota t = 4ˣ, ar fi 2ˣ = √t, nu t/2.');
  add('alg', 'Care este restul împărțirii polinomului P(x) la x + 3?',
    ['P(3)', 'P(0) + 3', 'P(−3)', '−P(3)'],
    2, 'Restul la (x − a) este P(a). Aici x + 3 = x − (−3), deci a = −3 și restul este P(−3). Greșeala frecventă este semnul lui a.');
  add('alg', 'Care afirmații sunt echivalente cu „(x − 2) divide P(x)”? Selectează toate variantele corecte.',
    ['P(2) = 0', 'P(−2) = 0', 'P(0) = 2', 'restul împărțirii lui P la x − 2 este 0'],
    [0,3], 'Teorema factorului: (x − a) | P(x) ⇔ P(a) = 0, adică restul P(a) al împărțirii la x − a este 0. Valoarea P(−2) corespunde factorului x + 2.');
  add('alg', 'Fie p/q (fracție ireductibilă) o rădăcină a unui polinom cu coeficienți întregi. Ce relații de divizibilitate au loc?',
    ['p divide termenul liber, q divide coeficientul dominant', 'p divide coeficientul dominant, q divide termenul liber', 'p și q divid amândouă termenul liber al polinomului', 'p și q divid amândouă coeficientul dominant'],
    0, 'Teorema rădăcinilor raționale: p | a₀ (termenul liber) și q | aₙ (coeficientul dominant). Test: 2x − 1 = 0 are rădăcina 1/2, cu p = 1 | −1 și q = 2 | 2.');
  add('alg', 'Cum se obține suma coeficienților de grad par ai unui polinom P?',
    ['(P(1) − P(−1))/2', 'P(1) + P(−1)', 'P(0) + P(1)', '(P(1) + P(−1))/2'],
    3, 'P(1) este suma tuturor coeficienților, P(−1) suma cu semne alternate. Adunate, termenii de grad impar se anulează, iar cei de grad par se dublează; împarți la 2. Diferența (P(1) − P(−1))/2 dă gradele impare.');
  add('alg', 'Restul împărțirii lui P(x) la (x − 1)(x − 2) are ce formă și cum se determină?',
    ['o constantă, egală cu P(1)·P(2)', 'ux + v, din P(1) = u + v și P(2) = 2u + v', 'ux² + vx + w, din P(0), P(1) și P(2)', 'ux + v, din P(0) = v și P(1) = u + v'],
    1, 'Restul are gradul mai mic decât 2, deci ux + v. Din P = (x − 1)(x − 2)·C + ux + v și P(1) = u + v, P(2) = 2u + v afli u și v: se folosesc chiar rădăcinile împărțitorului.');
  add('alg', 'Care afirmații despre rădăcini conjugate sunt adevărate? Selectează toate variantele corecte.',
    ['Dacă P are coeficienți reali și rădăcina √2, atunci și −√2 este rădăcină', 'Dacă P are coeficienți reali și rădăcina 3 + i, atunci și 3 − i este rădăcină', 'Dacă P are coeficienți raționali și rădăcina 1 + √2, atunci și 1 − √2 este rădăcină', 'Dacă P are coeficienți complecși oarecare și rădăcina 3 + i, atunci și 3 − i este rădăcină'],
    [1,2], 'Perechile z, z̄ apar pentru coeficienți reali, iar a + √b, a − √b pentru coeficienți raționali. Nu merge cu √2 și coeficienți reali (P(x) = x − √2) și nici cu coeficienți complecși (P(x) = x − 3 − i).');
  add('alg', 'În împărțirea P = Q·C + R, ce condiție îndeplinește restul R?',
    ['deg R ≤ deg Q', 'R = 0 sau deg R < deg Q', 'deg R < deg C', 'deg R = deg Q − 1, întotdeauna'],
    1, 'Restul are gradul strict mai mic decât împărțitorul Q (sau este 0). La împărțirea cu x − a restul este o constantă (P(a)). Nu e obligatoriu deg R = deg Q − 1: poate fi mai mic.');
  add('alg', 'Suma cifrelor unui număr n este 12. Ce rezultă?',
    ['n se împarte și la 3, și la 9', 'n se împarte la 4, fiindcă 12 = 3·4', 'n se împarte la 12', 'n se împarte la 3, dar nu la 9'],
    3, 'N ≡ S(N) (mod 9), deci n ≡ 12 ≡ 3 (mod 9): are rest 0 la 3, dar rest 3 la 9. Divizibilitatea cu 4 sau 12 nu depinde doar de suma cifrelor (ex.: 39 are suma 12 și nu se împarte la 4).');
  add('alg', 'Care este criteriul de divizibilitate cu 8?',
    ['ultimele 3 cifre formează un număr divizibil cu 8', 'ultimele 2 cifre formează un număr divizibil cu 8', 'suma cifrelor este divizibilă cu 8', 'ultima cifră este divizibilă cu 8'],
    0, '1000 = 8·125, deci contează doar ultimele 3 cifre (pentru 4 contează ultimele 2, fiindcă 100 = 4·25). Contraexemplu pentru „ultimele 2 cifre”: 108 are 08, dar 108 nu se împarte la 8.');
  add('alg', 'Care pereche de condiții garantează că un număr este divizibil cu 12?',
    ['divizibil cu 2 și cu 6', 'divizibil cu 2 și cu 4', 'divizibil cu 3 și cu 4', 'divizibil cu 2 și cu 3'],
    2, 'Criteriile se combină doar pentru numere prime între ele: 12 = 3·4 și cmmdc(3, 4) = 1. 2 și 6 nu sunt prime între ele (6 implică 2): 18 se împarte la 2 și la 6, dar nu la 12.');
  add('alg', 'Care este criteriul de divizibilitate cu 11?',
    ['diferența dintre sumele cifrelor de pe poziții pare și impare se împarte la 11', 'suma tuturor cifrelor se împarte la 11, la fel ca la criteriile pentru 3 și 9', 'ultimele două cifre formează un număr divizibil cu 11, la fel ca la criteriul pentru 4', 'diferența dintre prima și ultima cifră a numărului se împarte la 11'],
    0, '10 ≡ −1 (mod 11), deci cifrele intră alternativ cu + și −. Ex.: 121 → (1 + 1) − 2 = 0, deci 121 = 11². Suma simplă a cifrelor merge doar pentru 3 și 9.');
  add('alg', 'Ce divizori are sigur orice număr de forma abcabc (de exemplu 123 123)?',
    ['3, 7 și 11', '7, 11 și 17', '7, 11 și 13', '3, 11 și 13'],
    2, 'abcabc = abc · 1001 și 1001 = 7 · 11 · 13. Divizibilitatea cu 3 depinde de suma cifrelor, deci nu e garantată (ex.: 100 100 are suma cifrelor 2).');
  add('alg', 'Care afirmație despre cmmdc și cmmmc este FALSĂ?',
    ['pentru două numere: cmmdc(a, b) · cmmmc(a, b) = a · b', 'pentru trei numere: cmmdc(a, b, c) · cmmmc(a, b, c) = a · b · c', 'cmmdc(a, b) = cmmdc(b, a mod b)', 'de exemplu, cmmdc(12, 18) = 6 și cmmmc(12, 18) = 36, iar 6·36 = 12·18'],
    1, 'Relația „cmmdc·cmmmc = produsul” este valabilă doar pentru două numere. Contraexemplu: a = b = c = 2 dă 2·2 = 4, nu 8. Algoritmul lui Euclid cmmdc(a, b) = cmmdc(b, a mod b) este corect.');
  add('alg', 'Dacă n = p₁^a₁ · p₂^a₂ ⋯ pₖ^aₖ este descompunerea în factori primi, câți divizori pozitivi are n?',
    ['a₁ · a₂ ⋯ aₖ', '(a₁ + 1) + (a₂ + 1) + ⋯ + (aₖ + 1)', 'a₁ + a₂ + ⋯ + aₖ + 1', '(a₁ + 1)(a₂ + 1) ⋯ (aₖ + 1)'],
    3, 'Pentru fiecare prim alegi exponentul din divizor între 0 și aᵢ (aᵢ + 1 variante), iar alegerile se înmulțesc. Ex.: 360 = 2³·3²·5 ⇒ 4·3·2 = 24 divizori.');
  add('alg', 'Care este suma divizorilor pozitivi ai lui n = p₁^a₁ ⋯ pₖ^aₖ?',
    ['Π (pᵢ^aᵢ − 1)/(pᵢ − 1)', 'Π (aᵢ + 1)', 'Σ pᵢ^aᵢ', 'Π (pᵢ^(aᵢ+1) − 1)/(pᵢ − 1)'],
    3, 'Pentru p^a suma divizorilor este 1 + p + … + p^a = (p^(a+1) − 1)/(p − 1); apoi factorii pentru primii diferiți se înmulțesc. Ex.: 12 = 2²·3 ⇒ 7·4 = 28 = 1 + 2 + 3 + 4 + 6 + 12. Π(aᵢ + 1) numără divizorii, nu îi însumează.');
  add('alg', 'Ce se poate spune despre numărul de divizori pozitivi ai unui pătrat perfect?',
    ['este par', 'este impar', 'este multiplu de 3', 'este egal cu √n'],
    1, 'Divizorii se grupează în perechi (d, n/d); perechea se degenerează doar când d = n/d, adică d = √n. Deci numărul de divizori este impar exact când n este pătrat perfect (ex.: 36 are 9 divizori).');
  add('alg', 'De ce numărul zerourilor finale ale lui n! se calculează cu ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …?',
    ['Fiecare zero vine dintr-o pereche 2·5, iar factorii 2 sunt mai puțini decât factorii 5', 'Fiecare multiplu de 5 aduce exact un zero, oricât de mare ar fi puterea lui 5', 'Fiecare zero vine dintr-o pereche 2·5, iar factorii 5 sunt mai puțini decât factorii 2', 'Fiecare zero vine dintr-un factor 10, deci contează doar multiplii lui 10'],
    2, 'Zerourile finale sunt exponentul lui 10 = min(exponentul lui 2, exponentul lui 5), iar 5 apare mai rar. Multiplii lui 25 dau câte doi factori 5, de aceea se adaugă ⌊n/25⌋, apoi ⌊n/125⌋ etc. Ex.: 50! are 10 + 2 = 12 zerouri.');
  add('alg', 'Care este exponentul lui 3 în descompunerea lui 20!?',
    ['8', '6', '7', '9'],
    0, 'Formula lui Legendre: ⌊20/3⌋ + ⌊20/9⌋ + ⌊20/27⌋ = 6 + 2 + 0 = 8. Doar ⌊20/3⌋ = 6 ignoră multiplii lui 9 (9 și 18), care aduc fiecare încă un factor 3.');
  add('alg', 'Care este ultima cifră a lui 7²⁰²⁶?',
    ['7', '3', '9', '1'],
    2, 'Ultimele cifre ale puterilor lui 7 se repetă cu perioada 4: 7, 9, 3, 1. 2026 = 4·506 + 2, deci a doua din ciclu: 9. Restul exponentului la 4 (1, 2, 3, 0) alege 7, 9, 3, 1.');
  add('alg', 'Care cicluri ale ultimei cifre a puterilor n¹, n², n³, … sunt corecte? Selectează toate variantele corecte.',
    ['n = 7: 7, 3, 9, 1', 'n = 2: 2, 4, 6, 8', 'n = 3: 3, 9, 7, 1', 'n = 8: 8, 4, 2, 6'],
    [2,3], 'Ciclurile corecte: 2 → 2, 4, 8, 6; 3 → 3, 9, 7, 1; 7 → 7, 9, 3, 1; 8 → 8, 4, 2, 6. Ordinea contează: 7² = 49 (ultima cifră 9), 2³ = 8 (nu 6).');
  add('alg', 'Ce condiții cere mica teoremă a lui Fermat, aᵖ⁻¹ ≡ 1 (mod p)?',
    ['p prim și p nu divide a', 'p prim, oricare ar fi a', 'p oarecare și cmmdc(a, p) = 1', 'a prim și p oarecare'],
    0, 'Fermat: p prim și p ∤ a. Dacă p | a, aᵖ⁻¹ ≡ 0. Pentru p neprim nu merge: 3³ = 27 ≡ 3 (mod 4), nu 1. Cu cmmdc(a, n) = 1 și φ(n) în loc de p − 1 este teorema lui Euler.');
  add('alg', 'Care afirmație despre pătratele perfecte este FALSĂ?',
    ['un pătrat perfect dă restul 0 sau 1 la împărțirea cu 3', 'un pătrat perfect dă restul 0 sau 1 la împărțirea cu 4', 'un pătrat perfect impar dă restul 1 la împărțirea cu 8', 'un pătrat perfect poate da restul 2 la împărțirea cu 4'],
    3, 'Pătratele dau mod 3: 0 sau 1; mod 4: 0 sau 1 (deci niciodată 2 sau 3); mod 8: 0, 1 sau 4, iar cele impare dau 1. Ex.: 2² = 4 ≡ 0 și 3² = 9 ≡ 1 (mod 4).');
  add('alg', 'Care dintre următoarele cifre NU poate fi ultima cifră a unui pătrat perfect?',
    ['1', '8', '4', '5'],
    1, 'Pătratele perfecte se termină în 0, 1, 4, 5, 6 sau 9, niciodată în 2, 3, 7, 8. Exemple: 81, 64, 25.');
  add('alg', 'Care afirmații sunt adevărate pentru orice n natural? Selectează toate variantele corecte.',
    ['n(n + 1)(n + 2) se împarte la 6', 'n⁵ − n se împarte la 30', 'n(n + 1)(n + 2) se împarte la 12', 'n⁵ − n se împarte la 60'],
    [0,1], 'Trei numere consecutive conțin un multiplu de 2 și unul de 3, deci produsul se împarte la 6 (nu neapărat la 12: n = 1 dă 6). n⁵ − n se împarte la 2, 3 și 5, deci la 30; la n = 2 valoarea este 30, deci nu se împarte la 60.');
  add('alg', 'Dacă interschimbi cifrele numărului 10a + b, ce diferență obții între numărul inițial și cel nou?',
    ['11(a − b)', '9(a − b)', '9(a + b)', '10(a − b)'],
    1, '(10a + b) − (10b + a) = 9a − 9b = 9(a − b), deci diferența este multiplu de 9. Suma ar da 11(a + b), de aceea 11(a − b) este o capcană.');
  add('alg', 'Ce egalitate de resturi este adevărată pentru orice număr natural N și suma cifrelor lui S(N)?',
    ['N ≡ S(N) (mod 10)', 'N ≡ S(N) (mod 11)', 'N ≡ S(N) (mod 8)', 'N ≡ S(N) (mod 9)'],
    3, '10 ≡ 1 (mod 9), deci 10ⁱ ≡ 1 și N = Σ cᵢ·10ⁱ ≡ Σ cᵢ = S(N). Același lucru merge pentru 3, dar nu pentru 11 (acolo contează suma alternată).');
  add('alg', 'Cum se transformă 0,(ab) (cifrele ab se repetă) într-o fracție?',
    ['ab/99', 'ab/100', 'ab/90', 'ab/9'],
    0, 'x = 0,ababab… ⇒ 100x − x = ab ⇒ x = ab/99. Câte cifre are perioada, atâția de 9 la numitor (9 pentru o cifră, 99 pentru două). Ex.: 0,(27) = 27/99 = 3/11.');
  add('alg', 'Cât este 0,1(6) (cifra 6 se repetă) scris ca fracție?',
    ['16/90', '16/99', '1/6', '1/60'],
    2, 'x = 0,1666… ⇒ 100x − 10x = 16,666… − 1,666… = 15 ⇒ x = 15/90 = 1/6. La numărător se scade partea neperiodică (16 − 1 = 15), de aceea 16/90 este greșit.');
  add('alg', 'Cât este 0,(9) = 0,999…?',
    ['1', '9/10', '99/100', 'cel mai mare număr real mai mic decât 1'],
    0, 'x = 0,999… ⇒ 10x − x = 9 ⇒ x = 1. Nu există „cel mai mare număr mai mic decât 1”: 0,(9) și 1 sunt două scrieri ale aceluiași număr.');
  add('alg', 'Cât este ⌊−2,5⌋ (partea întreagă)?',
    ['−2', '2', '−3', '3'],
    2, '⌊x⌋ este cel mai mare întreg care este ≤ x. Pentru −2,5 acesta este −3 (−2 este mai mare decât −2,5, deci nu e ≤). Rezultatul −2 ar fi „tăierea zecimalelor”, care nu e partea întreagă.');
  add('alg', 'Care dintre următoarele numere NU este prim?',
    ['83', '91', '89', '97'],
    1, '91 = 7·13. Testezi împărțirea cu primii ≤ √n (aici 2, 3, 5, 7). 83, 89 și 97 nu se împart la niciunul dintre 2, 3, 5, 7, deci sunt prime.');
  add('alg', 'Care afirmație despre numerele prime este FALSĂ?',
    ['2 este singurul număr prim par', 'dacă n ≥ 2 nu se împarte la niciun prim ≤ √n, atunci n este prim', 'un număr compus n are un divizor prim ≤ √n', '1 este număr prim, fiindcă se împarte doar la 1 și la el însuși'],
    3, 'Prin definiție un număr prim are exact doi divizori pozitivi distincți, deci 1 nu este prim (are unul singur). Celelalte trei afirmații sunt corecte și stau la baza testului „împarte cu primii ≤ √n”.');
  add('alg', 'Câte cifre are un număr natural n ≥ 1?',
    ['⌈log₁₀ n⌉', '⌊log₁₀ n⌋', '⌈log₁₀ n⌉ + 1', '⌊log₁₀ n⌋ + 1'],
    3, 'Pentru n = 100: log₁₀ n = 2 și numărul are 3 cifre = 2 + 1. ⌈log₁₀ n⌉ greșește la puterile lui 10 (⌈2⌉ = 2), iar ⌊log₁₀ n⌋ lasă o cifră deoparte. Ex.: 2¹⁰⁰ ≈ 10³⁰ are 31 de cifre.');
  add('alg', 'Cât este φ(12), unde φ este funcția lui Euler?',
    ['2', '4', '6', '11'],
    1, 'φ(n) = n·Π(1 − 1/p) pe primii p | n: φ(12) = 12·(1/2)·(2/3) = 4 (numerele 1, 5, 7, 11 sunt prime cu 12). 11 ar fi φ(p) = p − 1 pentru p prim, dar 12 nu e prim.');
  add('alg', 'Cât este 1101₂ (în baza 2) scris în baza 10?',
    ['11', '9', '13', '15'],
    2, '1101₂ = 1·8 + 1·4 + 0·2 + 1·1 = 13. Cifrele se citesc cu puterile 2³, 2², 2¹, 2⁰ de la stânga la dreapta; citit invers (1011₂) ar da 11. Reține: 15 = 1111₂ = F₁₆.');
  add('alg', 'Care afirmații despre numere raționale și iraționale sunt adevărate? Selectează toate variantele corecte.',
    ['Suma dintre un număr rațional și un număr irațional este irațională', 'Suma a două numere iraționale este mereu irațională', 'Numerele √2, π și e sunt iraționale', 'Produsul a două numere iraționale este mereu irațional'],
    [0,2], 'rațional + irațional = irațional (altfel iraționalul ar fi diferența a două raționale). Dar √2 + (−√2) = 0 și √2·√2 = 2 sunt raționale, deci sumele și produsele de iraționale nu sunt mereu iraționale.');
  add('alg', 'Câte soluții întregi (x, y) are ecuația 6x + 9y = 20?',
    ['niciuna', 'exact una', 'exact două', 'infinit de multe'],
    0, 'ax + by = c are soluții întregi doar dacă cmmdc(a, b) | c. Aici cmmdc(6, 9) = 3, iar 3 nu divide 20 (membrul stâng este mereu multiplu de 3).');
  add('alg', 'Fie (x₀, y₀) o soluție întreagă a lui ax + by = c și g = cmmdc(a, b). Care sunt toate soluțiile întregi?',
    ['(x₀ + (a/g)·t, y₀ − (b/g)·t), t ∈ ℤ', '(x₀ + b·t, y₀ − a·t), t ∈ ℤ', '(x₀ + (b/g)·t, y₀ − (a/g)·t), t ∈ ℤ', '(x₀ + t, y₀ − t), t ∈ ℤ'],
    2, 'a(x₀ + (b/g)t) + b(y₀ − (a/g)t) = c, iar pasul (b/g, −a/g) este cel mai mic posibil. Cu pasul (b, −a) ai pierde soluții când g > 1. Ex.: 3x + 5y = 41 are (2, 7), (7, 4), (12, 1), …');
  add('alg', 'Cu monede de valori a și b prime între ele, care este cel mai mare total care NU se poate forma?',
    ['ab − a − b', '(a − 1)(b − 1)', 'ab − 1', 'ab − a − b − 1'],
    0, 'Formula este ab − a − b. Ex.: monedele 3 și 5 dau 15 − 3 − 5 = 7. (a − 1)(b − 1) = ab − a − b + 1 este cu 1 mai mare. Pentru trei valori (6, 9, 20) nu se aplică; acolo răspunsul este 43.');
  add('alg', 'Dacă m și n sunt prime între ele, sistemul x ≡ a (mod m), x ≡ b (mod n) are soluție unică modulo ce valoare?',
    ['m + n', 'm − n', 'max(m, n)', 'm · n'],
    3, 'Teorema chineză a resturilor: pentru m, n prime între ele soluțiile formează o singură clasă modulo m·n. Ex.: x ≡ 2 (mod 3), x ≡ 3 (mod 5) are x = 8, apoi 23, 38, … (din 15 în 15).');
  add('alg', 'x dă restul 2 la 3, restul 3 la 4 și restul 4 la 5. Ce observație duce rapid la soluție?',
    ['x − 1 se împarte la 3, 4 și 5, deci x = 60k + 1', 'x + 1 se împarte la 3, 4 și 5, deci x = 60k − 1', 'x se împarte la 3, 4 și 5, deci x = 60k', 'x + 1 se împarte la 3, 4 sau 5 (măcar la unul)'],
    1, 'Fiecare rest este cu 1 mai mic decât împărțitorul, deci x + 1 are rest 0 la toți trei. Atunci x + 1 este multiplu de cmmmc(3, 4, 5) = 60, iar cel mai mic x > 0 este 59.');
  // ---- ineq ----
  add('ineq', 'Care este soluția inegalității −2x > 6?',
    ['x > −3', 'x < −3', 'x < 3', 'x > 3'],
    1, 'Împărțind la −2 (număr negativ) semnul inegalității se inversează: x < −3. x > −3 uită inversarea, iar x < 3 greșește semnul lui 6/(−2).');
  add('ineq', 'Pentru (x − 1)/(x + 2) ≥ 0, care dintre pași este GREȘIT?',
    ['Studiezi semnul numărătorului și al numitorului într-un tabel', 'Excluzi valoarea x = −2 din mulțimea soluțiilor', 'Incluzi x = 1, pentru că inegalitatea este nestrictă', 'Înmulțești ambii membri cu (x + 2), fără să-i cunoști semnul'],
    3, 'Semnul lui x + 2 nu e cunoscut: dacă ar fi negativ, inegalitatea s-ar inversa. Se folosește tabelul de semne; x = −2 anulează numitorul (exclus), x = 1 anulează numărătorul (inclus la ≥). Soluție: (−∞, −2) ∪ [1, ∞).');
  add('ineq', 'Pentru a > 0 și rădăcinile r₁ < r₂, care este soluția inegalității ax² + bx + c > 0?',
    ['x < r₁ sau x > r₂', 'r₁ < x < r₂', 'x < r₁ și x > r₂', 'x > r₂'],
    0, 'Parabola cu ramurile în sus este pozitivă în exteriorul rădăcinilor: x < r₁ sau x > r₂, o reuniune de intervale. Interiorul r₁ < x < r₂ este soluția lui < 0, iar „și” ar da mulțimea vidă.');
  add('ineq', 'Dacă a > 0 și Δ < 0, care este mulțimea soluțiilor inegalității ax² + bx + c < 0?',
    ['toate numerele reale', 'doar x = −b/(2a)', 'mulțimea vidă', 'intervalul dintre cele două rădăcini'],
    2, 'Cu Δ < 0 expresia are semnul lui a peste tot (aici +), deci nu e niciodată negativă: mulțimea vidă. Doar la Δ = 0 expresia s-ar anula în x = −b/(2a), iar „intervalul dintre rădăcini” cere rădăcini reale distincte.');
  add('ineq', 'Care este mulțimea soluțiilor inegalității x²(x − 2) ≥ 0?',
    ['{0} ∪ [2, ∞)', '[2, ∞)', '(−∞, 2]', '(−∞, 0] ∪ [2, ∞)'],
    0, 'x² nu schimbă semnul (rădăcină de multiplicitate pară), deci semnul vine din x − 2: ≥ 0 pentru x ≥ 2. Dar x = 0 anulează expresia, iar inegalitatea este nestrictă, deci 0 se include ca punct izolat.');
  add('ineq', 'Care afirmații despre inegalitățile raționale f(x)/g(x) ≥ 0 sunt adevărate? Selectează toate variantele corecte.',
    ['Poți înmulți ambii membri cu numitorul, atâta timp cât el este diferit de 0', 'Rădăcinile numitorului se exclud întotdeauna din soluții', 'O rădăcină de multiplicitate pară schimbă semnul expresiei la trecerea prin ea', 'O rădăcină a numărătorului (care nu anulează numitorul) se include, fiindcă inegalitatea este nestrictă'],
    [1,3], 'g(x) = 0 nu e în domeniu, iar rădăcinile lui f dau valoarea 0, permisă la ≥. Nu înmulți cu numitorul, pentru că semnul lui nu e cunoscut (ar putea inversa inegalitatea), iar o rădăcină de multiplicitate pară nu schimbă semnul.');
  add('ineq', 'Ce înseamnă geometric inegalitatea |x − a| ≤ r (cu r > 0)?',
    ['x se află la distanță cel puțin r de a', 'x se află la distanță cel mult r de 0', 'x se află la distanță cel mult r de a', 'x este mai mic sau egal cu a + r, fără limită inferioară'],
    2, '|x − a| este distanța dintre x și a, deci |x − a| ≤ r ⇔ a − r ≤ x ≤ a + r. „Cel puțin r” corespunde lui |x − a| ≥ r, iar distanța la 0 ar fi |x|.');
  add('ineq', 'Ce condiții trebuie respectate la rezolvarea ecuației |f| = g?',
    ['f = g sau f = −g, fără altă condiție', 'g ≥ 0 și f = g sau f = −g', 'g ≤ 0 și f = g sau f = −g', 'g > 0 și numai f = g'],
    1, '|f| ≥ 0, deci g = |f| trebuie să fie ≥ 0; apoi f = ±g. Fără g ≥ 0 apar soluții false. Ex.: |x| = x − 2 dă x = −(x − 2) ⇒ x = 1, dar atunci g = −1 < 0, deci nu convine.');
  add('ineq', 'Cum se rescrie |f| > c, cu c > 0?',
    ['−c < f < c', 'f < −c și f > c', 'f > c', 'f < −c sau f > c'],
    3, 'Distanța lui f față de 0 mai mare decât c înseamnă f în afara intervalului [−c, c]: două semiaxe unite prin „sau”. „Și” ar da mulțimea vidă, iar −c < f < c este rescrierea lui |f| < c.');
  add('ineq', 'Cum se rescrie inegalitatea |f| < g, unde g este o expresie?',
    ['f < g sau f > −g', 'f < −g sau f > g', 'f² < g', '−g < f < g'],
    3, '|f| < g ⇔ f < g și f > −g, adică −g < f < g (implicit g > 0). Cu „sau” ai obține aproape orice număr, iar f² < g ar fi corect doar ca f² < g² (pentru g > 0).');
  add('ineq', 'Care este mulțimea soluțiilor inegalității |2x − 5| < 3?',
    ['(2, 8)', '(1, 4)', '[1, 4]', '(−∞, 1) ∪ (4, ∞)'],
    1, '−3 < 2x − 5 < 3 ⇒ 2 < 2x < 8 ⇒ 1 < x < 4. (2, 8) uită împărțirea la 2, [1, 4] închide capetele deși inegalitatea e strictă, iar reuniunea ar fi soluția lui |2x − 5| > 3.');
  add('ineq', 'Care este valoarea minimă a lui |x − 2| + |x − 7| și unde se atinge?',
    ['5, doar la x = 4,5', '9, la x = 4,5', '5, pentru orice x din [2, 7]', '0, la x = 2 sau la x = 7'],
    2, '|x − a| + |x − b| ≥ |a − b| = 5, cu egalitate pentru x între a și b, adică pe tot intervalul [2, 7], nu într-un singur punct. La x = 2 suma este 0 + 5 = 5, nu 0.');
  add('ineq', 'Care relații sunt adevărate pentru orice numere reale a și b? Selectează toate variantele corecte.',
    ['|ab| = |a| · |b|', '|a + b| = |a| + |b|', '|a + b| ≤ |a| + |b|', '|a − b| = |a| − |b|', '||a| − |b|| ≤ |a − b|'],
    [0,2,4], 'Sunt corecte produsul, inegalitatea triunghiului și varianta ei inversă. |a + b| = |a| + |b| apare doar când a și b au același semn (sau unul e 0), iar |a − b| = |a| − |b| e fals (ex.: a = 1, b = 3 dă 2 ≠ −2).');
  add('ineq', 'Ce metodă rezolvă ecuația |x − 1| + |x + 2| = 5?',
    ['Cazuri pe intervalele determinate de x = −2 și x = 1', 'Cazuri doar pentru x < 0 și pentru x ≥ 0, ca la |x|', 'Trecere directă la (x − 1) + (x + 2) = ±5', 'Ridicare la pătrat o singură dată, fără cazuri'],
    0, 'Punctele în care se anulează expresiile din module (−2 și 1) împart axa în trei intervale. Pe fiecare scrii modulele fără modul și rezolvi, apoi verifici că soluția aparține intervalului respectiv.');
  add('ineq', 'Ai rezolvat √(x + 6) = x prin ridicare la pătrat și ai obținut x = 3 sau x = −2. Ce faci în continuare?',
    ['Păstrezi ambele, fiindcă ridicarea la pătrat păstrează soluțiile', 'Respingi ambele, pentru că au apărut două valori diferite', 'Verifici în ecuația inițială: x = 3 convine, x = −2 nu', 'Păstrezi doar valoarea mai mare, fără nicio verificare'],
    2, 'Ridicarea la pătrat nu este echivalență și poate introduce soluții false. Aici √(x + 6) ≥ 0 cere x ≥ 0, deci x = −2 cade (√4 = 2 ≠ −2); x = 3 verifică: √9 = 3.');
  add('ineq', 'Care sunt condițiile echivalente cu √f < g?',
    ['f ≥ 0, g > 0 și f < g²', 'f ≥ 0 și f < g, fără condiție pe g', 'f < g², fără alte condiții', 'f ≥ 0, g > 0 și f > g²'],
    0, 'Radicalul există dacă f ≥ 0; fiind ≥ 0, trebuie g > 0, și abia atunci ridici la pătrat: f < g². Fără f ≥ 0 sau g > 0 apar valori false (ex.: f = −5, g = 1 verifică f < g², dar √f nu există).');
  add('ineq', 'Dacă g < 0, pentru ce valori ale lui x este adevărată inegalitatea √f > g?',
    ['doar pentru valorile care verifică f > g²', 'doar pentru valorile cu f strict pozitiv', 'pentru nicio valoare reală, fiindcă g este negativ', 'pentru toate valorile cu f ≥ 0'],
    3, 'Un radical (≥ 0) este mereu mai mare decât un număr negativ, deci rămâne doar condiția de existență f ≥ 0, inclusiv f = 0. Condiția f > g² se aplică doar pentru g ≥ 0.');
  add('ineq', 'Rezolvând (x² − 4)/(x − 2) = 0 ai ajuns la x = 2 sau x = −2. Ce soluții rămân?',
    ['x = 2 și x = −2', 'doar x = −2', 'doar x = 2', 'nicio soluție'],
    1, 'x = 2 anulează numitorul, deci nu aparține domeniului și se exclude. Pentru x = −2: (4 − 4)/(−4) = 0, corect. La ecuațiile raționale excluzi mereu valorile care anulează numitorii.');
  add('ineq', 'Când NU poți aplica inegalitatea (a + b)/2 ≥ √(ab)?',
    ['când cele două numere sunt egale', 'când unul dintre numere este negativ', 'când unul dintre numere este egal cu 0', 'când a și b sunt numere iraționale'],
    1, 'AM-GM cere a, b ≥ 0 (altfel √(ab) poate să nu existe, sau media poate fi negativă: a = −1, b = −4 dă −2,5 < 2). La a = b are loc egalitate, iar cu un număr 0 inegalitatea rămâne adevărată.');
  add('ineq', 'Care inegalități sunt adevărate pentru orice numere reale a și b? Selectează toate variantele corecte.',
    ['a² + b² ≥ 2ab', 'a + 1/a ≥ 2', '(a + b)/2 ≥ √(ab)', '(a + b)² ≥ 4ab'],
    [0,3], 'a² + b² − 2ab = (a − b)² ≥ 0 și (a + b)² − 4ab = (a − b)² ≥ 0 sunt valabile peste tot. a + 1/a ≥ 2 cere a > 0 (la a = −1 dă −2), iar √(ab) cere ab ≥ 0.');
  add('ineq', 'Care este forma AM-GM pentru n numere nenegative a₁, …, aₙ?',
    ['(a₁ + … + aₙ)/n ≥ √(a₁ ⋯ aₙ)', '(a₁ + … + aₙ)/2 ≥ ⁿ√(a₁ ⋯ aₙ)', '(a₁ + … + aₙ)/n ≤ ⁿ√(a₁ ⋯ aₙ)', '(a₁ + … + aₙ)/n ≥ ⁿ√(a₁ ⋯ aₙ)'],
    3, 'Media aritmetică (suma împărțită la n) este cel puțin media geometrică, adică rădăcina de ordin n din produs; egalitate când toate numerele sunt egale. Rădăcina pătrată și împărțirea la 2 sunt valabile doar pentru n = 2.');
  add('ineq', 'Care este ordinea corectă a mediilor a două numere pozitive distincte?',
    ['armonică < geometrică < aritmetică < pătratică', 'geometrică < armonică < aritmetică < pătratică', 'armonică < aritmetică < geometrică < pătratică', 'armonică < geometrică < pătratică < aritmetică'],
    0, 'Lanțul 2ab/(a + b) ≤ √(ab) ≤ (a + b)/2 ≤ √((a² + b²)/2) are egalitate doar la a = b. Test: a = 1, b = 4 dă 1,6 < 2 < 2,5 < 2,92.');
  add('ineq', 'Când se atinge egalitatea în Cauchy–Schwarz, (a² + b²)(c² + d²) ≥ (ac + bd)²?',
    ['numai când a = c și b = d (perechile sunt identice)', 'când a/d = b/c (rapoartele încrucișate sunt egale)', 'când a/c = b/d (perechile sunt proporționale)', 'când a + b = c + d (sumele perechilor sunt egale)'],
    2, 'Egalitatea apare exact când (a, b) și (c, d) sunt proporționale: a/c = b/d, adică ad = bc. Nu e nevoie ca perechile să fie egale. Ex.: (1, 2) și (2, 4): 5·20 = 100 = (2 + 8)².');
  add('ineq', 'Dacă x + y = 10 cu x, y > 0, ce se poate spune despre produsul xy?',
    ['are maximul 25, atins la x = y = 5', 'are minimul 25, atins la x = y = 5', 'are maximul 100, fiindcă (x + y)² = 100', 'nu este mărginit superior'],
    0, 'Suma fixă ⇒ produsul maxim când termenii sunt egali: xy ≤ ((x + y)/2)² = 25. Produsul poate fi oricât de aproape de 0, deci 25 este maxim, nu minim; (x + y)² = 100 este de patru ori mai mare decât 4xy.');
  add('ineq', 'Care este minimul lui x + 4/x pentru x > 0 și unde se atinge?',
    ['4, la x = 1', '2, la x = 1', '4, la x = 2', '4, la x = 4'],
    2, 'AM-GM: x + 4/x ≥ 2√(x·4/x) = 4, cu egalitate când x = 4/x, adică x = 2. Valoarea „2 la x = 1” aplică x + 1/x ≥ 2 acolo unde nu se potrivește (la x = 1 expresia este 5).');
  add('ineq', 'Pentru x² + y² = 8, ce inegalitate dă direct maximul lui x + y?',
    ['(x + y)² ≥ 4xy', '(x + y)² ≤ 2(x² + y²)', 'x + y ≥ 2√(xy)', '(x + y)² ≥ x² + y²'],
    1, 'Pentru un maxim ai nevoie de o majorare: (x + y)² = x² + y² + 2xy ≤ 2(x² + y²) = 16, deci x + y ≤ 4, atins la x = y = 2. Celelalte inegalități dau minorări ale lui x + y.');
  add('ineq', 'În sistemul ax + by = c, dx + ey = f, cu D = ae − bd ≠ 0, cât este x?',
    ['(af − cd)/D', '(cf − be)/D', '(ce + bf)/D', '(ce − bf)/D'],
    3, 'Cramer: x = (ce − bf)/D (înlocuiești coloana lui x cu termenii liberi), iar y = (af − cd)/D. Varianta cu af − cd este y.');
  add('ineq', 'Ce înseamnă a/d = b/e ≠ c/f pentru sistemul ax + by = c, dx + ey = f?',
    ['sistemul are infinit de multe soluții (aceeași dreaptă)', 'sistemul are soluție unică (drepte concurente)', 'sistemul are doar soluția (0, 0)', 'sistemul nu are nicio soluție (drepte paralele distincte)'],
    3, 'a/d = b/e înseamnă D = 0 (pante egale). Dacă și termenii liberi sunt în același raport (c/f), dreptele coincid; altfel sunt paralele distincte și nu au niciun punct comun.');
  add('ineq', 'Dacă x + y = 5, y + z = 7 și z + x = 8, cât este x + y + z?',
    ['20', '10', '40', '8'],
    1, 'Adunând cele trei ecuații: 2(x + y + z) = 5 + 7 + 8 = 20 ⇒ x + y + z = 10. Apoi x = 10 − 7 = 3, y = 2, z = 5. Valoarea 20 este suma membrilor drepți, nu x + y + z.');
  add('ineq', 'La ce se folosește regula lui Sarrus?',
    ['la calculul determinantului de ordin 4', 'la rezolvarea unui sistem de 2 ecuații cu 2 necunoscute', 'la calculul determinantului de ordin 3', 'la aflarea inversei unei matrice 2×2'],
    2, 'Sarrus (șase produse: trei cu +, trei cu −) este valabilă doar pentru matrice 3×3. La ordin 2, determinantul este ad − bc; la ordin 4 se dezvoltă după o linie sau o coloană.');
  add('ineq', 'Dacă x + y = s și xy = p, ce ecuație în t are rădăcinile x și y?',
    ['t² − st + p = 0', 't² + st + p = 0', 't² − pt + s = 0', 't² − st − p = 0'],
    0, 'Vieta inversă: ecuația cu rădăcinile x și y este t² − (x + y)t + xy = t² − st + p = 0. Ex.: x + y = 5, xy = 6 ⇒ t² − 5t + 6 = 0 ⇒ {2, 3}.');
  add('ineq', 'Dacă ambele ecuații ale unui sistem neliniar sunt omogene (toți termenii au același grad), ce faci?',
    ['Notezi x + y = s și xy = p', 'Ridici ambele ecuații la pătrat', 'Pui y = tx și simplifici cu puterea lui x', 'Aduni ecuațiile și simplifici cu x + y'],
    2, 'La ecuații omogene substituția y = tx scoate factorul comun al lui x din fiecare termen și rămâne o ecuație doar în t. Metoda cu s și p este pentru sisteme simetrice (neschimbate la x ↔ y).');
  add('ineq', 'Care este inversa matricei [[a, b], [c, d]] când ad − bc ≠ 0?',
    ['(1/(ad − bc))·[[d, −b], [−c, a]]', '(1/(ad − bc))·[[a, −b], [−c, d]]', '(1/(ad − bc))·[[d, −c], [−b, a]]', '(1/(ad + bc))·[[d, −b], [−c, a]]'],
    0, 'Se interschimbă elementele de pe diagonala principală (a ↔ d), se schimbă semnul elementelor b și c (rămân pe poziții), apoi se împarte la determinantul ad − bc. Verificare: A·A⁻¹ = I.');
  add('ineq', 'Care afirmație despre determinanți este adevărată pentru matrice pătratice A și B de același ordin?',
    ['det(A + B) = det A + det B', 'det(AB) = det A + det B', 'det(2A) = 2·det A, dacă A este 2×2', 'det(AB) = det A · det B'],
    3, 'Determinantul este multiplicativ: det(AB) = det A · det B. Nu este aditiv (det(A + B) ≠ det A + det B în general), iar la o matrice 2×2 avem det(2A) = 4·det A, fiindcă ambele rânduri se dublează.');
  add('ineq', 'Pentru ce valori ale lui m ecuația mx² + 2x + 1 = 0 are două soluții reale distincte?',
    ['m < 1', 'm < 1 și m ≠ 0', 'm ≤ 1 și m ≠ 0', 'm > 1'],
    1, 'Ecuația este de gradul 2 doar dacă m ≠ 0. Δ = 4 − 4m > 0 ⇔ m < 1. Trebuie ambele condiții: m < 1 și m ≠ 0 (m = 0 dă 2x + 1 = 0, o singură soluție).');
  add('ineq', 'Pentru ce valori ale lui m ecuația (m − 1)x² − 2x + 1 = 0 are exact o soluție reală?',
    ['doar m = 2', 'm = 1 sau m = 2', 'doar m = 1', 'm = 0 sau m = 2'],
    1, 'Δ = 4 − 4(m − 1) = 8 − 4m = 0 ⇒ m = 2 (rădăcina dublă x = 1). În plus, la m = 1 termenul în x² dispare și −2x + 1 = 0 are soluția x = 1/2. Cazul a = 0 nu se uită.');
  add('ineq', 'Ecuația x² − 2mx + m + 2 = 0 trebuie să aibă două rădăcini pozitive. Ce sistem de condiții scrii?',
    ['Δ ≥ 0, −2m > 0 și m + 2 > 0', 'Δ ≥ 0, 2m > 0 și m + 2 < 0', 'Δ < 0, 2m > 0 și m + 2 > 0', 'Δ ≥ 0, 2m > 0 și m + 2 > 0'],
    3, 'Suma rădăcinilor este −b/a = 2m (b = −2m), produsul este c/a = m + 2; ambele > 0, plus Δ ≥ 0 pentru rădăcini reale. Atenție la semnul lui b: suma este +2m, nu −2m.');
  add('ineq', 'Dacă a·f(m) < 0, ce poziție au rădăcinile lui f(x) = ax² + bx + c față de numărul m?',
    ['m se află între cele două rădăcini', 'ambele rădăcini sunt mai mici decât m', 'ambele rădăcini sunt mai mari decât m', 'f nu are rădăcini reale'],
    0, 'a·f(m) < 0 înseamnă că f(m) are semn opus lui a, deci m este în interiorul parabolei, între rădăcini; atunci Δ > 0 automat. Cu a·f(m) > 0, m este în afara rădăcinilor.');
  add('ineq', 'Ce condiții garantează că ambele rădăcini ale lui f(x) = ax² + bx + c sunt mai mari decât m?',
    ['Δ ≥ 0, a·f(m) < 0 și −b/(2a) > m', 'Δ ≥ 0, a·f(m) > 0 și −b/(2a) < m', 'Δ ≥ 0, a·f(m) > 0 și −b/(2a) > m', 'Δ < 0, a·f(m) > 0 și −b/(2a) > m'],
    2, 'a·f(m) > 0: m este în afara rădăcinilor; −b/(2a) > m: axa de simetrie, deci rădăcinile, sunt la dreapta lui m; Δ ≥ 0: rădăcinile sunt reale. Cu a·f(m) < 0, m ar fi între rădăcini.');
  add('ineq', 'Pentru ce valori ale lui m are loc mx² + 4x + m > 0 pentru orice x real?',
    ['m > 2', 'm > 0', 'm ≥ 2', 'm < −2'],
    0, 'Trebuie m > 0 și Δ = 16 − 4m² < 0 ⇔ m² > 4, deci m > 2. La m = 2 expresia 2(x + 1)² se anulează la x = −1, deci inegalitatea strictă nu mai e valabilă; m < −2 dă a < 0 (expresie negativă).');
  add('ineq', 'Care este metoda generală pentru a alege jumătatea de plan a unei inegalități liniare ax + by ≤ c?',
    ['iei mereu jumătatea de plan de sub dreaptă, la orice inegalitate', 'iei mereu jumătatea de plan care conține originea, oricare ar fi inegalitatea', 'trasezi frontiera și testezi un punct care nu e pe ea (de ex. originea)', 'iei jumătatea de plan în care x și y sunt pozitivi'],
    2, 'Se desenează frontiera, apoi se înlocuiește un punct de test în inegalitate: dacă o verifică, jumătatea lui este soluția. „Mereu sub dreaptă” sau „mereu cu originea” greșesc (de ex. când dreapta trece prin origine, sau la y ≥ …).');
  add('ineq', 'Unde se atinge maximul sau minimul lui ax + by pe un poligon convex?',
    ['în centrul poligonului', 'într-un vârf al poligonului', 'în mijlocul laturii celei mai lungi', 'în punctul cel mai îndepărtat de origine'],
    1, 'O funcție liniară pe un poligon convex își atinge extremele într-un vârf (uneori și pe o latură întreagă). De aceea afli vârfurile (intersecții de frontiere) și compari valorile. Punctul cel mai îndepărtat de origine nu este neapărat optimul.');
  add('ineq', 'Care sunt vârfurile regiunii x + y ≤ 4, x ≤ 3, x ≥ 0, y ≥ 0?',
    ['(0, 0), (4, 0), (3, 1), (0, 4)', '(0, 0), (3, 0), (3, 4), (0, 4)', '(0, 0), (3, 0), (4, 0), (0, 4)', '(0, 0), (3, 0), (3, 1), (0, 4)'],
    3, 'Vârfurile sunt intersecții de frontiere care respectă toate inegalitățile: x = 3 taie x + y = 4 în (3, 1). Punctul (4, 0) ar încălca x ≤ 3, iar (3, 4) ar încălca x + y ≤ 4. Pentru 3x + 2y valorile sunt 0, 9, 11, 8: maximul este 11.');
  add('ineq', 'Cum numeri punctele întregi din regiunea x ≥ 1, y ≥ 1, x + y ≤ 5?',
    ['Calculezi aria regiunii și o rotunjești la cel mai apropiat întreg', 'Numeri doar punctele întregi de pe frontiera regiunii', 'Înmulțești numărul valorilor întregi ale lui x cu al celor ale lui y', 'Pentru fiecare x = k numeri valorile întregi ale lui y și aduni'],
    3, 'Pe x = 1: y ∈ {1, …, 4} (4 valori), x = 2: 3, x = 3: 2, x = 4: 1, deci 10 puncte. Aria (4,5) nu dă numărul de puncte, iar produsul 4·4 = 16 ar număra și puncte din afara triunghiului.');
  add('ineq', 'Câte numere întregi se află în intervalul [1,5; 7,2]?',
    ['5', '6', '7', '8'],
    1, 'Numărul de întregi din [a, b] este ⌊b⌋ − ⌈a⌉ + 1 = 7 − 2 + 1 = 6 (anume 2, 3, 4, 5, 6, 7). a se rotunjește în sus, b în jos: 7 = 7 − 1 + 1 rotunjește greșit a, iar 8 rotunjește greșit b.');
  add('ineq', 'Câte numere întregi se află în intervalul deschis (2, 10)?',
    ['8', '9', '7', '6'],
    2, 'Pentru a, b întregi, în (a, b) sunt b − a − 1 = 7 numere (3, 4, …, 9). b − a = 8 numără un capăt în plus, iar b − a + 1 = 9 este valabil pentru intervalul închis [2, 10].');
  add('ineq', 'Cum se traduce în mulțimi condiția „x < 1 sau x > 4”?',
    ['(−∞, 1) ∪ (4, ∞)', '(−∞, 1) ∩ (4, ∞)', '(1, 4)', '(−∞, 4) ∪ (1, ∞)'],
    0, '„Sau” înseamnă reuniune. Intersecția (−∞, 1) ∩ (4, ∞) este vidă (ar fi „și”), (1, 4) este complementara, iar (−∞, 4) ∪ (1, ∞) este tot ℝ.');
  add('ineq', 'Ai împărțit ecuația x² = 3x la x și ai obținut x = 3. Ce ai pierdut?',
    ['soluția x = −3', 'soluția x = 1/3', 'soluția x = 0', 'nimic, ecuațiile sunt echivalente'],
    2, 'Împărțind la o expresie care poate fi 0 pierzi soluția în care ea se anulează. Corect: x² − 3x = 0 ⇒ x(x − 3) = 0 ⇒ x = 0 sau x = 3.');
})();
