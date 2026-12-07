const SB = '<span>9:41</span><span class="ic"><svg width="18" height="14" viewBox="0 0 18 14"><use href="assets/icons/icons.svg#wifi" width="100%" height="100%"/></svg><svg width="16" height="14" viewBox="0 0 16 14"><use href="assets/icons/icons.svg#signal" width="100%" height="100%"/></svg><svg width="26" height="13" viewBox="0 0 26 13"><use href="assets/icons/icons.svg#battery" width="100%" height="100%"/></svg></span>';
function pinned(name, split) {
  const [w, h] = DIM[name], s = 390 / w, H = h * s, sp = split * s;
  const lay = mk('lay');
  const top = im(name, { width: 390 + 'px', clipPath: `inset(0 0 ${H - sp}px 0)` }); top.className = 'rv';
  const bot = im(name, { width: 390 + 'px', top: (900 - H) + 'px', clipPath: `inset(${sp}px 0 0 0)` });
  lay.append(top, bot); lay._top = top; lay._H = H; lay._s = s; return lay;
}
function flat(name, fit) {
  const [w, h] = DIM[name], lay = mk('lay');
  if (fit && h > 900) { const s = 900 / h; lay.append(im(name, { width: (w * s) + 'px', left: ((390 - w * s) / 2) + 'px' })); }
  else lay.append(im(name, { width: '390px' })); return lay;
}
const KINDS = { home: () => flat('home'), splash: () => flat('splash'), settings: () => flat('settings'), welcomescr: () => flat('welcomescr'), clinic: () => flat('clinic'), types: () => flat('types', 1), emergency: () => flat('emergency', 1), body: () => pinned('body', 780), welcome: () => pinned('welcome', 690), sprain: () => pinned('sprain', 690), nose: () => pinned('nose', 690), med: () => pinned('med', 690) };
const CARDS = {
  home: [['home', [22, 150, 350, 32], 12, [90, -90, 170, 1.3]], ['home', [22, 192, 346, 194], 22, [-130, 50, 110, 1.2]], ['home', [22, 528, 350, 98], 16, [60, 190, 210, 1.28]]],
  clinic: [['clinic', [20, 150, 350, 200], 14, [-120, -100, 190, 1.18], 'map'], ['clinic', [24, 418, 342, 132], 22, [120, 10, 110, 1.12]], ['clinic', [41, 658, 308, 50], 14, [-60, 170, 250, 1.22]]]
};
function buildPhone(box) {
  const kind = box.dataset.phone;
  const ph = mk('phone'); ph.append(mk('sbtn p'), mk('sbtn v'));
  const fr = mk('frame'); const scr = mk('screen');
  if (kind === 'chatdemo') {
    const names = ['welcome', 'sprain', 'nose', 'med']; box._lays = names.map((n, i) => { const l = KINDS[n](); l.style.opacity = i ? 0 : 1; l.style.transition = 'opacity .5s'; scr.append(l); return l; });
  } else scr.append(KINDS[kind]());
  scr.append(mk('sb', SB)); if (!['splash', 'welcomescr'].includes(kind)) scr.append(mk('gp')); scr.append(mk('dim'), mk('glare'));
  fr.append(scr); ph.append(fr, mk('hole'));
  (CARDS[box.dataset.cards] || []).forEach(([n, c, r, [dx, dy, dz, sc], flag]) => {
    const d = mk('c3d' + (flag === 'map' ? ' map' : ''));
    if (flag === 'map') { d.tabIndex = 0; d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Enlarge the CCT campus map'); d.dataset.map = '1'; } Object.assign(d.style, { left: (9 + c[0]) + 'px', top: (9 + c[1]) + 'px', width: c[2] + 'px', height: c[3] + 'px', borderRadius: r + 'px' });
    d.style.setProperty('--dx', dx + 'px'); d.style.setProperty('--dy', dy + 'px'); d.style.setProperty('--dz', dz + 'px'); d.style.setProperty('--sc', sc);
    d.append(flag === 'map' ? im('mapbig') : im(n, { left: -c[0] + 'px', top: -c[1] + 'px', width: '390px' })); ph.append(d);
  });

  ph.querySelector('.hole').style.cssText = 'left:' + (9 + 187) + 'px;top:' + (9 + 14) + 'px;position:absolute;z-index:20';
  box.append(ph);
}
