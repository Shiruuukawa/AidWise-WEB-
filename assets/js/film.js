let filmEngaged = false;
let filmGeneration = 0;
function updateTrailerSound() {
  const video = $('#homeTrailer'), button = $('#trailerSound');
  if (!video || !button) return;
  button.classList.toggle('is-unmuted', !video.muted);
  button.setAttribute('aria-pressed', String(!video.muted));
  button.setAttribute('aria-label', video.muted ? 'Unmute trailer' : 'Mute trailer');
}
function resetTrailer(video) {
  video.muted = true;
  video.defaultMuted = true;
  try { video.volume = .3; } catch (_) { }
  try { video.currentTime = 0; } catch (_) { }
  updateTrailerSound();
}
function showTrailerPlay(show) {
  const button = $('#trailerPlay');
  if (button) button.hidden = !show;
}
function playTrailer(video) {
  const generation = filmGeneration;
  const blocked = () => {
    if (filmEngaged && generation === filmGeneration) showTrailerPlay(true);
  };
  try {
    const result = video.play();
    if (result && typeof result.catch === 'function') result.catch(blocked);
  } catch (_) { blocked(); }
}
function startFilm() {
  if (filmEngaged) return;
  const video = $('#homeTrailer');
  if (!video) return;
  filmEngaged = true;
  ++filmGeneration;
  showTrailerPlay(false);
  resetTrailer(video);
  playTrailer(video);
}
function stopFilm() {
  filmEngaged = false;
  ++filmGeneration;
  const video = $('#homeTrailer');
  if (!video) return;
  video.pause();
  showTrailerPlay(false);
  resetTrailer(video);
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
  video.playsInline = true;
  video.setAttribute('webkit-playsinline', '');
  resetTrailer(video);
  button.addEventListener('click', () => {
    try { video.volume = .3; } catch (_) { }
    video.muted = !video.muted;
    updateTrailerSound();
    if (filmEngaged && video.paused && !video.ended) playTrailer(video);
  });
  $('#trailerPlay').addEventListener('click', () => {
    if (!filmEngaged) return;
    playTrailer(video);
  });
  video.addEventListener('playing', () => showTrailerPlay(false));
  video.addEventListener('volumechange', updateTrailerSound);
  video.addEventListener('pause', () => {
    if (filmEngaged && !video.ended && !document.hidden) showTrailerPlay(true);
  });
  const size = () => document.documentElement.style.setProperty('--film-header', $('.top').getBoundingClientRect().bottom + 'px');
  if (typeof ResizeObserver === 'function') new ResizeObserver(size).observe($('.top'));
  else addEventListener('resize', size, { passive: true });
  size();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopFilm();
    else queueFeatureFocus();
  });
  addEventListener('pagehide', stopFilm);
}
