let hero;
function bindExplode() {
  $$('.pbox[data-cards]').forEach(b => {
    if (b === hero) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { b.classList.add('explode'); } else if (!reduce) { b.classList.remove('explode'); } }), { threshold: .55 }); io.observe(b);
  });
}



function follow(t, st, by, bx, intro) {
  let tx = by, ty = bx, cx = by, cy = bx, run = false;
  const loop = () => { cx += (tx - cx) * .07; cy += (ty - cy) * .07; t.style.transform = `rotateY(${cx}deg) rotateX(${cy}deg)`; requestAnimationFrame(loop) };
  const start = () => { if (reduce || run) return; run = true; loop(); };
  if (intro) {
    t.addEventListener('animationend', () => { t.classList.remove('rise'); t.style.opacity = 1; t.style.transform = `rotateY(${by}deg) rotateX(${bx}deg)`; start(); });
    if (reduce) { t.classList.remove('rise'); t.style.transform = `rotateY(${by}deg) rotateX(${bx}deg)`; }
  }
  else start();
  addEventListener('pointermove', e => { const r = st.getBoundingClientRect(); if (!r.width) return; const x = (e.clientX - (r.left + r.width / 2)) / innerWidth, y = (e.clientY - (r.top + r.height / 2)) / innerHeight; tx = by + x * 18; ty = bx - y * 10; });
}
