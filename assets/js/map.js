function initMap() {
  (function () {
    const lb = $('#lb'); $('#lbimg').src = IMG.mapbig;
    const card = $('.c3d.map'); let last = null;
    const img = $('#lbimg'); let isOpen = false, tm;

    const fromCard = () => { const r = card.getBoundingClientRect(), f = img.getBoundingClientRect(); return `translate(${r.left + r.width / 2 - (f.left + f.width / 2)}px,${r.top + r.height / 2 - (f.top + f.height / 2)}px) scale(${r.width / f.width})`; };
    const open = () => {
      if (isOpen || !card.closest('.pbox').classList.contains('explode')) return;
      isOpen = true; clearTimeout(tm); last = document.activeElement;
      img.style.transition = 'none'; img.style.transform = 'none';
      const start = fromCard();
      img.style.transform = start; img.style.borderRadius = '12px'; void img.offsetWidth;
      lb.classList.add('on'); lb.setAttribute('aria-hidden', 'false'); card.style.visibility = 'hidden';
      if (reduce || liteGraphics) { img.style.transform = 'none'; img.style.borderRadius = '22px'; return; }
      img.style.transition = 'transform .85s cubic-bezier(.2,.8,.2,1),border-radius .85s';
      img.style.transform = 'none'; img.style.borderRadius = '22px';
    };
    const close = () => {
      if (!isOpen) return; isOpen = false;
      const cur = img.style.transform; img.style.transition = 'none'; img.style.transform = 'none';
      const end = fromCard(); img.style.transform = cur || 'none'; void img.offsetWidth;
      lb.classList.remove('on'); lb.setAttribute('aria-hidden', 'true');
      if (!reduce && !liteGraphics) { img.style.transition = 'transform .7s cubic-bezier(.5,0,.15,1),border-radius .7s'; img.style.transform = end; img.style.borderRadius = '12px'; }
      tm = setTimeout(() => { card.style.visibility = ''; if (last && last.focus) last.focus({ preventScroll: true }); }, (reduce || liteGraphics) ? 0 : 640);
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    lb.addEventListener('click', close);
    addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('on')) close(); });
  })();
}
