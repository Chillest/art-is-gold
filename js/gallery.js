(() => {
  const works = [...(window.ART_EXHIBITS || [])]
    .map(w => ({ ...w, path: w.id + '/' }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const $ = id => document.getElementById(id);
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const fmtMonth = id => { const [y, m] = id.slice(0, 7).split('-'); return `${MONTHS[+m - 1]} ${y}`; };
  const pad3 = n => String(n).padStart(3, '0');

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
      return `${text.split('\n').length} lines · ${kb} KB · 0 deps`;
    } catch { return 'single HTML file · 0 deps'; } // e.g. opened from disk
  }

  async function show(work) {
    if (!work) { $('p-title').textContent = 'Coming soon'; return; }
    const iframe = $('piece');
    if (iframe.getAttribute('src') !== work.path) iframe.src = work.path;
    iframe.title = work.title;
    $('p-no').textContent = `No. ${pad3(work.no)}`;
    $('p-month').textContent = fmtMonth(work.month);
    $('p-title').textContent = work.title;
    $('p-statement').textContent = work.statement;
    $('p-medium').textContent = work.materials;
    $('p-subtitle').textContent = work.subtitle || '';
    $('p-interaction').textContent = work.interaction;
    $('btn-open').href = work.path;
    document.title = `${work.title} · Art Is Gold`;
    document.querySelectorAll('.card').forEach(c => c.classList.toggle('current', c.dataset.id === work.id));
    $('p-source').textContent = '…';
    $('p-source').textContent = await measure(work);
  }

  // ── Archive grid: newest first, plus the empty room for next month ──
  function nextDrop() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }

  function buildGrid() {
    const grid = $('grid');
    const next = nextDrop();
    const nextId = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`;
    const items = [];
    if (!works.some(w => w.month === nextId)) {
      items.push(`
        <li class="card next">
          <div class="thumb"><span class="countdown" data-countdown>--d --h</span></div>
          <div class="card-meta"><strong>Untitled</strong><span class="mono">No. ${pad3(works.length + 1)} · ${fmtMonth(nextId)}</span></div>
        </li>`);
    }
    for (const w of [...works].reverse()) {
      items.push(`
        <li class="card" data-id="${w.id}">
          <a href="#${w.id}">
            <div class="thumb"><iframe src="${w.path}" title="${w.title} preview" loading="lazy" tabindex="-1" aria-hidden="true"></iframe></div>
            <div class="card-meta"><strong>${w.title}</strong><span class="mono">No. ${pad3(w.no)} · ${fmtMonth(w.month)}</span></div>
          </a>
        </li>`);
    }
    grid.innerHTML = items.join('');
    $('archive-count').textContent = `${works.length} ${works.length === 1 ? 'piece' : 'pieces'} · since ${works[0] ? fmtMonth(works[0].month) : '–'}`;
  }

  // ── Live readouts: clock + countdown to the next piece ──
  function tick() {
    const now = new Date();
    $('clock').textContent = now.toTimeString().slice(0, 8);
    const ms = nextDrop() - now;
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    const label = `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
    $('next-drop').textContent = `Next piece in ${label}`;
    document.querySelectorAll('[data-countdown]').forEach(el => (el.textContent = label));
  }

  // ── Controls ──
  const stage = document.querySelector('.stage');
  function toggleLabel(force) {
    const bare = stage.classList.toggle('bare', force);
    $('plate-toggle').setAttribute('aria-expanded', String(!bare));
  }
  // Read the label, then step into the room: it hides on the first touch of the
  // piece, or after a while unless the pointer is resting on it.
  let hideTimer = setTimeout(function autoHide() {
    if ($('plate').matches(':hover')) hideTimer = setTimeout(autoHide, 3000);
    else toggleLabel(true);
  }, 10000);
  $('piece').addEventListener('load', () => {
    try {
      $('piece').contentWindow.addEventListener('pointerdown', () => {
        clearTimeout(hideTimer); toggleLabel(true);
      }, { once: true });
    } catch { /* cross-origin piece: keep the timer */ }
  });
  $('plate-toggle').addEventListener('click', () => { clearTimeout(hideTimer); toggleLabel(); });
  addEventListener('keydown', e => {
    if (e.key.toLowerCase() === 'i' && !e.metaKey && !e.ctrlKey && !e.altKey) { clearTimeout(hideTimer); toggleLabel(); }
  });
  $('btn-full').addEventListener('click', () => {
    const el = $('frame');
    (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
  });
  addEventListener('hashchange', () => {
    const w = works.find(x => x.id === location.hash.slice(1));
    if (w) { show(w); scrollTo({ top: 0 }); }
  });

  if (matchMedia('(max-width: 640px)').matches) toggleLabel(true);

  $('year').textContent = new Date().getFullYear();
  buildGrid();
  show(current());
  tick();
  setInterval(tick, 1000);
  // The grid is built after load, so re-apply a #archive / #about anchor.
  const anchor = document.getElementById(location.hash.slice(1));
  if (anchor && anchor.tagName === 'SECTION') anchor.scrollIntoView();
})();
