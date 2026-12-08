/* Параметрлік тапсырма генераторлары.
   Әр генератор тұқым (seed) бойынша бірдей нұсқа береді: мұғалім нұсқа нөмірін
   жазып қойса, сол тапсырманы қайта ала алады. */
(function (root) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeRng(seed) {
    const r = mulberry32(seed);
    const api = {
      int: (lo, hi) => lo + Math.floor(r() * (hi - lo + 1)),
      pick: arr => arr[Math.floor(r() * arr.length)],
      intNZ: (lo, hi) => { let v; do { v = api.int(lo, hi); } while (v === 0); return v; },
      bool: () => r() < 0.5,
    };
    return api;
  }

  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const sup = n => String(n).split('').map(c => SUP[c]).join('');
  const MINUS = '−';
  const num = v => (v < 0 ? MINUS + Math.abs(v) : String(v));
  const paren = v => (v < 0 ? '(' + num(v) + ')' : String(v));

  /* Көпмүшені жазу: coeffs[i] — x^i коэффициенті */
  function poly(coeffs, v) {
    v = v || 'x';
    let out = '';
    for (let i = coeffs.length - 1; i >= 0; i--) {
      const c = coeffs[i];
      if (!c) continue;
      const abs = Math.abs(c);
      let body;
      if (i === 0) body = String(abs);
      else body = (abs === 1 ? '' : abs) + v + (i > 1 ? sup(i) : '');
      if (out === '') out = (c < 0 ? MINUS : '') + body;
      else out += (c < 0 ? ' ' + MINUS + ' ' : ' + ') + body;
    }
    return out || '0';
  }
  function lin(k, b, v) { return poly([b, k], v); }

  /* ---------- 1. Квадрат теңдеулер (8-сынып) ---------- */
  function quad(seed) {
    const g = makeRng(seed);
    // v2.2: параметрлер кеңейтілді (сыныпта теңдеулер сирек қайталансын)
    const a = g.pick([1, 1, 1, 2, 2, 3, -1, 4]);
    let r1, r2;
    do { r1 = g.int(-12, 12); r2 = g.int(-12, 12); } while (r1 === r2 || (r1 === 0 && r2 === 0) || Math.abs(r1 * r2) > 72 || Math.abs(a * r1 * r2) > 150);
    if (r1 > r2) [r1, r2] = [r2, r1];
    const b = -a * (r1 + r2), c = a * r1 * r2;
    const D = b * b - 4 * a * c;
    const eq = poly([c, b, a]) + ' = 0';

    let p1, p2;
    do { p1 = g.int(-9, 9); p2 = g.int(-9, 9); } while (p1 === p2 || p1 === 0 || p2 === 0);
    const vb = -(p1 + p2), vc = p1 * p2;
    const veq = poly([vc, vb, 1]) + ' = 0';

    const w = g.int(3, 12), k = g.int(1, 7), S = w * (w + k);

    return [
      {
        level: 'Білу және түсіну', kind: 'auto',
        text: `${eq} теңдеуінің a, b, c коэффициенттерін атап, дискриминантын есептеңіз.`,
        answers: [{ label: 'D', value: D }],
        descriptors: [['a, b, c коэффициенттерін таңбасымен дұрыс жазады', 1], ['D = b² − 4ac формуласын қолданады', 1], ['есептеуді қатесіз орындайды', 1]],
        hint: 'Теріс коэффициентті жақшаға алып квадраттаңыз: b² әрқашан теріс емес.',
        solution: `a = ${a}, b = ${num(b)}, c = ${num(c)}; D = ${paren(b)}² − 4·${a}·${paren(c)} = ${D}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `${eq} теңдеуін шешіңіз. Түбірлерді өсу ретімен жазыңыз.`,
        answers: [{ label: 'x₁ (кіші түбір)', value: r1 }, { label: 'x₂ (үлкен түбір)', value: r2 }],
        descriptors: [['дискриминантты табады', 1], ['түбірлер формуласын дұрыс қолданады', 1], ['екі түбірді де табады', 1], ['жауапты тексереді (түбірді теңдеуге қояды)', 1]],
        hint: 'x = (−b ± √D) / (2a). Бөлгіштегі 2a-ны ұмытпаңыз.',
        solution: `D = ${D}, √D = ${Math.sqrt(D)}; x = (${num(-b)} ± ${Math.sqrt(D)}) / ${2 * a}; x₁ = ${num(r1)}, x₂ = ${num(r2)}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `Теңдеуді шешпей-ақ, Виет теоремасы бойынша ${veq} теңдеуі түбірлерінің қосындысы мен көбейтіндісін табыңыз.`,
        answers: [{ label: 'x₁ + x₂', value: p1 + p2 }, { label: 'x₁ · x₂', value: p1 * p2 }],
        descriptors: [['келтірілген квадрат теңдеуді таниды', 1], ['қосынды үшін −p таңбасын ескереді', 1], ['көбейтіндіні q арқылы табады', 1]],
        hint: 'x² + px + q = 0 үшін x₁ + x₂ = −p, x₁·x₂ = q.',
        solution: `p = ${num(vb)}, q = ${num(vc)}; x₁ + x₂ = ${num(p1 + p2)}, x₁·x₂ = ${num(p1 * p2)}.`,
      },
      {
        level: 'Талдау және жинақтау', kind: 'auto',
        text: `Тіктөртбұрыштың бір қабырғасы екіншісінен ${k} см ұзын, ал ауданы ${S} см². Тіктөртбұрыштың қабырғаларын табыңыз.`,
        answers: [{ label: 'қысқа қабырға, см', value: w }, { label: 'ұзын қабырға, см', value: w + k }],
        descriptors: [['белгісізді енгізіп, x(x + ' + k + ') = ' + S + ' теңдеуін құрады', 1], ['квадрат теңдеуге келтіреді', 1], ['теңдеуді шешеді', 1], ['теріс түбірді мағынасы бойынша алып тастайды', 1], ['жауапты бірлігімен жазады', 1]],
        hint: 'Қысқа қабырғаны x деп алыңыз. Ұзындық теріс бола алмайды.',
        solution: `x(x + ${k}) = ${S} ⇒ ${poly([-S, k, 1])} = 0 ⇒ x = ${w} (теріс түбір ${num(-w - k)} жарамайды). Қабырғалары ${w} см және ${w + k} см.`,
      },
    ];
  }

  /* ---------- 2. Арифметикалық прогрессия (9-сынып) ---------- */
  function ap(seed) {
    const g = makeRng(seed);
    const a1 = g.int(-10, 15), d = g.intNZ(-5, 6), n = g.int(8, 25);
    const an = a1 + (n - 1) * d;
    const Sn = n * (2 * a1 + (n - 1) * d) / 2;
    const m = g.int(2, 6), kk = m + g.int(3, 8);
    const b1 = g.int(-12, 12), d2 = g.intNZ(-6, 6);
    const am = b1 + (m - 1) * d2, ak = b1 + (kk - 1) * d2;
    const p = g.int(10, 30), q = g.int(1, 4), rows = g.int(8, 20);
    const seats = rows * (2 * p + (rows - 1) * q) / 2;
    const seq = [0, 1, 2].map(i => num(a1 + i * d)).join('; ');
    return [
      {
        level: 'Білу және түсіну', kind: 'auto',
        text: `Арифметикалық прогрессия: ${seq}; … Прогрессияның айырмасын және ${n}-мүшесін табыңыз.`,
        answers: [{ label: 'd', value: d }, { label: `a${sub(n)}`, value: an }],
        descriptors: [['айырманы d = a₂ − a₁ арқылы табады', 1], ['n-мүшенің формуласын жазады', 1], ['мәнді дұрыс есептейді', 1]],
        hint: 'aₙ = a₁ + (n − 1)d. Айырма теріс болуы мүмкін.',
        solution: `d = ${num(a1 + d)} − ${paren(a1)} = ${num(d)}; a${sub(n)} = ${num(a1)} + ${n - 1}·${paren(d)} = ${num(an)}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `a₁ = ${num(a1)}, d = ${num(d)} болатын арифметикалық прогрессияның алғашқы ${n} мүшесінің қосындысын табыңыз.`,
        answers: [{ label: `S${sub(n)}`, value: Sn }],
        descriptors: [['қосынды формуласын таңдайды', 1], ['мәндерді формулаға дұрыс қояды', 1], ['есептеуді қатесіз аяқтайды', 1]],
        hint: 'Sₙ = (2a₁ + (n − 1)d)·n / 2.',
        solution: `S${sub(n)} = (2·${paren(a1)} + ${n - 1}·${paren(d)})·${n} / 2 = ${num(Sn)}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `Арифметикалық прогрессияда a${sub(m)} = ${num(am)}, a${sub(kk)} = ${num(ak)}. Прогрессияның айырмасы мен бірінші мүшесін табыңыз.`,
        answers: [{ label: 'd', value: d2 }, { label: 'a₁', value: b1 }],
        descriptors: [['екі мүшені a₁ мен d арқылы өрнектейді', 1], ['теңдеулер жүйесін құрады', 1], ['d-ны табады', 1], ['a₁-ді табады', 1]],
        hint: `a${sub(kk)} − a${sub(m)} = (${kk} − ${m})d.`,
        solution: `${kk - m}d = ${num(ak)} − ${paren(am)} = ${num(ak - am)} ⇒ d = ${num(d2)}; a₁ = ${num(am)} − ${m - 1}·${paren(d2)} = ${num(b1)}.`,
      },
      {
        level: 'Талдау және жинақтау', kind: 'auto',
        text: `Мектеп акт залының бірінші қатарында ${p} орын бар, әр келесі қатарда алдыңғысынан ${q} орын артық. Залда ${rows} қатар болса, барлығы неше орын бар?`,
        answers: [{ label: 'орын саны', value: seats }],
        descriptors: [['жағдаятты арифметикалық прогрессия ретінде таниды', 1], ['a₁, d, n мәндерін анықтайды', 1], ['қосынды формуласын қолданады', 1], ['жауапты мәтін бойынша түсіндіреді', 1]],
        hint: 'Қатарлардағы орындар саны: a₁ = ' + p + ', d = ' + q + '.',
        solution: `a₁ = ${p}, d = ${q}, n = ${rows}; S = (2·${p} + ${rows - 1}·${q})·${rows} / 2 = ${seats}.`,
      },
    ];
  }
  const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  function sub(n) { return String(n).split('').map(c => SUB[c]).join(''); }

  /* ---------- 3. Сызықтық функция (7-сынып) ---------- */
  function linear(seed) {
    const g = makeRng(seed);
    const k = g.intNZ(-5, 5), b = g.int(-8, 8);
    const x0 = g.int(-5, 5);
    const onLine = g.bool();
    const y0 = k * x0 + b + (onLine ? 0 : g.pick([-2, -1, 1, 2]));
    // екі нүкте арқылы өтетін түзу
    const k2 = g.intNZ(-4, 4), b2 = g.int(-7, 7);
    let xa = g.int(-4, 4), xb;
    do { xb = g.int(-4, 4); } while (xb === xa);
    const ya = k2 * xa + b2, yb = k2 * xb + b2;
    // екі түзудің қиылысуы
    const X = g.int(-5, 5), Y = g.int(-6, 6);
    let k3 = g.intNZ(-4, 4), k4;
    do { k4 = g.intNZ(-4, 4); } while (k4 === k3);
    const b3 = Y - k3 * X, b4 = Y - k4 * X;
    // Ox осімен қиылысу (бөлшек болуы мүмкін)
    const kx = g.intNZ(-4, 4), bx = g.intNZ(-9, 9);
    return [
      {
        level: 'Білу және түсіну', kind: 'auto',
        text: `M(${num(x0)}; ${num(y0)}) нүктесі y = ${lin(k, b)} функциясының графигінде жата ма?`,
        answers: [{ label: 'жауап', value: onLine ? 1 : 0, choice: ['Жоқ', 'Иә'] }],
        descriptors: [['нүктенің абсциссасын формулаға қояды', 1], ['алынған мәнді ординатамен салыстырып, қорытынды жасайды', 1]],
        hint: 'x-тің орнына ' + num(x0) + ' қойып, y-ті есептеңіз.',
        solution: `y(${num(x0)}) = ${k}·${paren(x0)} + ${paren(b)} = ${num(k * x0 + b)}; ${onLine ? 'тең, демек жатады' : num(k * x0 + b) + ' ≠ ' + num(y0) + ', демек жатпайды'}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `y = kx + b түзуі A(${num(xa)}; ${num(ya)}) және B(${num(xb)}; ${num(yb)}) нүктелері арқылы өтеді. k мен b-ны табыңыз.`,
        answers: [{ label: 'k', value: k2 }, { label: 'b', value: b2 }],
        descriptors: [['екі нүктенің координаталарын теңдеуге қойып, жүйе құрады', 1], ['бұрыштық коэффициентті табады', 1], ['b-ны табады', 1], ['түзудің теңдеуін жазады', 1]],
        hint: 'k = (y₂ − y₁) / (x₂ − x₁).',
        solution: `k = (${num(yb)} − ${paren(ya)}) / (${num(xb)} − ${paren(xa)}) = ${num(k2)}; b = ${num(ya)} − ${k2}·${paren(xa)} = ${num(b2)}; y = ${lin(k2, b2)}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `y = ${lin(kx, bx)} функциясы графигінің координаталық осьтермен қиылысу нүктелерін табыңыз.`,
        answers: [{ label: 'Ox осімен: x', value: -bx / kx, frac: [-bx, kx] }, { label: 'Oy осімен: y', value: bx }],
        descriptors: [['Ox осімен қиылысуда y = 0 деп алады', 1], ['Oy осімен қиылысуда x = 0 деп алады', 1], ['екі нүктенің координаталарын табады', 1]],
        hint: 'Жауап бөлшек болса, 3/2 түрінде енгізуге болады.',
        solution: `y = 0 ⇒ x = ${fracStr(-bx, kx)}; x = 0 ⇒ y = ${num(bx)}.`,
      },
      {
        level: 'Талдау және жинақтау', kind: 'auto',
        text: `y = ${lin(k3, b3)} және y = ${lin(k4, b4)} түзулерінің қиылысу нүктесін табыңыз. Неліктен бұл түзулер міндетті түрде қиылысатынын түсіндіріңіз.`,
        answers: [{ label: 'x', value: X }, { label: 'y', value: Y }],
        descriptors: [['бұрыштық коэффициенттер әртүрлі болғандықтан түзулер қиылысатынын түсіндіреді', 1], ['оң жақтарын теңестіріп, теңдеу құрады', 1], ['x-ті табады', 1], ['y-ті табады', 1]],
        hint: lin(k3, b3) + ' = ' + lin(k4, b4),
        solution: `${k3 - k4}x = ${num(b4 - b3)} ⇒ x = ${num(X)}; y = ${num(Y)}. k₁ = ${num(k3)} ≠ k₂ = ${num(k4)}, сондықтан түзулер параллель емес.`,
      },
    ];
  }
  function factor(r) { return r === 0 ? 'x' : '(x ' + (r < 0 ? '+ ' + (-r) : MINUS + ' ' + r) + ')'; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }
  function fracStr(p, q) {
    if (q < 0) { p = -p; q = -q; }
    const g = gcd(p, q) || 1; p /= g; q /= g;
    return q === 1 ? num(p) : (p < 0 ? MINUS : '') + Math.abs(p) + '/' + q;
  }

  /* ---------- 4. Пифагор теоремасы (8-сынып) ---------- */
  const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  function scaledTriple(g, maxC) {
    let t, m;
    do { t = g.pick(TRIPLES); m = g.int(1, 5); } while (t[2] * m > maxC);
    return t.map(v => v * m);
  }
  function pyth(seed) {
    const g = makeRng(seed);
    const [a, b, c] = scaledTriple(g, 60);
    const [a2, b2, c2] = scaledTriple(g, 60);
    let [x, y, z] = scaledTriple(g, 50);
    const isRight = g.bool();
    if (!isRight) {
      // v2.1: өзгертілген қабырғалар үшбұрыш теңсіздігін бұзбауы керек (3, 4, 7 сияқты азғындалған жағдай болмасын)
      const z0 = z;
      do { z = z0 + g.pick([-1, 1, 2]); } while (x + y <= z);
    }
    const [d, h, L] = scaledTriple(g, 30);
    const sides = [x, y, z];
    return [
      {
        level: 'Білу және түсіну', kind: 'auto',
        text: `Тікбұрышты үшбұрыштың катеттері ${a} см және ${b} см. Гипотенузасын табыңыз.`,
        answers: [{ label: 'c, см', value: c }],
        descriptors: [['гипотенуза мен катеттерді ажыратады', 1], ['c² = a² + b² теңдігін жазады', 1], ['түбірді дұрыс табады', 1]],
        hint: 'Алдымен квадраттардың қосындысын табыңыз.',
        solution: `c² = ${a}² + ${b}² = ${a * a + b * b}; c = ${c} см.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `Тікбұрышты үшбұрыштың гипотенузасы ${c2} см, бір катеті ${a2} см. Екінші катетін және үшбұрыштың ауданын табыңыз.`,
        answers: [{ label: 'катет, см', value: b2 }, { label: 'аудан, см²', value: a2 * b2 / 2 }],
        descriptors: [['белгісіз катетті b² = c² − a² арқылы өрнектейді', 1], ['катетті табады', 1], ['ауданды катеттер арқылы S = ab/2 деп есептейді', 1]],
        hint: 'Катет гипотенузадан әрқашан кіші.',
        solution: `b² = ${c2}² − ${a2}² = ${c2 * c2 - a2 * a2}; b = ${b2} см; S = ${a2}·${b2}/2 = ${a2 * b2 / 2} см².`,
      },
      {
        level: 'Талдау және жинақтау', kind: 'auto',
        text: `Қабырғалары ${sides.join(' см, ')} см болатын үшбұрыш тікбұрышты бола ма?`,
        answers: [{ label: 'жауап', value: isRight ? 1 : 0, choice: ['Жоқ', 'Иә'] }],
        descriptors: [['ең үлкен қабырғаны анықтайды', 1], ['Пифагор теоремасына кері теореманы қолданады', 1], ['есептеу нәтижесі бойынша негізделген қорытынды жасайды', 1]],
        hint: 'Ең үлкен қабырғаның квадратын қалған екеуінің квадраттарының қосындысымен салыстырыңыз.',
        solution: `${x}² + ${y}² = ${x * x + y * y}, ${z}² = ${z * z}; ${isRight ? 'тең, демек үшбұрыш тікбұрышты' : 'тең емес, демек тікбұрышты емес'}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `Ұзындығы ${L} м баспалдақ қабырғаға сүйеулі тұр. Баспалдақтың төменгі ұшы қабырғадан ${d} м қашықтықта. Баспалдақтың жоғарғы ұшы қандай биіктікте тұр?`,
        answers: [{ label: 'биіктік, м', value: h }],
        descriptors: [['жағдаятқа сызба салып, тікбұрышты үшбұрышты көреді', 1], ['баспалдақтың гипотенуза екенін анықтайды', 1], ['биіктікті табады', 1]],
        hint: 'Баспалдақ, қабырға және еден тікбұрышты үшбұрыш құрайды.',
        solution: `h² = ${L}² − ${d}² = ${L * L - d * d}; h = ${h} м.`,
      },
    ];
  }

  /* ---------- 5. Туынды (10-сынып) ---------- */
  function deriv(seed) {
    const g = makeRng(seed);
    const A = g.intNZ(-3, 3), B = g.int(-5, 5), C = g.int(-9, 9), Dd = g.int(-9, 9);
    const x0 = g.int(-3, 3);
    const f1 = poly([Dd, C, B, A]);
    const fp1 = 3 * A * x0 * x0 + 2 * B * x0 + C;

    // кризистік нүктелер: f'(x) = 3a(x − p)(x − q)
    let a, p, q;
    do {
      a = g.pick([1, -1, 2, -2]);
      p = g.int(-4, 4); q = g.int(-4, 4);
    } while (p >= q || (3 * a * (p + q)) % 2 !== 0);
    const c2 = -3 * a * (p + q) / 2, c1 = 3 * a * p * q, c0 = g.int(-6, 6);
    const f2 = poly([c0, c1, c2, a]);
    const xmax = a > 0 ? p : q;

    // жанама
    const P = g.int(-3, 3), Q = g.int(-6, 6), R = g.int(-5, 5);
    const t = g.int(-2, 3);
    const f3 = poly([R, Q, P === 0 ? 1 : P]);
    const PP = P === 0 ? 1 : P;
    const ft = PP * t * t + Q * t + R, kt = 2 * PP * t + Q, bt = ft - kt * t;
    return [
      {
        level: 'Білу және түсіну', kind: 'auto',
        text: `f(x) = ${f1} функциясының туындысын тауып, f′(${num(x0)}) мәнін есептеңіз.`,
        answers: [{ label: `f′(${num(x0)})`, value: fp1 }],
        descriptors: [['дәрежелік функцияның туындысы ережесін қолданады', 1], ['тұрақтының туындысы 0 екенін ескереді', 1], ['f′(x) өрнегін дұрыс жазады', 1], ['нүктедегі мәнін есептейді', 1]],
        hint: '(xⁿ)′ = n·xⁿ⁻¹.',
        solution: `f′(x) = ${poly([C, 2 * B, 3 * A])}; f′(${num(x0)}) = ${num(fp1)}.`,
      },
      {
        level: 'Қолдану', kind: 'auto',
        text: `f(x) = ${f2} функциясының кризистік нүктелерін табыңыз және қайсысы максимум нүктесі екенін анықтаңыз.`,
        answers: [{ label: 'x₁ (кіші)', value: p }, { label: 'x₂ (үлкен)', value: q }, { label: 'максимум нүктесі x', value: xmax }],
        descriptors: [['туындыны табады', 1], ['f′(x) = 0 теңдеуін шешеді', 1], ['аралықтардағы туынды таңбасын анықтайды', 1], ['максимум нүктесін таңба ауысуы бойынша негіздейді', 1]],
        hint: 'Максимум нүктесінде туынды таңбасы «+»-тан «−»-қа ауысады.',
        solution: `f′(x) = ${poly([c1, 2 * c2, 3 * a])} = ${num(3 * a)}·${factor(p)}·${factor(q)}; x₁ = ${num(p)}, x₂ = ${num(q)}; максимум: x = ${num(xmax)}.`,
      },
      {
        level: 'Талдау және жинақтау', kind: 'auto',
        text: `f(x) = ${f3} функциясының графигіне абсциссасы x₀ = ${num(t)} нүктесінде жүргізілген жанаманың теңдеуін y = kx + b түрінде жазыңыз.`,
        answers: [{ label: 'k', value: kt }, { label: 'b', value: bt }],
        descriptors: [['f(x₀) мәнін табады', 1], ['f′(x₀) мәнін табады', 1], ['жанама теңдеуінің формуласын қолданады', 1], ['теңдеуді y = kx + b түріне келтіреді', 1]],
        hint: 'y = f(x₀) + f′(x₀)(x − x₀).',
        solution: `f(${num(t)}) = ${num(ft)}, f′(x) = ${poly([Q, 2 * PP])}, f′(${num(t)}) = ${num(kt)}; y = ${lin(kt, bt)}.`,
      },
    ];
  }

  /* v1: «аңғал» генератор — коэффициенттерді шектеусіз кездейсоқ алады.
     Талдау бөлімінде v2-мен салыстыру үшін ғана қолданылады. */
  function quadNaive(seed) {
    const g = makeRng(seed);
    const a = g.intNZ(-9, 9), b = g.int(-20, 20), c = g.int(-20, 20);
    return { a, b, c, D: b * b - 4 * a * c };
  }

  const GENERATORS = { quad, ap, linear, pyth, deriv };
  const api = { GENERATORS, quadNaive, makeRng, poly, fracStr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GEN = api;
})(typeof window !== 'undefined' ? window : globalThis);
