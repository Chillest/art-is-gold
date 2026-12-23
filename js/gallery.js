(() => {
  const works = [...(window.ART_EXHIBITS || [])]
    .map(w => ({ ...w, path: w.id + '/' }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const $ = id => document.getElementById(id);
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fmtMonth = id => { const [y, m] = id.slice(0, 7).split('-'); return `${MONTHS[+m - 1]} ${y}`; };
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
      return `${text.split('\n').length} lines · ${kb} KB`;
    } catch { return 'single HTML file'; } // e.g. opened from disk
  }

  let shown = null;
  async function show(work, animate) {
    if (!work) { $('cap-title').textContent = 'Coming soon'; return; }
    if (shown === work.id) return;
    const iframe = $('piece');
    const swap = () => {
      iframe.src = work.path;
      iframe.title = work.title;
      $('cap-no').textContent = pad3(work.no);
      $('cap-title').textContent = work.title;
    };
    if (animate && shown && !reduce) {
      const c = document.querySelector('.curtain');
      c.classList.remove('run'); void c.offsetWidth; c.classList.add('run');
      setTimeout(swap, 500);                         // change rooms behind the gold leaf
    } else swap();
    shown = work.id;
    $('p-no').textContent = `No. ${pad3(work.no)}`;
    $('p-month').textContent = fmtMonth(work.month);
    $('p-title').textContent = work.title;
    $('p-subtitle').textContent = work.subtitle || '';
    $('p-statement').textContent = work.statement;
    $('p-medium').textContent = work.materials;
    $('p-interaction').textContent = work.interaction;
    $('btn-open').href = work.path;
    document.title = `${work.title} · Art Is Gold`;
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
          <a href="#${w.id}" aria-label="${w.title}, No. ${pad3(w.no)}">
            <div class="view" data-src="${w.path}"><span class="room-no" aria-hidden="true">${pad3(w.no)}</span></div>
            <div class="room-name"><strong>${w.title}</strong><span class="mono">${fmtMonth(w.month)}</span></div>
          </a>
        </li>`);
    }
    if (!works.some(w => w.month >= nextId)) {
      items.push(`
        <li class="room next">
          <div class="view"><span class="countdown" data-countdown>--d --h</span></div>
          <div class="room-name"><strong>Untitled</strong><span class="mono">${fmtMonth(nextId)}</span></div>
        </li>`);
    }
    $('wall').innerHTML = items.join('');
    $('archive-count').textContent = `${works.length} · since ${works[0] ? fmtMonth(works[0].month) : '–'}`;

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
      ? works.map(w => `<a href="#${w.id}" data-id="${w.id}" aria-label="${w.title}"><span>${pad3(w.no)}</span></a>`).join('')
      : '';
  }

  // ── Countdown to the next room ──
  function tick() {
    const ms = nextDrop() - new Date();
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    $('next-drop').textContent = `Next room in ${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
    document.querySelectorAll('[data-countdown]').forEach(el => (el.textContent = `${String(d).padStart(2, '0')}d ${String(h).padStart(2, '0')}h`));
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

  $('year').textContent = new Date().getFullYear();
  buildWall();
  show(current());
  tick();
  setInterval(tick, 10000);
  // The wall is built after load, so re-apply a #archive / #about anchor.
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor && anchor.tagName === 'SECTION') anchor.scrollIntoView();
})();
