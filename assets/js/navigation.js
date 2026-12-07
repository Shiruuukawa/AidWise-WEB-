const TABS = ['home', 'features', 'download', 'faq', 'about'];
function route() {
  let h = (location.hash || '#home').slice(1); if (!TABS.includes(h)) h = 'home';
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + h));
  $$('#tabs a').forEach(a => { if (a.dataset.tab === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.title = $('#v-' + h).dataset.title;
  scrollTo(0, 0); closeMenu();

  $$('.view.on .pbox[data-cards]').forEach(b => { if (b !== hero) b.classList.remove('explode'); });
  if (h === 'home') setTimeout(() => hero.classList.add('explode'), reduce ? 0 : 900);
}
let menu, tabs;
function initNavigation() {
  menu = $('#menu'); tabs = $('#tabs');
  menu.addEventListener('click', () => { const o = tabs.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
  route();
  addEventListener('hashchange', route);
}
function closeMenu() { tabs.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
