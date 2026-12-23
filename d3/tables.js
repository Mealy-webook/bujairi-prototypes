/* Book a table: three layouts from the same data (window.BJ.restaurants).
   <section data-table="grid | list | row">. Used by D3 and table-options.html;
   in D3, ?table=list or ?table=row previews another layout. */
(() => {
  const BJ = window.BJ;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ico = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="icons.svg#${id}"/></svg>`;
  const R = BJ.restaurants, FIRST = 8;
  const MOTIFS = `<span class="motifs" aria-hidden="true">${ico('m-dia', 'm m--dia')}${ico('m-star', 'm m--star')}${ico('m-dia', 'm m--dia')}</span>`;
  const head = (id) => `
    <header class="head">
      <h2 class="h2" id="${id}">Sixteen Tables, One Terrace</h2>
      <p class="lead">Your pass is redeemable at every café and restaurant here except Dolce&amp;Gabbana Caffè. It does not hold a table, so reserve the one you’d like.</p>
      ${MOTIFS}
    </header>`;
  const device = (src) => `<span class="ix"><i class="ix__straight"></i><span class="ix__organic"><img src="../${src}" alt="" loading="lazy" /></span></span>`;
  const reserve = (r) => `<a class="link" href="${r.url}" target="_blank" rel="noopener" aria-label="Reserve at ${esc(r.name)} (opens in a new tab)">Reserve${ico('ext')}</a>`;
  const note = (r) => (r.note ? `<span class="tb__no">${esc(r.note)}</span>` : '');
  const card = (r, tag, hide) => `
    <${tag} class="tc"${hide ? ' hidden' : ''}>
      <div class="tc__pic">${device(r.img)}</div>
      <p class="tb__type">${esc(r.type)}${r.note ? ' · ' + esc(r.note) : ''}</p>
      <h3 class="tb__name">${esc(r.name)}</h3>
      ${reserve(r)}
    </${tag}>`;

  const LAYOUTS = {
    grid(el, id) {
      el.innerHTML = `<div class="wrap">${head(id)}
        <ul class="tg">${R.map((r, i) => card(r, 'li', i >= FIRST)).join('')}</ul>
        <div class="tg__more"><button class="btn btn--secondary" type="button" aria-expanded="false">Show all ${R.length}</button></div></div>`;
      const btn = el.querySelector('.tg__more button'), extra = [...el.querySelectorAll('.tc')].slice(FIRST);
      btn.addEventListener('click', () => {
        const open = btn.getAttribute('aria-expanded') !== 'true';
        extra.forEach((c) => { c.hidden = !open; });
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? 'Show fewer' : `Show all ${R.length}`;
        if (open) extra[0].querySelector('a').focus({ preventScroll: true });
        else btn.scrollIntoView({ block: 'center' });
      });
    },
    list(el, id) {
      el.innerHTML = `<div class="wrap tl">
        <div class="tl__side">${head(id)}<div class="tl__pic">${device('assets/img/altopiano.jpg')}</div></div>
        <ul class="tl__list">${R.map((r) => `<li><h3 class="tb__name">${esc(r.name)}</h3><p class="tb__type">${esc(r.type)}${note(r)}</p>${reserve(r)}</li>`).join('')}</ul></div>`;
    },
    row(el, id) {
      el.innerHTML = `<div class="wrap tr__top">${head(id)}
        <div class="tr__btns"><button class="sq" type="button" data-d="-1" aria-label="Previous restaurants"><i class="arr arr--l" aria-hidden="true"></i></button><button class="sq" type="button" data-d="1" aria-label="More restaurants"><i class="arr" aria-hidden="true"></i></button></div></div>
        <ul class="tr__row" tabindex="0" aria-label="Restaurants, scroll sideways for more">${R.map((r) => card(r, 'li')).join('')}</ul>`;
      const row = el.querySelector('.tr__row'), btns = [...el.querySelectorAll('.sq')];
      const paint = () => { btns[0].disabled = row.scrollLeft < 4; btns[1].disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4; };
      btns.forEach((b) => b.addEventListener('click', () => {
        const c = row.querySelector('.tc'), step = c.offsetWidth + 24;
        row.scrollBy({ left: b.dataset.d * step * Math.max(1, Math.floor(row.clientWidth / step) - 1), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }));
      row.addEventListener('scroll', paint, { passive: true });
      addEventListener('resize', paint);
      paint();
    },
  };
  const want = new URLSearchParams(location.search).get('table');
  document.querySelectorAll('[data-table]').forEach((el) => {
    const k = el.id === 'dining' && LAYOUTS[want] ? want : el.dataset.table;
    LAYOUTS[k](el, el.getAttribute('aria-labelledby'));
  });
})();
