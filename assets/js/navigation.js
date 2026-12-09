const TABS = ['home', 'features', 'download', 'faq', 'about'];
function route() {
  cancelFeatureScroll();
  let h = (location.hash || '#home').slice(1); if (!TABS.includes(h)) h = 'home';
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + h));
  $$('#tabs a').forEach(a => { if (a.dataset.tab === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.title = $('#v-' + h).dataset.title;
  document.body.dataset.tab = h;
  $('#headerDownload').hidden = h === 'home' || h === 'download';
  $$('.feature-panel').forEach(p => p.classList.remove('panel-enter', 'panel-active', 'feature-soft'));
  activePanel = null; emergencyReady = true;
  stopFilm();
  document.documentElement.classList.remove('features-snap');
  scrollTo({ top: 0, behavior: 'instant' }); closeMenu();
  updateFeatureViewport(h);
  requestAnimationFrame(() => { fitFeatureGuide(); updateFeatureFocus(); updateTabIndicator(); });

  $$('.view.on .pbox[data-cards]').forEach(b => { if (b !== hero) b.classList.remove('explode'); });
  if (h === 'home' && hero) setTimeout(() => { if (hero.closest('.view.on') && hero.getBoundingClientRect().top < innerHeight) hero.classList.add('explode'); }, reduce ? 0 : 900);
}
let menu, tabs;
function initNavigation() {
  menu = $('#menu'); tabs = $('#tabs');
  menu.addEventListener('click', () => { const o = tabs.classList.toggle('open'); menu.setAttribute('aria-expanded', o); });
  route();
  addEventListener('hashchange', route);
  addEventListener('resize', () => { cancelFeatureScroll(); updateFeatureViewport(); fitFeatureGuide(); updateFeatureFocus(); updateTabIndicator(); });
  if (document.fonts) document.fonts.ready.then(() => { updateFeatureViewport(); fitFeatureGuide(); updateFeatureFocus(); updateTabIndicator(); });
  addEventListener('scroll', () => { queueFeatureFocus(); queueFeatureSnap(); }, { passive: true });
  addEventListener('wheel', cancelFeatureScroll, { passive: true });
  addEventListener('touchstart', () => { touchingPage = true; cancelFeatureScroll(); }, { passive: true });
  const endTouch = () => { touchingPage = false; queueFeatureSnap(); };
  addEventListener('touchend', endTouch, { passive: true });
  addEventListener('touchcancel', endTouch, { passive: true });
  addEventListener('pointerdown', cancelFeatureScroll, { passive: true });
  addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) cancelFeatureScroll(); });
}
function closeMenu() { tabs.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }
const featureDesktop = matchMedia('(min-width:1101px) and (min-height:600px)');
let featureFrame = 0;
let touchingPage = false;
let featureSnapTimer = 0, featureScrollFrame = 0, featureScrolling = false;
function cancelFeatureScroll() {
  clearTimeout(featureSnapTimer);
  cancelAnimationFrame(featureScrollFrame);
  featureScrolling = false;
}
function scrollFeatureTo(target) {
  cancelFeatureScroll();
  target = Math.max(0, Math.min(target, document.documentElement.scrollHeight - innerHeight));
  const start = scrollY, distance = target - start;
  if (reduce || Math.abs(distance) < 2) { scrollTo({ top: target, behavior: 'instant' }); return; }
  const duration = Math.min(1800, Math.max(1150, Math.abs(distance) * 1.05));
  let started;
  featureScrolling = true;
  function step(now) {
    if (started === undefined) started = now;
    const t = Math.min(1, (now - started) / duration);
    const eased = t * t * t * (t * (6 * t - 15) + 10);
    scrollTo({ top: start + distance * eased, behavior: 'instant' });
    if (t < 1) featureScrollFrame = requestAnimationFrame(step);
    else { featureScrolling = false; featureScrollFrame = 0; }
  }
  featureScrollFrame = requestAnimationFrame(step);
}
function queueFeatureSnap() {
  clearTimeout(featureSnapTimer);
  if (featureScrolling || touchingPage || !document.documentElement.classList.contains('features-snap')) return;
  featureSnapTimer = setTimeout(() => {
    if (featureScrolling || touchingPage || !document.documentElement.classList.contains('features-snap') || $('#lb').classList.contains('on') || $('#tabs').classList.contains('open')) return;
    const header = $('.top').getBoundingClientRect().bottom;
    const viewport = innerHeight - header;
    const panels = $$('.view.on .feature-panel');
    const visible = el => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(header, r.top)); };
    if (!panels.length) return;
    const best = panels.reduce((a, b) => visible(b) > visible(a) ? b : a);
    if (visible(best) < viewport * .5 || visible($('footer')) >= visible(best)) return;
    const rect = best.getBoundingClientRect();
    if (rect.height > viewport + 8) {
      // Allow natural scrolling within longer sections, without trapping the reader.
      if (rect.top <= header + 4 && rect.bottom >= innerHeight - 4) return;
      if (rect.top < header && rect.bottom > header + viewport * .5) return;
    }
    const target = scrollY + rect.top - header;
    if (Math.abs(target - scrollY) > 2) scrollFeatureTo(target);
  }, 190);
}
function updateFeatureViewport(tab = document.body.dataset.tab || 'home') {
  const root = document.documentElement;
  const header = $('.top').getBoundingClientRect().bottom;
  const h = Math.max(180, innerHeight - header);
  root.style.setProperty('--panel-height', `${h}px`);
  const portrait = innerHeight >= innerWidth;
  const w = innerWidth - (innerWidth <= 700 ? 32 : 48);
  const stacked = innerWidth <= 700 || portrait;
  const fit = (height, width, size) => Math.max(.15, Math.min(height / (858 * size), width / (408 * size)));
  root.style.setProperty('--compact-hero', Math.min(.82, fit(stacked ? h * .51 : h * .79, stacked ? w * .61 : w * .40, .82)));
  root.style.setProperty('--compact-phone', Math.min(.86, fit(stacked ? h * .43 : h * .80, stacked ? w * .65 : w * .42, .88)));
  root.style.setProperty('--compact-guide', Math.min(.83, fit(h * (innerWidth <= 700 ? .35 : .56), w * (innerWidth <= 700 ? .40 : .28), .62)));
  root.style.setProperty('--compact-download', Math.min(.65, fit(stacked ? h * .36 : h * .78, (w * (stacked ? 1 : .49) + 20) / 3, .72)));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  root.style.setProperty('--download-scale', clamp(innerWidth > 980 ? Math.min((innerWidth * .43 + 48) / (3 * 408 * .72), (h - 100) / (858 * .72), .75) : (innerWidth - 30 + 40) / (3 * 408 * .72), .27, .75));
  root.style.setProperty('--hero-scale', clamp((h - 190) / (858 * .82), .37, .78));
  root.style.setProperty('--feature-scale', clamp((h - 130) / (858 * .88), .42, .94));
  root.style.setProperty('--guide-scale', clamp((h - 320) / (858 * .62), .34, .88));
  root.style.setProperty('--last-scale', clamp((h - 175) / (858 * .84), .38, .92));
  root.classList.toggle('features-snap', ['home', 'features', 'about'].includes(tab) && !reduce);
}
function queueFeatureFocus() {
  if (!featureFrame) featureFrame = requestAnimationFrame(() => { featureFrame = 0; updateFeatureFocus(); });
}
function updateFeatureFocus() {
  const panels = $$('.view.on .feature-panel');
  if (!panels.length) return;
  const snap = document.documentElement.classList.contains('features-snap');
  const header = $('.top').getBoundingClientRect().bottom;
  let best = null, max = 0;
  const visible = panels.map(p => { const r = p.getBoundingClientRect(); const v = Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(header, r.top)); if (v > max) { max = v; best = p; } return [p, v]; });
  visible.forEach(([p, v]) => p.classList.toggle('feature-soft', snap && v > 0 && p !== best));
  const viewport = innerHeight - header;
  if (best && max >= Math.min(best.offsetHeight, viewport) * .55 && best !== activePanel) {
    if (activePanel) activePanel.classList.remove('panel-enter', 'panel-active');
    activePanel = best;
    best.classList.add('panel-active');
    if (!reduce) { best.classList.remove('panel-enter'); void best.offsetWidth; best.classList.add('panel-enter'); }
  }
  syncFilm(best, max, viewport);
  const emergency = panels.find(p => p.classList.contains('emerg'));
  if (emergency) {
    const amount = visible.find(([p]) => p === emergency)[1];
    const full = Math.min(emergency.offsetHeight, viewport);
    if (amount < full * .65) emergencyReady = true;
    if (emergencyReady && amount >= full * .96 && !reduce) {
      emergencyReady = false;
      $('.shake-shell', emergency).animate([{ transform: 'translateX(0) rotate(0)' }, { transform: 'translateX(-5px) rotate(-.65deg)' }, { transform: 'translateX(5px) rotate(.65deg)' }, { transform: 'translateX(-3px) rotate(-.35deg)' }, { transform: 'translateX(3px) rotate(.35deg)' }, { transform: 'translateX(0) rotate(0)' }], { duration: 650, easing: 'ease-in-out' });
    }
  }
}

function fitFeatureGuide() {
  if (!featureDesktop.matches || !$('#v-features').classList.contains('on')) return;
  const panel = $('.feature-guide');
  const root = document.documentElement;
  const excess = panel.offsetHeight - (innerHeight - 69);
  if (excess > 1) {
    const current = parseFloat(root.style.getPropertyValue('--guide-scale'));
    root.style.setProperty('--guide-scale', Math.max(.34, current - (excess + 8) / (858 * .62)));
  }
}

let activePanel = null, emergencyReady = true;
function updateTabIndicator() {
  const nav = $('#tabs'), current = $('[aria-current="page"]', nav), marker = $('.tab-indicator', nav);
  if (!current || !nav.offsetWidth) return;
  marker.style.width = current.offsetWidth + 'px';
  marker.style.transform = `translateX(${current.offsetLeft}px)`;
  marker.classList.add('ready');
}
