const DOWNLOAD_URL = '';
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
  "mapbig": "assets/img/maps/campus-map.webp"
};
const DIM = { "home": [390, 900], "body": [421, 900], "types": [390, 916], "welcome": [390, 844], "sprain": [390, 844], "nose": [390, 844], "med": [390, 844], "emergency": [390, 962], "clinic": [390, 1222], "splash": [390, 900], "settings": [390, 900], "welcomescr": [390, 900] };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const mk = (cls, html, tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const im = (name, css) => { const i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = IMG[name]; if (css) Object.assign(i.style, css); return i; };
