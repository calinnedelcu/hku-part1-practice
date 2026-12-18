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
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const fib = [1, 1]; while (fib.length < 20) fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  const cat = [1, 1, 2, 5, 14, 42, 132, 429, 1430];

  H.CHEAT.push(

  // ====================================================================================================
  { id: 'traps', title: 'Capcanele cele mai frecvente (citește-le în ultima seară)', sub: 'Cele mai multe puncte se pierd aici, nu la matematica grea.', blocks: [
    ['h', `Ce se cere de fapt`],
    ['ul', [
      `Se cere VALOAREA lui x, a lui x + y, a lui k, SUMA tuturor soluțiilor, NUMĂRUL lor sau PUNCTUL în care se atinge maximul? Încercuiește-l.`,
      `„Valoarea maximă” ≠ „x pentru care se atinge maximul”.`,
      `„Suma tuturor valorilor posibile”: nu uita al doilea caz (±, două triunghiuri, două poziții ale unui punct, cerc tangent interior și exterior).`,
      `„Cel puțin / cel mult / exact” și „strict / inclusiv”.`,
      `Răspuns pe grilă: aproape sigur una dintre variante este rezultatul unui pas intermediar greșit (S₇ în loc de a₇; 56 în loc de 14).`,
    ]],
    ['h', `Algebră și funcții`],
    ['ul', [
      `√(x²) = |x|, nu x.  (a + b)² ≠ a² + b².  −2² = −4, (−2)² = 4.`,
      `Ai ridicat la pătrat? Verifică soluțiile în ecuația inițială.`,
      `Ai împărțit la o expresie? Poate ai pierdut soluția în care ea era 0.`,
      `Ai înmulțit o inegalitate cu un număr negativ? Inversezi semnul.`,
      `Logaritm: argumentul > 0; baza > 0 și ≠ 1.`,
      `Domeniul se pierde la simplificare: ⟦(x² − 1)/(x − 1)⟧ = x + 1, dar x ≠ 1.`,
      `Inversa: domeniul ei = imaginea funcției.`,
      `|f| = g cere g ≥ 0.`,
      `Ecuația de gradul 2 cu parametru: nu uita cazul a = 0.`,
      `Extremele pe un interval închis pot fi în capete.`,
    ]],
    ['h', `Șiruri`],
    ['ul', [
      `Sₙ nu e aₙ. aₙ = Sₙ − Sₙ₋₁ (n ≥ 2) și a₁ = S₁ separat.`,
      `Numărul de termeni între a și b inclusiv e b − a + 1 (nu b − a).`,
      `Suma infinită există doar dacă |r| < 1.`,
      `Termen general: aₙ = a₁ + (n − 1)d, nu a₁ + nd.`,
    ]],
    ['h', `Trigonometrie`],
    ['ul', [
      `Mod RAD sau DEG la calculator.`,
      `Semnul din cadran: sin α = ⟦3/5⟧ în cadranul II ⇒ cos α < 0.`,
      `tan are perioada π; sin x = a are două familii de soluții.`,
      `sin(A + B) ≠ sin A + sin B.`,
      `arcsin(sin x) = x doar pe [⟦−π/2⟧, ⟦π/2⟧].`,
    ]],
    ['h', `Geometrie`],
    ['ul', [
      `Vectori liberi: „perpendicular” nu cere să înceapă din origine.`,
      `Poligon: unghi interior vs exterior; n = ⟦360°/exterior⟧.`,
      `Arie colorată: de obicei arie mare minus arie decupată (nu aduni).`,
      `Din punct exterior se duc DOUĂ tangente.`,
      `Diagonala feței a√2, diagonala cubului a√3.`,
      `Raport de asemănare k: arii k², volume k³.`,
      `Pe cerc: unghi la centru = 2 × unghi înscris pe același arc.`,
      `Pitagora doar la triunghi dreptunghic (altfel, teorema cosinusului).`,
    ]],
    ['h', `Numărare și probabilitate`],
    ['ul', [
      `Ordine sau nu? Repetiție sau nu? Cu / fără întoarcere?`,
      `„Cel puțin unul” ⇒ complementul.`,
      `Masă rotundă (n − 1)!.`,
      `Independent ≠ incompatibil.`,
      `P(A | B) ≠ P(B | A).`,
      `Zaruri: 36 de rezultate egal probabile, nu 11 sume.`,
      `Probabilitatea nu poate depăși 1; numărul de moduri e întreg.`,
    ]],
    ['h', `Complexe, statistică`],
    ['ul', [
      `√(−a)·√(−b) ≠ √(ab). iⁿ: n mod 4. |z|² = z·z̄.`,
      `Media mediilor nu e media totală (ponderi).`,
      `Varianța nu se schimbă la x + b, dar se înmulțește cu a² la ax.`,
    ]],
    ['h', `Afirmații „aproape adevărate” (pentru „select all that apply”)`],
    ['ul', [
      `La „select all that apply”: verifică FIECARE afirmație separat, cu un exemplu numeric sau un contraexemplu. Pot fi corecte una, mai multe, toate sau niciuna.`,
      `Fals: √(a² + b²) = a + b;  √(a + b) = √a + √b;  (a + b)² = a² + b²;  ⟦1/(a + b)⟧ = ⟦1/a⟧ + ⟦1/b⟧;  log(a + b) = log a + log b.  Corect: log(ab) = log a + log b;  √(ab) = √a·√b (a, b ≥ 0).`,
      `Fals: sin 2x = 2 sin x;  sin²x = sin x²;  cos 2x = 2 cos x.  Corect: sin 2x = 2 sin x cos x;  cos 2x = 2cos²x − 1.`,
      `a > b nu implică a² > b² (−2 > −3, dar 4 < 9).  x² > 4 înseamnă x > 2 SAU x < −2.  x² = 4 ⇒ x = ±2.  x² = x ⇒ x = 0 sau x = 1.`,
      `Funcții: x² + x nu e nici pară, nici impară;  x³ − x e impară și nu e crescătoare;  x² + 1 e pară;  |x| e pară și nu e crescătoare pe ℝ;  tan x și sin x sunt impare;  2ˣ crește peste tot și nu e nici pară, nici impară;  x³ și x³ + x sunt crescătoare pe ℝ.`,
      `Numere: 0 e par;  1 nu e prim;  2 e singurul prim par;  0 nu e nici pozitiv, nici negativ;  cmmdc(8, 9) = 1, dar nici 8, nici 9 nu sunt numere prime (sunt „prime între ele”).`,
      `Geometrie: pătratul e și romb, și dreptunghi (romb ≠ pătrat);  diagonalele rombului sunt perpendiculare, nu egale;  diagonalele dreptunghiului sunt egale, nu perpendiculare;  un trapez oarecare nu e paralelogram (are garantată o singură pereche de laturi paralele).  Un poligon convex cu n laturi are ⟦n(n − 3)/2⟧ diagonale (10 laturi: 35).`,
      `Unghiurile 40°, 60°, 80° pot fi ale unui triunghi (suma 180°); 50°, 60°, 80° nu (190°).`,
    ]],
    ['h', `Logică și probleme cu text`],
    ['ul', [
      `Viteza medie ≠ media vitezelor.`,
      `+20% și −20% nu se anulează (×0,96).`,
      `Raportul 1 : 2 înseamnă ⟦1/3⟧ și ⟦2/3⟧.`,
      `Ceas: unghiul e min(θ, 360° − θ).`,
      `Gard: n segmente ⇒ n + 1 stâlpi.`,
      `An bisect: 1900 nu, 2000 da.`,
      `Citește exact ce spune enunțul, nu ce crezi că spune.`,
    ]],
  ]},

  // ====================================================================================================
  { id: 'quick', title: 'Calcul mintal și estimări', sub: 'Dacă ai calculator, ai voie; dacă nu, aceste scurtături contează.', blocks: [
    ['f', [
      [`× 11`, `12 × 11: 1 (1+2) 2 = 132;  47 × 11: 4 (4+7) 7 = 517`],
      [`× 5, × 25`, `n × 5 = n × ⟦10 / 2⟧;  n × 25 = n × ⟦100 / 4⟧`],
      [`Pătrat care se termină în 5`, `(10a + 5)² = a(a + 1)·100 + 25;  35² = 3·4 | 25 = 1225`],
      [`Pătrate apropiate de 50`, `(50 + k)² = 2500 + 100k + k²;  47² = 2209`],
      [`Diferență de pătrate`, `47·53 = 50² − 3² = 2491`],
      [`(a + b)(a − b)`, `a² − b²`],
      [`Descompune`, `27 × 14 = 27 × 10 + 27 × 4 = 270 + 108 = 378`],
      [`× 9, × 99`, `n × 9 = 10n − n;  n × 99 = 100n − n`],
      [`Împărțire la 5`, `⟦n/5⟧ = ⟦2n/10⟧`],
      [`Procente`, `10% mută virgula;  5% = jumătate din 10%;  15% = 10% + 5%;  1% = ⟦n/100⟧;  p% din q = q% din p`],
      [`Procente comune`, `12,5% = ⟦1/8⟧;  16,67% ≈ ⟦1/6⟧;  33,3% = ⟦1/3⟧;  37,5% = ⟦3/8⟧;  62,5% = ⟦5/8⟧;  66,7% = ⟦2/3⟧`],
      [`Fracții → zecimale`, `⟦1/3⟧ = 0,333;  ⟦1/6⟧ = 0,1667;  ⟦1/7⟧ = 0,142857;  ⟦1/8⟧ = 0,125;  ⟦1/9⟧ = 0,111;  ⟦1/11⟧ = 0,0909;  ⟦1/12⟧ = 0,0833;  ⟦1/16⟧ = 0,0625`],
      [`Estimări`, `√2 ≈ 1,414;  √3 ≈ 1,732;  √5 ≈ 2,236;  π ≈ 3,1416;  π² ≈ 9,87;  e ≈ 2,718;  2¹⁰ = 1024;  log₁₀ 2 ≈ 0,301;  log₁₀ 3 ≈ 0,477`],
      [`Radical de n`, `între doi pătrați perfecți: √50 ≈ 7,07;  √90 ≈ 9,49`],
      [`Putere a lui 2`, `2¹⁰ ≈ 10³;  2²⁰ ≈ 10⁶;  2³⁰ ≈ 10⁹;  2¹⁰⁰ ≈ 1,27 × 10³⁰`],
      [`Ordine de mărime`, `eliminai variantele de la grilă care sunt prea mari / mici / negative`],
      [`Cifra de control (mod 9)`, `verifici o înmulțire: suma cifrelor produsului ≡ produsul sumelor cifrelor (mod 9)`],
    ]],
    ['h', `Verificări rapide la grile`],
    ['ul', [
      `Înlocuiește variantele în ecuație (mai ales la ecuații cu radicali, logaritmi, modul).`,
      `Alege valori simple (x = 0, 1, 2) ca să testezi o formulă; dacă una dintre variante nu verifică, o elimini.`,
      `Paritate, ultimă cifră, divizibilitate cu 3 sau 9.`,
      `Unități și ordin de mărime: o probabilitate nu e 1,3; o lungime nu e negativă; aria nu e mai mare decât a pătratului în care e înscrisă.`,
      `Simetrie: dacă enunțul e simetric în x și y, răspunsul e simetric.`,
      `Caz extrem: dacă r → 0 sau n = 1, ce ar trebui să iasă?`,
      `Dacă ai o alegere între două variante, verifică cea mai „simplă”, apoi cealaltă.`,
    ]],
  ]},

  // ====================================================================================================
  { id: 'tables', title: 'Tabele de referință', sub: 'De învățat pe de rost sau de consultat: pătrate, cuburi, puteri, numere prime, factoriale, Pascal, Fibonacci.', blocks: [
    ['h', `Pătrate și cuburi`],
    ['tbl', [`n`, ...range(1, 15).map(String)], [
      [`n²`, ...range(1, 15).map(n => String(n * n))],
      [`n³`, ...range(1, 15).map(n => String(n ** 3))],
    ]],
    ['tbl', [`n`, ...range(16, 30).map(String)], [
      [`n²`, ...range(16, 30).map(n => String(n * n))],
    ]],
    ['h', `Puterile lui 2, 3, 5`],
    ['tbl', [`k`, ...range(0, 16).map(String)], [
      [`2ᵏ`, ...range(0, 16).map(k => String(2 ** k))],
    ]],
    ['tbl', [`k`, ...range(0, 8).map(String)], [
      [`3ᵏ`, ...range(0, 8).map(k => String(3 ** k))],
      [`5ᵏ`, ...range(0, 8).map(k => String(5 ** k))],
      [`7ᵏ`, ...range(0, 6).map(k => String(7 ** k)), `—`, `—`],
    ]],
    ['h', `Numere prime`],
    ['p', 'Până la 100 (25 de numere): ' + primes(25).join(', ') + '.  Între 100 și 400 (încă 53): ' + primes(78).slice(25).join(', ') + '.'],
    ['ul', [
      `Numere compuse deseori confundate cu prime: 51 = 3·17, 57 = 3·19, 87 = 3·29, 91 = 7·13, 119 = 7·17, 133 = 7·19, 143 = 11·13, 161 = 7·23, 187 = 11·17, 203 = 7·29, 209 = 11·19, 221 = 13·17, 247 = 13·19, 253 = 11·23, 259 = 7·37, 289 = 17², 299 = 13·23, 301 = 7·43, 319 = 11·29, 323 = 17·19, 341 = 11·31, 343 = 7³, 361 = 19², 377 = 13·29, 391 = 17·23.`,
      `Test de primalitate: împarți cu primii ≤ √n (pentru n < 200: 2, 3, 5, 7, 11, 13; pentru n < 400: și 17, 19).`,
    ]],
    ['h', `Factoriale`],
    ['tbl', [`n`, ...range(0, 10).map(String)], [
      [`n!`, ...range(0, 10).map(n => fmt(fact(n)))],
    ]],
    ['h', `Triunghiul lui Pascal (C(n, k))`],
    ['tbl', [`n \\ k`, ...range(0, 10).map(String)], range(0, 10).map(n => [String(n), ...range(0, 10).map(k => (k <= n ? String(choose(n, k)) : ''))])],
    ['h', `Fibonacci, Catalan, triunghiulare`],
    ['p', `Fibonacci (F₁, F₂, …): ` + fib.join(', ')],
    ['p', `Catalan (C₀, C₁, …): ` + cat.join(', ')],
    ['p', `Triunghiulare (T₁, …): ` + range(1, 20).map(n => n * (n + 1) / 2).join(', ')],
    ['h', `Cadrane și unghiuri remarcabile`],
    ['tbl', [`Grade`, `0°`, `30°`, `45°`, `60°`, `90°`, `120°`, `135°`, `150°`, `180°`, `270°`, `360°`], [
      [`Radiani`, `0`, `⟦π/6⟧`, `⟦π/4⟧`, `⟦π/3⟧`, `⟦π/2⟧`, `⟦2π/3⟧`, `⟦3π/4⟧`, `⟦5π/6⟧`, `π`, `⟦3π/2⟧`, `2π`],
      [`sin`, `0`, `⟦1/2⟧`, `⟦√2/2⟧`, `⟦√3/2⟧`, `1`, `⟦√3/2⟧`, `⟦√2/2⟧`, `⟦1/2⟧`, `0`, `−1`, `0`],
      [`cos`, `1`, `⟦√3/2⟧`, `⟦√2/2⟧`, `⟦1/2⟧`, `0`, `⟦−1/2⟧`, `⟦−√2/2⟧`, `⟦−√3/2⟧`, `−1`, `0`, `1`],
      [`tan`, `0`, `⟦√3/3⟧`, `1`, `√3`, `—`, `−√3`, `−1`, `⟦−√3/3⟧`, `0`, `—`, `0`],
    ]],
    ['h', `Formule într-un tabel (arii și perimetre)`],
    ['tbl', [`Figură`, `Perimetru`, `Arie`], [
      [`Pătrat (latura s)`, `4s`, `s²`],
      [`Dreptunghi (a, b)`, `2(a + b)`, `ab`],
      [`Triunghi`, `a + b + c`, `½·bază·înălțime`],
      [`Echilateral (a)`, `3a`, `⟦a²√3/4⟧`],
      [`Paralelogram`, `2(a + b)`, `bază × înălțime`],
      [`Romb`, `4a`, `⟦d₁d₂/2⟧`],
      [`Trapez`, `suma laturilor`, `⟦(a + b)h/2⟧`],
      [`Cerc (r)`, `2πr`, `πr²`],
      [`Sector (θ)`, `2r + θ r`, `½r²θ`],
      [`Elipsă (a, b)`, `—`, `πab`],
      [`Hexagon regulat (s)`, `6s`, `3√3 ⟦s²/2⟧`],
    ]],
    ['h', `Formule scurte, cele mai căutate`],
    ['tbl', [`Ce`, `Formula`], [
      [`Distanța între două puncte`, `√((x₂ − x₁)² + (y₂ − y₁)²)`],
      [`Mijlocul segmentului`, `(⟦(x₁ + x₂)/2⟧, ⟦(y₁ + y₂)/2⟧)`],
      [`Distanța punct–dreaptă`, `⟦|Ax₀ + By₀ + C|/√(A² + B²)⟧`],
      [`Aria triunghiului cu vârfurile în plan`, `½|x₁(y₂−y₃) + x₂(y₃−y₁) + x₃(y₁−y₂)|`],
      [`Rădăcinile ecuației de gradul 2`, `⟦(−b ± √(b² − 4ac))/(2a)⟧`],
      [`Suma aritmetică`, `⟦n(a₁ + aₙ)/2⟧`],
      [`Suma geometrică`, `⟦a₁(rⁿ − 1)/(r − 1)⟧`],
      [`Teorema cosinusului`, `c² = a² + b² − 2ab cos C`],
      [`Combinări`, `⟦n!/(r!(n − r)!)⟧`],
      [`Binomială`, `C(n, k) pᵏ(1 − p)ⁿ⁻ᵏ`],
      [`Varianța`, `E[X²] − (E[X])²`],
      [`Derivata produsului`, `u′v + uv′`],
      [`Moivre`, `(cos θ + i sin θ)ⁿ = cos nθ + i sin nθ`],
    ]],
  ]},

  // ====================================================================================================
  { id: 'final', title: 'Lista de verificare finală (înainte și în timpul testului)', sub: 'Citește-o cu 10 minute înainte de a începe.', blocks: [
    ['h', `Înainte de test`],
    ['ul', [
      `Calculator fizic, hârtie, pix; camera, microfonul, conexiunea la internet și bateria verificate; fereastra de test pregătită.`,
      `Calculatorul în modul corect (RAD / DEG). Verifică-l cu sin 30° sau sin(⟦π/6⟧).`,
      `Recitește: foaia de 1 pagină, capcanele și tabelul „dacă vezi X, încearcă Y”.`,
      `Somn, apă, un mic dejun. Matematica dă greș mai des din oboseală decât din lipsă de cunoștințe.`,
    ]],
    ['h', `În timpul testului`],
    ['ul', [
      `Primele 2 minute: o privire peste toate întrebările.`,
      `Grilele (10) întâi: elimini, înlocuiești, estimezi.`,
      `Completările (13): exact și simplificat; scrie pașii pe hârtie.`,
      `20 de secunde fără idee ⇒ marchează și treci mai departe. ~2 minute maximum pe întrebare la prima trecere.`,
      `Nu lăsa nimic gol. Un răspuns rezonabil e mai bun decât niciunul.`,
      `Salvează fiecare răspuns (Save).`,
      `Ultimele 3–5 minute: reiei marcatele; verifici semnele, ce se cere, domeniile.`,
    ]],
    ['h', `Întrebări de control înainte să apeși Save`],
    ['ul', [
      `Am răspuns la ce se cere (valoarea, suma, numărul, punctul)?`,
      `Forma e simplificată (fracție ireductibilă, radical simplificat, π lăsat)?`,
      `Semnul e corect? Domeniul e respectat?`,
      `Răspunsul are sens (probabilitate ≤ 1, lungime > 0, număr întreg unde trebuie)?`,
      `Pe grilă: am verificat toate variantele, inclusiv „all / none of the above”?`,
    ]],
    ['tip', [`Dacă ai o oră liberă: fă o simulare completă în site, fără pauză, la 35 de minute, apoi citește rezolvările la greșeli. Greșelile repetate se văd atunci.`, `Dacă te blochezi la mijlocul testului, respiră 5 secunde, mergi la întrebarea următoare. O întrebare nu te costă mai mult de ⟦1/23⟧.`]],
  ]},

  );
})();
