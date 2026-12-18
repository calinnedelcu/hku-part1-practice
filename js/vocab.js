/* vocab.js — English maths terms with Romanian translations: H.VOCAB = [{en, ro, cat}] */
(function () {
  'use strict';
  const H = (window.HKU = window.HKU || {});
  const D = {
    num: [
      'integer|număr întreg', 'natural number|număr natural', 'rational number|număr rațional', 'irrational number|număr irațional', 'real number|număr real',
      'prime|număr prim', 'composite number|număr compus', 'factor|factor, divizor', 'multiple|multiplu', 'divisible|divizibil', 'remainder|rest', 'quotient|cât (la împărțire)',
      'divisor|divizor, împărțitor', 'dividend|deîmpărțit', 'prime factor|factor prim', 'greatest common divisor|cel mai mare divizor comun', 'least common multiple|cel mai mic multiplu comun',
      'reciprocal|invers (1/x)', 'fraction|fracție', 'numerator|numărător', 'denominator|numitor', 'decimal|zecimal', 'percentage|procent', 'ratio|raport',
      'proportion|proporție', 'square root|rădăcină pătrată', 'cube root|rădăcină cubică', 'power|putere', 'exponent|exponent', 'base|bază', 'absolute value|valoare absolută (modul)',
      'even number|număr par', 'odd number|număr impar', 'consecutive|consecutiv', 'distinct|distinct, diferit', 'positive|pozitiv', 'negative|negativ', 'sum|sumă', 'difference|diferență',
      'product|produs', 'round to|a rotunji la', 'nearest|cel mai apropiat', 'at least|cel puțin', 'at most|cel mult', 'greater than|mai mare decât', 'less than|mai mic decât',
      'approximately|aproximativ', 'digit|cifră', 'place value|valoarea de poziție', 'scientific notation|notație științifică'
    ],
    alg: [
      'equation|ecuație', 'inequality|inecuație', 'expression|expresie', 'variable|variabilă', 'coefficient|coeficient', 'constant|constantă', 'term|termen', 'solve|a rezolva',
      'solution|soluție', 'solution set|mulțimea soluțiilor', 'root|rădăcină', 'quadratic|(funcție/ecuație) de gradul al doilea', 'quadratic equation|ecuație de gradul al doilea', 'linear|liniar',
      'polynomial|polinom', 'degree|grad', 'factorise|a descompune în factori', 'expand|a desface parantezele', 'simplify|a simplifica', 'evaluate|a calcula valoarea', 'substitute|a înlocui',
      'discriminant|discriminant', 'completing the square|formarea pătratului perfect', 'system of equations|sistem de ecuații', 'simultaneous equations|sistem de ecuații (simultane)',
      'identity|identitate', 'is equivalent to|este echivalent cu', 'rational expression|expresie rațională', 'logarithm|logaritm', 'exponential|exponențial', 'natural logarithm|logaritm natural',
      'binomial|binom', 'sum and product of roots|suma și produsul rădăcinilor', 'Vieta\'s formulas|relațiile lui Viète', 'complex number|număr complex', 'real part|partea reală',
      'imaginary part|partea imaginară', 'modulus|modul', 'conjugate|conjugat', 'imaginary unit|unitatea imaginară', 'maximum|maxim', 'minimum|minim', 'subject of the formula|variabila exprimată din formulă'
    ],
    fn: [
      'function|funcție', 'domain|domeniu de definiție', 'range|mulțimea valorilor', 'codomain|codomeniu', 'inverse function|funcție inversă', 'composite function|funcție compusă',
      'one-to-one|injectivă', 'even function|funcție pară', 'odd function|funcție impară', 'periodic|periodic', 'period|perioadă', 'graph|grafic', 'axis of symmetry|axă de simetrie',
      'vertex|vârf', 'parabola|parabolă', 'asymptote|asimptotă', 'vertical asymptote|asimptotă verticală', 'horizontal asymptote|asimptotă orizontală', 'intercept|intersecția cu axa',
      'x-intercept|intersecția cu axa Ox', 'y-intercept|intersecția cu axa Oy', 'increasing|crescător', 'decreasing|descrescător', 'monotonic|monoton', 'derivative|derivată',
      'differentiate|a deriva', 'tangent|tangentă', 'slope|pantă', 'gradient|pantă, gradient', 'local maximum|maxim local', 'local minimum|minim local', 'extremum|extrem', 'stationary point|punct staționar',
      'critical point|punct critic', 'inflection point|punct de inflexiune', 'concave|concavă', 'convex|convexă', 'continuous|continuă', 'limit|limită', 'undefined|nedefinit',
      'is defined for|este definită pentru', 'maps to|se transformă în', 'transformation|transformare', 'translation|translație', 'reflection|reflexie, simetrie'
    ],
    geo: [
      'polygon|poligon', 'regular polygon|poligon regulat', 'triangle|triunghi', 'equilateral|echilateral', 'isosceles|isoscel', 'scalene|oarecare (scalen)', 'right-angled|dreptunghic',
      'hypotenuse|ipotenuză', 'leg|catetă', 'quadrilateral|patrulater', 'square|pătrat', 'rectangle|dreptunghi', 'parallelogram|paralelogram', 'rhombus|romb', 'trapezium|trapez (UK)',
      'trapezoid|trapez (US)', 'kite|zmeu (patrulater)', 'pentagon|pentagon', 'hexagon|hexagon', 'octagon|octogon', 'angle|unghi', 'interior angle|unghi interior', 'exterior angle|unghi exterior',
      'acute|ascuțit', 'obtuse|obtuz', 'right angle|unghi drept', 'reflex angle|unghi reflex', 'supplementary|suplementare', 'complementary|complementare', 'vertically opposite angles|unghiuri opuse la vârf',
      'corresponding angles|unghiuri corespondente', 'alternate angles|unghiuri alterne', 'congruent|congruent', 'similar|asemenea', 'ratio of similarity|raport de asemănare', 'parallel|paralel',
      'perpendicular|perpendicular', 'bisector|bisectoare', 'perpendicular bisector|mediatoare', 'median|mediană (și mediana unui set de date)', 'altitude|înălțime (în triunghi)', 'height|înălțime',
      'circumcircle|cerc circumscris', 'incircle|cerc înscris', 'inscribed|înscris', 'circumscribed|circumscris', 'circle|cerc', 'radius|rază', 'diameter|diametru', 'chord|coardă',
      'arc|arc', 'sector|sector de cerc', 'segment|segment', 'circumference|circumferință (lungimea cercului)', 'perimeter|perimetru', 'area|arie', 'volume|volum', 'surface area|aria suprafeței',
      'cube|cub', 'cuboid|paralelipiped dreptunghic', 'prism|prismă', 'pyramid|piramidă', 'cylinder|cilindru', 'cone|con', 'sphere|sferă', 'edge|muchie', 'face|față', 'space diagonal|diagonala spațială',
      'slant height|apotemă (înălțimea laterală)', 'intersection|intersecție', 'intersect|a se intersecta', 'point of tangency|punct de tangență', 'tangent to|tangent la', 'distance from a point to a line|distanța de la un punct la o dreaptă',
      'midpoint|mijloc', 'collinear|coliniare', 'vector|vector', 'dot product|produs scalar', 'coordinates|coordonate', 'origin|origine', 'quadrant|cadran', 'axis|axă', 'ellipse|elipsă', 'hyperbola|hiperbolă',
      'vertices|vârfuri (pluralul lui vertex)', 'frustum|trunchi (de con sau de piramidă)', 'hemisphere|emisferă', 'unit vector|versor (vector de lungime 1)', 'magnitude of a vector|lungimea (modulul) unui vector', 'clockwise|în sens orar', 'anticlockwise|în sens invers orar', 'focus|focar', 'centre|centru', 'equation of a line|ecuația unei drepte', 'Pythagorean theorem|teorema lui Pitagora', 'skew lines|drepte oarecare (necoplanare)', 'diagonal|diagonală'
    ],
    trig: [
      'sine|sinus', 'cosine|cosinus', 'tangent (trig)|tangentă (trigonometrică)', 'cotangent|cotangentă', 'angle of elevation|unghi de elevație', 'radian|radian', 'degree|grad (unghi)',
      'double-angle formula|formula unghiului dublu', 'sum formula|formula de adunare', 'Law of Sines|teorema sinusurilor', 'Law of Cosines|teorema cosinusului', 'amplitude|amplitudine',
      'unit circle|cercul trigonometric', 'identity (trig)|identitate trigonometrică', 'second quadrant|cadranul al doilea', 'principal value|valoare principală', 'inverse sine|arcsinus'
    ],
    seq: [
      'sequence|șir', 'series|serie, sumă', 'arithmetic sequence|progresie aritmetică', 'geometric sequence|progresie geometrică', 'common difference|rația (progresie aritmetică)',
      'common ratio|rația (progresie geometrică)', 'first term|primul termen', 'nth term|termenul de rang n', 'general term|termenul general', 'sum of the first n terms|suma primilor n termeni',
      'recurrence relation|relație de recurență', 'recursive|recursiv', 'infinite|infinit', 'finite|finit', 'converge|a converge', 'Fibonacci sequence|șirul lui Fibonacci', 'pattern|regularitate, tipar',
      'next term|termenul următor', 'missing term|termenul lipsă', 'alternating|alternant'
    ],
    prob: [
      'probability|probabilitate', 'event|eveniment', 'outcome|rezultat', 'sample space|spațiu de probe', 'fair|echilibrat (zar, monedă)', 'die (dice)|zar (zaruri)', 'coin|monedă',
      'at random|la întâmplare', 'with replacement|cu întoarcere', 'without replacement|fără întoarcere', 'independent events|evenimente independente', 'mutually exclusive|incompatibile',
      'complement|complement, eveniment contrar', 'conditional probability|probabilitate condiționată', 'expected value|valoare medie (speranță)', 'permutation|permutare, aranjament',
      'combination|combinare', 'arrangement|aranjare', 'factorial|factorial', 'binomial coefficient|coeficient binomial', 'choose|a alege', 'in a row|la rând', 'in a circle|în cerc',
      'committee|comisie', 'mean|medie', 'median (stat)|mediană', 'mode|modul (valoarea cea mai frecventă)', 'range|amplitudine (maxim − minim)', 'variance|varianță (dispersie)',
      'standard deviation|abatere standard', 'frequency|frecvență', 'data set|set de date', 'histogram|histogramă', 'quartile|cuartilă', 'outlier|valoare aberantă', 'population|populație',
      'sample|eșantion', 'cumulative|cumulativ', 'weighted average|medie ponderată', 'interquartile range (IQR)|abatere intercuartilă (Q3 − Q1)', 'arithmetic mean|medie aritmetică', 'geometric mean|medie geometrică', 'harmonic mean|medie armonică'
    ],
    ask: [
      'find|găsește, determină', 'determine|determină', 'calculate|calculează', 'prove|demonstrează', 'show that|arată că', 'verify|verifică', 'estimate|estimează', 'express in terms of|exprimă în funcție de',
      'in simplest form|în forma cea mai simplă', 'exact value|valoare exactă', 'give your answer to 2 decimal places|dă răspunsul cu 2 zecimale', 'in lowest terms|ireductibil (fracție)',
      'select all that apply|selectează toate variantele corecte', 'none of the above|niciuna dintre cele de mai sus', 'all of the above|toate cele de mai sus', 'which of the following|care dintre următoarele',
      'must be true|trebuie să fie adevărat', 'could be true|ar putea fi adevărat', 'if and only if|dacă și numai dacă', 'there exist|există', 'for all|pentru orice', 'at least one|cel puțin unul', 'strictly|strict (fără egal)', 'not less than|nu mai mic decât (≥)', 'either … or|fie … fie', 'neither … nor|nici … nici', 'hence|deci, de aici', 'deduce|deduce', 'it follows that|rezultă că',
      'exactly one|exact unul', 'respectively|respectiv', 'otherwise|altfel', 'given that|știind că', 'such that|astfel încât', 'is equal to|este egal cu', 'is proportional to|este proporțional cu',
      'increases by|crește cu', 'decreases by|scade cu', 'twice as many|de două ori mai mulți', 'half of|jumătate din', 'per cent|la sută', 'per hour|pe oră', 'on average|în medie',
      'the same path|același drum', 'round trip|dus-întors', 'work together|lucrează împreună', 'meets|se întâlnește', 'mixture|amestec', 'tank|rezervor', 'leak|scurgere', 'gear|roată dințată',
      'teeth|dinți (de roată)', 'hand (of a clock)|ac (de ceasornic)', 'coincide|a coincide, a se suprapune', 'liar|mincinos', 'truth-teller|spune mereu adevărul', 'mislabelled|etichetat greșit',
      'next to each other|unul lângă altul', 'immediately to the right|imediat în dreapta', 'somewhere between|undeva între', 'brother-in-law|cumnat', 'nephew|nepot (de unchi)', 'niece|nepoată (de unchi)',
      'uncle|unchi', 'aunt|mătușă', 'cousin|văr', 'grandfather|bunic', 'grandson|nepot (de bunic)', 'leap year|an bisect', 'calendar|calendar', 'weekday|zi a săptămânii'
    ]
  };
  const CATS = { num: 'Numere', alg: 'Algebră', fn: 'Funcții', geo: 'Geometrie', trig: 'Trigonometrie', seq: 'Șiruri', prob: 'Probabilități și statistică', ask: 'Formulări și logică' };
  const seen = new Set(), out = [];
  Object.keys(D).forEach(k => D[k].forEach(s => {
    const i = s.indexOf('|'); const en = s.slice(0, i).trim(), ro = s.slice(i + 1).trim();
    if (seen.has(en.toLowerCase())) return; seen.add(en.toLowerCase());
    out.push({ en, ro, cat: CATS[k] });
  }));
  H.VOCAB = out;
  H.VOCAB_CATS = Object.values(CATS);
})();
