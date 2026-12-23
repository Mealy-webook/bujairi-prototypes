/* Option D3 · Simple page. Facts from window.BJ; no libraries.
   Only motion: a short fade as sections enter. */
(() => {
  const BJ = window.BJ;
  if (!BJ) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ROOT = '../';
  const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="icons.svg#${id}"/></svg>`;
  const DIA = ico('m-dia', 'm m--dia');
  const TRIS = `<span class="m-col" aria-hidden="true">${ico('m-tri', 'm m--tri').repeat(3)}</span>`;

  $$('[data-link]').forEach((a) => { const u = BJ.links[a.dataset.link]; if (u) a.href = u; });
  const fills = {
    entry: BJ.access.entry,
    note: BJ.access.note,
    phone: BJ.links.phoneLabel,
    kafd: BJ.facts.fromKAFD,
    ruh: BJ.facts.fromRUH,
    since: BJ.facts.since,
  };
  $$('[data-fill]').forEach((el) => {
    const k = el.dataset.fill;
    if (k === 'includes') el.innerHTML = BJ.access.includes.map((t) => `<li>${esc(t)}</li>`).join('');
    else if (k === 'welcome') el.innerHTML = BJ.facts.welcome.map((t) => `<li>${DIA}${esc(t)}</li>`).join('');
    else if (fills[k]) el.textContent = fills[k];
  });

  // What your pass opens — three equal panels
  const R = BJ.restaurants;
  const PANELS = [
    { title: 'Bujairi Terrace', inc: BJ.access.includes[0], txt: BJ.copy.about, img: BJ.photos.plazaDusk, href: '#visit', label: 'Opening hours' },
    { title: 'At-Turaif', inc: BJ.access.includes[1], txt: BJ.copy.turaif, img: BJ.photos.turaifDay, href: '#visit', label: 'At-Turaif hours' },
    { title: 'Cafés & restaurants', inc: BJ.access.includes[2], txt: 'From Saudi and Bahraini kitchens to Thai, French and Italian. A pass does not hold a table, so reserve the one you’d like separately.', img: BJ.photos.dining, href: '#dining', label: `Browse all ${R.length}` },
  ];
  const panelsEl = $('[data-panels]');
  panelsEl.innerHTML = PANELS.map((p) => `
    <article class="oc">
      <a class="card" href="${p.href}" aria-label="${esc(p.title)}: ${esc(p.label)}">
        <span class="card__straight" aria-hidden="true">${TRIS}</span>
        <span class="card__frame"><span class="card__img"><img src="${ROOT}${p.img}" alt="" loading="lazy" /></span><span class="card__title">${esc(p.title)}</span></span>
      </a>
      <p class="oc__inc">${esc(p.inc)}</p>
      <p class="oc__txt">${esc(p.txt).replace(/At-Turaif/g, '<span class="nb">$&</span>')}</p>
      <a class="link" href="${p.href}">${esc(p.label)}<i class="arr" aria-hidden="true"></i></a>
    </article>`).join('');

  // Hours
  $$('[data-hours]').forEach((dl) => {
    dl.innerHTML = BJ.hours[dl.dataset.hours].map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  });

  // FAQ (native disclosure)
  $('[data-faq]').innerHTML = BJ.faq.map(([q, a]) => `
    <details class="qa">
      <summary>${esc(q)}<span class="plus" aria-hidden="true"></span></summary>
      <div class="qa__a"><p>${esc(a)}</p></div>
    </details>`).join('');

  // banner background once the page moves
  const navEl = $('[data-nav]');
  const onScroll = () => navEl.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // sections fade in once
  const groups = ['.opens .head', '.oc', '.dining .head', '.tg, .tl__pic, .tl__list, .tr__row', '.visit .head', '.vf__list', '.faq .head', '.faq__list', '.close__copy', '.close__tile'];
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  groups.forEach((sel) => $$(sel).forEach((el) => { el.dataset.reveal = ''; io.observe(el); }));

  // newsletter: a prototype, so it points to diriyah.sa instead of sending anything
  const news = $('[data-news]');
  news.addEventListener('submit', (e) => {
    e.preventDefault();
    $('[data-news-note]', news).innerHTML = 'This is a design prototype. Subscribe on <a href="https://www.diriyah.sa/en" target="_blank" rel="noopener">diriyah.sa</a>.';
  });

  // open now, Riyadh time (UTC+3), weekend Friday and Saturday
  function riyadhNow() {
    const d = new Date(Date.now() + 3 * 3600e3);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  const fmt = (m) => { m %= 1440; const h = Math.floor(m / 60), mm = m % 60; if (m === 0) return '12 midnight'; const ap = h < 12 ? 'AM' : 'PM'; return `${h % 12 || 12}${mm ? ':' + pad(mm) : ''} ${ap}`; };
  const SCHEDULE = {
    bujairi: (d) => ({ open: 540, close: d === 5 || d === 6 ? 1500 : 1440 }),   // weekdays 9 AM–12 midnight, weekends to 1 AM
    turaif: (d) => ({ open: d === 5 ? 840 : 600, close: 1440, last: 1380 }),     // Fri from 2 PM, else 10 AM; last entry 11 PM
  };
  function statusFor(key) {
    const { day, min } = riyadhNow();
    const today = SCHEDULE[key](day), yest = SCHEDULE[key]((day + 6) % 7);
    if (yest.close > 1440 && min < yest.close - 1440) return { open: true, text: `Open now · until ${fmt(yest.close)}` };
    if (min >= today.open && min < today.close) {
      if (today.last && min >= today.last) return { open: true, text: `Last entry has passed · closes ${fmt(today.close)}` };
      return { open: true, text: `Open now · until ${fmt(today.close)}` };
    }
    if (min < today.open) return { open: false, text: `Closed · opens today at ${fmt(today.open)}` };
    return { open: false, text: `Closed · opens tomorrow at ${fmt(SCHEDULE[key]((day + 1) % 7).open)}` };
  }
  function paintStatus() {
    $$('[data-status]').forEach((el) => {
      const s = statusFor(el.dataset.status);
      el.classList.toggle('is-open', s.open);
      $('span', el).textContent = el.classList.contains('status--big') ? s.text.replace(' · ', '\n') : s.text;
    });
  }
  paintStatus();
  setInterval(paintStatus, 60e3);

})();
