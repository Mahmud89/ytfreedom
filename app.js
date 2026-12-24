(function () {
'use strict';

var VER = '2.3.0';
function $(s, r) { return (r || document).querySelector(s); }
function $all(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function fmt(s) {
  s = Math.max(0, Math.floor(s || 0));
  var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
  return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x;
}
function fv(n) {
  n = +n;
  if (!n) return '';
  return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M views' : n >= 1e3 ? Math.round(n / 1e3) + 'K views' : n + ' views';
}
function relTime(iso) {
  if (!iso) return '';
  var t = Date.parse(iso);
  if (isNaN(t)) return '';
  var d = Math.floor((Date.now() - t) / 1000);
  if (d < 60) return 'just now';
  if (d < 3600) return Math.floor(d / 60) + 'm ago';
  if (d < 86400) return Math.floor(d / 3600) + 'h ago';
  if (d < 2592000) { var days = Math.floor(d / 86400); return days + (days === 1 ? ' day ago' : ' days ago'); }
  if (d < 31536000) { var mos = Math.floor(d / 2592000); return mos + (mos === 1 ? ' month ago' : ' months ago'); }
  var yrs = Math.floor(d / 31536000); return yrs + (yrs === 1 ? ' year ago' : ' years ago');
}
function chColor(name) {
  var cols = ['#c0392b', '#d35400', '#16a085', '#2980b9', '#27ae60', '#7f8c8d', '#b83b5e', '#3d5a80', '#6d597a', '#457b9d'];
  var s = String(name || 'Y'), h = 0;
  for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 997;
  return cols[h % cols.length];
}
function chInit(name) {
  var s = String(name || '?').trim();
  return s ? s.charAt(0).toUpperCase() : '?';
}
function toast(m) {
  var t = $('#toast');
  t.textContent = m;
  t.className = 'on';
  clearTimeout(toast.h);
  toast.h = setTimeout(function () { t.className = ''; }, 2400);
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

/* ---------- Inline SVG Icon Set ---------- */
function svg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
var IC = {
  home: svg('<path d="M12 3L3 10.5h2.5V20h5v-5.5h3V20h5v-9.5H21L12 3z"/>'),
  search: svg('<path d="M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16a6.47 6.47 0 004.23-1.57l.27.28v.79L19 20.5 20.5 19 15.5 14zm-6 0C7 14 5 12 5 9.5S7 5 9.5 5 14 7 14 9.5 12 14 9.5 14z"/>'),
  explore: svg('<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm2.2 12.2L7 17l2.8-7.2L17 7l-2.8 7.2z"/>'),
  music: svg('<path d="M12 3v10.55A4 4 0 1014 17V7h4V3h-6z"/>'),
  sports: svg('<path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 003.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>'),
  news: svg('<path d="M4 4h14l2 2v13a1 1 0 01-1 1H5a2 2 0 01-2-2V5a1 1 0 011-1zm2 4v3h5V8H6zm7 0v1h4V8h-4zm0 3v1h4v-1h-4zm-7 3v1h11v-1H6zm0 3v1h8v-1H6z"/>'),
  edu: svg('<path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>'),
  tech: svg('<path d="M20 18c1.1 0 2-.9 2-2V6a2 2 0 00-2-2H4a2 2 0 00-2 2v10a2 2 0 002 2H0v2h24v-2h-4zM4 6h16v10H4V6z"/>'),
  sci: svg('<path d="M7 2v2h1v6.2L3.5 18a2 2 0 001.7 3h13.6a2 2 0 001.7-3L16 10.2V4h1V2H7zm3 2h4v6.8l3.7 6.2H6.3L10 10.8V4z"/>'),
  doc: svg('<path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V4h-4z"/>'),
  ent: svg('<path d="M21 6H3a2 2 0 00-2 2v8a2 2 0 002 2h18a2 2 0 002-2V8a2 2 0 00-2-2zm-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm4-3a1.5 1.5 0 110-3 1.5 1.5 0 010 3z"/>'),
  travel: svg('<path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>'),
  cook: svg('<path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/>'),
  kids: svg('<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm-3.5 7a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm7 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm-3.5 9.5a5.5 5.5 0 01-4.8-2.8h9.6a5.5 5.5 0 01-4.8 2.8z"/>'),
  subs: svg('<path d="M20 8H4V6h16v2zm-2-6H6v2h12V2zm4 10v8a2 2 0 01-2 2H4a2 2 0 01-2-2v-8a2 2 0 012-2h16a2 2 0 012 2zm-6 4l-6-3.27v6.54L16 16z"/>'),
  lib: svg('<path d="M4 6H2v14a2 2 0 002 2h14v-2H4V6zm16-4H8a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2zm-8 12.5v-9l6 4.5-6 4.5z"/>'),
  hist: svg('<path d="M13 3a9 9 0 00-9 9H1l3.89 3.89.07.14L9 12H6a7 7 0 117 7 6.95 6.95 0 01-4.95-2.05l-1.41 1.41A8.95 8.95 0 0013 21a9 9 0 000-18zm-1 5v5l4.28 2.54.72-1.21-3.5-2.08V8H12z"/>'),
  fav: svg('<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5A5.5 5.5 0 017.5 3c1.74 0 3.41.81 4.5 2.09A6 6 0 0116.5 3 5.5 5.5 0 0122 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>'),
  queue: svg('<path d="M3 10h11v2H3v-2zm0-4h11v2H3V6zm0 8h7v2H3v-2zm13-1v8l6-4-6-4z"/>'),
  set: svg('<path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 00.12-.61l-1.92-3.32a.5.5 0 00-.59-.22l-2.39.96a7.03 7.03 0 00-1.62-.94l-.36-2.54a.48.48 0 00-.48-.41h-3.84a.48.48 0 00-.48.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 00-.59.22L2.74 8.87a.48.48 0 00.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 00-.12.61l1.92 3.32c.12.22.37.3.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.5.5 0 00-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1112 8.4a3.6 3.6 0 010 7.2z"/>'),
  play: svg('<path d="M8 5v14l11-7z"/>'),
  pause: svg('<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>'),
  prev: svg('<path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>'),
  next: svg('<path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>'),
  rw: svg('<path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z"/>'),
  ff: svg('<path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z"/>'),
  vol: svg('<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>'),
  mute: svg('<path d="M16.5 12A4.5 4.5 0 0014 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0021 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 003.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>'),
  cc: svg('<path d="M19 4H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-4a1 1 0 011-1h3a1 1 0 011 1v1zm7 0h-1.5v-.5h-2v3h2V13H18v1a1 1 0 01-1 1h-3a1 1 0 01-1-1v-4a1 1 0 011-1h3a1 1 0 011 1v1z"/>'),
  speed: svg('<path d="M20.38 8.57l-1.23 1.85a8 8 0 01-.22 7.58H5.07A8 8 0 0115.58 6.85l1.85-1.23A10 10 0 003.35 19a2 2 0 001.72 1h13.85a2 2 0 001.74-1 10 10 0 00-.27-10.44zm-9.79 6.84a2 2 0 002.83 0l5.66-8.49-8.49 5.66a2 2 0 000 2.83z"/>'),
  list: svg('<path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/>'),
  close: svg('<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>'),
  more: svg('<path d="M12 8a2 2 0 110-4 2 2 0 010 4zm0 6a2 2 0 110-4 2 2 0 010 4zm0 6a2 2 0 110-4 2 2 0 010 4z"/>'),
  plus: svg('<path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>'),
  check: svg('<path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>'),
  chevL: svg('<path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>'),
  chevR: svg('<path d="M10 6L8.59 7.41 13.17 12l-4.58 4.59L10 18l6-6z"/>'),
  channel: svg('<path d="M12 2a5 5 0 100 10 5 5 0 000-10zm0 12c-4.42 0-8 2.24-8 5v3h16v-3c0-2.76-3.58-5-8-5z"/>'),
  trash: svg('<path d="M6 19a2 2 0 002 2h8a2 2 0 002-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>'),
  bs: svg('<path d="M22 3H7c-.69 0-1.23.35-1.59.88L0 12l5.41 8.11c.36.53.9.89 1.59.89h15a2 2 0 002-2V5a2 2 0 00-2-2zm-3 12.59L17.59 17 14 13.41 10.41 17 9 15.59 12.59 12 9 8.41 10.41 7 14 10.59 17.59 7 19 8.41 15.41 12 19 15.59z"/>')
};

/* ---------- Responsive 1920x1080 Stage Scaling ---------- */
function fitStage() {
  var st = $('#stage');
  if (!st) return;
  var vw = window.innerWidth, vh = window.innerHeight;
  var sc = Math.min(vw / 1920, vh / 1080);
  if (Math.abs(sc - 1) < 0.005) {
    st.style.transform = '';
  } else {
    st.style.transform = 'scale(' + sc.toFixed(4) + ')';
  }
}
window.addEventListener('resize', fitStage);

/* ---------- Living-room Clock & HUD ---------- */
function updateClock() {
  var d = new Date(), h = d.getHours(), m = d.getMinutes(), ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  var txt = h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  var hc = $('#hud-clock'), pc = $('#pclock');
  if (hc) hc.textContent = S.showClock ? txt : '';
  if (pc) pc.textContent = S.showClock ? txt : '';
}
setInterval(updateClock, 15000);

/* ---------- Storage: settings, favorites, history, queue, search history ---------- */
var Store = {
  get: function (k, d) { try { var v = localStorage.getItem('ftv.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('ftv.' + k, JSON.stringify(v)); } catch (e) {} }
};
var S = Object.assign({
  filter: true, maxShort: 180, dark: true, autoplay: true, autoNext: true, autoRecover: true,
  region: 'BD', quality: 'auto', apiKey: '', showClock: true, ambient: true, speed: 1,
  playerEngine: 'youtube', invidiousInstance: ''
}, Store.get('settings', {}));
if (S.invidiousInstance === 'auto') S.invidiousInstance = '';
if (!S.apiKey && window.FTV_CONFIG) S.apiKey = window.FTV_CONFIG.apiKey || '';
function save() { Store.set('settings', S); }
function theme() {
  document.body.className = S.dark ? '' : 'light';
  var amb = $('#ambient');
  if (amb) amb.style.display = S.ambient ? '' : 'none';
}
function packVideo(v) {
  return {
    id: v.id, title: v.title, channel: v.channel, channelId: v.channelId || '',
    thumb: v.thumb, thumbHi: v.thumbHi || v.thumb, dur: v.dur || 0,
    views: v.views || 0, live: !!v.live, pub: v.pub || '', desc: (v.desc || '').slice(0, 260)
  };
}
var Fav = {
  list: Store.get('fav', []),
  has: function (id) { return this.list.some(function (v) { return v.id === id; }); },
  toggle: function (v) {
    if (this.has(v.id)) { this.remove(v.id); return false; }
    this.list.unshift(packVideo(v));
    Store.set('fav', this.list);
    return true;
  },
  remove: function (id) { this.list = this.list.filter(function (v) { return v.id !== id; }); Store.set('fav', this.list); },
  clear: function () { this.list = []; Store.set('fav', this.list); }
};
var Queue = {
  list: Store.get('queue', []),
  has: function (id) { return this.list.some(function (v) { return v.id === id; }); },
  toggle: function (v) {
    if (this.has(v.id)) { this.remove(v.id); return false; }
    this.list.push(packVideo(v));
    Store.set('queue', this.list);
    return true;
  },
  remove: function (id) { this.list = this.list.filter(function (v) { return v.id !== id; }); Store.set('queue', this.list); },
  clear: function () { this.list = []; Store.set('queue', this.list); }
};
var Hist = {
  list: Store.get('hist', []),
  save: function () { Store.set('hist', this.list); },
  get: function (id) { for (var i = 0; i < this.list.length; i++) if (this.list[i].id === id) return this.list[i]; return null; },
  add: function (v) {
    var o = this.get(v.id), p = o ? o.pos : 0;
    this.list = this.list.filter(function (x) { return x.id !== v.id; });
    var entry = packVideo(v); entry.t = Date.now(); entry.pos = p || 0;
    this.list.unshift(entry);
    this.list = this.list.slice(0, 200);
    this.save();
  },
  set: function (id, p) { var o = this.get(id); if (o) { o.pos = p; this.save(); } },
  progress: function (id, durSec) {
    var o = this.get(id);
    if (!o || !o.pos || o.pos < 10) return 0;
    var d = durSec || o.dur;
    if (!d) return 0;
    return clamp(o.pos / d * 100, 0, 100);
  },
  unfinished: function () {
    return this.list.filter(function (v) {
      if (!v.pos || v.pos < 10) return false;
      if (!v.dur) return true;
      return v.pos < v.dur * 0.94;
    });
  },
  remove: function (id) { this.list = this.list.filter(function (v) { return v.id !== id; }); this.save(); },
  clear: function () { this.list = []; this.save(); }
};
var SHist = {
  list: Store.get('searchHist', []),
  add: function (q) {
    q = String(q || '').trim();
    if (!q) return;
    this.list = this.list.filter(function (x) { return x.toLowerCase() !== q.toLowerCase(); });
    this.list.unshift(q);
    this.list = this.list.slice(0, 12);
    Store.set('searchHist', this.list);
  },
  clear: function () { this.list = []; Store.set('searchHist', this.list); }
};

/* ---------- Google Sign-in (OAuth TV Device Flow) ---------- */
var CFG = window.FTV_CONFIG || {};
var Auth = {
  d: Store.get('auth', null), run: 0,
  on: function () { return !!(this.d && this.d.refresh); },
  save: function () { Store.set('auth', this.d); },
  out: function () { this.d = null; Store.set('auth', null); cache = {}; },
  post: function (url, o) {
    var body = Object.keys(o).map(function (k) { return k + '=' + encodeURIComponent(o[k]); }).join('&');
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok || j.error) throw { err: j.error || 'http', desc: j.error_description }; return j; });
    }, function () { throw { err: 'net' }; });
  },
  ensure: function () {
    var A = this;
    if (!A.on()) return Promise.reject({ code: 'nosignin' });
    if (A.d.access && Date.now() < A.d.exp - 60000) return Promise.resolve(A.d.access);
    return A.post('https://oauth2.googleapis.com/token', {
      client_id: CFG.clientId, client_secret: CFG.clientSecret, refresh_token: A.d.refresh, grant_type: 'refresh_token'
    }).then(function (j) {
      A.d.access = j.access_token; A.d.exp = Date.now() + j.expires_in * 1000; A.save(); return A.d.access;
    }).catch(function (e) {
      if (e && e.err === 'invalid_grant') A.out();
      throw e && e.err === 'net' ? { code: 'net' } : { code: 'nosignin' };
    });
  }
};

/* ---------- YouTube Data API v3 Service ---------- */
var cache = {};
function api(path, params, auth) {
  if (!S.apiKey) return Promise.reject({ code: 'nokey' });
  if (!navigator.onLine) return Promise.reject({ code: 'offline' });
  var p = Object.assign({}, params, { key: S.apiKey });
  var q = Object.keys(p).filter(function (k) { return p[k] !== '' && p[k] != null; })
    .map(function (k) { return k + '=' + encodeURIComponent(p[k]); }).join('&');
  var url = 'https://www.googleapis.com/youtube/v3/' + path + '?' + q;
  var c = cache[url];
  if (c && Date.now() - c.t < 300000) return Promise.resolve(c.d);
  return (auth ? Auth.ensure() : Promise.resolve(null)).then(function (tk) {
    var ctl = window.AbortController ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    var opt = ctl ? { signal: ctl.signal } : {};
    if (tk) opt.headers = { Authorization: 'Bearer ' + tk };
    return fetch(url, opt).then(function (r) {
      clearTimeout(tm);
      return r.json().then(function (j) {
        if (!r.ok) {
          var er = j.error && j.error.errors && j.error.errors[0];
          throw { code: 'api', status: r.status, reason: er ? er.reason : '' };
        }
        cache[url] = { t: Date.now(), d: j };
        return j;
      });
    }).catch(function (e) {
      clearTimeout(tm);
      if (e && e.code) throw e;
      throw { code: e && e.name === 'AbortError' ? 'timeout' : 'net' };
    });
  });
}
function errMsg(e) {
  var c = e && e.code;
  if (c === 'nokey') return 'Add your YouTube Data API key in Settings (or in config.js) to load live videos.';
  if (c === 'offline' || c === 'net') return 'No internet connection. Check your network and try again.';
  if (c === 'nosignin') return 'Your sign-in expired. Sign in again from Settings.';
  if (c === 'timeout') return 'The request timed out. Please try again.';
  if (c === 'api') {
    if (e.status === 401) return 'Your sign-in expired. Sign in again from Settings.';
    if (/quota|limit/i.test(e.reason)) return 'The YouTube API daily quota has been reached. Try again tomorrow or switch API keys in Settings.';
    if (/key/i.test(e.reason) || e.status === 400) return 'The API key is invalid or the request was rejected. Check your key in Settings.';
    if (e.status === 403) return 'Access denied by YouTube. Ensure YouTube Data API v3 is enabled for this key.';
    return 'YouTube request failed (error ' + e.status + ').';
  }
  return 'Something went wrong. Please try again.';
}

/* ---------- Shorts Filtering Engine ---------- */
function dur(iso) {
  var m = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso || '');
  return m ? (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0) : 0;
}
var Shorts = {
  reason: function (it) {
    var sn = it.snippet || {}, d = dur(it.contentDetails && it.contentDetails.duration);
    var title = sn.title || '', desc = (sn.description || '').slice(0, 800), tags = (sn.tags || []).join(' ');
    if (/#(shorts?|ytshorts|youtubeshorts)\b/i.test(title + ' ' + desc)) return 'hashtag';
    if (/(^|\s)#?(shorts|ytshorts|youtubeshorts)(\s|$)/i.test(tags)) return 'tag';
    if (/youtube\.com\/shorts\//i.test(desc)) return 'url';
    if (/\b(youtube|yt)\s?shorts\b|\(shorts\)|\|\s*shorts\b|\bshorts\s+video\b/i.test(title)) return 'keyword';
    var th = sn.thumbnails || {};
    for (var k in th) if (th[k] && th[k].height > th[k].width) return 'portrait';
    if (d > 0 && d <= S.maxShort) return 'duration';
    return '';
  }
};
function norm(it) {
  var sn = it.snippet, th = sn.thumbnails || {};
  var med = (th.medium || th.high || th.default || {}).url || ('https://i.ytimg.com/vi/' + it.id + '/mqdefault.jpg');
  var hi = (th.maxres || th.standard || th.high || th.medium || {}).url || med;
  return {
    id: it.id,
    title: sn.title,
    channel: sn.channelTitle,
    channelId: sn.channelId || '',
    thumb: med,
    thumbHi: hi,
    dur: dur(it.contentDetails.duration),
    views: it.statistics && it.statistics.viewCount,
    live: sn.liveBroadcastContent === 'live',
    pub: sn.publishedAt || '',
    desc: (sn.description || '').replace(/\s+/g, ' ').trim().slice(0, 260)
  };
}
function filt(items) {
  return items.filter(function (it) {
    if (!it.snippet || !it.contentDetails || !it.id) return false;
    if (it.status && it.status.embeddable === false) return false;
    if (it.snippet.liveBroadcastContent === 'upcoming') return false;
    return !S.filter || !Shorts.reason(it);
  }).map(norm);
}
var PARTS = 'snippet,contentDetails,statistics,status';
function details(ids) {
  return ids.length ? api('videos', { part: PARTS, id: ids.join(',') }).then(function (j) { return j.items || []; }) : Promise.resolve([]);
}
function popular(tok, cat) {
  return api('videos', { part: PARTS, chart: 'mostPopular', regionCode: S.region, maxResults: 50, pageToken: tok, videoCategoryId: cat })
    .then(function (j) { return { items: filt(j.items || []), next: j.nextPageToken }; });
}
function searchSrc(q, cat) {
  return function (tok) {
    return api('search', {
      part: 'snippet', type: 'video', videoEmbeddable: 'true', safeSearch: 'moderate',
      q: q, regionCode: S.region, maxResults: 25, pageToken: tok, videoCategoryId: cat
    }).then(function (j) {
      var ids = (j.items || []).map(function (i) { return i.id && i.id.videoId; }).filter(Boolean);
      return details(ids).then(function (d) { return { items: filt(d), next: j.nextPageToken }; });
    });
  };
}
function chanSrc(channelId) {
  return function (tok) {
    return api('search', {
      part: 'snippet', type: 'video', order: 'date', videoEmbeddable: 'true',
      channelId: channelId, maxResults: 25, pageToken: tok
    }).then(function (j) {
      var ids = (j.items || []).map(function (i) { return i.id && i.id.videoId; }).filter(Boolean);
      return details(ids).then(function (d) { return { items: filt(d), next: j.nextPageToken }; });
    });
  };
}
function subsSrc() {
  var chans = null, i = 0;
  return function () {
    var p = chans ? Promise.resolve(chans) : api('subscriptions', { part: 'snippet', mine: 'true', maxResults: 50, order: 'relevance' }, true).then(function (j) {
      chans = (j.items || []).map(function (x) { return x.snippet.resourceId.channelId; });
      return chans;
    });
    return p.then(function (cs) {
      var batch = cs.slice(i, i + 10);
      i += 10;
      return Promise.all(batch.map(function (c) {
        return api('playlistItems', { part: 'contentDetails', playlistId: 'UU' + c.slice(2), maxResults: 5 }).catch(function () { return { items: [] }; });
      })).then(function (rs) {
        var ids = [];
        rs.forEach(function (r) { (r.items || []).forEach(function (it) { ids.push(it.contentDetails.videoId); }); });
        return details(ids.slice(0, 50)).then(function (d) {
          d.sort(function (a, b) { return a.snippet.publishedAt < b.snippet.publishedAt ? 1 : -1; });
          return { items: filt(d), next: i < cs.length ? 'x' : undefined };
        });
      });
    });
  };
}
function likedSrc(tok) {
  return api('videos', { part: PARTS, myRating: 'like', maxResults: 50, pageToken: tok }, true)
    .then(function (j) { return { items: filt(j.items || []), next: j.nextPageToken }; });
}
function plSrc(id) {
  return function (tok) {
    return api('playlistItems', { part: 'contentDetails', playlistId: id, maxResults: 50, pageToken: tok }, true)
      .then(function (j) {
        var ids = (j.items || []).map(function (i) { return i.contentDetails.videoId; });
        return details(ids).then(function (d) { return { items: filt(d), next: j.nextPageToken }; });
      });
  };
}
function Pager(src) { this.src = src; this.tok = ''; this.done = false; this.items = []; this.seen = {}; }
Pager.prototype.more = function () {
  var me = this, added = [], n = 0;
  function step() {
    if (me.done || n >= 3 || added.length >= 12) return Promise.resolve(added);
    n++;
    return me.src(me.tok || undefined).then(function (r) {
      me.tok = r.next;
      if (!r.next) me.done = true;
      r.items.forEach(function (v) { if (!me.seen[v.id]) { me.seen[v.id] = 1; me.items.push(v); added.push(v); } });
      return step();
    });
  }
  return step();
};

/* ---------- Navigation / Spatial Remote Engine ---------- */
function activeRoot() {
  if (!$('#modal').hidden) return $('#modal');
  if (!$('#player').hidden) return $('#player');
  return $('#app');
}
function focusables(root) {
  root = root || activeRoot();
  return $all('.f', root).filter(function (e) { return e.offsetWidth > 0 && e.offsetHeight > 0; });
}
function sbExpand(on) {
  var app = $('#app');
  if (on) app.classList.add('sb-exp');
  else app.classList.remove('sb-exp');
}
function focusEl(e) {
  if (!e) return;
  e.focus({ preventScroll: true });
  var sb = $('#sidebar');
  if (sb && sb.contains(e)) {
    sbExpand(true);
    return;
  }
  if ($('#app').classList.contains('sb-exp') && $('#main').contains(e)) sbExpand(false);
  // Smooth horizontal row alignment for YouTube TV carousels
  var row = e.closest && (e.closest('.row') || e.closest('.dr-row') || e.closest('.chips-bar'));
  if (row) {
    var rr = row.getBoundingClientRect(), er = e.getBoundingClientRect();
    var pad = 48;
    if (er.left < rr.left + pad) row.scrollLeft -= (rr.left + pad - er.left);
    else if (er.right > rr.right - pad) row.scrollLeft += (er.right - (rr.right - pad));
  }
  // Smooth vertical scrolling inside #main
  var main = $('#main');
  if (main && main.contains(e)) {
    var mr = main.getBoundingClientRect(), r = e.getBoundingClientRect();
    if (r.top < mr.top + 80) main.scrollTop -= (mr.top + 80 - r.top);
    else if (r.bottom > mr.bottom - 50) main.scrollTop += (r.bottom - (mr.bottom - 50));
  }
}
function focusFirst() {
  var l = $('#main .card.f') || $('#main .f') || $('#nav .nb.on') || $('#nav .f');
  if (l) focusEl(l);
}
function afterLoad() {
  var a = document.activeElement;
  if (!a || a === document.body || !a.isConnected || !a.classList.contains('f')) focusFirst();
}
function move(dir) {
  var root = activeRoot();
  var a = document.activeElement;
  if (!a || !a.classList || !a.classList.contains('f') || !a.isConnected || !root.contains(a)) {
    var list = focusables(root);
    if (list.length) focusEl(list[0]);
    return;
  }
  var sb = $('#sidebar');
  var inSb = root === $('#app') && sb.contains(a);
  if (dir === 'right' && inSb) {
    sbExpand(false);
    var mFirst = $('#main .card.f') || $('#main .f');
    if (mFirst) { focusEl(mFirst); return; }
  }
  var r = a.getBoundingClientRect(), best = null, bs = 1e12;
  var cands = focusables(root);
  for (var i = 0; i < cands.length; i++) {
    var c = cands[i];
    if (c === a) continue;
    if (inSb && !sb.contains(c) && (dir === 'up' || dir === 'down')) continue;
    if (!inSb && root === $('#app') && sb.contains(c) && dir !== 'left') continue;
    var q = c.getBoundingClientRect();
    var dx = (q.left + q.right - r.left - r.right) / 2;
    var dy = (q.top + q.bottom - r.top - r.bottom) / 2;
    var p, s;
    if (dir === 'left' || dir === 'right') {
      if (dir === 'left' ? dx >= -2 : dx <= 2) continue;
      p = Math.abs(dx); s = Math.abs(dy);
    } else {
      if (dir === 'up' ? dy >= -2 : dy <= 2) continue;
      p = Math.abs(dy); s = Math.abs(dx);
    }
    var sc = p + s * 2.8;
    if (sc < bs) { bs = sc; best = c; }
  }
  if (!best && dir === 'left' && !inSb && root === $('#app')) {
    best = $('#nav .nb.on') || $('#nav .nb.f');
  }
  if (best) focusEl(best);
}
function exitApp() {
  try { if (window.webOS && window.webOS.platformBack) { window.webOS.platformBack(); return; } } catch (e) {}
  window.close();
}

/* ---------- App Router & Categories ---------- */
var CATS = [
  ['Education', 'educational lectures explained', '27', IC.edu, 'linear-gradient(135deg,#1d4350,#283e51)', 'Deep dives, courses & lectures'],
  ['Technology', 'technology reviews explained', '28', IC.tech, 'linear-gradient(135deg,#16222a,#3a6073)', 'Reviews, gadgets & engineering'],
  ['Science', 'science documentary explained', '28', IC.sci, 'linear-gradient(135deg,#0f3d3e,#1b6b63)', 'Space, physics & discoveries'],
  ['News', 'world news today full report', '25', IC.news, 'linear-gradient(135deg,#5a1818,#261212)', 'Headlines & full briefings'],
  ['Documentary', 'full documentary HD', '', IC.doc, 'linear-gradient(135deg,#2b2620,#564332)', 'Feature-length films & stories'],
  ['Entertainment', 'entertainment full episode', '24', IC.ent, 'linear-gradient(135deg,#3e1e2c,#6b2c3f)', 'Comedy, culture & late-night'],
  ['Music', 'music concert live session', '10', IC.music, 'linear-gradient(135deg,#1b2845,#3b5284)', 'Concerts, albums & live sessions'],
  ['Sports', 'sports highlights full game', '17', IC.sports, 'linear-gradient(135deg,#1b4332,#2d6a4f)', 'Highlights, analysis & replays'],
  ['Travel', 'travel documentary 4k vlog', '19', IC.travel, 'linear-gradient(135deg,#1c3b57,#2f6690)', 'Destinations & cinema walks'],
  ['Cooking', 'cooking recipes chef tutorial', '', IC.cook, 'linear-gradient(135deg,#5c2c16,#8f4a24)', 'Kitchen craft & world cuisine'],
  ['Kids and Family', 'kids cartoons family friendly full episode', '', IC.kids, 'linear-gradient(135deg,#30475e,#526d82)', 'Stories, learning & family shows']
];
var QUICK_TOPICS = ['Full documentary', '4K nature walk', 'Tech review', 'Science explained', 'Live jazz concert', 'World news today', 'Cooking masterclass', 'History lecture', 'Sports highlights', 'Space exploration'];

var SC = {}, stack = [], cur = { n: 'home' }, lastQ = '', homeChip = 'all', libTab = 'hist', setTab = 'play';
var heroTimer = null;

/* ---------- Collapsible Left Rail Sidebar ---------- */
function buildNav() {
  var nav = $('#nav'), foot = $('#sb-foot');
  nav.innerHTML = ''; foot.innerHTML = '';
  var grp = { lib: 'lib', fav: 'lib', queue: 'lib', liked: 'lib', pls: 'lib', plist: 'lib', cat: 'cats', channel: 'cats' };
  var on = grp[cur.n] || cur.n;
  if (cur.n === 'hist' || (cur.n === 'lib' && libTab === 'hist')) on = 'hist';
  if (cur.n === 'cat' && cur.p && cur.p[0] === 'Music') on = 'music';
  if (cur.n === 'cat' && cur.p && cur.p[0] === 'Sports') on = 'sports';
  if (cur.n === 'cat' && cur.p && cur.p[0] === 'News') on = 'news';

  function addItem(host, id, label, iconHtml, fn, isActive) {
    var b = el('div', 'nb f' + (isActive ? ' on' : ''));
    b.tabIndex = 0;
    b.innerHTML = '<span class="nb-ic">' + iconHtml + '</span><span class="nb-lb">' + esc(label) + '</span>';
    b.onclick = function () { sbExpand(false); fn(); };
    b.onfocus = function () { sbExpand(true); };
    host.appendChild(b);
    return b;
  }

  // Account avatar item
  var acctLabel = Auth.on() ? (Auth.d && Auth.d.name ? Auth.d.name : 'Account') : 'Sign in';
  var avHtml = '<span class="nb-av' + (Auth.on() ? ' signed' : '') + '">' + esc(Auth.on() ? chInit(Auth.d && Auth.d.name || 'Y') : '?') + '</span>';
  addItem(nav, 'acct', acctLabel, avHtml, function () { if (Auth.on()) { setTab = 'acct'; root('set'); } else go('signin'); }, cur.n === 'signin');

  nav.appendChild(el('div', 'sb-sep'));
  addItem(nav, 'search', 'Search', IC.search, function () { root('search'); }, on === 'search');
  addItem(nav, 'home', 'Home', IC.home, function () { root('home'); }, on === 'home');
  addItem(nav, 'cats', 'Explore', IC.explore, function () { root('cats'); }, on === 'cats');
  addItem(nav, 'music', 'Music', IC.music, function () { go('cat', CATS[6]); }, on === 'music');
  addItem(nav, 'sports', 'Sports', IC.sports, function () { go('cat', CATS[7]); }, on === 'sports');
  addItem(nav, 'news', 'News', IC.news, function () { go('cat', CATS[3]); }, on === 'news');

  nav.appendChild(el('div', 'sb-sep'));
  addItem(nav, 'subs', 'Subscriptions', IC.subs, function () { if (Auth.on()) root('subs'); else go('signin'); }, on === 'subs');
  addItem(nav, 'lib', 'Library', IC.lib, function () { if (libTab === 'hist') libTab = 'fav'; root('lib'); }, on === 'lib');
  addItem(nav, 'hist', 'History', IC.hist, function () { libTab = 'hist'; root('lib'); }, on === 'hist');

  addItem(foot, 'set', 'Settings', IC.set, function () { root('set'); }, on === 'set');
}
$('#sidebar').onmouseenter = function () { sbExpand(true); };
$('#sidebar').onmouseleave = function () {
  if (!$('#sidebar').contains(document.activeElement)) sbExpand(false);
};

function status() {
  var st = $('#status');
  var filtTxt = S.filter ? 'Shorts blocked (\u2264 ' + fmt(S.maxShort) + ')' : 'Shorts filter off';
  var hp = $('#hud-filter'), hn = $('#hud-net');
  if (hp) { hp.textContent = S.filter ? 'Shorts Free' : 'Shorts On'; hp.className = 'hud-pill' + (S.filter ? '' : ' off'); }
  if (hn) { hn.className = 'hud-dot' + (navigator.onLine ? '' : ' offline'); hn.title = navigator.onLine ? 'Online' : 'Offline'; }
  updateClock();
  st.innerHTML = '<span>YouTube Freedom TV v' + VER + ' &nbsp;\u2022&nbsp; ' + (navigator.onLine ? 'Online' : 'Offline') + ' &nbsp;\u2022&nbsp; ' + esc(filtTxt) + ' &nbsp;\u2022&nbsp; Region: ' + esc(S.region) + '</span>' +
    '<span class="st-hints"><span class="st-key"><i class="st-dot y"></i>Save</span><span class="st-key"><i class="st-dot g"></i>Queue</span><span class="st-key"><i class="st-dot b"></i>Options</span></span>';
}

function render() {
  buildNav();
  var m = $('#main');
  m.innerHTML = '';
  m.scrollTop = 0;
  status();
  SC[cur.n](m, cur.p);
  afterLoad();
}
function go(n, p) { stack.push(cur); cur = { n: n, p: p }; render(); }
function root(n) { stack = []; cur = { n: n }; render(); }
function back() {
  if (!$('#modal').hidden) { closeModal(); return true; }
  if (stack.length) { cur = stack.pop(); render(); return true; }
  if (cur.n !== 'home') { root('home'); return true; }
  return false;
}

/* ---------- Modal Action Sheet ---------- */
var modalPrev = null;
function openVideoMenu(v, mode) {
  modalPrev = document.activeElement;
  var m = $('#modal'), box = $('#modal-box');
  box.innerHTML = '<div class="modal-ti">' + esc(v.title) + '</div><div class="modal-sub">' + esc(v.channel) + (v.dur ? ' \u00b7 ' + fmt(v.dur) : '') + '</div>';
  function opt(label, fn) {
    var o = el('div', 'modal-opt f', esc(label));
    o.tabIndex = 0;
    o.onclick = function () { closeModal(); fn(); };
    box.appendChild(o);
  }
  opt('Play now', function () { Player.open(v, [v]); });
  opt(Fav.has(v.id) ? 'Remove from Favorites' : 'Save to Favorites', function () { toast(Fav.toggle(v) ? 'Saved to Favorites' : 'Removed from Favorites'); });
  opt(Queue.has(v.id) ? 'Remove from Queue' : 'Add to Up Next Queue', function () { toast(Queue.toggle(v) ? 'Added to Queue' : 'Removed from Queue'); });
  if (v.channelId) opt('More from ' + v.channel, function () { go('channel', { id: v.channelId, title: v.channel }); });
  if (mode === 'hist') opt('Remove from History', function () { Hist.remove(v.id); toast('Removed from History'); render(); });
  opt('Cancel', function () {});
  m.hidden = false;
  var first = $('.modal-opt', box);
  if (first) first.focus({ preventScroll: true });
}
function closeModal() {
  $('#modal').hidden = true;
  if (modalPrev && modalPrev.isConnected) modalPrev.focus({ preventScroll: true });
}
$('#modal').onclick = function (e) { if (e.target === $('#modal')) closeModal(); };

/* ---------- UI Building Blocks ---------- */
function btn(label, fn, cls, icon) {
  var b = el('div', 'btn f' + (cls ? ' ' + cls : ''), (icon || '') + '<span>' + esc(label) + '</span>');
  b.tabIndex = 0;
  b.onclick = fn;
  return b;
}
function errBox(e, retry) {
  var b = el('div', 'msg', '<p>' + esc(errMsg(e)) + '</p>');
  b.appendChild(btn(e && e.code === 'nokey' ? 'Open Settings' : 'Retry', function () {
    if (e && e.code === 'nokey') { setTab = 'acct'; root('set'); }
    else { b.remove(); if (retry) retry(); }
  }, 'primary'));
  return b;
}
function skelRow() {
  var r = el('div', 'skel-row');
  for (var i = 0; i < 4; i++) {
    r.appendChild(el('div', 'skel-card', '<div class="skel-th"></div><div class="skel-ln"></div><div class="skel-ln sm"></div>'));
  }
  return r;
}

/* ---------- Hero Spotlight Updater ---------- */
var heroApi = null;
function setHero(v, tag) {
  if (!heroApi || !v) return;
  clearTimeout(heroTimer);
  heroTimer = setTimeout(function () {
    heroApi.update(v, tag);
  }, 110);
}

/* ---------- Rich YouTube TV Video Card ---------- */
function card(v, ctx, mode, onFocusHero) {
  var c = el('div', 'card f');
  c.tabIndex = 0;
  var progPct = Hist.progress(v.id, v.dur);
  var line2Parts = [];
  if (mode === 'hist' && v.t) line2Parts.push('Watched ' + new Date(v.t).toLocaleDateString());
  else {
    if (v.views) line2Parts.push(fv(v.views));
    var rt = relTime(v.pub);
    if (rt) line2Parts.push(rt);
  }
  var durBadge = v.live ? '<span class="du live">LIVE</span>' : (v.dur ? '<span class="du">' + fmt(v.dur) + '</span>' : '');
  var progBar = progPct > 1 ? '<span class="prog"><i style="width:' + progPct.toFixed(1) + '%"></i></span>' : '';
  c.innerHTML =
    '<div class="card-inner">' +
      '<div class="th"><img src="' + esc(v.thumb) + '" alt="" loading="lazy">' + durBadge + progBar + '<b class="ac"></b></div>' +
      '<div class="card-meta">' +
        '<span class="ch-av" style="background:' + chColor(v.channel) + '">' + esc(chInit(v.channel)) + '</span>' +
        '<div class="card-tx">' +
          '<div class="ti">' + esc(v.title) + '</div>' +
          '<div class="ch">' + esc(v.channel) + '</div>' +
          (line2Parts.length ? '<div class="ch2">' + esc(line2Parts.join(' \u00b7 ')) + '</div>' : '') +
        '</div>' +
      '</div>' +
    '</div>';
  var ac = $('.ac', c);
  function sync() {
    if (mode) { ac.textContent = 'Remove'; ac.className = 'ac'; }
    else if (Fav.has(v.id)) { ac.textContent = 'Saved'; ac.className = 'ac saved'; }
    else { ac.textContent = '+ Save'; ac.className = 'ac'; }
  }
  sync();
  c._act = function () {
    if (mode) {
      if (mode === 'hist') Hist.remove(v.id);
      else if (mode === 'queue') Queue.remove(v.id);
      else Fav.remove(v.id);
      var n = c.nextSibling || c.previousSibling;
      c.remove();
      toast('Removed');
      if (n && n.classList && n.classList.contains('f')) focusEl(n); else afterLoad();
    } else {
      toast(Fav.toggle(v) ? 'Saved to Favorites' : 'Removed from Favorites');
      sync();
    }
  };
  c._queue = function () {
    toast(Queue.toggle(v) ? 'Added to Up Next Queue' : 'Removed from Queue');
  };
  c._menu = function () { openVideoMenu(v, mode); };
  c.onfocus = function () { if (onFocusHero) onFocusHero(v); };
  c.onmouseenter = function () { if (onFocusHero) onFocusHero(v); };
  ac.onclick = function (e) { e.stopPropagation(); c._act(); };
  c.onclick = function () { Player.open(v, ctx); };
  return c;
}

function gridScreen(host, pager, cls) {
  var g = el('div', 'grid' + (cls ? ' ' + cls : '')), more = null;
  host.appendChild(g);
  function add(vs) {
    vs.forEach(function (v) { g.appendChild(card(v, pager.items)); });
    if (more) { more.remove(); more = null; }
    if (!pager.done && pager.items.length) {
      more = btn('Load more videos', load, 'primary');
      host.appendChild(more);
    }
  }
  function load() {
    var sp = el('div', 'spin', 'Loading videos\u2026'), had = more;
    if (had) had.remove(); more = null; host.appendChild(sp);
    pager.more().then(function (a) {
      sp.remove();
      if (!pager.items.length) host.appendChild(el('div', 'spin', 'No regular videos found. Try different words or adjust the Shorts duration limit in Settings.'));
      add(a); afterLoad();
    }).catch(function (e) {
      sp.remove(); host.appendChild(errBox(e, load)); afterLoad();
    });
  }
  load();
}

function addStaticRow(h, title, sub, items, mode, onHero) {
  if (!items || !items.length) return null;
  var s = el('section', 'sec');
  s.innerHTML = '<div class="sec-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<span class="sec-sub">' + esc(sub) + '</span>' : '') + '</div></div>';
  var wrap = el('div', 'sec-wrap'), row = el('div', 'row');
  items.slice(0, 20).forEach(function (v) { row.appendChild(card(v, items, mode, onHero)); });
  addRowChevrons(wrap, row);
  wrap.appendChild(row); s.appendChild(wrap); h.appendChild(s);
  return s;
}

function addRowChevrons(wrap, row) {
  var p = el('div', 'row-nav prev', IC.chevL), n = el('div', 'row-nav next', IC.chevR);
  p.onclick = function () { row.scrollLeft -= 1180; };
  n.onclick = function () { row.scrollLeft += 1180; };
  wrap.appendChild(p); wrap.appendChild(n);
}

function addRow(h, title, sub, pager, optional, onHero, heroFirst) {
  var s = el('section', 'sec');
  s.innerHTML = '<div class="sec-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<span class="sec-sub">' + esc(sub) + '</span>' : '') + '</div></div>';
  var wrap = el('div', 'sec-wrap'), row = el('div', 'row');
  wrap.appendChild(row); s.appendChild(wrap); h.appendChild(s);
  row.appendChild(skelRow());
  pager.more().then(function () {
    row.innerHTML = '';
    var items = pager.items.slice(0, 20);
    if (!items.length) {
      if (optional) s.remove();
      else row.appendChild(el('div', 'spin', 'No regular videos found.'));
      return;
    }
    items.forEach(function (v) { row.appendChild(card(v, items, null, onHero)); });
    addRowChevrons(wrap, row);
    if (heroFirst && onHero) onHero(items[0], title);
    afterLoad();
  }).catch(function (e) {
    if (optional) { s.remove(); return; }
    row.innerHTML = '';
    row.appendChild(errBox(e, function () { s.remove(); addRow(h, title, sub, pager, optional, onHero, heroFirst); }));
  });
  return s;
}

function listMode(host, list, mode, empty) {
  if (!list.length) { host.appendChild(el('div', 'spin', empty)); return; }
  var g = el('div', 'grid'); host.appendChild(g);
  var items = list.slice();
  items.forEach(function (v) { g.appendChild(card(v, items, mode)); });
}

/* ---------- Screens ---------- */
SC.home = function (h) {
  // Build dynamic spotlight hero stage
  var hero = el('section', 'hero');
  var hBg = el('div', 'hero-bg');
  var hScrim = el('div', 'hero-scrim');
  var hCt = el('div', 'hero-content');
  var hEye = el('div', 'hero-eyebrow', '<span class="hero-tag">YouTube TV</span><span id="hero-ch">Shorts-Free Experience</span>');
  var hTi = el('h1', 'hero-title', 'YouTube Freedom TV');
  var hMeta = el('div', 'hero-meta', 'Long-form videos curated for the big screen \u2014 no Shorts, distraction-free.');
  var hDesc = el('p', 'hero-desc', 'Browse trending videos, documentaries, music, sports, and channels with a full remote-friendly TV interface.');
  var hActs = el('div', 'hero-acts');
  var activeHeroVideo = null;

  var playB = btn('Play', function () {
    if (activeHeroVideo) Player.open(activeHeroVideo, [activeHeroVideo]);
    else root('search');
  }, 'primary', IC.play);
  var saveB = btn('Save', function () {
    if (activeHeroVideo) {
      toast(Fav.toggle(activeHeroVideo) ? 'Saved to Favorites' : 'Removed from Favorites');
      syncHeroSave();
    } else root('cats');
  }, '', IC.plus);
  var moreB = btn('More', function () {
    if (activeHeroVideo) openVideoMenu(activeHeroVideo);
    else root('cats');
  }, '', IC.more);
  function syncHeroSave() {
    if (!activeHeroVideo) { saveB.innerHTML = IC.explore + '<span>Explore</span>'; return; }
    var sv = Fav.has(activeHeroVideo.id);
    saveB.innerHTML = (sv ? IC.check : IC.plus) + '<span>' + (sv ? 'Saved' : 'Save') + '</span>';
  }
  syncHeroSave();
  hActs.appendChild(playB); hActs.appendChild(saveB); hActs.appendChild(moreB);
  hCt.appendChild(hEye); hCt.appendChild(hTi); hCt.appendChild(hMeta); hCt.appendChild(hDesc); hCt.appendChild(hActs);
  hero.appendChild(hBg); hero.appendChild(hScrim); hero.appendChild(hCt);
  h.appendChild(hero);

  heroApi = {
    update: function (v, tag) {
      if (!hero.isConnected) return;
      activeHeroVideo = v;
      hBg.style.backgroundImage = 'url("' + String(v.thumbHi || v.thumb || '').replace(/"/g, '%22') + '")';
      hEye.innerHTML = '<span class="hero-tag">' + esc(tag || (v.live ? 'LIVE' : 'Featured')) + '</span><span>' + esc(v.channel) + '</span>';
      hTi.textContent = v.title || '';
      var meta = [];
      if (v.views) meta.push(fv(v.views));
      if (v.dur && !v.live) meta.push(fmt(v.dur));
      var rt = relTime(v.pub);
      if (rt) meta.push(rt);
      if (S.filter) meta.push('Shorts-Free');
      hMeta.textContent = meta.join(' \u00b7 ');
      hDesc.textContent = v.desc || 'Watch in full TV mode with Up Next queue, resume playback, and distraction-free controls.';
      playB.innerHTML = IC.play + '<span>Play</span>';
      syncHeroSave();
      moreB.innerHTML = IC.more + '<span>Options</span>';
    }
  };

  if (!S.apiKey) {
    var box = el('div', 'page-pad');
    box.appendChild(errBox({ code: 'nokey' }));
    h.appendChild(box);
    return;
  }

  // Topic Filter Chips Bar (YouTube TV style)
  var chipsBar = el('div', 'chips-bar');
  var shelvesHost = el('div');
  var chipDefs = [['all', 'All'], ['pop', 'Popular']];
  CATS.forEach(function (c) { chipDefs.push([c[0], c[0]]); });

  function renderShelves() {
    shelvesHost.innerHTML = '';
    var onH = function (v, t) { setHero(v, t || 'Featured'); };

    if (homeChip === 'all') {
      var cont = Hist.unfinished();
      if (cont.length) addStaticRow(shelvesHost, 'Continue watching', 'Pick up where you left off', cont, 'hist', function (v) { setHero(v, 'Continue Watching'); });
      if (Auth.on()) addRow(shelvesHost, 'From your subscriptions', '', new Pager(subsSrc()), true, function (v) { setHero(v, 'Subscription'); });
      addRow(shelvesHost, 'Trending on TV', 'Popular regular videos in ' + (REG[S.region] || S.region), new Pager(function (t) { return popular(t); }), false, function (v) { setHero(v, 'Trending'); }, true);
      var last = Hist.list[0];
      addRow(shelvesHost, 'Recommended for you', last ? 'Because you watched ' + last.channel : 'Handpicked educational videos', new Pager(last ? searchSrc(last.channel + ' ' + last.title.split(/\s+/).slice(0, 3).join(' ')) : searchSrc('educational documentary explained', '27')), true, onH);
      addRow(shelvesHost, 'Feature documentaries', 'Long-form storytelling for the living room', new Pager(searchSrc('full documentary HD')), true, function (v) { setHero(v, 'Documentary'); });
      if (Fav.list.length) addStaticRow(shelvesHost, 'Saved favorites', Fav.list.length + ' videos', Fav.list, 'fav', function (v) { setHero(v, 'Favorite'); });
    } else if (homeChip === 'pop') {
      addRow(shelvesHost, 'Popular right now', REG[S.region] || S.region, new Pager(function (t) { return popular(t); }), false, function (v) { setHero(v, 'Popular'); }, true);
      addRow(shelvesHost, 'Top music', '', new Pager(function (t) { return popular(t, '10'); }), true, function (v) { setHero(v, 'Music'); });
      addRow(shelvesHost, 'Science & Tech', '', new Pager(function (t) { return popular(t, '28'); }), true, function (v) { setHero(v, 'Tech'); });
    } else {
      var found = null;
      CATS.forEach(function (c) { if (c[0] === homeChip) found = c; });
      if (found) {
        addRow(shelvesHost, found[0], found[5], new Pager(searchSrc(found[1], found[2])), false, function (v) { setHero(v, found[0]); }, true);
        addRow(shelvesHost, 'More in ' + found[0], 'Extended & long-form picks', new Pager(searchSrc(found[0] + ' full episode documentary')), true, function (v) { setHero(v, found[0]); });
      }
    }
  }

  chipDefs.forEach(function (cd) {
    var ch = el('div', 'chip f' + (homeChip === cd[0] ? ' on' : ''), esc(cd[1]));
    ch.tabIndex = 0;
    ch.onclick = function () {
      homeChip = cd[0];
      $all('.chip', chipsBar).forEach(function (x) { x.classList.remove('on'); });
      ch.classList.add('on');
      renderShelves();
    };
    chipsBar.appendChild(ch);
  });

  h.appendChild(chipsBar);
  h.appendChild(shelvesHost);
  renderShelves();
};

SC.search = function (h) {
  var layout = el('div', 'search-layout');
  var left = el('div', 'search-left');
  var right = el('div', 'search-right');

  var bar = el('div', 'sbar');
  bar.innerHTML = '<span class="sbar-ic">' + IC.search + '</span>';
  var inp = el('input', 'f');
  inp.type = 'text'; inp.placeholder = 'Search YouTube TV\u2026'; inp.value = lastQ; inp.tabIndex = 0;
  var resHead = el('h2', '', 'Popular topics');
  var resBox = el('div');

  function run(overrideQ) {
    var q = (overrideQ != null ? overrideQ : inp.value).trim();
    if (!q) { toast('Type something to search'); return; }
    inp.value = q;
    lastQ = q;
    SHist.add(q);
    renderHistory();
    resHead.textContent = 'Results for "' + q + '"';
    resBox.innerHTML = '';
    gridScreen(resBox, new Pager(searchSrc(q)), 'tight');
  }
  function showIdle() {
    resHead.textContent = 'Quick searches';
    resBox.innerHTML = '';
    var pills = el('div', 'topic-pills');
    QUICK_TOPICS.forEach(function (tp) {
      var ch = el('div', 'chip f', esc(tp));
      ch.tabIndex = 0;
      ch.onclick = function () { run(tp); };
      pills.appendChild(ch);
    });
    resBox.appendChild(pills);
  }

  inp.onkeydown = function (e) {
    if (e.keyCode === 13) { e.preventDefault(); inp.blur(); run(); }
  };
  var sbtn = btn('Search', function () { run(); }, 'sbtn primary');
  bar.appendChild(inp); bar.appendChild(sbtn);
  left.appendChild(bar);

  // Authentic YouTube TV On-Screen Keyboard
  var kb = el('div', 'kb');
  var grid = el('div', 'kb-grid');
  'abcdefghijklmnopqrstuvwxyz0123456789'.split('').forEach(function (ch) {
    var k = el('div', 'key f', ch);
    k.tabIndex = 0;
    k.onclick = function () { inp.value += ch; };
    grid.appendChild(k);
  });
  var acts = el('div', 'kb-actions');
  function actKey(label, cls, fn) {
    var k = el('div', 'key act f' + (cls ? ' ' + cls : ''), label);
    k.tabIndex = 0; k.onclick = fn; acts.appendChild(k);
  }
  actKey('Space', '', function () { inp.value += ' '; });
  actKey(IC.bs, '', function () { inp.value = inp.value.slice(0, -1); });
  actKey('Clear', '', function () { inp.value = ''; lastQ = ''; showIdle(); });
  actKey('Search', 'go', function () { run(); });
  kb.appendChild(grid); kb.appendChild(acts);
  left.appendChild(kb);

  var histHost = el('div');
  function renderHistory() {
    histHost.innerHTML = '';
    if (!SHist.list.length) return;
    histHost.appendChild(el('div', 'shist-title', 'Recent searches'));
    var list = el('div', 'sugg-list');
    SHist.list.slice(0, 6).forEach(function (q) {
      var sg = el('div', 'sugg f', IC.hist + '<span>' + esc(q) + '</span>');
      sg.tabIndex = 0;
      sg.onclick = function () { run(q); };
      list.appendChild(sg);
    });
    histHost.appendChild(list);
  }
  renderHistory();
  left.appendChild(histHost);

  right.appendChild(resHead); right.appendChild(resBox);
  layout.appendChild(left); layout.appendChild(right);
  h.appendChild(layout);

  if (lastQ) run(lastQ);
  else showIdle();
};

SC.cats = function (h) {
  h.appendChild(el('div', 'page-head', '<div><h1>Explore</h1><p>Browse Shorts-free categories curated for TV viewing</p></div>'));
  var pad = el('div', 'page-pad'), g = el('div', 'cat-grid');
  CATS.forEach(function (c) {
    var t = el('div', 'cat-tile f');
    t.tabIndex = 0;
    t.style.background = c[4];
    t.innerHTML = c[3] + '<div><div class="cat-tile-name">' + esc(c[0]) + '</div><div class="cat-tile-sub">' + esc(c[5]) + '</div></div>';
    t.onclick = function () { go('cat', c); };
    g.appendChild(t);
  });
  pad.appendChild(g); h.appendChild(pad);
};

SC.cat = function (h, c) {
  h.appendChild(el('div', 'page-head', '<div><h1>' + esc(c[0]) + '</h1><p>' + esc(c[5] || 'Shorts-free videos') + '</p></div>'));
  var pad = el('div', 'page-pad');
  gridScreen(pad, new Pager(searchSrc(c[1], c[2])));
  h.appendChild(pad);
};

SC.channel = function (h, p) {
  var head = el('div', 'chan-head');
  head.innerHTML = '<div class="chan-av" style="background:' + chColor(p.title) + '">' + esc(chInit(p.title)) + '</div><div class="chan-info"><h1>' + esc(p.title) + '</h1><p>Latest Shorts-free uploads</p></div>';
  h.appendChild(head);
  var pad = el('div', 'page-pad');
  gridScreen(pad, new Pager(chanSrc(p.id)));
  h.appendChild(pad);
};

SC.lib = function (h) {
  h.appendChild(el('div', 'page-head', '<div><h1>Library</h1><p>Your history, favorites, queue' + (Auth.on() ? ', and YouTube account' : '') + '</p></div>'));
  var tabs = [['hist', 'History'], ['fav', 'Favorites'], ['queue', 'Up Next Queue']];
  if (Auth.on()) tabs = tabs.concat([['subs', 'Subscriptions'], ['liked', 'Liked Videos'], ['pls', 'Playlists']]);
  var bar = el('div', 'tab-bar'), body = el('div', 'page-pad');

  function drawBody() {
    body.innerHTML = '';
    if (libTab === 'hist') {
      if (Hist.list.length) body.appendChild(btn('Clear all history', function () { Hist.clear(); toast('History cleared'); drawBody(); }, '', IC.trash));
      listMode(body, Hist.list, 'hist', 'No watch history yet. Videos you watch appear here with resume progress.');
    } else if (libTab === 'fav') {
      if (Fav.list.length) body.appendChild(btn('Clear favorites', function () { Fav.clear(); toast('Favorites cleared'); drawBody(); }, '', IC.trash));
      listMode(body, Fav.list, 'fav', 'No favorites yet. Press Yellow (or click + Save) on any video.');
    } else if (libTab === 'queue') {
      if (Queue.list.length) {
        body.appendChild(btn('Play Queue', function () { Player.open(Queue.list[0], Queue.list.slice()); }, 'primary', IC.play));
        body.appendChild(btn('Clear queue', function () { Queue.clear(); toast('Queue cleared'); drawBody(); }, '', IC.trash));
      }
      listMode(body, Queue.list, 'queue', 'Your Up Next queue is empty. Press Green (or open Options) on any video to queue it.');
    } else if (libTab === 'subs') {
      gridScreen(body, new Pager(subsSrc()));
    } else if (libTab === 'liked') {
      gridScreen(body, new Pager(likedSrc));
    } else if (libTab === 'pls') {
      var sp = el('div', 'spin', 'Loading playlists\u2026'); body.appendChild(sp);
      api('playlists', { part: 'snippet', mine: 'true', maxResults: 50 }, true).then(function (j) {
        sp.remove();
        var l = j.items || [];
        if (!l.length) { body.appendChild(el('div', 'spin', 'No playlists found.')); return; }
        var tg = el('div', 'tile-grid');
        l.forEach(function (pl) {
          var t = el('div', 'tile f', esc(pl.snippet.title));
          t.tabIndex = 0; t.onclick = function () { go('plist', { id: pl.id, title: pl.snippet.title }); };
          tg.appendChild(t);
        });
        body.appendChild(tg); afterLoad();
      }).catch(function (e) { sp.remove(); body.appendChild(errBox(e, drawBody)); afterLoad(); });
    }
  }
  tabs.forEach(function (t) {
    var b = el('div', 'tab-btn f' + (libTab === t[0] ? ' on' : ''), esc(t[1]));
    b.tabIndex = 0;
    b.onclick = function () {
      libTab = t[0];
      $all('.tab-btn', bar).forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      drawBody();
    };
    bar.appendChild(b);
  });
  h.appendChild(bar); h.appendChild(body);
  drawBody();
};

SC.fav = function (h) { libTab = 'fav'; SC.lib(h); };
SC.hist = function (h) { libTab = 'hist'; SC.lib(h); };
SC.subs = function (h) {
  h.appendChild(el('div', 'page-head', '<div><h1>Subscriptions</h1><p>Latest Shorts-free videos from channels you follow</p></div>'));
  var pad = el('div', 'page-pad'); gridScreen(pad, new Pager(subsSrc())); h.appendChild(pad);
};
SC.liked = function (h) {
  h.appendChild(el('div', 'page-head', '<div><h1>Liked Videos</h1><p>Your liked regular videos</p></div>'));
  var pad = el('div', 'page-pad'); gridScreen(pad, new Pager(likedSrc)); h.appendChild(pad);
};
SC.plist = function (h, p) {
  h.appendChild(el('div', 'page-head', '<div><h1>' + esc(p.title) + '</h1><p>Playlist</p></div>'));
  var pad = el('div', 'page-pad'); gridScreen(pad, new Pager(plSrc(p.id))); h.appendChild(pad);
};

SC.signin = function (h) {
  h.appendChild(el('div', 'page-head', '<div><h1>Sign in to YouTube</h1><p>Optional \u2014 connect your Google account to unlock Subscriptions, Liked Videos, and Playlists</p></div>'));
  var pad = el('div', 'page-pad'); h.appendChild(pad);
  if (!CFG.clientId || !CFG.clientSecret) {
    pad.appendChild(el('div', 'msg', '<p>OAuth sign-in is not configured yet. Add <b>clientId</b> and <b>clientSecret</b> (type &ldquo;TVs and Limited Input devices&rdquo;) to <b>config.js</b> (see README.txt).</p>'));
    pad.appendChild(btn('Go Back', function () { back(); }, 'primary'));
    return;
  }
  var me = ++Auth.run, box = el('div', 'msg', '<p>Requesting a sign-in code\u2026</p>'); pad.appendChild(box);
  function fail(e) {
    var t = e && e.err === 'net' ? 'Could not reach Google sign-in. Check the connection and try again.' : 'Sign-in failed' + (e && e.desc ? ': ' + e.desc : '.');
    box.innerHTML = '<p>' + esc(t) + '</p>'; box.appendChild(btn('Try again', function () { render(); }, 'primary')); afterLoad();
  }
  Auth.post('https://oauth2.googleapis.com/device/code', { client_id: CFG.clientId, scope: 'https://www.googleapis.com/auth/youtube.readonly' }).then(function (j) {
    box.innerHTML = '<p>On your phone or computer, open <b>' + esc(j.verification_url || j.verification_uri) + '</b> and enter this code:</p><div class="code">' + esc(j.user_code) + '</div><p>Waiting for you to approve\u2026</p>';
    var iv = (j.interval || 5) * 1000, end = Date.now() + j.expires_in * 1000;
    function poll() {
      if (me !== Auth.run || cur.n !== 'signin') return;
      if (Date.now() > end) { fail({ desc: 'the code expired' }); return; }
      Auth.post('https://oauth2.googleapis.com/token', {
        client_id: CFG.clientId, client_secret: CFG.clientSecret, device_code: j.device_code, grant_type: 'urn:ietf:params:oauth:grant-type:device_code'
      }).then(function (t) {
        Auth.d = { access: t.access_token, refresh: t.refresh_token, exp: Date.now() + t.expires_in * 1000 }; Auth.save(); cache = {};
        api('channels', { part: 'snippet', mine: 'true' }, true).then(function (r) {
          var c = r.items && r.items[0]; if (c) { Auth.d.name = c.snippet.title; Auth.save(); }
        }).catch(function () {}).then(function () { toast('Signed in'); root('home'); });
      }).catch(function (e) {
        if (e && e.err === 'authorization_pending') setTimeout(poll, iv);
        else if (e && e.err === 'slow_down') { iv += 5000; setTimeout(poll, iv); }
        else fail(e);
      });
    }
    setTimeout(poll, iv);
  }).catch(fail);
};

var REG = { BD: 'Bangladesh', US: 'United States', GB: 'United Kingdom', IN: 'India', PK: 'Pakistan', AU: 'Australia', CA: 'Canada', DE: 'Germany', FR: 'France', JP: 'Japan', SA: 'Saudi Arabia', AE: 'UAE', MY: 'Malaysia', SG: 'Singapore', TR: 'Turkey', ID: 'Indonesia' };
var QL = { auto: 'Auto', medium: '360p', large: '480p', hd720: '720p', hd1080: '1080p', highres: 'Highest (4K)' };
var SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
var ENGINES = { youtube: 'YouTube Embed', nocookie: 'YouTube No-Cookie', invidious: 'Custom Invidious' };
function invLabel(v) {
  if (!v || v === 'auto') return 'Not set';
  return String(v).replace(/^https?:\/\//, '').replace(/\/+$/, '');
}

SC.set = function (h) {
  var layout = el('div', 'sets-layout');
  var nav = el('div', 'sets-nav');
  nav.appendChild(el('h1', '', 'Settings'));
  var body = el('div', 'sets-body');

  var cats = [
    ['play', 'Playback'],
    ['filter', 'Shorts Filter'],
    ['look', 'Appearance & Region'],
    ['acct', 'Account & API'],
    ['data', 'Data & About']
  ];

  function draw() {
    body.innerHTML = '';
    function title(t) { body.appendChild(el('h2', '', t)); }
    function boolRow(label, desc, key, onChange) {
      var r = el('div', 'set f'); r.tabIndex = 0;
      r.innerHTML = '<div><div>' + esc(label) + '</div>' + (desc ? '<div class="set-desc">' + esc(desc) + '</div>' : '') + '</div><div class="toggle' + (S[key] ? ' on' : '') + '"><i></i></div>';
      r._adj = function () {
        S[key] = !S[key]; save();
        r.querySelector('.toggle').className = 'toggle' + (S[key] ? ' on' : '');
        if (onChange) onChange(S[key]);
        status();
      };
      r._arr = 1;
      r.onclick = function () { r._adj(1); };
      body.appendChild(r);
    }
    function cycRow(label, desc, key, opts, fmtFn) {
      var r = el('div', 'set f'); r.tabIndex = 0;
      r.innerHTML = '<div><div>' + esc(label) + '</div>' + (desc ? '<div class="set-desc">' + esc(desc) + '</div>' : '') + '</div><span class="sv">' + esc(fmtFn(S[key])) + '</span>';
      r._adj = function (d) {
        S[key] = opts[(opts.indexOf(S[key]) + d + opts.length) % opts.length];
        save();
        r.querySelector('.sv').textContent = fmtFn(S[key]);
        status();
      };
      r._arr = 1;
      r.onclick = function () { r._adj(1); };
      body.appendChild(r);
    }
    function actionRow(label, desc, initVal, fn, msg) {
      var r = el('div', 'set f'); r.tabIndex = 0;
      r.innerHTML = '<div><div>' + esc(label) + '</div>' + (desc ? '<div class="set-desc">' + esc(desc) + '</div>' : '') + '</div><span class="sv">' + esc(initVal || '') + '</span>';
      r.onclick = function () {
        if (r._c) { clearTimeout(r._t); r._c = 0; fn(); r.querySelector('.sv').textContent = initVal || ''; toast(msg); }
        else { r._c = 1; r.querySelector('.sv').textContent = 'Press OK again to confirm'; r._t = setTimeout(function () { r._c = 0; r.querySelector('.sv').textContent = initVal || ''; }, 4000); }
      };
      body.appendChild(r);
    }

    if (setTab === 'play') {
      title('Playback');
      cycRow('Player Engine', 'Choose YouTube Embed, YouTube No-Cookie, or your own Invidious server', 'playerEngine', Object.keys(ENGINES), function (e) { return ENGINES[e] || e; });
      var ir = el('div', 'set'), ii = el('input', 'f');
      ir.appendChild(el('div', '', '<div>Custom Invidious Server URL</div><div class="set-desc">Optional self-hosted server URL (e.g. https://invidious.local)</div>'));
      ii.type = 'text'; ii.tabIndex = 0; ii.value = (S.invidiousInstance && S.invidiousInstance !== 'auto') ? S.invidiousInstance : '';
      ii.placeholder = 'https://your-invidious-server';
      ii.onchange = function () {
        var val = ii.value.trim().replace(/\/+$/, '');
        if (val && !/^https?:\/\//i.test(val)) val = 'https://' + val;
        S.invidiousInstance = val;
        ii.value = val;
        save();
        status();
        toast(val ? 'Custom server saved' : 'Custom server cleared');
      };
      ir.appendChild(ii); body.appendChild(ir);
      boolRow('Auto Play', 'Start playing immediately when opening a video', 'autoplay');
      boolRow('Auto-Recover Playback', 'Automatically resume with a fresh session if a video stops early (e.g. at ~60s)', 'autoRecover');
      boolRow('Autoplay Next', 'Show countdown and play the next video when one finishes', 'autoNext');
      cycRow('Video Quality', 'Preferred starting quality for the embedded player', 'quality', Object.keys(QL), function (q) { return QL[q] || q; });
      cycRow('Playback Speed', 'Default playback speed', 'speed', SPEEDS, function (x) { return x + 'x'; });
    } else if (setTab === 'filter') {
      title('Shorts Filter');
      boolRow('Enable Shorts Filter', 'Hide Shorts using hashtags, portrait aspect ratio, keywords & duration', 'filter');
      cycRow('Maximum Short Duration', 'Videos at or under this length are hidden when filtering is ON', 'maxShort', [30, 60, 90, 120, 180, 240, 300, 420, 600], function (d) { return d + ' sec (' + fmt(d) + ')'; });
    } else if (setTab === 'look') {
      title('Appearance & Region');
      boolRow('Dark Mode', 'True YouTube TV dark charcoal theme', 'dark', theme);
      boolRow('Ambient Glow', 'Subtle lighting behind the spotlight hero', 'ambient', theme);
      boolRow('Show Clock', 'Display living-room time in top-right corner', 'showClock', updateClock);
      cycRow('Content Region', 'Country code used for Trending and search results', 'region', Object.keys(REG), function (c) { return REG[c] || c; });
    } else if (setTab === 'acct') {
      title('Account & API');
      var who = function () { return Auth.on() ? 'Signed in' + (Auth.d && Auth.d.name ? ' as ' + Auth.d.name : '') : 'Sign in'; };
      var ar = el('div', 'set f'); ar.tabIndex = 0;
      ar.innerHTML = '<div><div>YouTube Account</div><div class="set-desc">Optional Google sign-in for Subscriptions, Likes & Playlists</div></div><span class="sv">' + esc(who()) + '</span>';
      ar.onclick = function () {
        if (!Auth.on()) { go('signin'); return; }
        if (ar._c) { clearTimeout(ar._t); ar._c = 0; Auth.out(); toast('Signed out'); render(); }
        else { ar._c = 1; ar.querySelector('.sv').textContent = 'Press OK again to sign out'; ar._t = setTimeout(function () { ar._c = 0; ar.querySelector('.sv').textContent = who(); }, 4000); }
      };
      body.appendChild(ar);

      var kr = el('div', 'set'), ki = el('input', 'f');
      kr.appendChild(el('div', '', '<div>YouTube Data API v3 Key</div><div class="set-desc">Stored locally on this device</div>'));
      ki.type = 'text'; ki.tabIndex = 0; ki.value = S.apiKey; ki.placeholder = 'Paste your API key';
      ki.onchange = function () { S.apiKey = ki.value.trim(); save(); cache = {}; status(); toast('API key saved'); };
      kr.appendChild(ki); body.appendChild(kr);
    } else if (setTab === 'data') {
      title('Data & About');
      actionRow('Clear Watch History', Hist.list.length + ' videos recorded', 'Clear', function () { Hist.clear(); }, 'History cleared');
      actionRow('Clear Favorites', Fav.list.length + ' videos saved', 'Clear', function () { Fav.clear(); }, 'Favorites cleared');
      actionRow('Clear Up Next Queue', Queue.list.length + ' videos queued', 'Clear', function () { Queue.clear(); }, 'Queue cleared');
      actionRow('Clear Search History', SHist.list.length + ' recent queries', 'Clear', function () { SHist.clear(); }, 'Search history cleared');
      body.appendChild(el('div', 'about',
        '<b>YouTube Freedom TV v' + VER + '</b><br>' +
        'An independent, Shorts-free YouTube TV app environment for LG webOS and modern browsers. ' +
        'Powered by the YouTube Data API v3 and the official YouTube embedded player. ' +
        'History, favorites, search queries, and queues stay locally on your device. Not affiliated with YouTube or Google.'
      ));
    }
  }

  cats.forEach(function (c) {
    var t = el('div', 'set-tab f' + (setTab === c[0] ? ' on' : ''), esc(c[1]));
    t.tabIndex = 0;
    t.onclick = function () {
      setTab = c[0];
      $all('.set-tab', nav).forEach(function (x) { x.classList.remove('on'); });
      t.classList.add('on');
      draw();
    };
    nav.appendChild(t);
  });

  layout.appendChild(nav); layout.appendChild(body);
  h.appendChild(layout);
  draw();
};

/* ---------- Fullscreen YouTube TV Video Player ---------- */
var Player = {
  v: null, ctx: [], yt: null, ready: false, playing: false, n: 0,
  muted: false, ccOn: false, drawerOpen: false, countdown: 0,
  retries: 0, maxRetries: 4, sameSpotFails: 0,
  lastTime: 0, lastRecoverAt: -1, lastTickTime: 0, stallCount: 0,
  hasPlayed: false, userPaused: false, videoLoaded: false,
  gen: 0, activeHost: '', useNoCookie: false,
  invActive: false,
  retryTimer: null, errSkipIv: null, errSkipSec: 0,
  isChromium79: /Chrom(?:e|ium)\/(?:[1-7]\d)\b/.test(navigator.userAgent),

  resetPlaybackState: function () {
    var P = this;
    P.retries = 0;
    P.sameSpotFails = 0;
    P.lastTime = 0;
    P.lastRecoverAt = -1;
    P.lastTickTime = 0;
    P.stallCount = 0;
    P.hasPlayed = false;
    P.userPaused = false;
    P.videoLoaded = false;
  },

  getLiveTime: function () {
    var P = this;
    try {
      if (P.ready && P.yt && P.yt.getCurrentTime) {
        var t = P.yt.getCurrentTime();
        if (typeof t === 'number' && !isNaN(t) && t >= 0) return t;
      }
    } catch (e) {}
    return 0;
  },

  getLiveDuration: function () {
    var P = this;
    try {
      if (P.ready && P.yt && P.yt.getDuration) {
        var d = P.yt.getDuration();
        if (typeof d === 'number' && !isNaN(d) && d > 0) return d;
      }
    } catch (e) {}
    return 0;
  },

  getVideoId: function () {
    var P = this;
    try {
      if (P.ready && P.yt && P.yt.getVideoData) {
        var vd = P.yt.getVideoData();
        if (vd && vd.video_id) return vd.video_id;
      }
    } catch (e) {}
    return '';
  },

  isSameVideo: function () {
    var P = this;
    if (!P.v || !P.v.id) return false;
    var vid = P.getVideoId();
    return !vid || vid === P.v.id;
  },

  open: function (v, ctx) {
    var P = this;
    P.v = v;
    P.ctx = (ctx && ctx.length) ? ctx.slice() : [v];
    // Append queued items if not already present
    Queue.list.forEach(function (q) {
      if (!P.ctx.some(function (x) { return x.id === q.id; })) P.ctx.push(q);
    });
    P.prev = document.activeElement;
    P.cancelNext();
    P.cancelRetry();
    P.hideErr();
    clearTimeout(P.skip);
    P.resetPlaybackState();
    P.useNoCookie = (S.playerEngine === 'nocookie');
    P.invActive = (S.playerEngine === 'invidious' && !!P.getInvHost());
    P.toggleDrawer(false);
    $('#player').hidden = false;
    P.syncHeader();
    $('#pmsg').textContent = '';
    Hist.add(v);
    P.buildBtns();
    P.syncBtns();
    P.buildDrawer();
    P.launch();
    clearInterval(P.iv);
    P.iv = setInterval(function () { P.tick(); }, 1000);
    updateClock();
    P.show();
  },

  engineShort: function () {
    var e = S.playerEngine || 'youtube';
    if (e === 'invidious') return 'INV';
    if (e === 'nocookie') return 'NC';
    return 'YT';
  },

  getInvHost: function () {
    var h = (S.invidiousInstance || '').trim().replace(/\/+$/, '');
    return (h && h !== 'auto') ? h : '';
  },

  openExternal: function () {
    var P = this;
    if (!P.v) return;
    var t = Math.floor(P.lastTime || 0);
    var live = Math.floor(P.getLiveTime());
    if (live > t) t = live;
    var url = 'https://www.youtube.com/watch?v=' + encodeURIComponent(P.v.id) + (t > 5 ? '&t=' + t + 's' : '');
    var openBrowser = function () {
      window.open(url, '_blank', 'noopener');
      P.osd('Opening on YouTube');
    };
    try {
      if (window.webOS && window.webOS.service && window.webOS.service.request) {
        P.osd('Opening in YouTube app');
        window.webOS.service.request('luna://com.webos.applicationManager', {
          method: 'launch',
          parameters: { id: 'youtube.leanback.v4', params: { contentTarget: 'v=' + P.v.id } },
          onFailure: openBrowser
        });
        return;
      }
    } catch (e) {}
    openBrowser();
  },

  cycleEngine: function () {
    var P = this;
    var order = P.getInvHost() ? ['youtube', 'nocookie', 'invidious'] : ['youtube', 'nocookie'];
    var curIdx = order.indexOf(S.playerEngine || 'youtube');
    S.playerEngine = order[(curIdx + 1) % order.length];
    save();
    var resumeAt = Math.floor(Math.max(P.lastTime || 0, P.getLiveTime()));
    P.cancelRetry();
    P.hideErr();
    clearTimeout(P.skip);
    P.retries = 0;
    P.sameSpotFails = 0;
    P.lastRecoverAt = -1;
    P.stallCount = 0;
    P.userPaused = false;
    P.useNoCookie = (S.playerEngine === 'nocookie');
    P.invActive = (S.playerEngine === 'invidious' && !!P.getInvHost());
    P.destroyYT();
    P.osd('Player: ' + (ENGINES[S.playerEngine] || S.playerEngine));
    P.syncBtns();
    P.launch(resumeAt, true, true);
  },

  launch: function (overrideStart, forceAutoplay, forceNew) {
    var P = this;
    if (S.playerEngine === 'invidious' && P.getInvHost()) {
      P.invActive = true;
      P.startInvidious(overrideStart, forceAutoplay);
    } else {
      if (S.playerEngine === 'invidious' && !P.getInvHost()) {
        S.playerEngine = 'youtube';
        save();
        P.osd('No custom server set \u2014 using YouTube');
      }
      P.invActive = false;
      var myGen = P.gen;
      P.ensure(function () {
        if (myGen !== P.gen || $('#player').hidden) return;
        P.start(overrideStart, forceAutoplay, forceNew);
      });
    }
  },

  syncHeader: function () {
    var P = this, v = P.v;
    $('#pt').textContent = v.title || '';
    var parts = [v.channel];
    if (v.views) parts.push(fv(v.views));
    var rt = relTime(v.pub);
    if (rt) parts.push(rt);
    $('#pc').textContent = parts.filter(Boolean).join(' \u00b7 ');
    var badge = P.engineShort();
    if (P.invActive && P.getInvHost()) {
      badge += ' \u00b7 ' + invLabel(P.getInvHost());
    } else {
      badge += ' \u00b7 ' + (S.speed !== 1 ? S.speed + 'x \u00b7 ' : '') + (QL[S.quality] || 'Auto');
    }
    $('#pbadge').textContent = badge;
  },

  buildBtns: function () {
    var P = this, pb = $('#pb'), pr = $('#pr');
    if (pb.firstChild) return;

    function mk(host, id, html, cls, fn, title) {
      var e = el('div', 'pbtn f ' + (cls || ''), html);
      e.tabIndex = 0; e.id = 'b-' + id; e.title = title || '';
      e.onclick = function () { fn(); P.show(true); };
      host.appendChild(e);
      return e;
    }

    mk(pb, 'pv', IC.prev, 'icon-only', function () { P.step(-1); }, 'Previous');
    mk(pb, 'rw', IC.rw + '<span>10s</span>', 'icon-with-tx', function () { P.seek(-10); }, 'Rewind 10s');
    mk(pb, 'pp', IC.pause, 'primary icon-with-tx', function () { P.toggle(); }, 'Play / Pause');
    mk(pb, 'ff', IC.ff + '<span>10s</span>', 'icon-with-tx', function () { P.seek(10); }, 'Forward 10s');
    mk(pb, 'nx', IC.next, 'icon-only', function () { P.step(1); }, 'Next');

    mk(pr, 'mu', IC.vol, 'icon-only', function () { P.toggleMute(); }, 'Mute / Unmute');
    mk(pr, 'cc', IC.cc, 'icon-only', function () { P.toggleCC(); }, 'Captions');
    mk(pr, 'sp', IC.speed + '<span>' + S.speed + 'x</span>', 'icon-with-tx', function () { P.cycleSpeed(); }, 'Playback Speed');
    mk(pr, 'eng', '<span>' + P.engineShort() + '</span>', 'icon-with-tx', function () { P.cycleEngine(); }, 'Switch Player Engine');
    mk(pr, 'yt', '<span>Open YT</span>', 'icon-with-tx', function () { P.openExternal(); }, 'Open on YouTube');
    mk(pr, 'fav', IC.plus + '<span>Save</span>', 'icon-with-tx', function () {
      var saved = Fav.toggle(P.v);
      P.osd(saved ? 'Saved to Favorites' : 'Removed');
      P.syncBtns();
    }, 'Save to Favorites');
    mk(pr, 'ch', IC.channel + '<span>Channel</span>', 'icon-with-tx', function () {
      if (P.v.channelId) { var id = P.v.channelId, title = P.v.channel; P.close(); go('channel', { id: id, title: title }); }
      else P.osd('Channel unavailable');
    }, 'More from Channel');
    mk(pr, 'dr', IC.list + '<span>Up Next</span>', 'icon-with-tx', function () { P.toggleDrawer(!P.drawerOpen); }, 'Toggle Up Next Drawer');
    mk(pr, 'ex', IC.close + '<span>Exit</span>', 'icon-with-tx', function () { P.close(); }, 'Exit Player');

    var wrap = $('#bar-wrap'), tip = $('#bar-tip');
    wrap.onmousemove = function (ev) {
      if (P.invActive || !P.ready || !P.yt || !P.yt.getDuration) return;
      var r = $('#bar').getBoundingClientRect();
      var pct = clamp((ev.clientX - r.left) / r.width, 0, 1);
      tip.style.left = (pct * 100) + '%';
      tip.textContent = fmt(pct * (P.getLiveDuration() || P.v.dur || 0));
    };
    wrap.onclick = function (ev) {
      if (P.invActive || !P.ready || !P.yt || !P.yt.seekTo) return;
      var r = $('#bar').getBoundingClientRect();
      var pct = clamp((ev.clientX - r.left) / r.width, 0, 1);
      var sec = pct * (P.getLiveDuration() || P.v.dur || 0);
      try { P.yt.seekTo(sec, true); } catch (e) {}
      P.stallCount = 0;
      P.tick();
      P.show(true);
    };
    $('#player').onmousemove = function () { if (!$('#player').hidden) P.show(true); };
  },

  syncBtns: function () {
    var P = this;
    var pp = $('#b-pp');
    if (pp) pp.innerHTML = (P.playing ? IC.pause : IC.play) + '<span>' + (P.playing ? 'Pause' : 'Play') + '</span>';
    var mu = $('#b-mu');
    if (mu) mu.innerHTML = P.muted ? IC.mute : IC.vol;
    var cc = $('#b-cc');
    if (cc) cc.className = 'pbtn f icon-only' + (P.ccOn ? ' active' : '');
    var sp = $('#b-sp');
    if (sp) sp.innerHTML = IC.speed + '<span>' + S.speed + 'x</span>';
    var eng = $('#b-eng');
    if (eng) {
      eng.innerHTML = '<span>' + P.engineShort() + '</span>';
      eng.className = 'pbtn f icon-with-tx' + (P.invActive ? ' active' : '');
    }
    var fav = $('#b-fav');
    if (fav) {
      var sv = Fav.has(P.v.id);
      fav.innerHTML = (sv ? IC.check : IC.plus) + '<span>' + (sv ? 'Saved' : 'Save') + '</span>';
      fav.className = 'pbtn f icon-with-tx' + (sv ? ' active' : '');
    }
    var dr = $('#b-dr');
    if (dr) dr.className = 'pbtn f icon-with-tx' + (P.drawerOpen ? ' active' : '');
    var ch = $('#b-ch');
    if (ch) ch.style.display = P.v && P.v.channelId ? '' : 'none';
    P.syncHeader();
  },

  buildDrawer: function () {
    var P = this, row = $('#dr-row');
    row.innerHTML = '';
    P.ctx.forEach(function (v) {
      var isNow = v.id === P.v.id;
      var c = el('div', 'dr-card f' + (isNow ? ' now' : ''));
      c.tabIndex = 0;
      c.innerHTML =
        '<div class="dr-th"><img src="' + esc(v.thumb) + '" alt="">' +
        (v.dur ? '<span class="du">' + fmt(v.dur) + '</span>' : '') + '</div>' +
        '<div class="dr-ti">' + (isNow ? '\u25B6 ' : '') + esc(v.title) + '</div>' +
        '<div class="dr-ch">' + esc(v.channel) + '</div>';
      c.onclick = function () { P.loadVideo(v); };
      row.appendChild(c);
    });
  },

  toggleDrawer: function (on) {
    var P = this;
    P.drawerOpen = !!on;
    var dr = $('#drawer');
    if (P.drawerOpen) {
      dr.classList.remove('off');
      P.show(true);
      var first = $('.dr-card.f', dr);
      if (first) focusEl(first);
    } else {
      dr.classList.add('off');
      var pp = $('#b-pp');
      if (pp && !$('#player').hidden && dr.contains(document.activeElement)) pp.focus({ preventScroll: true });
    }
    var btnDr = $('#b-dr');
    if (btnDr) btnDr.className = 'pbtn f icon-with-tx' + (P.drawerOpen ? ' active' : '');
  },

  osd: function (text) {
    var o = $('#posd');
    o.textContent = text;
    o.className = 'on';
    clearTimeout(Player.ot);
    Player.ot = setTimeout(function () { o.className = ''; }, 1100);
  },

  ensure: function (cb) {
    var P = this;
    if (window.YT && window.YT.Player) { cb(); return; }
    P.q = cb;
    if (P.loading) return;
    P.loading = true;
    window.onYouTubeIframeAPIReady = function () {
      P.loading = false;
      var fn = P.q;
      P.q = null;
      if (fn) fn();
    };
    var s = el('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = function () {
      P.loading = false;
      P.q = null;
      P.showErr({
        title: 'Player failed to load',
        msg: navigator.onLine ? 'Could not load the YouTube player script. Check your network and try again.' : 'No internet connection.',
        buttons: [
          { label: 'Retry', cls: 'primary', icon: IC.play, fn: function () { P.hideErr(); P.launch(Math.floor(P.lastTime || 0), true, true); } },
          { label: 'Open on YouTube', fn: function () { P.openExternal(); } },
          { label: 'Close', fn: function () { P.close(); } }
        ]
      });
    };
    document.head.appendChild(s);
  },

  cancelRetry: function () {
    clearTimeout(this.retryTimer);
    this.retryTimer = null;
  },

  cancelErrSkip: function () {
    clearInterval(this.errSkipIv);
    this.errSkipIv = null;
    this.errSkipSec = 0;
    var cd = $('#perr-cd');
    if (cd) cd.textContent = '';
  },

  hideErr: function () {
    this.cancelErrSkip();
    var box = $('#perr'), acts = $('#perr-acts');
    if (box) box.hidden = true;
    if (acts) acts.innerHTML = '';
  },

  showErr: function (opts) {
    var P = this, box = $('#perr'), ti = $('#perr-ti'), msg = $('#perr-msg'), cd = $('#perr-cd'), acts = $('#perr-acts');
    if (!box || !acts) {
      P.msg((opts && opts.msg) || 'Playback error');
      return;
    }
    P.cancelErrSkip();
    P.cancelRetry();
    clearTimeout(P.skip);
    $('#pmsg').textContent = '';
    ti.textContent = opts.title || 'Playback interrupted';
    msg.textContent = opts.msg || '';
    cd.textContent = '';
    acts.innerHTML = '';
    var firstBtn = null;
    (opts.buttons || []).forEach(function (b) {
      var e = el('div', 'pbtn f ' + (b.cls || ''), (b.icon || '') + '<span>' + esc(b.label) + '</span>');
      e.tabIndex = 0;
      e.onclick = function () { b.fn(); };
      acts.appendChild(e);
      if (!firstBtn) firstBtn = e;
    });
    if (opts.autoSkipNext) {
      P.errSkipSec = opts.autoSkipSec || 6;
      cd.textContent = 'Skipping to next video in ' + P.errSkipSec + 's \u2014 press Cancel or Back to stay.';
      var cancelBtn = el('div', 'pbtn f', '<span>Cancel Skip</span>');
      cancelBtn.tabIndex = 0;
      cancelBtn.onclick = function () {
        P.cancelErrSkip();
        cancelBtn.remove();
        var nextFocus = $('.pbtn.f', acts);
        if (nextFocus) nextFocus.focus({ preventScroll: true });
      };
      acts.appendChild(cancelBtn);
      P.errSkipIv = setInterval(function () {
        if ($('#player').hidden || box.hidden) { P.cancelErrSkip(); return; }
        P.errSkipSec--;
        if (P.errSkipSec <= 0) {
          P.cancelErrSkip();
          P.loadVideo(opts.autoSkipNext);
        } else {
          cd.textContent = 'Skipping to next video in ' + P.errSkipSec + 's \u2014 press Cancel or Back to stay.';
        }
      }, 1000);
    }
    box.hidden = false;
    P.show(true);
    if (firstBtn) firstBtn.focus({ preventScroll: true });
  },

  destroyYT: function () {
    var P = this;
    P.gen++;
    if (P.yt) {
      try { P.yt.destroy(); } catch (e) {}
      P.yt = null;
    }
    P.ready = false;
    P.playing = false;
    P.activeHost = '';
    P.videoLoaded = false;
    var y = $('#yt');
    if (y) {
      y.innerHTML = '';
    } else {
      var d = el('div');
      d.id = 'yt';
      var host = $('#player');
      if (host) host.insertBefore(d, host.firstChild);
    }
  },

  startInvidious: function (overrideStart, forceAutoplay) {
    var P = this, v = P.v, st;
    if (typeof overrideStart === 'number' && !isNaN(overrideStart)) {
      st = Math.max(0, Math.floor(overrideStart));
    } else {
      var h = Hist.get(v.id), pos = h ? h.pos : 0;
      st = (pos > 10 && (!v.dur || pos < v.dur - 15)) ? Math.floor(pos) : 0;
    }
    var shouldAuto = forceAutoplay ? 1 : (S.autoplay ? 1 : 0);
    var host = P.getInvHost().replace(/\/+$/, '');
    var q = [
      'autoplay=' + shouldAuto,
      'controls=1',
      'local=true',
      'listen=false',
      'dark_mode=' + (S.dark ? 'true' : 'false')
    ];
    if (st > 0) q.push('t=' + st);
    var src = host + '/embed/' + encodeURIComponent(v.id) + '?' + q.join('&');

    P.hideErr();
    P.destroyYT();
    P.invActive = true;
    P.ready = false;
    P.playing = !!shouldAuto;
    P.syncHeader();
    $('#pmsg').textContent = '';
    var stEl = $('#pstate');
    if (stEl) stEl.textContent = 'Invidious \u00b7 ' + invLabel(host);

    var ifr = document.createElement('iframe');
    ifr.src = src;
    ifr.setAttribute('frameborder', '0');
    ifr.setAttribute('allowfullscreen', '');
    ifr.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
    ifr.setAttribute('referrerpolicy', 'no-referrer');
    ifr.style.width = '100%';
    ifr.style.height = '100%';
    ifr.style.border = '0';
    ifr.onerror = function () {
      if ($('#player').hidden || !P.invActive) return;
      P.showErr({
        title: 'Custom server unreachable',
        msg: 'Could not load ' + invLabel(host) + '. Check Settings or switch back to YouTube.',
        buttons: [
          { label: 'Switch to YouTube', cls: 'primary', fn: function () { S.playerEngine = 'youtube'; save(); P.useNoCookie = false; P.invActive = false; P.hideErr(); P.launch(st, true, true); } },
          { label: 'Open on YouTube', fn: function () { P.openExternal(); } },
          { label: 'Close', fn: function () { P.close(); } }
        ]
      });
    };
    var y = $('#yt');
    if (y) y.appendChild(ifr);
    P.syncBtns();
  },

  start: function (overrideStart, forceAutoplay, forceNew) {
    var P = this, v = P.v, st;
    if (!v) return;
    if (typeof overrideStart === 'number' && !isNaN(overrideStart)) {
      st = Math.max(0, Math.floor(overrideStart));
    } else {
      var h = Hist.get(v.id), pos = h ? h.pos : 0;
      st = (pos > 10 && (!v.dur || pos < v.dur - 15)) ? Math.floor(pos) : 0;
    }
    var shouldAuto = forceAutoplay ? 1 : (S.autoplay ? 1 : 0);
    var wantedHost = P.useNoCookie ? 'nocookie' : 'youtube';
    if (!forceAutoplay) $('#pmsg').textContent = '';
    if (st > 0 && !forceAutoplay) P.osd('Resuming at ' + fmt(st));

    // Recreate iframe if explicitly requested, host changed, or previous player never became ready.
    if (P.yt && (forceNew || !P.ready || P.activeHost !== wantedHost)) {
      P.destroyYT();
    }

    if (!P.yt) {
      var embedOrigin = (wantedHost === 'nocookie') ? 'https://www.youtube-nocookie.com' : 'https://www.youtube.com';
      var params = [
        'autoplay=' + shouldAuto,
        'controls=0',
        'rel=0',
        'playsinline=1',
        'iv_load_policy=3',
        'disablekb=1',
        'fs=0',
        'enablejsapi=1'
      ];
      if (st > 0) params.push('start=' + st);
      if (/^https?:/.test(location.protocol)) {
        params.push('origin=' + encodeURIComponent(location.origin));
        params.push('widget_referrer=' + encodeURIComponent(location.href));
      }
      var y = $('#yt');
      if (!y) {
        y = el('div');
        y.id = 'yt';
        var pHost = $('#player');
        if (pHost) pHost.insertBefore(y, pHost.firstChild);
      }
      y.innerHTML = '';
      // Create iframe upfront so referrerpolicy and allow apply on the very first HTTP request (important on Chromium 79).
      var ifr = document.createElement('iframe');
      ifr.id = 'yt-frame';
      ifr.src = embedOrigin + '/embed/' + encodeURIComponent(v.id) + '?' + params.join('&');
      ifr.setAttribute('frameborder', '0');
      ifr.setAttribute('allowfullscreen', '');
      ifr.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen; accelerometer; gyroscope; clipboard-write');
      ifr.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      ifr.style.width = '100%';
      ifr.style.height = '100%';
      ifr.style.border = '0';
      y.appendChild(ifr);

      var myGen = ++P.gen;
      P.activeHost = wantedHost;
      P.ready = false;
      P.videoLoaded = false;

      P.yt = new window.YT.Player(ifr, {
        events: {
          onReady: function () {
            if (myGen !== P.gen || $('#player').hidden) return;
            P.ready = true;
            try { if (P.muted) P.yt.mute(); } catch (e) {}
            if ((S.speed || 1) !== 1) { try { P.yt.setPlaybackRate(S.speed); } catch (e) {} }
            if (P.ccOn) { try { P.yt.loadModule('captions'); } catch (e) {} }
            if ((forceAutoplay || S.autoplay) && !P.userPaused) {
              try { P.yt.playVideo(); } catch (e) {}
            }
            P.syncBtns();
          },
          onStateChange: function (e) {
            if (myGen !== P.gen || $('#player').hidden) return;
            P.sc(e.data);
          },
          onError: function (e) {
            if (myGen !== P.gen || $('#player').hidden) return;
            P.er(e.data);
          }
        }
      });
    } else if (P.ready) {
      P.videoLoaded = false;
      P.hasPlayed = false;
      P.stallCount = 0;
      P.lastTickTime = 0;
      var o = { videoId: v.id, startSeconds: st };
      if (S.quality !== 'auto') o.suggestedQuality = S.quality;
      try {
        if (shouldAuto) P.yt.loadVideoById(o); else P.yt.cueVideoById(o);
      } catch (e) {
        P.destroyYT();
        P.start(st, forceAutoplay, true);
        return;
      }
      if ((S.speed || 1) !== 1) { try { P.yt.setPlaybackRate(S.speed); } catch (e) {} }
    }
  },

  loadVideo: function (v) {
    var P = this;
    P.cancelNext();
    P.cancelRetry();
    P.hideErr();
    clearTimeout(P.skip);
    P.resetPlaybackState();
    P.useNoCookie = (S.playerEngine === 'nocookie');
    P.invActive = (S.playerEngine === 'invidious' && !!P.getInvHost());
    P.v = v;
    P.syncHeader();
    $('#pmsg').textContent = '';
    Hist.add(v);
    P.syncBtns();
    P.buildDrawer();
    P.launch();
  },

  recover: function (reason, curT, errCode) {
    var P = this;
    if (!P.v || $('#player').hidden) return;
    curT = Math.max(0, Math.floor(curT || P.lastTime || 0));
    if (curT > (P.lastTime || 0)) P.lastTime = curT;
    var dur = Math.max(P.getLiveDuration(), P.v.dur || 0);
    if (curT > 5) Hist.set(P.v.id, curT);

    if (!S.autoRecover || P.retries >= P.maxRetries) {
      P.showRecoveryPanel(reason, curT, errCode);
      return;
    }

    var resumeT = curT;
    if (P.lastRecoverAt >= 0 && Math.abs(resumeT - P.lastRecoverAt) <= 4) {
      P.sameSpotFails++;
    } else {
      P.sameSpotFails = 1;
    }
    P.retries++;
    P.lastRecoverAt = curT;

    // Retry 1 tries in-place loadVideoById (keeps iframe user activation and avoids black flash).
    // Later retries destroy & recreate the iframe, alternating hosts, and nudging +2s if stuck.
    var canInPlace = (errCode !== 153 && P.retries === 1 && P.ready && P.yt && P.yt.loadVideoById);
    var switchHost = (errCode === 153 || P.retries === 3 || P.retries === 4);
    if (switchHost) P.useNoCookie = !P.useNoCookie;
    var nudged = false;
    if (P.sameSpotFails >= 3 && (dur <= 0 || resumeT + 5 < dur)) {
      resumeT = resumeT + 2;
      nudged = true;
    }

    var delays = [500, 1200, 2400, 3800];
    var waitMs = delays[Math.min(P.retries - 1, delays.length - 1)];
    var label = (reason === 'ended') ? 'Stream ended early' : (reason === 'stall') ? 'Stream stalled' : ('Playback interrupted' + (errCode ? ' (error ' + errCode + ')' : ''));
    var detail = ' (' + P.retries + '/' + P.maxRetries + (canInPlace ? ', fast refresh' : '') + (switchHost ? (P.useNoCookie ? ', No-Cookie' : ', YouTube') : '') + (nudged ? ', +2s' : '') + ')';

    P.hideErr();
    P.cancelRetry();
    clearTimeout(P.skip);
    P.msg(label + '. Resuming at ' + fmt(resumeT) + detail + '\u2026');

    var myGen = P.gen;
    var videoId = P.v.id;
    P.retryTimer = setTimeout(function () {
      P.retryTimer = null;
      if (myGen !== P.gen || $('#player').hidden) return;
      if (canInPlace && P.ready && P.yt && P.yt.loadVideoById) {
        try {
          var o = { videoId: videoId, startSeconds: resumeT };
          if (S.quality !== 'auto') o.suggestedQuality = S.quality;
          P.playing = false;
          P.stallCount = 0;
          P.lastTickTime = resumeT;
          P.yt.loadVideoById(o);
          if ((S.speed || 1) !== 1) { try { P.yt.setPlaybackRate(S.speed); } catch (e2) {} }
          // If in-place reload never starts playing within 8s, escalate to full iframe rebuild.
          P.retryTimer = setTimeout(function () {
            P.retryTimer = null;
            if (myGen !== P.gen || $('#player').hidden || P.playing) return;
            P.recover('stall', resumeT, errCode || 0);
          }, 8000);
          return;
        } catch (e) {}
      }
      P.destroyYT();
      var retryGen = P.gen;
      P.ensure(function () {
        if (retryGen !== P.gen || $('#player').hidden) return;
        P.start(resumeT, true, true);
      });
    }, waitMs);
  },

  showRecoveryPanel: function (reason, curT, errCode) {
    var P = this;
    var ver = (/Chrom(?:e|ium)\/(\d+)/.exec(navigator.userAgent) || [])[1] || '?';
    var at = Math.max(0, Math.floor(curT || P.lastTime || 0));
    var title, msg;
    if (reason === 'ended') {
      title = 'Video stopped early at ' + fmt(at);
      msg = 'YouTube ended the stream before the video finished (Chromium ' + ver + '). It will stay here instead of skipping.';
    } else if (reason === 'stall') {
      title = 'Video stalled at ' + fmt(at);
      msg = 'Playback stopped advancing after automatic recovery attempts (Chromium ' + ver + ').';
    } else if (errCode === 5) {
      title = at > 0 ? ('YouTube Error 5 at ' + fmt(at)) : 'YouTube Error 5';
      msg = 'YouTube interrupted the embedded HTML5 player mid-playback (known YouTube server bug on WebViews and older TV browsers, error 5, Chromium ' + ver + ').';
    } else {
      var errMap = {
        153: 'Playback was blocked by embedded player origin restrictions.'
      };
      title = at > 0 ? ('Playback paused at ' + fmt(at)) : 'Could not play video';
      msg = (errMap[errCode] || 'YouTube interrupted this stream.') + ' (error ' + (errCode || '?') + ', Chromium ' + ver + ').';
    }
    if (P.isChromium79 || errCode === 5) {
      msg += ' Tap Resume to continue here, or Open on YouTube for uninterrupted playback.';
    }

    var buttons = [
      {
        label: at > 5 ? ('Resume at ' + fmt(at)) : 'Retry',
        cls: 'primary',
        icon: IC.play,
        fn: function () {
          P.hideErr();
          P.retries = 0;
          P.sameSpotFails = 0;
          P.lastRecoverAt = -1;
          P.stallCount = 0;
          P.userPaused = false;
          P.destroyYT();
          P.launch(at, true, true);
        }
      },
      {
        label: P.useNoCookie ? 'Try YouTube Host' : 'Try No-Cookie Host',
        fn: function () {
          P.hideErr();
          P.useNoCookie = !P.useNoCookie;
          P.retries = 0;
          P.sameSpotFails = 0;
          P.lastRecoverAt = -1;
          P.stallCount = 0;
          P.userPaused = false;
          P.destroyYT();
          var myGen = P.gen;
          P.ensure(function () {
            if (myGen !== P.gen || $('#player').hidden) return;
            P.start(at, true, true);
          });
        }
      }
    ];
    if (P.getInvHost()) {
      buttons.push({
        label: 'Custom Server',
        fn: function () {
          P.hideErr();
          P.invActive = true;
          P.startInvidious(at, true);
        }
      });
    }
    buttons.push({ label: 'Open on YouTube', fn: function () { P.openExternal(); } });
    var nx = P.peekNext(1);
    if (nx) buttons.push({ label: 'Next Video', fn: function () { P.loadVideo(nx); } });
    buttons.push({ label: 'Close', fn: function () { P.close(); } });

    P.showErr({ title: title, msg: msg, buttons: buttons });
  },

  sc: function (s) {
    var P = this, st = $('#pstate');
    if (s === 1) {
      P.playing = true;
      P.userPaused = false;
      P.hasPlayed = true;
      P.videoLoaded = true;
      P.stallCount = 0;
      P.cancelNext();
      P.cancelRetry();
      P.hideErr();
      clearTimeout(P.skip);
      if (st) st.textContent = '';
      if ($('#pmsg').textContent) $('#pmsg').textContent = '';
      if (S.quality !== 'auto') { try { P.yt.setPlaybackQuality(S.quality); } catch (e) {} }
      if ((S.speed || 1) !== 1) { try { P.yt.setPlaybackRate(S.speed); } catch (e) {} }
    } else if (s === 2) {
      if (!P.isSameVideo()) return;
      P.playing = false;
      P.stallCount = 0;
      if (st) st.textContent = 'Paused';
      P.show();
    } else if (s === 3) {
      if (st) st.textContent = 'Buffering\u2026';
    } else if (s === 5) {
      P.playing = false;
      P.stallCount = 0;
      if (st) st.textContent = 'Ready';
      P.show();
    } else if (s === 0) {
      if (!P.isSameVideo()) return;
      var curT = Math.max(P.getLiveTime(), P.lastTime || 0);
      var dur = Math.max(P.getLiveDuration(), P.v && P.v.dur || 0);
      var isPremature = !!(P.v && P.v.live) || (dur > 30 && curT < Math.min(dur - 15, dur * 0.94));
      P.playing = false;
      P.stallCount = 0;
      if (isPremature) {
        if (curT > 5 && P.v) Hist.set(P.v.id, curT);
        P.recover('ended', curT, 0);
        P.syncBtns();
        return;
      }
      P.retries = 0;
      P.sameSpotFails = 0;
      P.lastRecoverAt = -1;
      if (P.v) Hist.set(P.v.id, 0);
      var nx = P.peekNext(1);
      if (S.autoNext && nx) P.startNextCountdown(nx);
      else P.show();
    }
    P.syncBtns();
  },

  er: function (c) {
    var P = this;
    var curT = Math.floor(Math.max(P.lastTime || 0, P.getLiveTime()));
    if (curT > 5 && P.v) Hist.set(P.v.id, curT);

    var m = {
      2: 'This video link is invalid.',
      5: 'The player hit an error. Please try again.',
      100: 'This video is unavailable or private.',
      101: 'The owner does not allow this video to be embedded outside YouTube.',
      150: 'The owner does not allow this video to be embedded outside YouTube.',
      153: 'Playback was blocked by embedded player origin restrictions.'
    };
    var ver = (/Chrom(?:e|ium)\/(\d+)/.exec(navigator.userAgent) || [])[1] || '?';

    // Never auto-skip on mid-playback drops or recoverable errors — recover in place instead.
    var nonRecoverable = (c === 2 || c === 100 || c === 101 || c === 150);
    if (!nonRecoverable) {
      P.recover('error', curT, c);
      return;
    }

    var nx = P.peekNext(1);
    var buttons = [{ label: 'Open on YouTube', cls: 'primary', fn: function () { P.openExternal(); } }];
    if (nx) buttons.push({ label: 'Next Video', fn: function () { P.loadVideo(nx); } });
    buttons.push({ label: 'Close', fn: function () { P.close(); } });
    P.showErr({
      title: 'Video unavailable',
      msg: (m[c] || 'This video cannot be played.') + ' (error ' + c + ', Chromium ' + ver + ')',
      buttons: buttons,
      autoSkipNext: (S.autoNext && nx) ? nx : null,
      autoSkipSec: 6
    });
  },

  msg: function (t) { $('#pmsg').textContent = t; this.show(); },

  tick: function () {
    var P = this;
    if (P.invActive || !P.ready || !P.yt || !P.v) return;
    if (!P.isSameVideo()) return;
    var t = P.getLiveTime(), d = P.getLiveDuration() || P.v.dur || 0;
    var liveState = -1;
    try { if (P.yt.getPlayerState) liveState = P.yt.getPlayerState(); } catch (e) {}
    if (t > 0) P.lastTime = t;
    // If playback progressed at least 6s past the last recovery point, reset retry counters
    // so long videos can keep recovering cleanly across repeated ~50-60s Error 5 drops.
    if (P.playing && P.retries > 0 && P.lastRecoverAt >= 0 && t - P.lastRecoverAt >= 6) {
      P.retries = 0;
      P.sameSpotFails = 0;
      P.lastRecoverAt = -1;
    }
    // Watchdog: recover if the player freezes or buffers endlessly mid-video without firing onError/ENDED.
    if (P.hasPlayed && !P.userPaused && !P.retryTimer && !document.hidden &&
        $('#perr').hidden && $('#upnext').hidden) {
      var stuck = (liveState === 3) || (liveState === 1 && Math.abs(t - P.lastTickTime) < 0.25);
      if (stuck) {
        P.stallCount++;
        if (P.stallCount === 8 && !$('#pmsg').textContent) {
          P.msg('Buffering\u2026');
        }
        if (P.stallCount >= 18) {
          P.stallCount = 0;
          P.recover('stall', Math.max(t, P.lastTime || 0), 0);
          return;
        }
      } else {
        P.stallCount = 0;
      }
    } else {
      P.stallCount = 0;
    }
    P.lastTickTime = t;
    var pct = d ? clamp(t / d * 100, 0, 100) : 0;
    var buf = 0;
    try { buf = clamp((P.yt.getVideoLoadedFraction() || 0) * 100, 0, 100); } catch (e) {}
    $('#fill').style.width = pct + '%';
    $('#knob').style.left = pct + '%';
    $('#buf').style.width = buf + '%';
    $('#tm').textContent = fmt(t) + ' / ' + fmt(d);
    if (P.playing && ++P.n % 5 === 0 && t > 5) Hist.set(P.v.id, t);
  },

  toggle: function () {
    var P = this;
    if (P.invActive) { P.osd('Use player controls inside frame'); P.show(); return; }
    if (!P.ready || !P.yt) return;
    var s = -1;
    try { s = P.yt.getPlayerState(); } catch (e) {}
    if (s === 1) {
      P.userPaused = true;
      P.stallCount = 0;
      try { P.yt.pauseVideo(); } catch (e) {}
      P.osd('Paused');
    } else {
      P.userPaused = false;
      P.stallCount = 0;
      try { P.yt.playVideo(); } catch (e) {}
      P.osd('Playing');
    }
    P.show();
  },

  toggleMute: function () {
    var P = this;
    if (P.invActive) { P.osd('Use volume controls inside frame'); P.show(); return; }
    if (!P.ready || !P.yt) return;
    try {
      if (P.muted) { P.yt.unMute(); P.muted = false; P.osd('Unmuted'); }
      else { P.yt.mute(); P.muted = true; P.osd('Muted'); }
    } catch (e) {}
    P.syncBtns();
  },

  toggleCC: function () {
    var P = this;
    if (P.invActive) { P.osd('Use captions inside frame'); P.show(); return; }
    if (!P.ready || !P.yt) return;
    P.ccOn = !P.ccOn;
    try {
      if (P.ccOn) P.yt.loadModule('captions');
      else P.yt.unloadModule('captions');
    } catch (e) {}
    P.osd(P.ccOn ? 'Captions On' : 'Captions Off');
    P.syncBtns();
  },

  cycleSpeed: function () {
    var P = this;
    S.speed = SPEEDS[(SPEEDS.indexOf(S.speed) + 1) % SPEEDS.length];
    save();
    if (!P.invActive && P.ready && P.yt) { try { P.yt.setPlaybackRate(S.speed); } catch (e) {} }
    P.osd('Speed ' + S.speed + 'x');
    P.syncBtns();
  },

  seek: function (d) {
    var P = this;
    if (P.invActive) { P.osd('Use seek bar inside frame'); P.show(); return; }
    if (!P.ready || !P.yt) return;
    var t = Math.max(0, P.getLiveTime() + d);
    try { P.yt.seekTo(t, true); } catch (e) {}
    P.stallCount = 0;
    P.lastTickTime = t;
    P.osd((d > 0 ? '+' : '') + d + 's');
    P.show(true);
    P.tick();
  },

  peekNext: function (offset) {
    var P = this, i = -1;
    P.ctx.forEach(function (x, k) { if (x.id === P.v.id) i = k; });
    return P.ctx[i + offset] || null;
  },

  step: function (offset) {
    var nx = this.peekNext(offset);
    if (!nx) { toast(offset > 0 ? 'No more videos in queue' : 'Already at first video'); this.show(); return; }
    this.loadVideo(nx);
  },

  startNextCountdown: function (nx) {
    var P = this, box = $('#upnext'), acts = $('#un-acts');
    P.cancelNext();
    P.countdown = 6;
    $('#un-th').src = nx.thumb;
    $('#un-ti').textContent = nx.title;
    $('#un-ch').textContent = nx.channel;
    $('#un-sec').textContent = P.countdown;
    acts.innerHTML = '';
    var playNow = el('div', 'pbtn f primary', IC.play + '<span>Play Now</span>');
    playNow.tabIndex = 0; playNow.onclick = function () { P.loadVideo(nx); };
    var cancel = el('div', 'pbtn f', '<span>Cancel</span>');
    cancel.tabIndex = 0; cancel.onclick = function () { P.cancelNext(); P.show(); };
    acts.appendChild(playNow); acts.appendChild(cancel);
    box.hidden = false;
    playNow.focus({ preventScroll: true });
    P.cdIv = setInterval(function () {
      P.countdown--;
      $('#un-sec').textContent = P.countdown;
      if (P.countdown <= 0) P.loadVideo(nx);
    }, 1000);
  },

  cancelNext: function () {
    clearInterval(this.cdIv);
    var box = $('#upnext');
    if (box) box.hidden = true;
  },

  visible: function () { return !$('#ctl').classList.contains('off'); },

  show: function (keepFocus) {
    var P = this, c = $('#ctl');
    c.classList.remove('off');
    clearTimeout(P.ht);
    P.ht = setTimeout(function () {
      if (P.playing && !P.drawerOpen && $('#perr').hidden) {
        c.classList.add('off');
        if (document.activeElement && c.contains(document.activeElement)) document.activeElement.blur();
      }
    }, 6000);
    if (!keepFocus && !c.contains(document.activeElement) && $('#upnext').hidden && $('#perr').hidden) {
      var pp = $('#b-pp'); if (pp) pp.focus({ preventScroll: true });
    }
  },

  close: function () {
    var P = this;
    clearInterval(P.iv); clearTimeout(P.ht); clearTimeout(P.skip);
    P.q = null;
    P.cancelNext();
    P.cancelRetry();
    P.hideErr();
    P.toggleDrawer(false);
    if (P.invActive) {
      if (P.lastTime > 5 && P.v) Hist.set(P.v.id, P.lastTime);
      P.invActive = false;
    } else if (P.ready && P.yt) {
      try {
        var t = P.getLiveTime() || P.lastTime || 0;
        if (t > 5 && P.playing && P.v) Hist.set(P.v.id, t);
        P.yt.stopVideo();
      } catch (e) {}
    } else if (P.lastTime > 5 && P.v) {
      Hist.set(P.v.id, P.lastTime);
    }
    P.destroyYT();
    P.playing = false;
    $('#player').hidden = true;
    $('#ctl').classList.add('off');
    if (cur.n === 'hist' || cur.n === 'home' || cur.n === 'lib') render();
    if (P.prev && P.prev.isConnected) P.prev.focus({ preventScroll: true }); else afterLoad();
  },

  key: function (e) {
    var P = this, k = e.keyCode;
    e.preventDefault();
    if (k === 461 || k === 27 || k === 8 || k === 413) {
      if (!$('#upnext').hidden) { P.cancelNext(); P.show(); return; }
      if (!$('#perr').hidden && P.errSkipIv) {
        P.cancelErrSkip();
        var acts = $('#perr-acts');
        if (acts) {
          var bs = $all('.pbtn', acts);
          if (bs.length && bs[bs.length - 1].textContent === 'Cancel Skip') bs[bs.length - 1].remove();
          var f0 = $('.pbtn.f', acts);
          if (f0) f0.focus({ preventScroll: true });
        }
        return;
      }
      if (P.drawerOpen) { P.toggleDrawer(false); return; }
      P.close(); return;
    }
    if (k === 415) {
      if (!P.invActive && P.ready && P.yt) { P.userPaused = false; P.stallCount = 0; try { P.yt.playVideo(); } catch (err) {} P.osd('Playing'); }
      P.show(); return;
    }
    if (k === 19) {
      if (!P.invActive && P.ready && P.yt) { P.userPaused = true; P.stallCount = 0; try { P.yt.pauseVideo(); } catch (err) {} P.osd('Paused'); }
      P.show(); return;
    }
    if (k === 179 || k === 32) { P.toggle(); return; }
    if (k === 417) { P.seek(30); return; }
    if (k === 412) { P.seek(-30); return; }
    if (k === 77) { P.toggleMute(); return; }
    if (k === 67) { P.toggleCC(); return; }
    if (k === 405 || k === 89 || k === 70) {
      var saved = Fav.toggle(P.v); P.osd(saved ? 'Saved' : 'Removed'); P.syncBtns(); return;
    }
    if (k === 404 || k === 81) {
      P.osd(Queue.toggle(P.v) ? 'Added to Queue' : 'Removed from Queue'); return;
    }

    var a = document.activeElement;
    if (!$('#perr').hidden) {
      if (k === 37 || k === 39 || k === 38 || k === 40) {
        move(k === 37 ? 'left' : k === 39 ? 'right' : k === 38 ? 'up' : 'down');
        return;
      }
      if (k === 13 && a && a.classList.contains('f') && $('#perr').contains(a)) { a.click(); return; }
      return;
    }
    if (!$('#upnext').hidden) {
      if (k === 37 || k === 39) { move(k === 37 ? 'left' : 'right'); return; }
      if (k === 13 && a && a.classList.contains('f')) { a.click(); return; }
      return;
    }
    if (!P.visible()) {
      if (k === 37) { P.seek(-10); return; }
      if (k === 39) { P.seek(10); return; }
      if (k === 13) { P.toggle(); return; }
      P.show(); return;
    }
    if (k === 37) { move('left'); P.show(true); return; }
    if (k === 39) { move('right'); P.show(true); return; }
    if (k === 40) {
      if (!P.drawerOpen) { P.toggleDrawer(true); return; }
      move('down'); P.show(true); return;
    }
    if (k === 38) {
      if (P.drawerOpen && $('#drawer').contains(a)) { P.toggleDrawer(false); return; }
      move('up'); P.show(true); return;
    }
    if (k === 13) {
      if (a && a.classList.contains('f') && $('#ctl').contains(a)) { a.click(); P.show(true); }
      else P.toggle();
    }
  }
};

/* ---------- Global Remote / Keyboard / Mouse Handling ---------- */
document.addEventListener('keydown', function (e) {
  var k = e.keyCode;
  if (!$('#modal').hidden) {
    if (k === 461 || k === 27 || k === 8) { e.preventDefault(); closeModal(); return; }
    if (k === 38 || k === 40) { e.preventDefault(); move(k === 38 ? 'up' : 'down'); return; }
    if (k === 13) { var ma = document.activeElement; if (ma && ma.classList.contains('f')) { e.preventDefault(); ma.click(); } }
    return;
  }
  if (!$('#player').hidden) { Player.key(e); return; }

  var a = document.activeElement, inp = a && a.tagName === 'INPUT';
  if (k === 461 || k === 27 || (k === 8 && !inp)) {
    e.preventDefault();
    if (inp) { a.blur(); var sb = $('.sbtn'); if (sb) sb.focus(); return; }
    if (!back()) exitApp();
    return;
  }
  var d = { 37: 'left', 38: 'up', 39: 'right', 40: 'down' }[k];
  if (d) {
    if (inp && ((d === 'left' && a.selectionStart > 0) || (d === 'right' && a.selectionEnd < a.value.length))) return;
    e.preventDefault();
    if (a && a._adj && a._arr && (d === 'left' || d === 'right')) { a._adj(d === 'left' ? -1 : 1); return; }
    move(d);
    return;
  }
  if (k === 13) {
    if (a && a.classList && a.classList.contains('f') && !inp) { e.preventDefault(); a.click(); }
    return;
  }
  // Color buttons + desktop shortcuts: Yellow/Y/F = Save, Green/Q = Queue, Blue/M = Options
  if (k === 405 || k === 89 || k === 70) { if (a && a._act && !inp) { e.preventDefault(); a._act(); } return; }
  if (k === 404 || k === 81) { if (a && a._queue && !inp) { e.preventDefault(); a._queue(); } return; }
  if (k === 406 || k === 77) { if (a && a._menu && !inp) { e.preventDefault(); a._menu(); } }
});

document.addEventListener('mouseover', function (e) {
  if (!$('#player').hidden || !$('#modal').hidden) return;
  var t = e.target.closest && e.target.closest('.f'), a = document.activeElement;
  if (t && t !== a && !(a && a.tagName === 'INPUT') && !$('#sidebar').contains(t)) {
    t.focus({ preventScroll: true });
  }
});

window.addEventListener('online', status);
window.addEventListener('offline', status);

fitStage();
theme();
updateClock();
root('home');
})();
