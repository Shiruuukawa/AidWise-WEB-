function pinned(name, split) {
  const [w, h] = DIM[name], s = 390 / w, H = h * s, sp = split * s;
  const lay = mk('lay');
  const top = im(name, { width: 390 + 'px', clipPath: `inset(0 0 ${H - sp}px 0)` }); top.className = 'rv';
  const bot = im(name, { width: 390 + 'px', top: (840 - H) + 'px', clipPath: `inset(${sp}px 0 0 0)` });
  lay.append(top, bot); lay._top = top; lay._H = H; lay._s = s; return lay;
}
function flat(name, fit) {
  const [w, h] = DIM[name], lay = mk('lay');
  if (fit && h > 840) { const s = 840 / h; lay.append(im(name, { width: (w * s) + 'px', left: ((390 - w * s) / 2) + 'px' })); }
  else lay.append(im(name, { width: '390px' })); return lay;
}
const KINDS = { home: () => flat('home'), splash: () => flat('splash'), settings: () => flat('settings'), welcomescr: () => flat('welcomescr'), clinic: () => flat('clinic'), types: () => flat('types', 1), emergency: () => flat('emergency', 1), body: () => flat('body'), welcome: () => pinned('welcome', 735), sprain: () => pinned('sprain', 735), nose: () => pinned('nose', 735), med: () => pinned('med', 735) };
const CARDS = {
  home: [['home', [24, 147, 342, 45], 12, [90, -90, 170, 1.3]], ['home', [24, 207, 342, 200], 22, [-130, 50, 110, 1.2]], ['home', [20, 594, 350, 148], 16, [60, 115, 210, 1.28]]],
  clinic: [['clinic', [8, 345, 374, 211], 14, [-55, -25, 190, 1.18], 'map']]
};
function buildPhone(box) {
  const kind = box.dataset.phone;
  const ph = mk('phone'); ph.append(mk('sbtn p'), mk('sbtn v'));
  const fr = mk('frame'); const scr = mk('screen');
  if (kind === 'chatdemo') {
    const names = ['welcome', 'sprain', 'nose', 'med']; box._lays = names.map((n, i) => { const l = KINDS[n](); l.style.opacity = i ? 0 : 1; l.style.transition = 'opacity .5s'; scr.append(l); return l; });
  } else scr.append(KINDS[kind]());
  scr.append(mk('dim'), mk('glare'), mk('android-status', `<span class="status-time">9:41</span><span class="status-camera"></span><span class="status-icons"><svg width="92" height="24" viewBox="0 0 92 24" fill="none" aria-hidden="true"><g fill="#151515"><rect x="1" y="15" width="5" height="7" rx="2"/><rect x="9" y="11" width="5" height="11" rx="2"/><rect x="17" y="6" width="5" height="16" rx="2"/><rect x="25" y="1" width="5" height="21" rx="2" fill="#b0b0b0"/></g><g stroke="#151515" stroke-width="3.2" stroke-linecap="round"><path d="M38 8Q48 -1 58 8M42 13Q48 7 54 13M46 18Q48 16 50 18"/></g><circle cx="48" cy="21" r="1.5" fill="#151515"/><rect x="64" y="3" width="24" height="18" rx="6" fill="#b0b0b0"/><path d="M71 3h3v18h-3a7 7 0 0 1-7-7v-4a7 7 0 0 1 7-7Z" fill="#151515"/><rect x="89" y="9" width="2" height="6" rx="1" fill="#999"/></svg></span>`));
  fr.append(scr); ph.append(fr);
  (CARDS[box.dataset.cards] || []).forEach(([n, c, r, [dx, dy, dz, sc], flag]) => {
    const d = mk('c3d' + (flag === 'map' ? ' map' : ''));
    if (flag === 'map') { d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Enlarge the CCT campus map'); d.dataset.map = '1'; } Object.assign(d.style, { left: (9 + c[0]) + 'px', top: (9 + 42 + c[1] * 0.95) + 'px', width: c[2] + 'px', height: c[3] * 0.95 + 'px', borderRadius: r + 'px' });
    d.style.setProperty('--dx', dx + 'px'); d.style.setProperty('--dy', dy + 'px'); d.style.setProperty('--dz', dz + 'px'); d.style.setProperty('--sc', sc);
    d.append(flag === 'map' ? im('mapbig') : im(n, { left: -c[0] + 'px', top: -c[1] * 0.95 + 'px', width: '390px', transform: 'scaleY(.95)', transformOrigin: 'top left' })); ph.append(d);
  });

  box.append(ph);
}
