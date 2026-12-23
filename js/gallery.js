(() => {
  const works = [...(window.ART_EXHIBITS || [])]
    .map(w => ({ ...w, path: w.id + '/' }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const $ = id => document.getElementById(id);

  // ── Language. One rule for the whole site and every piece in it:
  // ?lang= first, then the visitor's saved choice ('aig-lang'), then the browser.
  // Pieces are opened with ?lang=, and told of a change with postMessage({ type: 'aig-lang', lang }).
  const aigLang = () => {
    const q = new URLSearchParams(location.search).get('lang'); if (q === 'lt' || q === 'en') return q;
    try { const s = localStorage.getItem('aig-lang'); if (s === 'lt' || s === 'en') return s; } catch {}
    return (navigator.languages || [navigator.language]).some(l => /^lt\b/i.test(l)) ? 'lt' : 'en';
  };
  let lang = aigLang();
  const WORDS = {
    en: {
      home: 'Art Is Gold, home', rooms: 'Rooms', about: 'About', stage: 'Current artwork', aboutPiece: 'About this piece',
      full: 'Fullscreen', allRooms: 'All rooms', close: 'Close', materials: 'Materials', interact: 'Interact', source: 'Source',
      openAlone: 'Open alone ↗', manifesto: 'One coded artwork a&nbsp;month. Each one a&nbsp;room, open&nbsp;forever.',
      no: 'No.', soon: 'Coming soon', untitled: 'Untitled', since: m => `since ${m}`, next: (d, h, m) => `Next room in ${d}d ${h}h ${m}m`,
      cd: (d, h) => `${d}d ${h}h`, lines: (n, kb) => `${n} lines · ${kb} KB`, single: 'single HTML file',
      months: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      desc: 'A gallery of coded art. One new piece every month, each one a living, interactive web page.',
      langLabel: 'Language: English. Perjungti į lietuvių',
    },
    lt: {
      home: 'Art Is Gold, pradžia', rooms: 'Kambariai', about: 'Apie', stage: 'Dabartinis kūrinys', aboutPiece: 'Apie šį kūrinį',
      full: 'Visas ekranas', allRooms: 'Visi kambariai', close: 'Uždaryti', materials: 'Medžiagos', interact: 'Kaip sąveikauti', source: 'Kodas',
      openAlone: 'Atverti atskirai ↗', manifesto: 'Vienas užprogramuotas meno kūrinys per&nbsp;mėnesį. Kiekvienas&nbsp;– kambarys, atviras&nbsp;visada.',
      no: 'Nr.', soon: 'Netrukus', untitled: 'Be pavadinimo', since: m => `nuo ${m}`, next: (d, h, m) => `Kitas kambarys po ${d} d. ${h} val. ${m} min.`,
      cd: (d, h) => `${d} d. ${h} val.`, lines: (n, kb) => `${n} eil. · ${kb.replace('.', ',')} KB`, single: 'vienas HTML failas',
      months: ['Sausis','Vasaris','Kovas','Balandis','Gegužė','Birželis','Liepa','Rugpjūtis','Rugsėjis','Spalis','Lapkritis','Gruodis'],
      desc: 'Užprogramuoto meno galerija. Kas mėnesį – naujas kūrinys, gyvas interaktyvus tinklalapis.',
      langLabel: 'Kalba: lietuvių. Switch to English',
    },
  };
  const tr = () => WORDS[lang];
  const L = v => (v && typeof v === 'object' ? (v[lang] ?? v.en ?? v.lt ?? '') : (v || ''));   // a text pair, or a plain string
  const withLang = path => `${path}?lang=${lang}`;
  const fmtMonth = id => { const [y, m] = id.slice(0, 7).split('-'); return lang === 'lt' ? `${y} ${tr().months[+m - 1]}` : `${tr().months[+m - 1]} ${y}`; };
  const pad3 = n => String(n).padStart(3, '0');
  const stage = $('stage');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Pick the piece: #YYYY-MM in the URL, otherwise the featured one, otherwise the newest ──
  function current() {
    const id = location.hash.slice(1);
    return works.find(w => w.id === id) || works.find(w => w.featured) || works[works.length - 1];
  }

  // Read the artwork's own source and report its size: the piece is its code.
  async function measure(work) {
    try {
      const res = await fetch(work.path + 'index.html', { cache: 'no-store' });
      if (!res.ok) throw 0;
      const text = await res.text();
      const kb = (new Blob([text]).size / 1024).toFixed(1);
      return tr().lines(text.split('\n').length, kb);
    } catch { return tr().single; } // e.g. opened from disk
  }

  let shown = null;
  async function show(work, animate, force) {
    if (!work) { $('cap-title').textContent = tr().soon; return; }
    if (shown === work.id && !force) return;
    const iframe = $('piece');
    const swap = () => {
      if (!force) iframe.src = withLang(work.path);
      iframe.title = L(work.title);
      $('cap-no').textContent = pad3(work.no);
      $('cap-title').textContent = L(work.title);
    };
    if (animate && shown && !reduce && !force) {
      const c = document.querySelector('.curtain');
      c.classList.remove('run'); void c.offsetWidth; c.classList.add('run');
      setTimeout(swap, 500);                         // change rooms behind the gold leaf
    } else swap();
    shown = work.id;
    $('p-no').textContent = `${tr().no} ${pad3(work.no)}`;
    $('p-month').textContent = fmtMonth(work.month);
    $('p-title').textContent = L(work.title);
    $('p-subtitle').textContent = L(work.subtitle);
    $('p-statement').textContent = L(work.statement);
    $('p-medium').textContent = L(work.materials);
    $('p-interaction').textContent = L(work.interaction);
    $('btn-open').href = withLang(work.path);
    document.title = `${L(work.title)} · Art Is Gold`;
    document.querySelectorAll('[data-id]').forEach(el => el.classList.toggle('on', el.dataset.id === work.id));
    $('p-source').textContent = '…';
    $('p-source').textContent = await measure(work);
  }

  // ── The wall of rooms: newest first, plus the empty room for next month ──
  function nextDrop() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }

  function buildWall() {
    const next = nextDrop();
    const nextId = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
    const items = [];
    for (const w of [...works].reverse()) {
      items.push(`
        <li class="room" data-id="${w.id}">
          <a href="#${w.id}" aria-label="${L(w.title)}, ${tr().no} ${pad3(w.no)}">
            <div class="view" data-src="${withLang(w.path)}"><span class="room-no" aria-hidden="true">${pad3(w.no)}</span></div>
            <div class="room-name"><strong>${L(w.title)}</strong><span class="mono">${fmtMonth(w.month)}</span></div>
          </a>
        </li>`);
    }
    if (!works.some(w => w.month >= nextId)) {
      items.push(`
        <li class="room next">
          <div class="view"><span class="countdown" data-countdown>--d --h</span></div>
          <div class="room-name"><strong>${tr().untitled}</strong><span class="mono">${fmtMonth(nextId)}</span></div>
        </li>`);
    }
    $('wall').innerHTML = items.join('');
    $('archive-count').textContent = `${works.length} · ${tr().since(works[0] ? (lang === 'lt' ? works[0].month : fmtMonth(works[0].month)) : '–')}`;

    // Rooms come alive only while on screen, so the GPU serves one piece at a time-ish.
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target, f = v.querySelector('iframe');
        if (e.isIntersecting && !f) {
          v.insertAdjacentHTML('afterbegin', `<iframe src="${v.dataset.src}" title="" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>`);
        } else if (!e.isIntersecting && f) f.remove();
      }
    }, { rootMargin: '120px' });
    document.querySelectorAll('.view[data-src]').forEach(v => io.observe(v));

    $('rooms-nav').innerHTML = works.length > 1
      ? works.map(w => `<a href="#${w.id}" data-id="${w.id}" aria-label="${L(w.title)}"><span>${pad3(w.no)}</span></a>`).join('')
      : '';
  }

  // ── Countdown to the next room ──
  function tick() {
    const ms = nextDrop() - new Date();
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    $('next-drop').textContent = tr().next(d, String(h).padStart(2, '0'), String(m).padStart(2, '0'));
    document.querySelectorAll('[data-countdown]').forEach(el => (el.textContent = tr().cd(String(d).padStart(2, '0'), String(h).padStart(2, '0'))));
  }

  // ── The label: hidden until asked for ──
  function reading(on) {
    stage.classList.toggle('reading', on);
    $('btn-info').setAttribute('aria-expanded', String(on));
  }
  $('btn-info').addEventListener('click', () => reading(!stage.classList.contains('reading')));
  $('btn-close').addEventListener('click', () => reading(false));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') reading(false);
    if (e.key.toLowerCase() === 'i' && !e.metaKey && !e.ctrlKey && !e.altKey) reading(!stage.classList.contains('reading'));
  });

  // The chrome fades when you are with the piece, and returns when you move.
  let idleTimer;
  function wake() {
    stage.classList.remove('idle');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => stage.classList.add('idle'), 3500);
  }
  addEventListener('pointermove', wake, { passive: true });
  addEventListener('scroll', wake, { passive: true });
  $('piece').addEventListener('load', () => {
    try {
      const w = $('piece').contentWindow;
      w.addEventListener('pointerdown', () => { reading(false); stage.classList.add('idle'); });
    } catch { /* cross-origin piece */ }
  });
  wake();

  $('btn-full').addEventListener('click', () => {
    const el = $('frame');
    (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
  });
  addEventListener('hashchange', () => {
    const w = works.find(x => x.id === location.hash.slice(1));
    if (w) { scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); show(w, true); }
  });

  // Every word of the shell, in the current language.
  function applyLang() {
    const w = tr();
    document.documentElement.lang = lang;
    document.querySelector('meta[name="description"]').content = w.desc;
    document.querySelectorAll('[data-t]').forEach(el => (el.textContent = w[el.dataset.t]));
    document.querySelectorAll('[data-t-html]').forEach(el => (el.innerHTML = w[el.dataset.tHtml]));
    document.querySelectorAll('[data-t-aria]').forEach(el => el.setAttribute('aria-label', w[el.dataset.tAria]));
    document.querySelectorAll('#btn-lang [data-l]').forEach(el => el.classList.toggle('on', el.dataset.l === lang));
    $('btn-lang').setAttribute('aria-label', w.langLabel);
  }
  function setLang(l) {
    if ((l !== 'lt' && l !== 'en') || l === lang) return;
    lang = l;
    try { localStorage.setItem('aig-lang', l); } catch {}
    const u = new URL(location.href);
    if (u.searchParams.has('lang')) { u.searchParams.delete('lang'); history.replaceState(null, '', u); }   // the saved choice now leads
    applyLang();
    // Tell every open piece; they change their words in place, without reloading.
    document.querySelectorAll('iframe').forEach(f => { try { f.contentWindow.postMessage({ type: 'aig-lang', lang }, location.origin); } catch {} });
    buildWall(); tick();                                  // the wall's live rooms reopen in the new language
    const w = works.find(x => x.id === shown); if (w) show(w, false, true);
  }
  $('btn-lang').addEventListener('click', () => setLang(lang === 'lt' ? 'en' : 'lt'));
  addEventListener('storage', e => { if (e.key === 'aig-lang') setLang(e.newValue); });

  $('year').textContent = new Date().getFullYear();
  applyLang();
  buildWall();
  show(current());
  tick();
  setInterval(tick, 10000);
  // The wall is built after load, so re-apply a #archive / #about anchor.
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor && anchor.tagName === 'SECTION') anchor.scrollIntoView();
})();
