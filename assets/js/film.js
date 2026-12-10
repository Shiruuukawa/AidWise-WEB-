let filmEngaged = false;
let filmGeneration = 0;
function updateTrailerSound() {
  const video = $('#homeTrailer'), button = $('#trailerSound');
  button.classList.toggle('is-unmuted', !video.muted);
  button.setAttribute('aria-pressed', String(!video.muted));
  button.setAttribute('aria-label', video.muted ? 'Unmute trailer' : 'Mute trailer');
}
function startFilm() {
  if (filmEngaged) return;
  const video = $('#homeTrailer');
  if (!video) return;
  filmEngaged = true;
  const generation = ++filmGeneration;
  video.currentTime = 0;
  video.volume = .3;
  video.muted = true;
  updateTrailerSound();
  video.play().catch(() => {
    if (!filmEngaged || generation !== filmGeneration) return;
    video.muted = true;
    updateTrailerSound();
    video.play().catch(() => { });
  });
}
function stopFilm() {
  filmEngaged = false;
  ++filmGeneration;
  const video = $('#homeTrailer');
  if (!video) return;
  video.pause();
  video.muted = true;
  video.volume = .3;
  video.currentTime = 0;
  updateTrailerSound();
}
function syncFilm(best, amount, viewport) {
  const panel = $('#homeFilm');
  if (!panel) return;
  const full = Math.min(viewport, panel.offsetHeight);
  if (best === panel && amount >= full * .88 && !document.hidden) startFilm();
  else if (best !== panel || amount < full * .55 || document.hidden) {
    if (filmEngaged) stopFilm();
  }
}
function initFilm() {
  const video = $('#homeTrailer'), button = $('#trailerSound');
  video.muted = true;
  video.volume = .3;
  updateTrailerSound();
  button.addEventListener('click', () => {
    video.volume = .3;
    video.muted = !video.muted;
    updateTrailerSound();
    if (filmEngaged && video.paused && !video.ended) video.play().catch(() => { });
  });
  video.addEventListener('volumechange', updateTrailerSound);
  const size = () => document.documentElement.style.setProperty('--film-header', $('.top').getBoundingClientRect().bottom + 'px');
  new ResizeObserver(size).observe($('.top'));
  size();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFilm();
    else queueFeatureFocus();
  });
}
