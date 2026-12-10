const mobileLayout = matchMedia('(max-width: 1100px)');
const touchOnly = matchMedia('(any-pointer: coarse) and (any-hover: none)').matches;
let liteGraphics = mobileLayout.matches;
function syncGraphicsMode() {
  liteGraphics = mobileLayout.matches;
  document.documentElement.dataset.performance = liteGraphics ? 'lite' : 'full';
}
syncGraphicsMode();
mobileLayout.addEventListener('change', syncGraphicsMode);
function initPerformance() {
  const root = document.documentElement;
  const syncVisibility = () => root.classList.toggle('perf-hidden', document.hidden);
  document.addEventListener('visibilitychange', syncVisibility);
  syncVisibility();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('perf-visible', entry.isIntersecting && entry.intersectionRatio > 0);
  }, { threshold: 0 });
  $$('.feature-panel, .mqs, #v-download .phead, #v-faq .phead, #v-faq > .wrap').forEach(el => observer.observe(el));
}
