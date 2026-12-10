let hero;
function bindExplode() {
  const observer = new IntersectionObserver(entries => entries.forEach(e => {
    const box = e.target;
    if (!e.isIntersecting || !box.closest('.view.on')) box.classList.remove('explode');
    else if (e.intersectionRatio >= .55) box.classList.add('explode');
  }), { threshold: [0, .55] });
  $$('.pbox[data-cards]').forEach(b => observer.observe(b));
}
function bindContentIntro() {
  if (reduce) return;
  const selector = [
    '.view .band .brandmark',
    '.view h1:not(.hero h1)', '.view .hero h1 > span', '.view h2', '.view h3',
    '.view .lead', '.view .desc', '.view .fine', '.view .note',
    '.view .copy > .cta', '.view .copy > ul', '.view .copy > ol', '.view .copy > .qs',
    '.view .copy > .tag', '.view .stp > .pill', '.view .stp > p', '.view .stp > .act',
    '.view .val > p', '.view .team-role', '.view .team-description',
    '#v-download .dlgrid > div:first-child > .cta', '#v-download .dsteps',
    '#v-faq .faq > details', '.view .feature-top'
  ].join(',');
  const targets = $$(selector);
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      const el = e.target;
      if (!e.isIntersecting || !el.closest('.view.on')) el.classList.remove('intro-visible');
      else if (e.intersectionRatio >= .15) el.classList.add('intro-visible');
    }
  }, { threshold: [0, .15], rootMargin: '-58px 0px 0px 0px' });
  const siblingCounts = new Map();
  targets.forEach(el => {
    const parent = el.parentElement;
    const i = siblingCounts.get(parent) || 0;
    siblingCounts.set(parent, i + 1);
    el.classList.add('intro-target');
    el.style.setProperty('--intro-delay', `${Math.min(i, 3) * 85}ms`);
    observer.observe(el);
  });
}
function bindPhoneMotion() {
  if (reduce) return;
  const bases = { s4: [14, 2], s6: [0, 0], s8: [-12, 2], s13: [-12, 2], s14: [12, 2], s18: [14, 2], s20: [-10, 2] };
  const phones = $$('.tilt').map(t => ({ t, stage: t.closest('.stage'), base: bases[t.dataset.staticStyle] || (t.id === 'heroTilt' ? [-16, 3] : [-16, 2]) })).filter(o => o.stage);
  const stages = new Set(phones.map(o => o.stage));
  const visible = new Set();
  let frame = 0, lastUpdate = 0, pointer = null, gyro = null, origin = null;
  const clamp = (v, n) => Math.max(-n, Math.min(n, v));
  function paint(now) {
    frame = 0;
    if (liteGraphics || document.hidden || !visible.size) return;
    if (now - lastUpdate < 16) { schedule(); return; }
    lastUpdate = now;
    const rects = new Map();
    for (const o of phones) {
      if (!visible.has(o.stage) || !o.t.closest('.view.on')) continue;
      if (!rects.has(o.stage)) rects.set(o.stage, o.stage.getBoundingClientRect());
      const r = rects.get(o.stage);
      let x = o.base[0], y = o.base[1];
      if (pointer) {
        x += clamp((pointer.x - r.left - r.width / 2) / innerWidth, .65) * 18;
        y -= clamp((pointer.y - r.top - r.height / 2) / innerHeight, .65) * 10;
      } else if (gyro) { x += gyro.x; y += gyro.y; }
      const value = `rotateY(${x.toFixed(1)}deg) rotateX(${y.toFixed(1)}deg)`;
      if (o.t.style.transform !== value) o.t.style.transform = value;
    }
  }
  function schedule() { if (!liteGraphics && !frame && !document.hidden && visible.size) frame = requestAnimationFrame(paint); }
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
    }
    schedule();
  });
  stages.forEach(stage => observer.observe(stage));
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { pointer = { x: e.clientX, y: e.clientY }; schedule(); } }, { passive: true });
  function reset() { pointer = null; gyro = null; origin = null; schedule(); }
  document.addEventListener('pointerleave', reset);
  addEventListener('blur', reset);
  addEventListener('hashchange', reset);
  addEventListener('orientationchange', reset);
  document.addEventListener('visibilitychange', reset);
  mobileLayout.addEventListener('change', () => {
    cancelAnimationFrame(frame); frame = 0;
    for (const o of phones) o.t.style.removeProperty('transform');
    reset();
  });
  addEventListener('scroll', () => { if (pointer) schedule(); }, { passive: true });
  const orientationAPI = window.DeviceOrientationEvent;
  function sensor(e) {
    if (liteGraphics || document.hidden || !visible.size || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
    if (!origin) origin = { b: e.beta, g: e.gamma };
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180;
    const b = ((e.beta - origin.b + 540) % 360) - 180, g = ((e.gamma - origin.g + 540) % 360) - 180;
    gyro = { x: clamp((g * Math.cos(angle) + b * Math.sin(angle)) * .45, 12), y: clamp((-b * Math.cos(angle) + g * Math.sin(angle)) * .35, 9) };
    if (!pointer) schedule();
  }
  if (navigator.maxTouchPoints > 0 && orientationAPI && window.isSecureContext) {
    const enable = () => addEventListener('deviceorientation', sensor, { passive: true });
    if (typeof orientationAPI.requestPermission === 'function') {
      const button = mk('motion-access', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2" transform="rotate(22 12 12)"/><path d="M3 9a9 9 0 0 1 4-6M21 15a9 9 0 0 1-4 6"/></svg>', 'button');
      button.type = 'button'; button.setAttribute('aria-label', 'Enable device tilt for phone previews'); button.title = 'Enable device tilt';
      $('.header-actions').append(button);
      button.addEventListener('click', async () => {
        try { if (await orientationAPI.requestPermission() === 'granted') { enable(); button.hidden = true; } else button.title = 'Motion access denied'; }
        catch { button.title = 'Motion access unavailable'; }
      });
    } else enable();
  }
}

function bindTeamMotion() {
  if (reduce) return;
  const team = $('.team-members');
  if (!team) return;
  const preview = document.createElement('div');
  preview.className = 'team-preview';
  preview.setAttribute('aria-hidden', 'true');
  const float = document.createElement('div');
  float.className = 'team-preview-float';
  const content = document.createElement('div');
  content.className = 'team-preview-content';
  float.append(content);
  preview.append(float);
  document.body.append(preview);
  let current = null;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  function reset() {
    if (!current) return;
    current.classList.remove('avatar-hover');
    team.classList.remove('team-preview-open');
    preview.classList.remove('visible');
    current = null;
  }
  function position() {
    const r = current.getBoundingClientRect();
    const header = $('.top').getBoundingClientRect().bottom;
    const heading = $('#team-title').getBoundingClientRect();
    const w = preview.offsetWidth, h = preview.offsetHeight;
    const top = Math.max(header + 18, Math.min(heading.bottom + 12, innerHeight - h - 20));
    preview.style.left = `${clamp(r.left + r.width / 2 - w / 2, 14, innerWidth - w - 14)}px`;
    preview.style.top = `${clamp(r.top + r.height / 2 - h / 2, top, Math.max(top, innerHeight - h - 20))}px`;
  }
  function show(member) {
    if (current === member) return;
    if (current) current.classList.remove('avatar-hover');
    current = member;
    content.replaceChildren(...Array.from($('.team-motion', member).children, node => node.cloneNode(true)));
    $('img', content).loading = 'eager';
    preview.style.setProperty('--preview-rx', '0deg');
    preview.style.setProperty('--preview-ry', '0deg');
    preview.style.setProperty('--preview-x', '0px');
    preview.style.setProperty('--preview-y', '0px');
    position();
    member.classList.add('avatar-hover');
    team.classList.add('team-preview-open');
    preview.classList.add('visible');
  }
  function follow(e) {
    if (liteGraphics || e.pointerType !== 'mouse' || !matchMedia('(any-hover:hover) and (any-pointer:fine)').matches || !$('#v-about').classList.contains('on')) { reset(); return; }
    const hit = e.target.closest('.team-avatar-hit');
    const member = hit?.closest('.team-member');
    const r = current ? preview.getBoundingClientRect() : null;
    const inside = r && e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8;
    if (member) show(member);
    else if (!inside && !e.target.closest('.team-member.avatar-hover')) { reset(); return; }
    if (!current || liteGraphics) return;
    const p = preview.getBoundingClientRect();
    const x = clamp((e.clientX - p.left - p.width / 2) / (p.width / 2), -1, 1);
    const y = clamp((e.clientY - p.top - p.height / 2) / (p.height / 2), -1, 1);
    preview.style.setProperty('--preview-rx', `${-y * 14}deg`);
    preview.style.setProperty('--preview-ry', `${x * 18}deg`);
    preview.style.setProperty('--preview-x', `${x * 12}px`);
    preview.style.setProperty('--preview-y', `${y * 10}px`);
  }
  let teamFrame = 0, latestPointer;
  document.addEventListener('pointermove', e => {
    if (!current && (!$('#v-about').classList.contains('on') || !e.target.closest('.team-avatar-hit'))) return;
    latestPointer = e;
    if (!teamFrame) teamFrame = requestAnimationFrame(() => { teamFrame = 0; follow(latestPointer); });
  }, { passive: true });
  document.addEventListener('pointerleave', reset);
  document.addEventListener('pointercancel', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('hashchange', reset);
  window.addEventListener('scroll', reset, { passive: true });
  window.addEventListener('resize', reset);
  mobileLayout.addEventListener('change', reset);
  matchMedia('(any-hover:hover) and (any-pointer:fine)').addEventListener('change', reset);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') reset(); });
}
