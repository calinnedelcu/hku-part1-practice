/* app.js — user interface (all text in Romanian, questions in English). */
(function () {
  'use strict';
  const H = window.HKU;
  const LET = H.LET || 'ABCDE';
  const $ = (s, r) => (r || document).querySelector(s);

  // ------------------------------------------------------------------ helpers
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') { if (typeof v === 'string' && v.indexOf('\u27E6') >= 0) e.innerHTML = H.mxHTML(v); else e.textContent = v; }
      else if (k === 'math') e.innerHTML = H.mxHTML(v);
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) {
      if (c === null || c === undefined || c === false) continue;
      if (c.nodeType) { e.append(c); continue; }
      const t = String(c);
      if (t.indexOf('\u27E6') >= 0) { const sp = document.createElement('span'); sp.innerHTML = H.mxHTML(t); e.append(sp); } else e.append(document.createTextNode(t));
    }
    return e;
  }
  const mem = {};
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } }
  };
  const fmtTime = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const fmtDate = ts => { const d = new Date(ts), p = x => String(x).padStart(2, '0'); return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); };
  const pct = (a, b) => (b ? Math.round(100 * a / b) : 0);
  const stars = d => '★'.repeat(d) + '☆'.repeat(3 - d);

  // ------------------------------------------------------------------ theme
  function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); }
  let theme = store.get('hku_theme', null) || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(theme);

  // ------------------------------------------------------------------ modal (replaces confirm())
  function modal(title, body, buttons) {
    return new Promise(resolve => {
      const prev = document.activeElement;
      const done = v => { ov.remove(); document.removeEventListener('keydown', onKey, true); if (prev && prev.focus) try { prev.focus(); } catch (e) { /* ignore */ } resolve(v); };
      const bts = buttons.map(b => h('button', { class: 'btn' + (b.primary ? ' primary' : '') + (b.danger ? ' danger' : ''), type: 'button', onclick: () => done(b.value) }, b.label));
      const ov = h('div', { class: 'ov', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'dlg' }, h('h3', { text: title }), h('div', { class: 'bd', text: body }), h('div', { class: 'bt' }, bts)));
      const onKey = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); done(null); } };
      document.addEventListener('keydown', onKey, true);
      document.body.append(ov);
      const pr = bts[bts.length - 1]; if (pr) pr.focus();
    });
  }
  const modalOpen = () => !!document.querySelector('.ov');

  // ------------------------------------------------------------------ shell
  const top = h('header', { class: 'top' });
  const main = h('main', { id: 'main' });
  let KEYS = {};          // per-view keyboard handlers
  let EX = null;          // running exam
  let TICK = null;
  let LAST = null;        // last result

  function setTop(opts) {
    opts = opts || {};
    top.textContent = '';
    const brand = h('button', { class: 'brand', type: 'button', onclick: goHome }, 'HKU Part 1 · Practică');
    top.append(brand, h('span', { class: 'meta', text: opts.meta || '' }), h('span', { class: 'sp' }));
    if (opts.mid) top.append(opts.mid);
    top.append(h('span', { class: 'sp' }));
    (opts.right || []).forEach(x => top.append(x));
    if (!opts.noCheat && !(EX && !EX.done)) top.append(h('button', { class: 'btn sm', type: 'button', title: 'Formule, trucuri, capcane', onclick: () => viewCheat({ back: viewHome }) }, 'Cheat sheet'));
    top.append(h('button', { class: 'btn sm', type: 'button', title: 'Mod luminos / întunecat', onclick: () => { theme = theme === 'dark' ? 'light' : 'dark'; store.set('hku_theme', theme); applyTheme(theme); } }, '◐ Temă'));
  }
  function show(...nodes) { main.textContent = ''; main.append(...nodes.flat(Infinity).filter(n => n !== null && n !== undefined && n !== false)); window.scrollTo(0, 0); }
  function stopTick() { if (TICK) { clearInterval(TICK); TICK = null; } }

  async function goHome() {
    if (EX && !EX.done) {
      const v = await modal('Părăsești testul?', 'Testul este în desfășurare. Dacă ieși acum, rezultatele nu se salvează.', [{ label: 'Rămân', value: false }, { label: 'Ieși fără să salvezi', value: true, danger: true }]);
      if (!v) return;
      EX.done = true; EX = null; stopTick();
    }
    viewHome();
  }
  window.addEventListener('beforeunload', e => { if (EX && !EX.done) { e.preventDefault(); e.returnValue = ''; } });

  // ------------------------------------------------------------------ question rendering
  function mcView(q, sel, opts) {
    opts = opts || {};
    const wrap = h('div', { class: 'opts' + (q.multi ? ' multi' : ''), role: q.multi ? 'group' : 'radiogroup' });
    function toggle(i) {
      const at = sel.indexOf(i);
      if (q.multi) { if (at >= 0) sel.splice(at, 1); else sel.push(i); }
      else { const had = at >= 0; sel.length = 0; if (!had) sel.push(i); }
      sel.sort((a, b) => a - b);
    }
    function draw() {
      wrap.textContent = '';
      q.options.forEach((t, i) => {
        const on = sel.includes(i), right = opts.reveal && q.correct.includes(i), wrong = opts.reveal && on && !q.correct.includes(i);
        wrap.append(h('button', {
          type: 'button', class: 'opt' + (on ? ' sel' : '') + (right ? ' right' : '') + (wrong ? ' wrong' : ''), role: q.multi ? 'checkbox' : 'radio', 'aria-checked': on ? 'true' : 'false',
          onclick: () => { if (opts.locked) return; toggle(i); draw(); if (opts.onChange) opts.onChange(); }
        }, h('span', { class: 'ltr' }, LET[i]), h('span', { class: 'otx', [opts.math ? 'math' : 'text']: t })));
      });
    }
    wrap.pick = i => { if (!opts.locked && i < q.options.length) { toggle(i); draw(); if (opts.onChange) opts.onChange(); } };
    draw();
    return wrap;
  }
  function insertAt(inp, s) {
    const a = inp.selectionStart === null ? inp.value.length : inp.selectionStart, b = inp.selectionEnd === null ? a : inp.selectionEnd;
    inp.value = inp.value.slice(0, a) + s + inp.value.slice(b);
    const p = a + s.length; inp.focus(); inp.setSelectionRange(p, p);
    inp.dispatchEvent(new Event('input'));
  }
  const SYMS = ['√', 'π', '±', '²', '³', '^', '×', '÷', '/', '(', ')', '≤', '≥', '∞', '∪', 'i'];
  function fillView(q, value, opts) {
    opts = opts || {};
    const inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Răspuns', placeholder: 'Scrie răspunsul (ex.: 7/25, 4√3, 25π, 1<x<4)' });
    inp.value = value || '';
    if (opts.locked) inp.readOnly = true;
    inp.addEventListener('input', () => { if (opts.onInput) opts.onInput(inp.value); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && opts.onEnter) { e.preventDefault(); opts.onEnter(e.shiftKey); } });
    const pal = h('div', { class: 'pal', 'aria-label': 'Simboluri' }, SYMS.map(s => h('button', { type: 'button', tabindex: '-1', title: 'Inserează ' + s, onclick: () => { if (!opts.locked) insertAt(inp, s); } }, s)));
    const box = h('div', null, h('div', { class: 'fill' }, inp), opts.locked ? null : pal);
    box.input = inp;
    return box;
  }
  function badge(q) { return q.tag === 'real' ? h('span', { class: 'tag real', text: 'raportată de candidați' }) : q.tag === 'mock' ? h('span', { class: 'tag mock', text: 'din mock-test' }) : null; }
  const typeLabel = q => (q.type === 'mc' ? (q.multi ? 'Grilă · mai multe răspunsuri corecte' : 'Grilă · un singur răspuns') : 'Completează răspunsul');
  const givenText = (q, g) => {
    if (g === null || g === undefined || (Array.isArray(g) && !g.length) || g === '') return '— (fără răspuns)';
    return q.type === 'mc' ? g.map(i => LET[i] + '. ' + q.options[i]).join('; ') : String(g);
  };
  const correctLabel = q => (q.type === 'fill' && q.ans && q.ans.k === 'custom' ? 'Exemplu corect' : 'Răspuns corect');

  // ------------------------------------------------------------------ HOME
  function viewHome() {
    KEYS = {}; stopTick(); setTop({});
    const cnt = H.countBank(); let g = 0, f = 0; Object.values(cnt).forEach(c => { g += c.gens; f += c.fixed; });
    // setup fields
    const simMin = h('input', { type: 'number', min: '1', max: '180', value: '35', 'aria-label': 'Minute' });
    const simSeed = h('input', { type: 'text', placeholder: 'opțional', size: '10', 'aria-label': 'Set (seed)' });
    const simFixed = h('input', { type: 'checkbox' }); simFixed.checked = true;
    const simFree = h('input', { type: 'checkbox' }), spFree = h('input', { type: 'checkbox' });
    const spMin = h('input', { type: 'number', min: '1', max: '30', value: '3', 'aria-label': 'Minute' });
    const spMode = h('select', { 'aria-label': 'Format' }, h('option', { value: 'mc' }, 'Grilă (ca la testul vechi)'), h('option', { value: 'fill' }, 'Completare'), h('option', { value: 'mixed' }, 'Amestecat'));
    const num = (el, d, lo, hi) => { const v = parseFloat(el.value); return isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
    const seedVal = el => { const v = parseInt(el.value, 10); return isFinite(v) && v > 0 ? v : 0; };

    const cards = h('div', { class: 'grid c2' },
      h('div', { class: 'card' }, h('h3', null, '1 · Simulare completă ', h('span', { class: 'tag', text: 'format 2026' })),
        h('p', null, '23 de întrebări în engleză: 10 grilă (uneori mai multe răspunsuri corecte, „all/none of the above”) și 13 cu răspuns de completat. Cronometru, navigator, marcaj, salvare per răspuns, predare automată la 0.'),
        h('div', { class: 'row' }, h('label', null, 'Minute ', simMin), h('label', null, 'Set ', simSeed)),
        h('div', { class: 'row' }, h('label', null, simFree, 'fără cronometru (exersare liberă)')),
        h('div', { class: 'row' }, h('label', null, simFixed, 'include și întrebările raportate / din mock-test')),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => startExam({ kind: 'sim', minutes: num(simMin, 35, 1, 180), seed: seedVal(simSeed), includeFixed: simFixed.checked, untimed: simFree.checked }) }, 'Începe simularea'))),
      h('div', { class: 'card' }, h('h3', null, '2 · Sprint de logică ', h('span', { class: 'tag', text: 'format vechi' })),
        h('p', null, '3 întrebări rapide de tip IQ / logică în 3 minute: șiruri, rudenii, așezări, mincinoși, ceas, calendar, ritm de lucru, roți dințate, viteză medie, cutii etichetate greșit…'),
        h('div', { class: 'row' }, h('label', null, 'Minute ', spMin), h('label', null, 'Format ', spMode)),
        h('div', { class: 'row' }, h('label', null, spFree, 'fără cronometru')),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => startExam({ kind: 'sprint', minutes: num(spMin, 3, 1, 30), seed: 0, sprintMode: spMode.value, untimed: spFree.checked }) }, 'Pornește sprintul'))),
      h('div', { class: 'card' }, h('h3', null, '3 · Exersare pe teme'),
        h('p', null, 'Fără cronometru. Feedback imediat, răspunsul corect și rezolvarea pe scurt. Alegi tema, dificultatea și tipul întrebării.'),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: viewTopics }, 'Alege o temă'))),
      h('div', { class: 'card' }, h('h3', null, '4 · Vocabular de matematică'),
        h('p', null, h('b', null, H.VOCAB.length), ' de termeni engleză → română (și invers): cartonașe și test rapid, pe categorii.'),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => viewVocab() }, 'Deschide vocabularul'))));

    const chCount = cheatCount();
    const cheatCard = h('div', { class: 'card hl', style: 'margin-top:14px' },
      h('h3', null, '5 · Cheat sheet pentru Part 1 ', h('span', { class: 'tag', text: H.CHEAT.length + ' secțiuni · ' + chCount + ' de fișe' })),
      h('p', null, 'Tot ce trebuie să știi pentru Part 1: foaia de 1 pagină, strategie și timp, cum se citește un enunț (engleză → matematică), algebră, funcții, derivate, inegalități, șiruri, trigonometrie (cu cercul trigonometric), geometrie analitică, plană și în spațiu, complexe, combinatorică, probabilități, statistică, logică / IQ, capcane, tabele de referință și lista de verificare finală. Căutare, tipărire și deschidere direct la tema ta.'),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => viewCheat({ back: viewHome }) }, 'Deschide cheat sheet-ul'),
        h('button', { class: 'btn', type: 'button', onclick: () => viewCheat({ open: 'top', back: viewHome, only: 'top' }) }, 'Doar foaia de 1 pagină'),
        h('button', { class: 'btn', type: 'button', onclick: () => viewCheat({ open: 'traps', back: viewHome, only: 'traps' }) }, 'Doar capcanele')));
    const tList = theoryList(), tSt = tStats(loadProg());
    const theoryCard = h('div', { class: 'card hl', style: 'margin-top:14px' },
      h('h3', null, '6 · Teorie: quiz din cheat sheet ', h('span', { class: 'tag', text: tList.length ? tList.length + ' de întrebări · ' + tSt.pct + '% învățat' : 'indisponibil' })),
      h('p', null, 'Doar teorie, ca să verifici că știi fișa: grile de calitate din toate secțiunile (formule, condiții, definiții, capcane, ce metodă aplici când), cu explicație. O întrebare iese din rotație după ' + GOAL + ' răspunsuri corecte date în sesiuni diferite, deci nu contează prima încercare. Vezi procentul învățat, pe total și pe secțiuni.'),
      tList.length ? h('div', { class: 'tmain' }, pbar(tSt)) : null,
      h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', disabled: !tList.length, onclick: () => viewTheory({ back: viewHome }) }, tSt.pct || tSt.learning || tSt.redo || tSt.mastered ? 'Continuă quiz-ul de teorie' : 'Începe quiz-ul de teorie')));
    const notes = h('div', { class: 'note' }, h('b', null, 'De reținut'),
      h('ul', null,
        h('li', null, 'Conform relatărilor, ai voie cu un calculator fizic și hârtie de ciorne. Aici nu există calculator încorporat.'),
        h('li', null, 'Pe platforma reală nu poți ieși din tab și nu ai voie să dai refresh (ieșirea din browser se detectează, iar testul poate fi anulat). Aici nu te oprește nimeni, dar obișnuiește-te să stai în pagină.'),
        h('li', null, 'Răspunsurile la completare se verifică după valoare: 7/25 = 0,28, 4√3 = 4sqrt3 = 4*sqrt(3), 25π = 25pi, ±25 = 25 sau -25, 1<x<4 = x>1 și x<4.'),
        h('li', null, 'Răspunsurile salvate pot fi schimbate oricând până la predare. Un răspuns nesalvat nu se ia în calcul.')));

    const hist = store.get('hku_p1_history', []);
    const histBox = h('div', null, h('h2', null, 'Istoric'));
    if (!hist.length) histBox.append(h('p', { class: 'lead', text: 'Nicio încercare încă. Rezultatele se păstrează doar în acest browser (localStorage).' }));
    else {
      histBox.append(h('table', { class: 'table' }, h('thead', null, h('tr', null, ['Data', 'Mod', 'Scor', 'Timp', 'Set', ''].map(x => h('th', { text: x })))),
        h('tbody', null, hist.slice(0, 15).map(r => h('tr', null,
          h('td', { text: fmtDate(r.ts) }), h('td', { text: r.kind === 'sim' ? 'Simulare' : 'Sprint logică' }),
          h('td', { text: r.score + '/' + r.total + ' (' + pct(r.score, r.total) + '%)' }), h('td', { text: r.limit ? fmtTime(r.secs) + ' / ' + fmtTime(r.limit) : fmtTime(r.secs) + ' (fără limită)' }), h('td', { text: '#' + r.seed }),
          h('td', null, h('button', { class: 'btn sm', type: 'button', title: 'Aceleași întrebări', onclick: () => startExam({ kind: r.kind, minutes: Math.round(r.limit / 60) || (r.kind === 'sim' ? 35 : 3), untimed: !r.limit, seed: r.seed, includeFixed: r.includeFixed !== false, sprintMode: r.sprintMode || 'mc' }) }, 'Refă')))))),
        h('div', { class: 'row', style: 'margin-top:10px' }, h('button', { class: 'btn sm danger', type: 'button', onclick: async () => { if (await modal('Ștergi istoricul?', 'Se șterg toate încercările salvate în acest browser.', [{ label: 'Anulează', value: false }, { label: 'Șterge', value: true, danger: true }])) { store.set('hku_p1_history', []); viewHome(); } } }, 'Șterge istoricul')));
    }
    show(h('h1', { text: 'Part 1 · Mathematics & Reasoning' }),
      h('p', { class: 'lead', text: 'Practică offline pentru prima parte a testului HKU Aptitude. Întrebările sunt în engleză, interfața în română. Fiecare încercare e extrasă din banca de ' + g + ' generatoare parametrice + ' + f + ' întrebări fixe, deci seturile diferă.' }),
      cards, cheatCard, theoryCard, notes, histBox, h('p', { class: 'foot' }, 'Totul rulează local în browser. Nimic nu se trimite nicăieri.'));
  }

  // ------------------------------------------------------------------ EXAM (simulation + sprint)
  function startExam(cfg) {
    const seed = cfg.seed || H.newSeed();
    let qs;
    try { qs = cfg.kind === 'sim' ? H.pickExam(seed, { includeFixed: cfg.includeFixed }) : H.pickSprint(seed, { mode: cfg.sprintMode || 'mc' }); }
    catch (e) { modal('Eroare la generarea setului', String(e && e.message || e), [{ label: 'OK', value: true, primary: true }]); return; }
    if (!qs.length) { modal('Eroare', 'Nu s-a putut genera niciun set.', [{ label: 'OK', value: true, primary: true }]); return; }
    stopTick();
    const limit = cfg.untimed ? 0 : Math.round(cfg.minutes * 60);
    EX = {
      cfg: Object.assign({}, cfg, { seed }), qs, limit, start: Date.now(), deadline: limit ? Date.now() + limit * 1000 : Infinity, idx: 0, done: false, 
      saved: qs.map(() => null), draft: qs.map(() => null), flags: qs.map(() => false), checked: qs.map(() => false), cells: []
    };
    qs.forEach((q, i) => { EX.draft[i] = q.type === 'mc' ? [] : ''; });
    renderExam();
    TICK = setInterval(tick, 250);
  }
  const normDraft = (q, d) => (q.type === 'mc' ? (d || []).slice().sort((a, b) => a - b).join(',') : String(d || '').trim());
  const isDirty = i => { const q = EX.qs[i]; return normDraft(q, EX.draft[i]) !== normDraft(q, EX.saved[i]); };
  function saveAnswer(i) {
    const q = EX.qs[i], d = EX.draft[i];
    if (q.type === 'mc') EX.saved[i] = d.length ? d.slice().sort((a, b) => a - b) : null; else EX.saved[i] = String(d).trim() || null;
    updateMarks();
  }
  function tick() {
    if (!EX || EX.done) return;
    const el = $('#timer');
    if (!EX.limit) { if (el) el.textContent = fmtTime((Date.now() - EX.start) / 1000); return; }
    const left = Math.ceil((EX.deadline - Date.now()) / 1000);
    if (el) { el.textContent = fmtTime(left); el.classList.toggle('low', left <= Math.min(300, EX.limit * 0.15)); }
    if (left <= 0) finishExam(true);
  }
  const isRight = i => EX.saved[i] !== null && H.isCorrect(EX.qs[i], EX.saved[i]);
  function checkNow(i) { if (!EX || EX.limit) return; saveAnswer(i); EX.checked[i] = true; renderExam(); }
  function updateMarks() {
    if (!EX) return;
    EX.cells.forEach((c, i) => {
      const dirty = isDirty(i), sv = EX.saved[i] !== null;
      c.className = 'cell' + (sv && !dirty ? ' saved' : '') + (dirty ? ' dirty' : '') + (i === EX.idx ? ' cur' : '') + (EX.flags[i] ? ' flag' : '') + (EX.checked[i] ? (isRight(i) ? ' chok' : ' chno') : '');
    });
    const st = $('#state'), i = EX.idx, q = EX.qs[i];
    if (st) {
      if (isDirty(i)) { st.className = 'state dirty'; st.textContent = 'Nesalvat'; }
      else if (EX.saved[i] !== null) { st.className = 'state saved'; st.textContent = 'Salvat: ' + (q.type === 'mc' ? EX.saved[i].map(x => LET[x]).join(', ') : EX.saved[i]); }
      else { st.className = 'state'; st.textContent = 'Fără răspuns'; }
    }
    const fb = $('#flagbtn'); if (fb) fb.textContent = EX.flags[i] ? '⚑ Scoate marcajul' : '⚐ Marchează';
  }
  function go(i) { if (!EX || i < 0 || i >= EX.qs.length) return; EX.idx = i; renderExam(); }

  function renderExam() {
    const E = EX, i = E.idx, q = E.qs[i], instant = !E.limit, chk = E.checked[i];
    const timer = h('span', { class: 'mid', id: 'timer', role: 'timer', 'aria-live': 'off' }, fmtTime(E.limit ? Math.ceil((E.deadline - Date.now()) / 1000) : (Date.now() - E.start) / 1000));
    setTop({
      meta: (E.cfg.kind === 'sim' ? 'Simulare' : 'Sprint logică') + ' · set #' + E.cfg.seed, mid: timer,
      right: [h('button', { class: 'btn sm primary', type: 'button', onclick: askFinish }, 'Predă testul')]
    });
    tick();
    const nm = E.qs.length;
    // navigator
    E.cells = [];
    const cells = h('div', { class: 'cells' });
    E.qs.forEach((qq, k) => { const c = h('button', { type: 'button', class: 'cell', 'aria-label': 'Întrebarea ' + (k + 1), onclick: () => go(k) }, String(k + 1)); E.cells.push(c); cells.append(c); });
    const nav = h('aside', { class: 'card nav' }, h('h3', { text: 'Navigator' }), cells,
      h('div', { class: 'legend' }, h('span', null, h('i', { style: 'background:var(--ok-bg);border-color:var(--ok)' }), 'salvat'), h('span', null, h('i', { style: 'background:var(--warn-bg);border-color:var(--warn)' }), 'nesalvat'), h('span', null, '⚑ marcat')),
      E.cfg.kind === 'sim' ? h('p', { class: 'hint', text: 'Întrebările 1–10: grilă. Întrebările 11–23: completare.' }) : null);
    // question
    const left = [];
    const body = h('section', { class: 'card' });
    body.append(h('div', { class: 'qhead' }, h('span', null, 'Întrebarea ' + (i + 1) + ' / ' + nm + ' · ' + typeLabel(q)), h('span', { class: 'state', id: 'state' })), h('div', { class: 'stem', text: q.stem }));
    let mcEl = null, fillEl = null;
    if (q.type === 'mc') { mcEl = mcView(q, E.draft[i], { onChange: updateMarks, locked: chk, reveal: chk }); body.append(mcEl); }
    else {
      fillEl = fillView(q, E.draft[i], { locked: chk, onInput: v => { E.draft[i] = v; updateMarks(); }, onEnter: sh => { if (instant && !chk && !isDirty(i) && E.saved[i] !== null) { checkNow(i); return; } saveAnswer(i); if (sh) go(i + 1); } });
      body.append(fillEl, h('p', { class: 'hint', text: (instant ? 'Enter = salvează, apoi Enter încă o dată = verifică. ' : 'Enter = salvează · Shift+Enter = salvează și treci mai departe. ') + 'Simbolurile de sus se pot și tasta: sqrt(3), pi, +-, <=, >=.' }));
    }
    body.append(h('div', { class: 'bar' },
      h('button', { class: 'btn', type: 'button', disabled: i === 0, onclick: () => go(i - 1) }, '‹ Înapoi'),
      chk ? h('button', { class: 'btn primary', type: 'button', onclick: () => { E.checked[i] = false; renderExam(); } }, 'Modifică răspunsul') : [
        h('button', { class: 'btn' + (instant ? '' : ' primary'), type: 'button', id: 'savebtn', onclick: () => saveAnswer(i) }, 'Salvează răspunsul'),
        instant ? h('button', { class: 'btn primary', type: 'button', id: 'checkbtn', onclick: () => checkNow(i) }, 'Verifică acum') : null,
        h('button', { class: 'btn', type: 'button', onclick: () => { E.draft[i] = q.type === 'mc' ? [] : ''; E.saved[i] = null; renderExam(); } }, 'Șterge')],
      h('span', { class: 'sp' }),
      h('button', { class: 'btn', type: 'button', id: 'flagbtn', onclick: () => { E.flags[i] = !E.flags[i]; updateMarks(); } }),
      h('button', { class: 'btn', type: 'button', disabled: i === nm - 1, onclick: () => go(i + 1) }, 'Înainte ›')),
      h('p', { class: 'hint', text: (instant ? 'Taste: A–D alege varianta · Enter salvează, Enter din nou verifică · V verifică · F marchează' : 'Taste: A–D alege varianta · Enter salvează · F marchează') + '  · ←/→ navighează (când nu scrii în câmp).' }));
    if (chk) {
      const ok = isRight(i);
      body.append(h('div', { class: 'fb ' + (ok ? 'ok' : 'no') }, h('b', { text: ok ? '✓ Corect' : (E.saved[i] === null ? 'Fără răspuns' : '✗ Greșit') }),
        h('div', null, correctLabel(q) + ': ', h('b', { text: q.canon })), q.type === 'fill' && E.saved[i] !== null && !ok ? h('div', { class: 'hint', text: 'Ai scris: ' + E.saved[i] }) : null), h('div', { class: 'sol', text: q.sol }));
    }
    left.push(body);
    show(h('div', { class: 'exam' }, h('div', null, left), nav));
    updateMarks();
    KEYS = {
      letter: k => { if (mcEl) mcEl.pick(k); },
      enter: () => { if (instant && chk) go(i + 1); else if (instant && !isDirty(i) && E.saved[i] !== null) checkNow(i); else saveAnswer(i); }, check: instant && !chk ? () => checkNow(i) : null, left: () => go(i - 1), right: () => go(i + 1), flag: () => { E.flags[i] = !E.flags[i]; updateMarks(); }
    };
    if (fillEl) fillEl.input.focus();
  }

  async function askFinish() {
    const E = EX; if (!E || E.done) return;
    const n = E.qs.length, saved = E.saved.filter(x => x !== null).length, dirty = E.qs.filter((q, i) => isDirty(i) && normDraft(q, E.draft[i]) !== '').length, flagged = E.flags.filter(Boolean).length;
    const left = E.limit ? Math.max(0, Math.ceil((E.deadline - Date.now()) / 1000)) : Math.round((Date.now() - E.start) / 1000);
    const lines = ['Răspunsuri salvate: ' + saved + ' din ' + n, 'Fără răspuns: ' + (n - saved), (E.limit ? 'Timp rămas: ' : 'Timp scurs: ') + fmtTime(left)];
    if (dirty) lines.push('Atenție: ' + dirty + ' răspuns(uri) scris(e) dar NESALVAT(e). Nu se iau în calcul.');
    if (flagged) lines.push('Întrebări marcate: ' + flagged);
    const v = await modal('Predai testul?', lines.join('\n'), [{ label: 'Continui testul', value: false }, { label: 'Predă', value: true, primary: true }]);
    if (v && EX === E && !E.done) finishExam(false);
  }

  function finishExam(auto) {
    const E = EX; if (!E || E.done) return;
    E.done = true; stopTick();
    const used = auto ? E.limit : (E.limit ? Math.min(E.limit, Math.round((Date.now() - E.start) / 1000)) : Math.round((Date.now() - E.start) / 1000));
    const rows = E.qs.map((q, i) => { const g = E.saved[i]; const ok = g !== null && H.isCorrect(q, g); return { q, given: g, ok, answered: g !== null, flagged: E.flags[i] }; });
    const per = {}; rows.forEach(r => { const t = r.q.topic; per[t] = per[t] || { ok: 0, n: 0 }; per[t].n++; if (r.ok) per[t].ok++; });
    const score = rows.filter(r => r.ok).length;
    LAST = { cfg: E.cfg, rows, per, score, total: rows.length, secs: used, limit: E.limit, auto, ts: Date.now() };
    const hist = store.get('hku_p1_history', []);
    hist.unshift({ ts: LAST.ts, kind: E.cfg.kind, seed: E.cfg.seed, score, total: rows.length, secs: used, limit: E.limit, includeFixed: E.cfg.includeFixed, sprintMode: E.cfg.sprintMode, per });
    store.set('hku_p1_history', hist.slice(0, 60));
    EX = null;
    viewResults(LAST);
  }

  // ------------------------------------------------------------------ RESULTS
  function viewResults(R) {
    KEYS = {}; setTop({ meta: 'Rezultate' });
    const unans = R.rows.filter(r => !r.answered).length, wrong = R.rows.filter(r => r.answered && !r.ok).length;
    const sc = h('div', { class: 'score' },
      h('div', { class: 'card big' }, h('b', null, R.score + ' / ' + R.total), h('span', null, 'scor (' + pct(R.score, R.total) + '%)')),
      h('div', { class: 'card big' }, h('b', null, fmtTime(R.secs)), h('span', null, R.limit ? 'timp folosit din ' + fmtTime(R.limit) : 'timp folosit (fără cronometru)')),
      h('div', { class: 'card big' }, h('b', null, String(wrong)), h('span', null, 'greșite')),
      h('div', { class: 'card big' }, h('b', null, String(unans)), h('span', null, 'fără răspuns')));
    const topics = h('div', { class: 'card' }, h('h3', { text: 'Pe teme' }));
    Object.keys(R.per).sort((a, b) => (R.per[a].ok / R.per[a].n) - (R.per[b].ok / R.per[b].n)).forEach(t => {
      const p = R.per[t], v = pct(p.ok, p.n);
      const hasCh = H.CHEAT.some(s => s.id === t);
      topics.append(h('div', { class: 'tbar' }, h('span', null, H.topicRo(t), hasCh ? h('button', { class: 'lnk', type: 'button', title: 'Deschide secțiunea din cheat sheet', onclick: () => viewCheat({ open: t, back: () => viewResults(R) }) }, 'fișă') : null), h('div', { class: 'trk' }, h('div', { class: 'fl' + (v < 40 ? ' low' : v < 75 ? ' mid' : ''), style: 'width:' + v + '%' })), h('span', { text: p.ok + '/' + p.n })));
    });
    const list = h('div', { id: 'revlist' });
    let onlyWrong = false;
    const drawList = () => {
      list.textContent = '';
      R.rows.forEach((r, i) => {
        if (onlyWrong && r.ok) return;
        const q = r.q, cls = r.ok ? 'ok' : r.answered ? 'no' : 'na';
        const det = h('details', { class: 'rev ' + cls }, h('summary', null, h('span', { class: 'mk', text: r.ok ? '✓' : r.answered ? '✗' : '–' }),
          h('span', { class: 'sm', text: (i + 1) + '. ' + q.stem.replace(/\s+/g, ' ') }), badge(q), h('span', { class: 'tag', text: H.topicRo(q.topic) })));
        const rb = h('div', { class: 'rb' }, h('div', { class: 'stem', text: q.stem }));
        if (q.type === 'mc') rb.append(mcView(q, Array.isArray(r.given) ? r.given.slice() : [], { locked: true, reveal: true }));
        rb.append(h('dl', { class: 'ans' }, h('dt', { text: 'Răspunsul tău' }), h('dd', { text: givenText(q, r.given) }), h('dt', { text: correctLabel(q) }), h('dd', { text: q.canon }),
          h('dt', { text: 'Dificultate' }), h('dd', { text: stars(q.diff) + (r.flagged ? ' · marcată în test' : '') })), h('div', { class: 'sol', text: q.sol }));
        det.append(rb); list.append(det);
        if (!r.ok && !onlyWrong && false) det.open = true;
      });
      if (!list.children.length) list.append(h('p', { class: 'lead', text: 'Nicio întrebare greșită. Bravo!' }));
    };
    drawList();
    const f = R.cfg;
    show(h('h1', { text: f.kind === 'sim' ? 'Rezultate · simulare completă' : 'Rezultate · sprint de logică' }),
      R.auto ? h('div', { class: 'note' }, 'Timpul a expirat: testul a fost predat automat. Răspunsurile nesalvate nu au fost luate în calcul.') : null,
      sc, h('div', { style: 'height:14px' }), topics,
      h('div', { class: 'bar' }, h('button', { class: 'btn primary', type: 'button', onclick: () => startExam({ kind: f.kind, minutes: Math.round(R.limit / 60) || (f.kind === 'sim' ? 35 : 3), untimed: !R.limit, seed: 0, includeFixed: f.includeFixed, sprintMode: f.sprintMode }) }, 'Set nou'),
        h('button', { class: 'btn', type: 'button', onclick: () => startExam({ kind: f.kind, minutes: Math.round(R.limit / 60) || (f.kind === 'sim' ? 35 : 3), untimed: !R.limit, seed: f.seed, includeFixed: f.includeFixed, sprintMode: f.sprintMode }) }, 'Refă același set (#' + f.seed + ')'),
        h('button', { class: 'btn', type: 'button', onclick: viewHome }, 'Acasă')),
      h('h2', { text: 'Toate întrebările' }),
      h('div', { class: 'row', style: 'display:flex;gap:10px;align-items:center;margin-bottom:6px' },
        h('label', { class: 'hint' }, h('input', { type: 'checkbox', onchange: e => { onlyWrong = e.target.checked; drawList(); } }), ' doar cele greșite / fără răspuns'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => list.querySelectorAll('details').forEach(d => { d.open = true; }) }, 'Deschide toate'),
        h('button', { class: 'btn sm', type: 'button', onclick: () => list.querySelectorAll('details').forEach(d => { d.open = false; }) }, 'Închide toate')),
      list);
  }

  // ------------------------------------------------------------------ TOPIC PRACTICE
  function viewTopics() {
    KEYS = {}; setTop({ meta: 'Exersare pe teme' });
    const cnt = H.countBank();
    show(h('h1', { text: 'Exersare pe teme' }), h('p', { class: 'lead', text: 'Alege o temă. Fără cronometru, cu rezolvare după fiecare întrebare.' }),
      h('div', { class: 'grid c3' }, H.TOPICS.map(t => h('button', { class: 'card', type: 'button', style: 'text-align:left', onclick: () => viewPractice(t.id) }, h('h3', { text: t.ro }), h('p', { text: (cnt[t.id].gens + cnt[t.id].fixed) + ' tipuri de întrebări' + (cnt[t.id].fixed ? ' (' + cnt[t.id].fixed + ' fixe)' : '') })))));
  }
  function viewPractice(topic) {
    const P = { topic, diff: 'all', type: 'all', cat: 'all', rng: H.makeRng(H.newSeed()), recent: [], q: null, checked: false, stats: { ok: 0, n: 0 }, draft: null };
    const cats = Array.from(new Set(H.entries().filter(e => (e.fixed ? e.fixedItem.topic : e.spec.topic) === topic).map(e => (e.fixed ? e.fixedItem.cat : e.spec.cat)).filter(Boolean)));
    const catNames = { series: 'șiruri', kb: 'litere / tastatură', kin: 'rudenii', seat: 'așezări', liar: 'mincinoși', clock: 'ceas', calendar: 'calendar', work: 'ritm de lucru', gear: 'roți dințate', speed: 'viteză', box: 'cutii', puzzle: 'ghicitori', ratio: 'rapoarte', knight: 'calul de șah', count: 'numărare', dir: 'direcții', pigeon: 'cutia (Dirichlet)', figure: 'figuri', logic: 'silogisme' };
    const status = h('span', { class: 'hint' });
    const holder = h('div');
    const controls = h('div', { class: 'card row', style: 'display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:14px' },
      h('label', null, 'Dificultate ', h('select', { onchange: e => { P.diff = e.target.value; next(); } }, h('option', { value: 'all' }, 'toate'), h('option', { value: '1' }, '★ ușor'), h('option', { value: '2' }, '★★ mediu'), h('option', { value: '3' }, '★★★ greu (AMC)'))),
      h('label', null, 'Tip ', h('select', { onchange: e => { P.type = e.target.value; next(); } }, h('option', { value: 'all' }, 'oricare'), h('option', { value: 'mc' }, 'grilă'), h('option', { value: 'fill' }, 'completare'))),
      cats.length > 1 ? h('label', null, 'Categorie ', h('select', { onchange: e => { P.cat = e.target.value; next(); } }, h('option', { value: 'all' }, 'toate'), cats.map(c => h('option', { value: c }, catNames[c] || c)))) : null,
      h('span', { class: 'sp' }), status, H.CHEAT.some(s => s.id === topic) ? h('button', { class: 'btn sm', type: 'button', onclick: () => viewCheat({ open: topic, back: viewTopics }) }, 'Fișa temei') : null, h('button', { class: 'btn sm', type: 'button', onclick: viewTopics }, '‹ Teme'));
    setTop({ meta: H.topicRo(topic), noCheat: true });
    show(controls, holder);

    function next() {
      const q = H.pickTopicQuestion(topic, P.rng, { diff: P.diff, type: P.type, cat: P.cat, recent: P.recent });
      if (!q) { holder.textContent = ''; holder.append(h('div', { class: 'note', text: 'Nu există întrebări pentru filtrul ales. Schimbă dificultatea sau tipul.' })); KEYS = {}; return; }
      P.recent.push(q.gid); if (P.recent.length > 12) P.recent.shift();
      P.q = q; P.checked = false; P.draft = q.type === 'mc' ? [] : '';
      draw();
    }
    function check(giveUp) {
      if (P.checked) return;
      const q = P.q; P.checked = true; P.stats.n++;
      const empty = q.type === 'mc' ? !P.draft.length : !String(P.draft).trim();
      P.ok = !giveUp && !empty && H.isCorrect(q, P.draft);
      if (P.ok) P.stats.ok++;
      P.giveUp = giveUp || empty;
      draw();
    }
    function draw() {
      const q = P.q; holder.textContent = '';
      status.textContent = 'Corecte: ' + P.stats.ok + ' / ' + P.stats.n;
      const card = h('section', { class: 'card' }, h('div', { class: 'qhead' }, h('span', null, typeLabel(q) + ' · ' + stars(q.diff)), badge(q)), h('div', { class: 'stem', text: q.stem }));
      let mcEl = null, fillEl = null;
      if (q.type === 'mc') { mcEl = mcView(q, P.draft, { locked: P.checked, reveal: P.checked }); card.append(mcEl); }
      else { fillEl = fillView(q, P.draft, { locked: P.checked, onInput: v => { P.draft = v; }, onEnter: () => (P.checked ? next() : check(false)) }); card.append(fillEl); }
      if (P.checked) {
        card.append(h('div', { class: 'fb ' + (P.ok ? 'ok' : 'no') }, h('b', { text: P.ok ? '✓ Corect' : (P.giveUp ? 'Soluția' : '✗ Greșit') }),
          h('div', null, correctLabel(q) + ': ', h('b', { text: q.canon })), q.type === 'fill' && !P.ok && !P.giveUp ? h('div', { class: 'hint', text: 'Ai scris: ' + P.draft }) : null),
          h('div', { class: 'sol', text: q.sol }),
          h('div', { class: 'bar' }, h('span', { class: 'sp' }), h('button', { class: 'btn primary', type: 'button', id: 'nextbtn', onclick: next }, 'Următoarea ›')));
      } else {
        card.append(h('div', { class: 'bar' }, h('button', { class: 'btn primary', type: 'button', onclick: () => check(false) }, 'Verifică'), h('button', { class: 'btn', type: 'button', onclick: () => check(true) }, 'Nu știu — arată rezolvarea'), h('span', { class: 'sp' }), h('span', { class: 'hint', text: 'Enter = verifică / următoarea · A–D = variante' })));
      }
      holder.append(card);
      KEYS = { letter: k => { if (mcEl && !P.checked) mcEl.pick(k); }, enter: () => (P.checked ? next() : check(false)), left: null, right: null, flag: null };
      if (fillEl && !P.checked) fillEl.input.focus();
      if (P.checked) { const nb = $('#nextbtn'); if (nb) nb.focus(); }
    }
    next();
  }

  // ------------------------------------------------------------------ VOCABULARY
  function viewVocab(state) {
    KEYS = {}; stopTick(); setTop({ meta: 'Vocabular' });
    const S = state || { tab: 'cards', cat: 'all', dir: 'en', deck: null, i: 0, flip: false, quiz: null };
    const known = new Set(store.get('hku_vocab_known', []));
    const pool = () => H.VOCAB.filter(v => S.cat === 'all' || v.cat === S.cat);
    const shuffle = a => H.makeRng(H.newSeed()).shuffle(a.slice());
    const redraw = () => viewVocab(S);
    const catSel = h('select', { onchange: e => { S.cat = e.target.value; S.deck = null; S.quiz = null; redraw(); } }, h('option', { value: 'all' }, 'toate categoriile (' + H.VOCAB.length + ')'), H.VOCAB_CATS.map(c => h('option', { value: c }, c + ' (' + H.VOCAB.filter(v => v.cat === c).length + ')')));
    catSel.value = S.cat;
    const dirSel = h('select', { onchange: e => { S.dir = e.target.value; S.quiz = null; redraw(); } }, h('option', { value: 'en' }, 'engleză → română'), h('option', { value: 'ro' }, 'română → engleză'));
    dirSel.value = S.dir;
    const tabs = h('div', { class: 'tabs' }, h('button', { class: 'btn' + (S.tab === 'cards' ? ' on' : ''), type: 'button', onclick: () => { S.tab = 'cards'; redraw(); } }, 'Cartonașe'), h('button', { class: 'btn' + (S.tab === 'quiz' ? ' on' : ''), type: 'button', onclick: () => { S.tab = 'quiz'; S.quiz = null; redraw(); } }, 'Test rapid'),
      h('span', { class: 'sp', style: 'flex:1' }), h('label', { class: 'hint' }, catSel), h('label', { class: 'hint' }, dirSel));
    const body = h('div');
    const front = v => (S.dir === 'en' ? v.en : v.ro), back = v => (S.dir === 'en' ? v.ro : v.en);

    if (S.tab === 'cards') {
      if (!S.deck) { S.deck = shuffle(pool().filter(v => !known.has(v.en))); if (!S.deck.length) S.deck = shuffle(pool()); S.i = 0; S.flip = false; }
      const total = pool().length, kn = pool().filter(v => known.has(v.en)).length;
      if (S.i >= S.deck.length) {
        body.append(h('div', { class: 'card' }, h('h3', { text: 'Pachet terminat' }), h('p', { text: 'Știi ' + kn + ' din ' + total + ' termeni din această categorie.' }), h('div', { class: 'bar' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { S.deck = null; redraw(); } }, 'Reia (doar cele nesigure)'),
          h('button', { class: 'btn', type: 'button', onclick: () => { store.set('hku_vocab_known', Array.from(known).filter(x => !pool().some(v => v.en === x))); S.deck = null; redraw(); } }, 'Uită progresul categoriei'))));
      } else {
        const v = S.deck[S.i];
        const mark = ok => { if (ok) known.add(v.en); else known.delete(v.en); store.set('hku_vocab_known', Array.from(known)); if (!ok) S.deck.push(v); S.i++; S.flip = false; redraw(); };
        const flip = () => { S.flip = !S.flip; redraw(); };
        body.append(h('div', { class: 'card flash', role: 'button', tabindex: '0', onclick: flip, onkeydown: e => { if (e.key === 'Enter') flip(); } }, h('div', null, S.flip ? back(v) : front(v), h('small', { text: S.flip ? v.cat : 'apasă pentru a întoarce (Space)' }))),
          h('div', { class: 'bar' }, h('button', { class: 'btn', type: 'button', onclick: () => mark(false) }, '← Nu știu'), h('span', { class: 'sp' }), h('span', { class: 'hint', text: (S.i + 1) + ' / ' + S.deck.length + ' · știi ' + kn + '/' + total }), h('span', { class: 'sp' }), h('button', { class: 'btn primary', type: 'button', onclick: () => mark(true) }, 'Știu →')));
        KEYS = { space: flip, rightArrow: () => mark(true), leftArrow: () => mark(false) };
      }
    } else {
      if (!S.quiz) {
        const ps = pool(), qs = shuffle(ps).slice(0, Math.min(10, ps.length));
        S.quiz = { items: qs.map(v => { const wrongs = shuffle(ps.filter(x => x !== v && back(x) !== back(v))).slice(0, 3); const opts = shuffle([v].concat(wrongs)); return { v, opts, pick: null }; }), i: 0 };
      }
      const Q = S.quiz;
      if (Q.i >= Q.items.length) {
        const ok = Q.items.filter(x => x.pick === x.v).length;
        body.append(h('div', { class: 'card' }, h('h3', { text: 'Scor: ' + ok + ' / ' + Q.items.length }),
          Q.items.filter(x => x.pick !== x.v).length ? h('div', null, h('p', { text: 'De repetat:' }), h('ul', null, Q.items.filter(x => x.pick !== x.v).map(x => h('li', null, h('b', { text: x.v.en }), ' = ' + x.v.ro)))) : h('p', { text: 'Fără greșeli.' }),
          h('div', { class: 'bar' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { S.quiz = null; redraw(); } }, 'Alt test'))));
      } else {
        const it = Q.items[Q.i], answered = it.pick !== null;
        const opts = h('div', { class: 'opts' }, it.opts.map((o, k) => h('button', { type: 'button', class: 'opt' + (answered && o === it.v ? ' right' : '') + (answered && o === it.pick && o !== it.v ? ' wrong' : ''), onclick: () => { if (answered) return; it.pick = o; redraw(); } }, h('span', { class: 'ltr' }, LET[k]), h('span', { class: 'otx', text: back(o) }))));
        body.append(h('div', { class: 'card' }, h('div', { class: 'qhead' }, h('span', null, 'Întrebarea ' + (Q.i + 1) + ' / ' + Q.items.length)), h('div', { class: 'stem', text: front(it.v) }), opts,
          answered ? h('div', { class: 'bar' }, h('span', { class: 'sp' }), h('button', { class: 'btn primary', type: 'button', id: 'nextbtn', onclick: () => { Q.i++; redraw(); } }, Q.i === Q.items.length - 1 ? 'Vezi scorul' : 'Următoarea ›')) : null));
        KEYS = { letter: k => { if (!answered && it.opts[k]) { it.pick = it.opts[k]; redraw(); } }, enter: () => { if (answered) { Q.i++; redraw(); } } };
      }
    }
    show(h('h1', { text: 'Vocabular de matematică' }), tabs, body);
    const nb = $('#nextbtn'); if (nb) nb.focus();
  }

  // ------------------------------------------------------------------ CHEAT SHEET
  const CH = { open: new Set(['top']), q: '', secs: null };
  const SHORT = { top: '1 pagină', plan: 'Strategie', map: 'X → Y', read: 'Enunțul', alg: 'Algebră', wp: 'Probleme cu text', func: 'Funcții', ineq: 'Inegalități', seq: 'Șiruri', trig: 'Trigonometrie', ageo: 'Geom. analitică', plane: 'Geom. plană', solid: 'Geom. în spațiu', cplx: 'Complexe', comb: 'Combinatorică', prob: 'Probabilități', stat: 'Statistică', logic: 'Logică / IQ', traps: 'Capcane', quick: 'Calcul mintal', tables: 'Tabele', final: 'Verificare finală' };
  // so that a query typed on a plain keyboard finds the symbols used in the sheet
  const NORM = { '√': 'sqrt', 'π': 'pi', '²': '^2', '³': '^3', '⁴': '^4', '⁵': '^5', '⁶': '^6', '⁷': '^7', '⁸': '^8', '⁹': '^9', '⁰': '^0', '¹': '^1', 'ⁿ': '^n', 'ᵏ': '^k', 'ₙ': '_n', 'ₖ': '_k', 'ₘ': '_m', '₀': '_0', '₁': '_1', '₂': '_2', '₃': '_3', '−': '-', '×': '*', '·': '*', '≤': '<=', '≥': '>=', '≠': '!=', '∞': 'inf', '±': '+-', 'θ': 'theta', 'α': 'alpha', 'β': 'beta', 'φ': 'phi', 'σ': 'sigma', 'μ': 'mu', 'ω': 'omega', 'Σ': 'sum', 'Δ': 'delta', '∫': 'int', '⇒': '=>', '⇔': '<=>', '→': '->', '°': 'deg', '∈': 'in', '∪': 'union', '∩': 'inter', '′': "'", '’': "'" };
  const norm = s => String(s).replace(/[^\u0000-\u007f]/g, c => (c in NORM ? NORM[c] : c)).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  const SVGNS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs, text) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text !== undefined) e.textContent = text; return e; };

  function cheatCount() {
    let n = 0;
    H.CHEAT.forEach(S => S.blocks.forEach(b => { if (b[0] === 'f' || b[0] === 'ul' || b[0] === 'trap' || b[0] === 'tip' || b[0] === 'ex') n += b[1].length; else if (b[0] === 'tbl') n += b[2].length; else if (b[0] === 'p') n++; }));
    return n;
  }

  function unitCircleSvg() {
    const U = H.UNIT_CIRCLE, C = 280, R = 150;
    const svg = sv('svg', { viewBox: '0 0 560 560', class: 'uc', role: 'img', 'aria-label': 'Cercul trigonometric cu unghiurile remarcabile: grade, radiani și (cos, sin)' });
    svg.append(sv('line', { x1: 24, y1: C, x2: 536, y2: C, class: 'ax' }), sv('line', { x1: C, y1: 24, x2: C, y2: 536, class: 'ax' }), sv('circle', { cx: C, cy: C, r: R, class: 'ring' }));
    [['Q1: toate +', 1, -1], ['Q2: doar sin +', -1, -1], ['Q3: doar tan +', -1, 1], ['Q4: doar cos +', 1, 1]].forEach(q => {
      svg.append(sv('text', { x: C + q[1] * 12, y: C + q[2] * 26, 'text-anchor': q[1] > 0 ? 'start' : 'end', class: 'q' }, q[0]));
    });
    U.deg.forEach((d, i) => {
      const a = d * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
      svg.append(sv('line', { x1: C, y1: C, x2: C + R * ca, y2: C - R * sa, class: 'rad' }), sv('circle', { cx: C + R * ca, cy: C - R * sa, r: 4, class: 'dot' }));
      const lx = C + (R + 14) * ca, ly = C - (R + 14) * sa, anchor = ca > 0.2 ? 'start' : ca < -0.2 ? 'end' : 'middle';
      const o1 = sa > 0.9 ? -18 : sa < -0.9 ? 14 : -2, o2 = sa > 0.9 ? -4 : sa < -0.9 ? 28 : 12;
      svg.append(sv('text', { x: lx, y: ly + o1, 'text-anchor': anchor, class: 'lb' }, d + '° · ' + U.rad[i]), sv('text', { x: lx, y: ly + o2, 'text-anchor': anchor, class: 'lb lb2' }, '(' + U.cos[i] + ', ' + U.sin[i] + ')'));
    });
    return svg;
  }

  function chBlock(b) {
    const kind = b[0], units = [];
    const unit = (el, text) => { el._s = norm(H.mxFlat(text)); units.push(el); return el; };
    let el;
    if (kind === 'h') el = unit(h('h4', { class: 'ch', math: b[1] }), b[1]);
    else if (kind === 'p') el = unit(h('p', { class: 'cp', math: b[1] }), b[1]);
    else if (kind === 'f') el = h('dl', { class: 'cf' }, b[1].map(r => unit(h('div', { class: 'cr' }, h('dt', { math: r[0] }), h('dd', { math: r[1] })), r[0] + ' ' + r[1])));
    else if (kind === 'ul') el = h('ul', { class: 'cl' }, b[1].map(t => unit(h('li', { math: t }), t)));
    else if (kind === 'trap' || kind === 'tip') el = h('div', { class: 'cbox ' + kind }, h('b', { text: kind === 'trap' ? 'Capcane' : 'De reținut' }), h('ul', null, b[1].map(t => unit(h('li', { math: t }), t))));
    else if (kind === 'ex') el = h('div', { class: 'cbox ex' }, h('b', { text: 'Exemple' }), b[1].map(r => unit(h('div', { class: 'exr' }, h('span', { class: 'q', math: r[0] }), h('span', { class: 'ar', math: r[1] })), r[0] + ' ' + r[1])));
    else if (kind === 'tbl') el = h('div', { class: 'tw' }, h('table', { class: 'ct' }, h('thead', null, h('tr', null, b[1].map(x => h('th', { math: x })))), h('tbody', null, b[2].map(r => unit(h('tr', null, r.map(c => h('td', { math: c }))), r.join(' '))))));
    else if (kind === 'svg') { el = h('div', { class: 'ucw' }, unitCircleSvg()); el._s = norm('cercul trigonometric unit circle grade radiani cos sin cadrane'); units.push(el); }
    else el = h('div');
    return { el, units, head: kind === 'h' };
  }

  function viewCheat(opts) {
    opts = opts || {};
    KEYS = {}; stopTick(); setTop({ meta: 'Cheat sheet', noCheat: true });
    if (opts.open) { if (!opts.only) CH.open.add(opts.open); CH.q = ''; }
    const list = opts.only ? H.CHEAT.filter(s => s.id === opts.only) : H.CHEAT;
    const secs = list.map(S => {
      const blocks = S.blocks.map(chBlock);
      const nUnits = blocks.reduce((a, B) => a + (B.head ? 0 : B.units.length), 0);
      const sum = h('summary', null, h('span', { class: 'ct-t', text: S.title }), h('span', { class: 'ct-n', text: nUnits + ' fișe' }));
      const nQ = theoryList().filter(t => t.sec === S.id).length;
      const body = h('div', { class: 'cbody' }, S.sub ? h('p', { class: 'csub', text: S.sub }) : null, blocks.map(B => B.el),
        nQ ? h('div', { class: 'row noprint', style: 'margin-top:12px' }, h('button', { class: 'btn sm', type: 'button', onclick: () => startTheory({ secs: [S.id], size: 20, ordered: true, review: false, back: () => viewCheat({ open: S.id, back: opts.back }) }) }, 'Testează-te la această secțiune (' + nQ + ' întrebări)')) : null);
      const el = h('details', { class: 'cs', id: 'cs-' + S.id }, sum, body);
      el.open = CH.open.has(S.id) || !!opts.only;
      sum.addEventListener('click', () => { if (!CH.q) setTimeout(() => { if (el.open) CH.open.add(S.id); else CH.open.delete(S.id); }, 0); });
      return { id: S.id, el, blocks };
    });
    CH.secs = secs;
    const status = h('span', { class: 'hint' });
    const inp = h('input', { type: 'search', class: 'cq', placeholder: 'Caută: tangent, √, log, cos 2α, Vieta, ceas, dispersie…', 'aria-label': 'Caută în cheat sheet', autocomplete: 'off', spellcheck: 'false' });
    inp.value = CH.q;
    function filter() {
      CH.q = inp.value;
      const toks = norm(CH.q).split(' ').filter(Boolean); let total = 0, nsec = 0;
      secs.forEach(S => {
        let n = 0;
        S.blocks.forEach(B => {
          let vis = 0;
          B.units.forEach(u => { const m = !toks.length || toks.every(t => u._s.includes(t)); u.hidden = !m; if (m) vis++; });
          B.el.hidden = toks.length > 0 && !vis;
          if (!B.head && toks.length) n += vis;
        });
        S.el.hidden = toks.length > 0 && n === 0;
        if (toks.length) { S.el.open = n > 0; if (n > 0) nsec++; total += n; } else S.el.open = CH.open.has(S.id) || !!opts.only;
      });
      status.textContent = toks.length ? (total ? total + (total === 1 ? ' rezultat în ' : ' rezultate în ') + nsec + (nsec === 1 ? ' secțiune' : ' secțiuni') : 'Nimic găsit. Încearcă un singur cuvânt sau simbolul (de ex. sqrt, pi, log).') : '';
    }
    inp.addEventListener('input', filter);
    const go = id => { const S = secs.find(x => x.id === id); if (!S) return; inp.value = ''; filter(); CH.open.add(id); S.el.open = true; S.el.scrollIntoView({ block: 'start', behavior: 'smooth' }); };
    const chips = h('div', { class: 'chips' }, list.map(S => h('button', { class: 'chip', type: 'button', onclick: () => go(S.id) }, SHORT[S.id] || S.title)));
    const setAll = v => { inp.value = ''; filter(); secs.forEach(S => { S.el.open = v; if (v) CH.open.add(S.id); else CH.open.delete(S.id); }); };
    const tools = h('div', { class: 'ctool' }, h('div', { class: 'row' }, inp,
      h('button', { class: 'btn sm', type: 'button', onclick: () => setAll(true) }, 'Deschide tot'), h('button', { class: 'btn sm', type: 'button', onclick: () => setAll(false) }, 'Închide tot'),
      h('button', { class: 'btn sm', type: 'button', onclick: () => window.print() }, 'Tipărește'), theoryList().length ? h('button', { class: 'btn sm', type: 'button', onclick: () => viewTheory({ back: () => viewCheat(opts) }) }, 'Quiz teorie') : null, opts.back ? h('button', { class: 'btn sm', type: 'button', onclick: opts.back }, '‹ Înapoi') : null, status));
    show(h('h1', { text: opts.only ? 'Cheat sheet · ' + (SHORT[opts.only] || '') : 'Cheat sheet · Part 1' }),
      h('p', { class: 'lead', text: 'Matematică și raționament, nivel de liceu, în ordinea utilității. Formulele sunt scrise ca în enunțurile în engleză. Cu căutare (merge și cu „sqrt”, „pi”, „^2”), tipărire și deschidere direct la tema ta.' }),
      opts.only ? h('div', { class: 'row', style: 'margin-bottom:10px' }, h('button', { class: 'btn', type: 'button', onclick: () => viewCheat({ back: opts.back }) }, 'Arată tot cheat sheet-ul')) : null,
      tools, chips, secs.map(S => S.el),
      h('p', { class: 'foot' }, 'Formulele acoperă nivelul de liceu și AMC 10. Nu le citi doar: verifică-le pe exerciții (simulare, sprint, teme).'));
    filter();
    if (opts.open) { const S = secs.find(x => x.id === opts.open); if (S) setTimeout(() => S.el.scrollIntoView({ block: 'start' }), 0); }
  }
  window.addEventListener('beforeprint', () => { if (CH.secs) CH.secs.forEach(S => { S.was = S.el.open; if (!S.el.hidden) S.el.open = true; }); });
  window.addEventListener('afterprint', () => { if (CH.secs) CH.secs.forEach(S => { if (S.was !== undefined) S.el.open = S.was; }); });

  // ------------------------------------------------------------------ THEORY QUIZ (what the cheat sheet says; mastery by repetition)
  // A question is retired after GOAL correct answers in a row, each in a different session; a wrong answer sends it back to 0.
  // Each question carries a fixed id (quiz-*.js, 6th argument of add) so rewording a question never resets saved progress.
  const GOAL = 3, TKEY = 'hku_p1_theory';
  const TSEL = { sel: null, size: 20, ordered: false, review: false };
  const hashStr = s => { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return (x >>> 0).toString(36); };
  let TQL = null;
  const theoryList = () => TQL || (TQL = (H.THEORY || []).map(t => ({ id: t.id || (t.sec + ':' + hashStr(H.mxFlat(t.q))), sec: t.sec, q: t.q, opts: t.opts, multi: Array.isArray(t.ans), correct: Array.isArray(t.ans) ? t.ans.slice() : [t.ans], why: t.why })));
  const theorySecs = () => H.CHEAT.map(s => s.id).filter(id => theoryList().some(q => q.sec === id));
  const loadProg = () => { const p = store.get(TKEY, null); return p && p.q ? p : { q: {}, n: 0 }; };
  const saveProg = p => store.set(TKEY, p);
  const rec = (P, id) => P.q[id] || null;
  function tStats(P, secs) {
    const o = { n: 0, mastered: 0, learning: 0, redo: 0, fresh: 0, pts: 0 };
    theoryList().forEach(q => {
      if (secs && !secs.includes(q.sec)) return;
      const r = rec(P, q.id); o.n++;
      if (!r) o.fresh++; else if (r.s >= GOAL) o.mastered++; else if (r.s > 0) o.learning++; else o.redo++;
      o.pts += r ? Math.min(r.s, GOAL) : 0;
    });
    o.pct = o.n ? Math.floor(100 * o.pts / (GOAL * o.n)) : 0;
    return o;
  }
  const pbar = st => h('div', { class: 'pbar', role: 'img', 'aria-label': st.pct + '% învățat', title: st.mastered + ' stăpânite · ' + st.learning + ' în învățare · ' + st.redo + ' de reluat · ' + st.fresh + ' noi' },
    h('i', { class: 'm', style: 'width:' + (st.n ? 100 * st.mastered / st.n : 0) + '%' }), h('i', { class: 'l', style: 'width:' + (st.n ? 100 * st.learning / st.n : 0) + '%' }), h('i', { class: 'r', style: 'width:' + (st.n ? 100 * st.redo / st.n : 0) + '%' }));

  function pickTheory(P, cfg) {
    const rng = H.makeRng(H.newSeed()), sh = a => rng.shuffle(a);
    const order = new Map(theoryList().map((q, i) => [q.id, i]));
    const S = q => { const r = rec(P, q.id); return r ? r.s : -1; };
    let list = theoryList().filter(q => cfg.secs.includes(q.sec));
    if (cfg.redoOnly) list = list.filter(q => S(q) === 0); else if (!cfg.review) list = list.filter(q => S(q) < GOAL);
    const review = sh(list.filter(q => S(q) === 0)).concat(sh(list.filter(q => S(q) > 0 && S(q) < GOAL)));
    const fresh = list.filter(q => S(q) < 0), done = sh(list.filter(q => S(q) >= GOAL));
    const pick = [], seen = new Set();
    const take = (arr, n) => { for (const q of arr) { if (pick.length >= n) break; if (!seen.has(q.id)) { seen.add(q.id); pick.push(q); } } };
    take(review, Math.ceil(cfg.size * 0.6));
    take(cfg.ordered ? fresh : sh(fresh), cfg.size);
    take(review, cfg.size);
    take(done, cfg.size);
    return cfg.ordered ? pick.sort((a, b) => order.get(a.id) - order.get(b.id)) : sh(pick);
  }
  function tItem(S, q, retry) {
    const perm = S.rng.shuffle(q.opts.map((_, i) => i));
    return { q, retry: !!retry, perm, dq: { options: perm.map(i => q.opts[i]), correct: q.correct.map(c => perm.indexOf(c)).sort((a, b) => a - b), multi: q.multi }, sel: [], done: false, ok: null };
  }
  function startTheory(cfg) {
    const P = loadProg(), qs = pickTheory(P, cfg);
    if (!qs.length) { modal('Nimic de exersat aici', cfg.redoOnly ? 'Nu ai nicio întrebare „de reluat” în secțiunile alese.' : 'Ai stăpânit toate întrebările din secțiunile alese. Bifează „recapitulare” ca să le primești din nou.', [{ label: 'OK', value: true, primary: true }]); return; }
    const S = { cfg, rng: H.makeRng(H.newSeed()), items: [], i: 0, answered: 0, correct: 0, newMastered: 0, wrong: [], before: tStats(P).pct };
    S.items = qs.map(q => tItem(S, q, false));
    viewTheoryRun(S);
  }

  function viewTheory(opts) {
    opts = opts || {};
    KEYS = {}; stopTick(); setTop({ meta: 'Teorie · quiz' });
    const back = opts.back || viewHome;
    if (!theoryList().length) { show(h('h1', { text: 'Teorie · cheat sheet quiz' }), h('p', { class: 'lead', text: 'Banca de întrebări nu s-a încărcat.' }), h('button', { class: 'btn', type: 'button', onclick: back }, '‹ Înapoi')); return; }
    const P = loadProg(), all = tStats(P), secs = theorySecs();
    if (!TSEL.sel) TSEL.sel = new Set(secs);
    const sizeSel = h('select', { 'aria-label': 'Întrebări într-o sesiune', onchange: e => { TSEL.size = parseInt(e.target.value, 10); } }, [10, 20, 30, 50].map(n => h('option', { value: n }, n + ' întrebări')));
    sizeSel.value = String(TSEL.size);
    const ordChk = h('input', { type: 'checkbox', onchange: e => { TSEL.ordered = e.target.checked; } }); ordChk.checked = TSEL.ordered;
    const revChk = h('input', { type: 'checkbox', onchange: e => { TSEL.review = e.target.checked; refresh(); } }); revChk.checked = TSEL.review;
    const go = h('button', { class: 'btn primary', type: 'button' });
    const redoBtn = h('button', { class: 'btn', type: 'button' });
    const cfg = extra => Object.assign({ secs: Array.from(TSEL.sel), size: TSEL.size, ordered: TSEL.ordered, review: TSEL.review, back }, extra || {});
    go.onclick = () => startTheory(cfg());
    redoBtn.onclick = () => startTheory(cfg({ redoOnly: true }));
    function refresh() {
      const sel = Array.from(TSEL.sel), st = tStats(P, sel);
      const avail = TSEL.review ? st.n : st.n - st.mastered;
      go.textContent = (all.mastered + all.learning + all.redo ? 'Continuă' : 'Începe') + ' · ' + Math.min(TSEL.size, avail) + ' întrebări';
      go.disabled = !sel.length || avail === 0;
      redoBtn.textContent = 'Doar cele de reluat (' + st.redo + ')'; redoBtn.disabled = !st.redo;
      note.textContent = !sel.length ? 'Alege cel puțin o secțiune.' : avail === 0 ? 'Ai stăpânit tot din secțiunile alese. Bifează „recapitulare” ca să le primești din nou.' : '';
    }
    const note = h('div', { class: 'hint' });
    const rows = secs.map(id => {
      const st = tStats(P, [id]), box = h('input', { type: 'checkbox', 'aria-label': 'Include secțiunea', onchange: e => { if (e.target.checked) TSEL.sel.add(id); else TSEL.sel.delete(id); refresh(); } });
      box.checked = TSEL.sel.has(id);
      return h('tr', null, h('td', null, h('label', { class: 'tcheck' }, box, h('span', { text: SHORT[id] || id }))), h('td', { class: 'bc' }, pbar(st)), h('td', { class: 'tn', text: st.pct + '%' }), h('td', { class: 'tn', text: st.mastered + '/' + st.n }),
        h('td', null, h('button', { class: 'btn sm', type: 'button', title: 'Deschide fișa', onclick: () => viewCheat({ open: id, back: () => viewTheory(opts) }) }, 'Fișa')));
    });
    const allBox = h('input', { type: 'checkbox', 'aria-label': 'Toate secțiunile', onchange: e => { TSEL.sel = e.target.checked ? new Set(secs) : new Set(); $('#tsecs').querySelectorAll('tbody input').forEach(b => { b.checked = e.target.checked; }); refresh(); } });
    allBox.checked = TSEL.sel.size === secs.length;
    const table = h('table', { class: 'table tsec', id: 'tsecs' }, h('thead', null, h('tr', null, h('th', null, h('label', { class: 'tcheck' }, allBox, h('span', { text: 'Secțiune' }))), h('th', { class: 'bc', text: 'Progres' }), h('th', { text: 'Învățat' }), h('th', { text: 'Stăpânite' }), h('th'))), h('tbody', null, rows));
    const ESS = ['traps', 'quick', 'tables', 'read'].filter(id => secs.indexOf(id) >= 0);
    const setSel = ids => { TSEL.sel = new Set(ids); const tb = $('#tsecs').querySelectorAll('tbody tr'); secs.forEach((id, i) => { tb[i].querySelector('input').checked = TSEL.sel.has(id); }); allBox.checked = TSEL.sel.size === secs.length; refresh(); };
    const essN = tStats(P, ESS).n;
    const presets = h('div', { class: 'row', style: 'margin:6px 0 10px' }, h('button', { class: 'btn sm', type: 'button', onclick: () => setSel(ESS), title: 'Capcane, formule rapide, tabele, formulări în engleză' }, 'Esențial rapid (' + essN + ')'), h('button', { class: 'btn sm', type: 'button', onclick: () => setSel(secs) }, 'Toate secțiunile'));
    const reset = async () => { if (await modal('Ștergi progresul la teorie?', 'Toate întrebările revin la „noi”. Nu se poate anula.', [{ label: 'Anulează', value: false }, { label: 'Șterge progresul', value: true, danger: true }])) { saveProg({ q: {}, n: 0 }); viewTheory(opts); } };
    show(h('h1', { text: 'Teorie · cheat sheet quiz' }),
      h('p', { class: 'lead', text: 'Doar teorie, fără aplicații numerice: formule, condiții, definiții, proprietăți, capcane, ce metodă aplici când. Nu calculezi nimic, doar verifici ce știi. Fiecare întrebare iese din rotație după ' + GOAL + ' răspunsuri corecte la rând, date în sesiuni diferite; o greșeală o readuce la început. Contează a treia reușită, nu prima.' }),
      h('div', { class: 'card hl tbig' }, h('div', { class: 'tpct' }, h('b', { text: all.pct + '%' }), h('span', { text: 'învățat' })),
        h('div', { class: 'tmain' }, pbar(all), h('div', { class: 'hint', style: 'margin-top:6px', text: all.mastered + ' stăpânite · ' + all.learning + ' în învățare · ' + all.redo + ' de reluat · ' + all.fresh + ' noi, din ' + all.n + ' de întrebări' }),
          h('div', { class: 'legend' }, h('span', { class: 'm' }, 'stăpânite'), h('span', { class: 'l' }, 'în învățare (1–' + (GOAL - 1) + ' corecte)'), h('span', { class: 'r' }, 'de reluat (ultima greșită)')))),
      h('div', { class: 'card', style: 'margin-top:14px' }, h('h3', { text: 'Pornește o sesiune' }),
        h('div', { class: 'row' }, h('label', null, 'Mărime ', sizeSel), h('label', null, ordChk, 'în ordinea fișei (altfel amestecat)'), h('label', null, revChk, 'recapitulare (include și cele stăpânite)')),
        h('div', { class: 'row' }, go, redoBtn, h('span', { class: 'sp', style: 'flex:1' }), h('button', { class: 'btn', type: 'button', onclick: back }, '‹ Înapoi')), note),
      h('div', { class: 'card', style: 'margin-top:14px' }, h('h3', { text: 'Pe secțiuni' }), h('p', { text: 'Bifează secțiunile din care vrei întrebări. „Fișa” deschide partea corespunzătoare din cheat sheet. „Esențial rapid” = capcane, formule rapide, tabele și formulări în engleză, adică partea cea mai compactă.' }), presets, table),
      h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn sm danger', type: 'button', onclick: reset }, 'Șterge progresul la teorie')),
      h('p', { class: 'foot' }, 'Progresul se păstrează doar în acest browser.'));
    refresh();
  }

  function viewTheoryRun(S) {
    stopTick(); KEYS = {}; setTop({ meta: 'Teorie · sesiune', noCheat: true });
    if (S.i >= S.items.length) return viewTheoryDone(S);
    const it = S.items[S.i], q = it.q, last = S.i === S.items.length - 1;
    function answer() {
      if (it.done || !it.sel.length) return;
      const ok = it.sel.length === it.dq.correct.length && it.sel.every(v => it.dq.correct.includes(v));
      it.done = true; it.ok = ok;
      if (!it.retry) {
        const P = loadProg(), r = P.q[q.id] || (P.q[q.id] = { s: 0, c: 0, w: 0, t: 0 });
        it.was = r.s; r.t = Date.now();
        if (ok) { r.s = Math.min(r.s + 1, 9); r.c++; if (it.was < GOAL && r.s >= GOAL) S.newMastered++; } else { r.s = 0; r.w++; }
        it.now = r.s; S.answered++;
        if (ok) S.correct++; else { S.wrong.push(it); S.items.splice(Math.min(S.items.length, S.i + 4), 0, tItem(S, q, true)); }
        saveProg(P);
      }
      viewTheoryRun(S);
    }
    const next = () => { S.i++; viewTheoryRun(S); };
    const checkBtn = h('button', { class: 'btn primary', type: 'button', onclick: answer }, 'Verifică (V)');
    const sync = () => { checkBtn.disabled = !it.sel.length; };
    const wrap = mcView(it.dq, it.sel, { math: true, reveal: it.done, locked: it.done, onChange: () => { if (!it.dq.multi) answer(); else sync(); } });
    let fb = null;
    if (it.done) {
      const stat = it.retry ? (it.ok ? 'Corect. Recapitulare: nu se numără în progres.' : 'Greșit din nou. Recapitulare: nu se numără în progres.')
        : it.ok ? (it.now >= GOAL ? (it.was >= GOAL ? 'Recapitulare reușită.' : 'Stăpânită: iese din rotație.') : 'Corect de ' + it.now + ' / ' + GOAL + ' ori. Mai trebuie ' + (GOAL - it.now) + ' în sesiuni viitoare.')
          : 'Greșit: revine la 0 și o mai primești o dată în această sesiune.';
      fb = h('div', { class: 'fb ' + (it.ok ? 'ok' : 'no') }, h('b', { text: it.ok ? 'Corect ✓' : 'Greșit ✗' }), h('div', { class: 'hint', text: stat }), h('div', { class: 'why', math: q.why }));
    }
    const tags = [h('span', { class: 'tag', text: SHORT[q.sec] || q.sec }), h('span', { class: 'tag', text: q.multi ? 'mai multe răspunsuri' : 'un singur răspuns' }), it.retry ? h('span', { class: 'tag real', text: 'recapitulare' }) : null];
    const bar = h('div', { class: 'bar' },
      h('button', { class: 'btn sm', type: 'button', onclick: async () => { if (!S.answered || await modal('Termini sesiunea?', 'Progresul de până acum e salvat.', [{ label: 'Continui', value: false }, { label: 'Termină', value: true, primary: true }])) viewTheoryDone(S); } }, 'Termină'),
      it.done ? h('button', { class: 'btn sm', type: 'button', onclick: () => viewCheat({ open: q.sec, back: () => viewTheoryRun(S) }) }, 'Fișa: ' + (SHORT[q.sec] || q.sec)) : null,
      h('span', { class: 'sp' }),
      it.done ? h('button', { class: 'btn primary', type: 'button', id: 'nextbtn', onclick: next }, last ? 'Vezi rezultatul' : 'Următoarea ›') : (it.dq.multi ? checkBtn : h('span', { class: 'hint', text: 'Alege un răspuns (A–' + LET[it.dq.options.length - 1] + ').' })));
    show(h('div', { class: 'card' }, h('div', { class: 'qhead' }, h('span', null, 'Întrebarea ' + (S.i + 1) + ' / ' + S.items.length), h('span', { class: 'tags' }, tags), h('span', { text: S.correct + ' / ' + S.answered + ' corecte' })),
      h('div', { class: 'pbar thin', role: 'img', 'aria-label': 'Progres în sesiune' }, h('i', { class: 'l', style: 'width:' + (100 * S.i / S.items.length) + '%' })),
      h('div', { class: 'stem', math: q.q }), wrap, fb, bar));
    if (!it.done && it.dq.multi) sync();
    KEYS = {
      letter: k => { if (!it.done) wrap.pick(k); },
      check: () => { if (!it.done && it.dq.multi) answer(); },
      enter: () => { if (it.done) next(); else if (it.dq.multi) answer(); }
    };
    const nb = $('#nextbtn'); if (nb) nb.focus();
  }

  function viewTheoryDone(S) {
    KEYS = {}; stopTick(); setTop({ meta: 'Teorie · rezultat', noCheat: true });
    const P = loadProg(), now = tStats(P);
    const shown = (it) => it.q.correct.map(c => it.q.opts[c]).join('  ·  ');
    show(h('h1', { text: 'Sesiune terminată' }),
      h('div', { class: 'card hl tbig' }, h('div', { class: 'tpct' }, h('b', { text: S.answered ? pct(S.correct, S.answered) + '%' : '—' }), h('span', { text: 'corecte' })),
        h('div', { class: 'tmain' }, h('p', { style: 'margin:0 0 6px', text: S.answered ? S.correct + ' din ' + S.answered + ' corecte la prima încercare.' : 'Nicio întrebare răspunsă.' }),
          S.newMastered ? h('p', { style: 'margin:0 0 6px', text: '★ ' + S.newMastered + (S.newMastered === 1 ? ' întrebare stăpânită acum' : ' întrebări stăpânite acum') + ' (ies din rotație).' }) : null,
          h('p', { style: 'margin:0 0 6px', text: 'Progres total la teorie: ' + S.before + '% → ' + now.pct + '%' }), pbar(now),
          h('div', { class: 'hint', style: 'margin-top:6px', text: now.mastered + ' stăpânite · ' + now.learning + ' în învățare · ' + now.redo + ' de reluat · ' + now.fresh + ' noi' }))),
      S.wrong.length ? h('div', { class: 'card', style: 'margin-top:14px' }, h('h3', { text: 'De reținut (greșite acum)' }),
        S.wrong.map(it => h('div', { class: 'wr' }, h('div', { class: 'wq', math: it.q.q }), h('div', { class: 'wa' }, h('b', { text: 'Corect: ' }), h('span', { math: shown(it) })), h('div', { class: 'hint', math: it.q.why })))) : null,
      h('div', { class: 'row', style: 'margin-top:14px' }, h('button', { class: 'btn primary', type: 'button', onclick: () => startTheory(S.cfg) }, 'Altă sesiune'), h('button', { class: 'btn', type: 'button', onclick: () => viewTheory({ back: S.cfg.back }) }, 'Panoul de progres'), h('button', { class: 'btn', type: 'button', onclick: viewHome }, 'Acasă')));
  }

  // ------------------------------------------------------------------ global keyboard + tab-leave detection
  document.addEventListener('keydown', e => {
    if (modalOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT');
    if (typing) return;
    const k = e.key;
    if (/^[a-eA-E]$/.test(k) && KEYS.letter) { e.preventDefault(); KEYS.letter(k.toUpperCase().charCodeAt(0) - 65); }
    else if (k === 'Enter' && KEYS.enter && !(t && t.tagName === 'BUTTON')) { e.preventDefault(); KEYS.enter(); }
    else if ((k === 'v' || k === 'V') && KEYS.check) { e.preventDefault(); KEYS.check(); }
    else if ((k === 'f' || k === 'F') && KEYS.flag) { e.preventDefault(); KEYS.flag(); }
    else if (k === 'ArrowRight') { if (KEYS.rightArrow) { e.preventDefault(); KEYS.rightArrow(); } else if (KEYS.right) { e.preventDefault(); KEYS.right(); } }
    else if (k === 'ArrowLeft') { if (KEYS.leftArrow) { e.preventDefault(); KEYS.leftArrow(); } else if (KEYS.left) { e.preventDefault(); KEYS.left(); } }
    else if (k === ' ' && KEYS.space && !(t && t.tagName === 'BUTTON')) { e.preventDefault(); KEYS.space(); }
  });

  // ------------------------------------------------------------------ boot
  document.body.append(top, main);
  viewHome();
})();
