/* Option switcher. Include with:
   <script src="<root>/assets/shared/switcher.js" data-option="B" data-root="../"></script>
   Keyboard: press an option's letter to jump (ignored while typing). */
(() => {
  const me = document.currentScript;
  const current = (me.dataset.option || 'D').toUpperCase();
  const root = me.dataset.root || './';
  // bumped whenever options change: links always fetch a fresh page, never a saved old one
  const REV = '7';
  const OPTIONS = [
    ['D', 'd/', 'Pass-first'],
    ['D2', 'd2/', 'Pass, revised'],
    ['D3', 'd3/', 'Simple page'],
    ['J', 'j/', 'Palm Canopy'],
  ];
  const cur = OPTIONS.find((o) => o[0] === current) || OPTIONS[0];
  const nav = document.createElement('nav');
  nav.className = 'bj-switch';
  nav.setAttribute('aria-label', 'Design options');
  nav.innerHTML =
    `<button class="bj-switch__toggle" type="button" aria-expanded="false">Option ${cur[0]} · ${cur[2]}<i></i></button>` +
    '<span class="bj-switch__label">Option</span>' +
    '<div class="bj-switch__list">' +
    OPTIONS.map(([k, path, name]) =>
      `<a href="${root}${path}?r=${REV}" class="${k === current ? 'is-current' : ''}" ${k === current ? 'aria-current="page"' : ''} aria-label="Option ${k}: ${name}">${k}<span>${k} · ${name}</span></a>`).join('') +
    '</div>';
  const toggle = nav.querySelector('.bj-switch__toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); } });
  const mount = () => document.body.appendChild(nav);
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    const t = document.activeElement;
    if (t && (/input|textarea|select/i.test(t.tagName) || t.isContentEditable)) return;
    const o = OPTIONS.find((x) => x[0] === e.key.toUpperCase());
    if (o && o[0] !== current) location.href = root + o[1] + '?r=' + REV;
  });
})();
