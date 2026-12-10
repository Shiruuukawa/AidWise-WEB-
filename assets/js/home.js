function initHome() {
  bindPhoneMotion();
  initFilm();
  bindTeamMotion();


  function renderMarquee() { $$('[data-mq]').forEach(tr => {
    const plus = '<svg viewBox="0 0 24 24"><use href="assets/icons/icons.svg#plus" width="100%" height="100%"/></svg>';
    const html = tr.dataset.mq.split(',').map(s => `<span>${s}</span>${plus}`).join(''); tr.innerHTML = reduce ? html : html + html;
  }); }
  renderMarquee();


  (function () { let d = 'M0 170 '; for (let x = 0; x < 1920; x += 420) { d += `L${x + 90} 170 L${x + 120} 148 L${x + 150} 170 L${x + 190} 170 L${x + 210} 205 L${x + 240} 25 L${x + 280} 300 L${x + 312} 170 L${x + 350} 170 L${x + 372} 142 L${x + 400} 170 ` } $('#ecg path').setAttribute('d', d + 'L1920 170'); })();


  (function () {
    const box = $('#v-features .pbox[data-phone="chatdemo"]'), lays = box._lays, btns = $$('#qs button');
    const END = [0, 555, 585, 610]; let cur = 0, timers = [], auto = true, visible = false;
    const clip = (l, y) => { l._top.style.clipPath = `inset(0 0 ${Math.max(0, l._H - y)}px 0)`; };
    function show(i, user) {
      timers.forEach(clearTimeout); timers = [];
      lays.forEach((l, k) => l.style.opacity = k === i ? 1 : 0);
      btns.forEach((b, k) => b.setAttribute('aria-pressed', k + 1 === i ? 'true' : 'false'));
      cur = i; if (!i) return; const l = lays[i];
      if (reduce || liteGraphics) { clip(l, END[i]); return; }
      l._top.style.transition = 'none'; clip(l, 147); void l._top.offsetWidth; l._top.style.transition = '';
      timers.push(setTimeout(() => clip(l, 245), 250));
      timers.push(setTimeout(() => clip(l, END[i]), 1300));
    }
    btns.forEach((b, k) => b.addEventListener('click', () => { auto = false; show(k + 1); }));
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && cur === 0) show(1); }, { threshold: .4 }); io.observe(box);
    if (!reduce) setInterval(() => { if (!liteGraphics && auto && visible && !document.hidden) show(cur >= 3 ? 1 : cur + 1); }, 6500);
  })();


  $('#toTop').addEventListener('click', () => document.documentElement.classList.contains('features-snap') ? scrollFeatureTo(0) : scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));



}

