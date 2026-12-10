const appleMobile = /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
document.documentElement.classList.toggle('apple-mobile', appleMobile);
function watchMedia(query, callback) {
  if (typeof query.addEventListener === 'function') query.addEventListener('change', callback);
  else if (typeof query.addListener === 'function') query.addListener(callback);
}
function viewportBottom() {
  const v = window.visualViewport;
  return appleMobile && v && Math.abs(v.scale - 1) < .02 ? v.height + v.offsetTop : innerHeight;
}
function viewportZoomed() {
  return appleMobile && window.visualViewport && Math.abs(window.visualViewport.scale - 1) >= .02;
}
const RELEASE_REPO = 'Shiruuukawa/AidWise-First-Aid-Guide-Mobile-Application-';
const RELEASE_URL = `https://github.com/${RELEASE_REPO}/releases/latest`;
const RELEASE_API = `https://api.github.com/repos/${RELEASE_REPO}/releases/latest`;
const IMG = {
  "home": "assets/img/app/home.webp",
  "body": "assets/img/app/body.webp",
  "types": "assets/img/app/types.webp",
  "welcome": "assets/img/chatbot/welcome.webp",
  "sprain": "assets/img/chatbot/sprain.webp",
  "nose": "assets/img/chatbot/nose.webp",
  "med": "assets/img/chatbot/med.webp",
  "emergency": "assets/img/app/emergency.webp",
  "clinic": "assets/img/app/clinic.webp",
  "splash": "assets/img/app/splash.webp",
  "settings": "assets/img/app/settings.webp",
  "welcomescr": "assets/img/app/welcomescr.webp",
  "mapbig": "assets/img/maps/campus-map.png"
};
const DIM = Object.fromEntries(Object.keys(IMG).filter(name => name !== "mapbig").map(name => [name, [390, 840]]));
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mk = (cls, html, tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const im = (name, css) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.loading = appleMobile && name !== 'mapbig' ? 'eager' : 'lazy'; i.src = IMG[name]; if (css) Object.assign(i.style, css); return i; };
