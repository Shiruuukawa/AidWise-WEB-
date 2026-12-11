const TABS = ['home', 'features', 'download', 'faq', 'about'];
function route() {
  cancelFeatureScroll();
  let h = (location.hash || '#home').slice(1); if (!TABS.includes(h)) h = 'home';
  $$('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + h));
  $$('#tabs a').forEach(a => { if (a.dataset.tab === h) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.title = $('#v-' + h).dataset.title;
  document.body.dataset.tab = h;
  syncHeaderDownload();
  $$('.feature-panel').forEach(p => p.classList.remove('panel-enter', 'panel-active', 'feature-soft'));
  activePanel = null; emergencyReady = true;
  stopFilm();
  document.documentElement.classList.remove('features-snap');
  scrollTo({ top: 0, behavior: 'auto' });
  syncDesktopIsland();
  updateFeatureViewport(h);
  requestAnimationFrame(() => { fitFeatureGuide(); updateFeatureFocus(); updateTabIndicator(); });

  $$('.view:not(.on) .pbox[data-cards]').forEach(b => b.classList.remove('explode'));
  $$('.view:not(.on) .intro-visible').forEach(el => el.classList.remove('intro-visible'));
}
let menu, tabs;
let menuCloseTimer = 0;
const MENU_AUTO_CLOSE_DELAY = 15000;
const desktopIsland = matchMedia('(min-width: 1101px)');
function syncHeaderDownload() {
  $('#headerDownload').hidden = !desktopIsland.matches || document.body.dataset.tab === 'download';
}
function syncDesktopIsland() {
  const header = $('.top');
  const compact = header.classList.contains('island-compact');
  const next = Math.max(0, scrollY) > (compact ? 2 : 12);
  if (compact !== next) {
    header.classList.toggle('island-compact', next);
    requestAnimationFrame(updateTabIndicator);
  }
}
function resetMenuCloseTimer() {
  clearTimeout(menuCloseTimer);
  menuCloseTimer = 0;
  if (!mobileTabDrag.matches || !tabs.classList.contains('open')) return;
  menuCloseTimer = setTimeout(() => {
    menuCloseTimer = 0;
    if (!mobileTabDrag.matches || !tabs.classList.contains('open')) return;
    if (tabDrag) { resetMenuCloseTimer(); return; }
    setMenuOpen(false);
  }, MENU_AUTO_CLOSE_DELAY);
}
function initNavigation() {
  menu = $('#menu'); tabs = $('#tabs');
  menu.addEventListener('click', () => setMenuOpen(!tabs.classList.contains('open')));
  initTabDrag();
  syncMenuAccess();
  watchMedia(mobileTabDrag, () => { syncMenuAccess(); resetMenuCloseTimer(); });
  tabs.addEventListener('pointerdown', resetMenuCloseTimer);
  tabs.addEventListener('click', resetMenuCloseTimer);
  tabs.addEventListener('keydown', resetMenuCloseTimer);
  route();
  addEventListener('hashchange', route);
  if (typeof ResizeObserver === 'function') {
    const navObserver = new ResizeObserver(() => updateTabIndicator());
    navObserver.observe(tabs);
  }
  $('.top').addEventListener('transitionend', updateTabIndicator);
  addEventListener('pageshow', () => { syncDesktopIsland(); updateTabIndicator(); queueFeatureFocus(); });
  if (appleMobile && window.visualViewport) {
    let viewportTimer;
    window.visualViewport.addEventListener('resize', () => {
      clearTimeout(viewportTimer);
      if (!featureScrolling) clearTimeout(featureSnapTimer);
      viewportTimer = setTimeout(() => { queueFeatureFocus(); updateTabIndicator(); }, 280);
    }, { passive: true });
  }
  let resizeTimer, lastWidth = innerWidth;
  addEventListener('orientationchange', () => { clearTimeout(featureSnapTimer); cancelFeatureScroll(); setTimeout(() => { updateFeatureViewport(); updateFeatureFocus(); updateTabIndicator(); }, 350); });
  addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (touchOnly && Math.abs(innerWidth - lastWidth) < 2) { queueFeatureFocus(); return; }
      lastWidth = innerWidth; cancelFeatureScroll(); updateFeatureViewport(); fitFeatureGuide(); updateFeatureFocus(); updateTabIndicator();
    }, 120);
  });
  if (document.fonts) document.fonts.ready.then(() => { updateFeatureViewport(); fitFeatureGuide(); updateFeatureFocus(); updateTabIndicator(); });
  watchMedia(desktopIsland, () => { syncHeaderDownload(); syncDesktopIsland(); });
  addEventListener('scroll', () => { syncDesktopIsland(); queueFeatureFocus(); queueFeatureSnap(); }, { passive: true });
  addEventListener('scrollend', () => { if (nativeScrolling) { clearTimeout(nativeScrollTimer); nativeScrolling = featureScrolling = false; queueFeatureFocus(); } });
  addEventListener('wheel', cancelFeatureScroll, { passive: true });
  addEventListener('touchstart', () => { touchingPage = true; cancelFeatureScroll(); }, { passive: true });
  const endTouch = () => { touchingPage = false; queueFeatureSnap(); };
  addEventListener('touchend', endTouch, { passive: true });
  addEventListener('touchcancel', endTouch, { passive: true });
  addEventListener('pointerdown', cancelFeatureScroll, { passive: true });
  addEventListener('keydown', e => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) cancelFeatureScroll(); });
}
function setMenuOpen(open) {
  if (!open) finishTabDrag(false);
  tabs.classList.toggle('open', open);
  menu.closest('.bar').classList.toggle('menu-open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  syncMenuAccess();
  if (open) updateTabIndicator();
  resetMenuCloseTimer();
}
function syncMenuAccess() {
  const mobile = mobileTabDrag.matches;
  const open = tabs.classList.contains('open');
  const brand = menu.closest('.bar').querySelector('.brand');
  tabs.inert = mobile && !open;
  brand.inert = mobile && open;
  if (mobile && !open) tabs.setAttribute('aria-hidden', 'true');
  else tabs.removeAttribute('aria-hidden');
  if (!('inert' in HTMLElement.prototype)) {
    $$('a[data-tab]', tabs).forEach(a => { a.tabIndex = mobile && !open ? -1 : 0; });
    brand.tabIndex = mobile && open ? -1 : 0;
  }
}
const featureDesktop = matchMedia('(min-width:1101px) and (min-height:600px)');
let featureFrame = 0, focusTimer = 0;
let lastFocus = 0;
let touchingPage = false;
let featureSnapTimer = 0, featureScrollFrame = 0, featureScrolling = false, nativeScrollTimer = 0, nativeScrolling = false;
function cancelFeatureScroll() {
  clearTimeout(featureSnapTimer);
  cancelAnimationFrame(featureScrollFrame);
  clearTimeout(nativeScrollTimer);
  if (nativeScrolling) { nativeScrolling = false; scrollTo({ top: Math.max(0, scrollY), behavior: 'auto' }); }
  featureScrolling = false;
}
function scrollFeatureTo(target) {
  cancelFeatureScroll();
  target = Math.max(0, Math.min(target, document.documentElement.scrollHeight - innerHeight));
  const start = scrollY, distance = target - start;
  if (reduce || Math.abs(distance) < 2) { scrollTo({ top: target, behavior: 'auto' }); return; }
  if (liteGraphics) {
    featureScrolling = nativeScrolling = true;
    if (!('scrollBehavior' in document.documentElement.style)) {
      scrollTo(0, target); nativeScrolling = featureScrolling = false; queueFeatureFocus(); return;
    }
    scrollTo({ top: target, behavior: 'smooth' });
    nativeScrollTimer = setTimeout(() => { nativeScrolling = featureScrolling = false; queueFeatureFocus(); }, 1100);
    return;
  }
  const duration = Math.min(1400, Math.max(850, Math.abs(distance) * .85));
  let started;
  featureScrolling = true;
  function step(now) {
    if (started === undefined) started = now;
    const t = Math.min(1, (now - started) / duration);
    const eased = t * t * t * (t * (6 * t - 15) + 10);
    scrollTo({ top: start + distance * eased, behavior: 'auto' });
    if (t < 1) featureScrollFrame = requestAnimationFrame(step);
    else { featureScrolling = false; featureScrollFrame = 0; }
  }
  featureScrollFrame = requestAnimationFrame(step);
}
function queueFeatureSnap() {
  clearTimeout(featureSnapTimer);
  if (featureScrolling || touchingPage || viewportZoomed() || !document.documentElement.classList.contains('features-snap')) return;
  featureSnapTimer = setTimeout(() => {
    if (featureScrolling || touchingPage || viewportZoomed() || scrollY < 0 || !document.documentElement.classList.contains('features-snap') || $('#lb').classList.contains('on')) return;
    const header = $('.top').getBoundingClientRect().bottom;
    const bottom = viewportBottom();
    const viewport = Math.max(1, bottom - header);
    const panels = $$('.view.on .feature-panel');
    const visible = el => { const r = el.getBoundingClientRect(); return Math.max(0, Math.min(viewportBottom(), r.bottom) - Math.max(header, r.top)); };
    if (!panels.length) return;
    const best = panels.reduce((a, b) => visible(b) > visible(a) ? b : a);
    if (visible(best) < viewport * .5 || visible($('footer')) >= visible(best)) return;
    const rect = best.getBoundingClientRect();
    if (rect.height > viewport + 8) {
      // Allow natural scrolling within longer sections, without trapping the reader.
      if (rect.top <= header + 4 && rect.bottom >= bottom - 4) return;
      if (rect.top < header && rect.bottom > header + viewport * .5) return;
    }
    const target = scrollY + rect.top - header;
    if (Math.abs(target - scrollY) > 2) scrollFeatureTo(target);
  }, appleMobile ? 340 : 190);
}
function stableViewportHeight() {
  if (!CSS.supports('height', '100svh')) return innerHeight;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;height:100svh;width:0;';
  document.body.append(probe); const h = probe.getBoundingClientRect().height; probe.remove(); return h || innerHeight;
}
function updateFeatureViewport(tab = document.body.dataset.tab || 'home') {
  const root = document.documentElement;
  const header = $('.top').getBoundingClientRect().bottom;
  const h = Math.max(180, ((touchOnly || appleMobile) ? stableViewportHeight() : innerHeight) - header);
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
  if (featureFrame || focusTimer) return;
  const delay = Math.max(0, (liteGraphics ? 95 : 55) - (performance.now() - lastFocus));
  focusTimer = setTimeout(() => {
    focusTimer = 0;
    featureFrame = requestAnimationFrame(() => { featureFrame = 0; lastFocus = performance.now(); updateFeatureFocus(); });
  }, delay);
}
function updateFeatureFocus() {
  const panels = $$('.view.on .feature-panel');
  if (!panels.length) return;
  const snap = document.documentElement.classList.contains('features-snap');
  const header = $('.top').getBoundingClientRect().bottom;
  let best = null, max = 0;
  const visible = panels.map(p => { const r = p.getBoundingClientRect(); const v = Math.max(0, Math.min(viewportBottom(), r.bottom) - Math.max(header, r.top)); if (v > max) { max = v; best = p; } return [p, v, r.height]; });
  const viewport = Math.max(1, viewportBottom() - header);
  const bestHeight = visible.find(([p]) => p === best)?.[2] || viewport;
  const emergency = panels.find(p => p.classList.contains('emerg'));
  const emergencyMeasure = visible.find(([p]) => p === emergency);
  visible.forEach(([p, v]) => { const soft = snap && v > 0 && p !== best; if (p.classList.contains('feature-soft') !== soft) p.classList.toggle('feature-soft', soft); });
  if (best && max >= Math.min(bestHeight, viewport) * .55 && best !== activePanel) {
    if (activePanel) activePanel.classList.remove('panel-enter', 'panel-active');
    activePanel = best;
    best.classList.add('panel-active');
    if (!reduce) best.classList.add('panel-enter');
  }
  syncFilm(best, max, viewport);
  if (emergency && emergencyMeasure) {
    const amount = emergencyMeasure[1];
    const full = Math.min(emergencyMeasure[2], viewport);
    if (amount < full * .65) emergencyReady = true;
    if (emergencyReady && amount >= full * .96 && !reduce && !liteGraphics) {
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
  if (tabDrag?.moving) return;
  const nav = $('#tabs'), current = $('[aria-current="page"]', nav), marker = $('.tab-indicator', nav);
  if (!current || !nav.offsetWidth) return;
  marker.style.width = current.offsetWidth + 'px';
  marker.style.transform = `translateX(${current.offsetLeft}px)`;
  marker.classList.add('ready');
}


const mobileTabDrag = matchMedia('(max-width: 900px)');
let tabDrag = null, suppressTabClick = false;

function initTabDrag() {
  tabs.addEventListener('pointerdown', e => {
    if (!tabDrag) suppressTabClick = false;
    if ((mobileTabDrag.matches && !tabs.classList.contains('open')) || !e.isPrimary || e.button !== 0 || tabDrag) return;
    const links = $$('a[data-tab]', tabs);
    const current = $('[aria-current="page"]', tabs);
    if (!current) return;
    const startLink = e.target.closest('a[data-tab]');
    const center = a => a.offsetLeft + a.offsetWidth / 2;
    tabDrag = {
      id: e.pointerId, x: e.clientX, y: e.clientY, links, current,
      origin: center(current), fromCurrent: startLink === current, moving: false, target: current
    };
  });
  addEventListener('pointermove', e => {
    const d = tabDrag;
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moving) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { finishTabDrag(false); return; }
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      d.moving = true;
      tabs.classList.add('tab-dragging');
      if (typeof tabs.setPointerCapture === 'function') {
        try { tabs.setPointerCapture(e.pointerId); } catch (_) { }
      }
    }
    if (e.cancelable) e.preventDefault();
    const stops = d.links.map(a => ({ a, center: a.offsetLeft + a.offsetWidth / 2, width: a.offsetWidth }));
    const first = stops[0], last = stops[stops.length - 1];
    const raw = d.fromCurrent ? d.origin + dx : e.clientX - tabs.getBoundingClientRect().left + tabs.scrollLeft;
    const x = Math.max(first.center, Math.min(last.center, raw));
    let left = first, right = first;
    for (let i = 1; i < stops.length; i++) {
      right = stops[i]; left = stops[i - 1];
      if (x <= right.center) break;
    }
    const t = right.center === left.center ? 0 : (x - left.center) / (right.center - left.center);
    const width = left.width + (right.width - left.width) * t;
    const marker = $('.tab-indicator', tabs);
    marker.style.width = `${width}px`;
    marker.style.transform = `translateX(${x - width / 2}px)`;
    d.target = stops.reduce((a, b) => Math.abs(b.center - x) < Math.abs(a.center - x) ? b : a).a;
    d.links.forEach(a => a.classList.toggle('drag-target', a === d.target));
  }, { passive: false });
  addEventListener('pointerup', e => { if (tabDrag?.id === e.pointerId) finishTabDrag(true); });
  addEventListener('pointercancel', e => { if (tabDrag?.id === e.pointerId) finishTabDrag(false); });
  tabs.addEventListener('lostpointercapture', e => { if (e.target === tabs && tabDrag?.id === e.pointerId) finishTabDrag(false); });
  tabs.addEventListener('click', e => {
    if (suppressTabClick && e.detail !== 0) {
      e.preventDefault(); e.stopImmediatePropagation(); suppressTabClick = false;
    }
  }, true);
  tabs.addEventListener('dragstart', e => e.preventDefault());
  watchMedia(mobileTabDrag, () => finishTabDrag(false));
  addEventListener('blur', () => finishTabDrag(false));
}

function finishTabDrag(commit) {
  const d = tabDrag;
  if (!d) return;
  tabDrag = null;
  resetMenuCloseTimer();
  const current = $('[aria-current="page"]', tabs);
  const target = commit ? d.target : current;
  const changed = d.moving && commit && target && target !== current;
  if (changed) {
    d.links.forEach(a => {
      if (a === target) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  tabs.classList.remove('tab-dragging');
  d.links.forEach(a => a.classList.remove('drag-target'));
  if (typeof tabs.hasPointerCapture === 'function' && tabs.hasPointerCapture(d.id)) {
    try { tabs.releasePointerCapture(d.id); } catch (_) { }
  }
  if (!d.moving) return;
  suppressTabClick = true;
  if (target) {
    const marker = $('.tab-indicator', tabs);
    marker.style.width = `${target.offsetWidth}px`;
    marker.style.transform = `translateX(${target.offsetLeft}px)`;
    if (changed) location.hash = target.dataset.tab;
  }
}
