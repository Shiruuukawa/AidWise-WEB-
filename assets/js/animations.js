let hero;
function bindExplode() {
  const observer = new IntersectionObserver(entries => entries.forEach(e => {
    e.target.classList.toggle('explode', e.isIntersecting);
  }), { threshold: .55 });
  $$('.pbox[data-cards]').forEach(b => observer.observe(b));
}
function bindPhoneMotion() {
  if (reduce) return;
  const phones = $$('.tilt').map(t => {
    const base = { s4: [14, 2], s6: [0, 0], s8: [-12, 2], s13: [-12, 2], s14: [12, 2], s18: [14, 2], s20: [-10, 2] }[t.dataset.staticStyle] || (t.id === 'heroTilt' ? [-16, 3] : [-16, 2]);
    return { t, stage: t.closest('.stage'), base, x: base[0], y: base[1] };
  });
  let px = innerWidth / 2, py = innerHeight / 2, inside = false;
  let gyroX = 0, gyroY = 0, origin = null, sensorReady = false;
  const clamp = (v, n) => Math.max(-n, Math.min(n, v));
  const orientationAPI = window.DeviceOrientationEvent;
  function sensor(e) {
    if (!Number.isFinite(e.beta) || !Number.isFinite(e.gamma)) return;
    const angle = (screen.orientation?.angle ?? window.orientation ?? 0) * Math.PI / 180;
    if (!origin) origin = { b: e.beta, g: e.gamma };
    const b = ((e.beta - origin.b + 540) % 360) - 180, g = ((e.gamma - origin.g + 540) % 360) - 180;
    gyroX = clamp((g * Math.cos(angle) + b * Math.sin(angle)) * .45, 12);
    gyroY = clamp((-b * Math.cos(angle) + g * Math.sin(angle)) * .35, 9);
    sensorReady = true;
  }
  function resetSensor() { origin = null; gyroX = gyroY = 0; sensorReady = false; }
  function enableSensor() { addEventListener('deviceorientation', sensor, { passive: true }); }
  if ((navigator.maxTouchPoints > 0 || matchMedia('(any-pointer:coarse)').matches) && orientationAPI && window.isSecureContext) {
    if (typeof orientationAPI.requestPermission === 'function') {
      const button = mk('motion-access', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="3" width="8" height="18" rx="2" transform="rotate(22 12 12)"/><path d="M3 9a9 9 0 0 1 4-6M21 15a9 9 0 0 1-4 6"/></svg>', 'button');
      button.type = 'button'; button.setAttribute('aria-label', 'Enable device tilt for phone previews'); button.title = 'Enable device tilt';
      $('.header-actions').append(button);
      button.addEventListener('click', async () => {
        try { if (await orientationAPI.requestPermission() === 'granted') { enableSensor(); button.hidden = true; } else { button.title = 'Motion access denied'; } }
        catch { button.title = 'Motion access unavailable'; }
      });
    } else enableSensor();
    addEventListener('orientationchange', resetSensor);
    document.addEventListener('visibilitychange', resetSensor);
  }
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; inside = e.pointerType === 'mouse'; }, { passive: true });
  document.addEventListener('pointerleave', () => inside = false);
  addEventListener('blur', () => inside = false);
  function tick() {
    for (const o of phones) {
      if (!o.t.closest('.view.on')) continue;
      const r = o.stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const dx = inside ? Math.max(-.65, Math.min(.65, (px - r.left - r.width / 2) / innerWidth)) : 0;
      const dy = inside ? Math.max(-.65, Math.min(.65, (py - r.top - r.height / 2) / innerHeight)) : 0;
      o.x += (o.base[0] + (inside ? dx * 18 : sensorReady ? gyroX : 0) - o.x) * .07; o.y += (o.base[1] + (inside ? -dy * 10 : sensorReady ? gyroY : 0) - o.y) * .07;
      o.t.style.transform = `rotateY(${o.x}deg) rotateX(${o.y}deg)`;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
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
    if (e.pointerType !== 'mouse' || !matchMedia('(any-hover:hover) and (any-pointer:fine)').matches || !$('#v-about').classList.contains('on')) { reset(); return; }
    const hit = e.target.closest('.team-avatar-hit');
    const member = hit?.closest('.team-member');
    const r = current ? preview.getBoundingClientRect() : null;
    const inside = r && e.clientX >= r.left - 8 && e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8;
    if (member) show(member);
    else if (!inside && !e.target.closest('.team-member.avatar-hover')) { reset(); return; }
    if (!current) return;
    const p = preview.getBoundingClientRect();
    const x = clamp((e.clientX - p.left - p.width / 2) / (p.width / 2), -1, 1);
    const y = clamp((e.clientY - p.top - p.height / 2) / (p.height / 2), -1, 1);
    preview.style.setProperty('--preview-rx', `${-y * 14}deg`);
    preview.style.setProperty('--preview-ry', `${x * 18}deg`);
    preview.style.setProperty('--preview-x', `${x * 12}px`);
    preview.style.setProperty('--preview-y', `${y * 10}px`);
  }
  document.addEventListener('pointermove', follow, { passive: true });
  document.addEventListener('pointerleave', reset);
  document.addEventListener('pointercancel', reset);
  window.addEventListener('blur', reset);
  window.addEventListener('hashchange', reset);
  window.addEventListener('scroll', reset, { passive: true });
  window.addEventListener('resize', reset);
  matchMedia('(any-hover:hover) and (any-pointer:fine)').addEventListener('change', reset);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') reset(); });
}
