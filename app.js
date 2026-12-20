(function () {
'use strict';
var VER = '1.3.0';
function $(s, r) { return (r || document).querySelector(s); }
function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function fmt(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
function fv(n) { n = +n; if (!n) return ''; return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M views' : n >= 1e3 ? Math.round(n / 1e3) + 'K views' : n + ' views'; }
function toast(m) { var t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(toast.h); toast.h = setTimeout(function () { t.className = ''; }, 2500); }

/* ---------- Storage: settings, favorites, history ---------- */
var Store = {
  get: function (k, d) { try { var v = localStorage.getItem('ftv.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem('ftv.' + k, JSON.stringify(v)); } catch (e) {} }
};
var S = Object.assign({ filter: true, maxShort: 180, dark: true, autoplay: true, autoNext: true, region: 'BD', quality: 'auto', apiKey: '' }, Store.get('settings', {}));
if (!S.apiKey && window.FTV_CONFIG) S.apiKey = window.FTV_CONFIG.apiKey || '';
function save() { Store.set('settings', S); }
function theme() { document.body.className = S.dark ? '' : 'light'; }
var Fav = {
  list: Store.get('fav', []),
  has: function (id) { return this.list.some(function (v) { return v.id === id; }); },
  toggle: function (v) {
    if (this.has(v.id)) { this.remove(v.id); return false; }
    this.list.unshift({ id: v.id, title: v.title, channel: v.channel, thumb: v.thumb, dur: v.dur, views: v.views });
    Store.set('fav', this.list); return true;
  },
  remove: function (id) { this.list = this.list.filter(function (v) { return v.id !== id; }); Store.set('fav', this.list); },
  clear: function () { this.list = []; Store.set('fav', this.list); }
};
var Hist = {
  list: Store.get('hist', []),
  save: function () { Store.set('hist', this.list); },
  get: function (id) { for (var i = 0; i < this.list.length; i++) if (this.list[i].id === id) return this.list[i]; return null; },
  add: function (v) {
    var o = this.get(v.id), p = o ? o.pos : 0;
    this.list = this.list.filter(function (x) { return x.id !== v.id; });
    this.list.unshift({ id: v.id, title: v.title, channel: v.channel, thumb: v.thumb, dur: v.dur, views: v.views, t: Date.now(), pos: p || 0 });
    this.list = this.list.slice(0, 200); this.save();
  },
  set: function (id, p) { var o = this.get(id); if (o) { o.pos = p; this.save(); } },
  remove: function (id) { this.list = this.list.filter(function (v) { return v.id !== id; }); this.save(); },
  clear: function () { this.list = []; this.save(); }
};

/* ---------- Google sign-in (OAuth device flow) ---------- */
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
    return A.post('https://oauth2.googleapis.com/token', { client_id: CFG.clientId, client_secret: CFG.clientSecret, refresh_token: A.d.refresh, grant_type: 'refresh_token' }).then(function (j) {
      A.d.access = j.access_token; A.d.exp = Date.now() + j.expires_in * 1000; A.save(); return A.d.access;
    }).catch(function (e) { if (e && e.err === 'invalid_grant') A.out(); throw e && e.err === 'net' ? { code: 'net' } : { code: 'nosignin' }; });
  }
};

/* ---------- YouTube API service ---------- */
var cache = {};
function api(path, params, auth) {
  if (!S.apiKey) return Promise.reject({ code: 'nokey' });
  if (!navigator.onLine) return Promise.reject({ code: 'offline' });
  var p = Object.assign({}, params, { key: S.apiKey });
  var q = Object.keys(p).filter(function (k) { return p[k] !== '' && p[k] != null; }).map(function (k) { return k + '=' + encodeURIComponent(p[k]); }).join('&');
  var url = 'https://www.googleapis.com/youtube/v3/' + path + '?' + q;
  var c = cache[url]; if (c && Date.now() - c.t < 300000) return Promise.resolve(c.d);
  return (auth ? Auth.ensure() : Promise.resolve(null)).then(function (tk) {
    var ctl = new AbortController(), tm = setTimeout(function () { ctl.abort(); }, 15000), opt = { signal: ctl.signal };
    if (tk) opt.headers = { Authorization: 'Bearer ' + tk };
    return fetch(url, opt).then(function (r) {
      clearTimeout(tm);
      return r.json().then(function (j) {
        if (!r.ok) { var er = j.error && j.error.errors && j.error.errors[0]; throw { code: 'api', status: r.status, reason: er ? er.reason : '' }; }
        cache[url] = { t: Date.now(), d: j }; return j;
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
  if (c === 'nokey') return 'Add your YouTube Data API key in Settings (or in config.js) to load videos.';
  if (c === 'offline' || c === 'net') return 'No internet connection. Check your network and try again.';
  if (c === 'nosignin') return 'Your sign-in expired. Sign in again from Settings.';
  if (c === 'timeout') return 'The request timed out. Please try again.';
  if (c === 'api') {
    if (e.status === 401) return 'Your sign-in expired. Sign in again from Settings.';
    if (/quota|limit/i.test(e.reason)) return 'The YouTube API daily quota has been reached. Try again tomorrow.';
    if (/key/i.test(e.reason) || e.status === 400) return 'The API key is invalid or the request was rejected. Check your key in Settings.';
    if (e.status === 403) return 'Access denied by YouTube. Check the API key restrictions (YouTube Data API v3 must be allowed).';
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
  // returns the reason a raw API item looks like a Short, or '' for a regular video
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
  return {
    id: it.id, title: sn.title, channel: sn.channelTitle,
    thumb: (th.medium || th.high || th.default || {}).url || ('https://i.ytimg.com/vi/' + it.id + '/mqdefault.jpg'),
    dur: dur(it.contentDetails.duration), views: it.statistics && it.statistics.viewCount, live: sn.liveBroadcastContent === 'live'
  };
}
// every video collection passes through here before display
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
    return api('search', { part: 'snippet', type: 'video', videoEmbeddable: 'true', safeSearch: 'moderate', q: q, regionCode: S.region, maxResults: 25, pageToken: tok, videoCategoryId: cat })
      .then(function (j) {
        return details((j.items || []).map(function (i) { return i.id && i.id.videoId; }).filter(Boolean))
          .then(function (d) { return { items: filt(d), next: j.nextPageToken }; });
      });
  };
}
function subsSrc() {
  var chans = null, i = 0;
  return function () {
    var p = chans ? Promise.resolve(chans) : api('subscriptions', { part: 'snippet', mine: 'true', maxResults: 50, order: 'relevance' }, true).then(function (j) {
      chans = (j.items || []).map(function (x) { return x.snippet.resourceId.channelId; }); return chans;
    });
    return p.then(function (cs) {
      var batch = cs.slice(i, i + 10); i += 10;
      return Promise.all(batch.map(function (c) { return api('playlistItems', { part: 'contentDetails', playlistId: 'UU' + c.slice(2), maxResults: 5 }).catch(function () { return { items: [] }; }); })).then(function (rs) {
        var ids = []; rs.forEach(function (r) { (r.items || []).forEach(function (it) { ids.push(it.contentDetails.videoId); }); });
        return details(ids.slice(0, 50)).then(function (d) {
          d.sort(function (a, b) { return a.snippet.publishedAt < b.snippet.publishedAt ? 1 : -1; });
          return { items: filt(d), next: i < cs.length ? 'x' : undefined };
        });
      });
    });
  };
}
function likedSrc(tok) {
  return api('videos', { part: PARTS, myRating: 'like', maxResults: 50, pageToken: tok }, true).then(function (j) { return { items: filt(j.items || []), next: j.nextPageToken }; });
}
function plSrc(id) {
  return function (tok) {
    return api('playlistItems', { part: 'contentDetails', playlistId: id, maxResults: 50, pageToken: tok }, true).then(function (j) {
      return details((j.items || []).map(function (i) { return i.contentDetails.videoId; })).then(function (d) { return { items: filt(d), next: j.nextPageToken }; });
    });
  };
}
// Pager keeps fetching pages until enough regular videos survive the filter
function Pager(src) { this.src = src; this.tok = ''; this.done = false; this.items = []; this.seen = {}; }
Pager.prototype.more = function () {
  var me = this, added = [], n = 0;
  function step() {
    if (me.done || n >= 3 || added.length >= 12) return Promise.resolve(added);
    n++;
    return me.src(me.tok || undefined).then(function (r) {
      me.tok = r.next; if (!r.next) me.done = true;
      r.items.forEach(function (v) { if (!me.seen[v.id]) { me.seen[v.id] = 1; me.items.push(v); added.push(v); } });
      return step();
    });
  }
  return step();
};

/* ---------- Navigation / Magic Remote ---------- */
function focusables() {
  var root = $('#player').hidden ? $('#app') : $('#player');
  return [].slice.call(root.querySelectorAll('.f')).filter(function (e) { return e.offsetWidth > 0 && e.offsetHeight > 0; });
}
function focusEl(e) { e.focus({ preventScroll: true }); if (e.scrollIntoView) e.scrollIntoView({ block: 'center', inline: 'nearest' }); }
function focusFirst() { var l = $('#main .f') ; if (l) focusEl(l); else { var n = $('.nb'); if (n) n.focus(); } }
function afterLoad() { var a = document.activeElement; if (!a || a === document.body || !a.isConnected || !a.classList.contains('f')) focusFirst(); }
function move(dir) {
  var a = document.activeElement;
  if (!a || !a.classList || !a.classList.contains('f') || !a.isConnected) { focusFirst(); return; }
  var r = a.getBoundingClientRect(), best = null, bs = 1e12;
  focusables().forEach(function (c) {
    if (c === a) return;
    var q = c.getBoundingClientRect(), dx = (q.left + q.right - r.left - r.right) / 2, dy = (q.top + q.bottom - r.top - r.bottom) / 2, p, s;
    if (dir === 'left' || dir === 'right') { if (dir === 'left' ? dx >= -1 : dx <= 1) return; p = Math.abs(dx); s = Math.abs(dy); }
    else { if (dir === 'up' ? dy >= -1 : dy <= 1) return; p = Math.abs(dy); s = Math.abs(dx); }
    var sc = p + s * 3; if (sc < bs) { bs = sc; best = c; }
  });
  if (best) focusEl(best);
}
function exitApp() { try { if (window.webOS && window.webOS.platformBack) { window.webOS.platformBack(); return; } } catch (e) {} window.close(); }

var SC = {}, stack = [], cur = { n: 'home' }, lastQ = '';
var NAV = [['home', 'Home'], ['search', 'Search'], ['cats', 'Categories'], ['fav', 'Favorites'], ['hist', 'History'], ['set', 'Settings']];
function buildNav() {
  var n = $('#nav'); n.innerHTML = '';
  var items = NAV.slice(); if (Auth.on()) items.splice(5, 0, ['lib', 'Library']);
  var grp = { lib: 'lib', subs: 'lib', liked: 'lib', pls: 'lib', plist: 'lib', cat: 'cats' }, on = grp[cur.n] || cur.n;
  items.forEach(function (x) {
    var b = el('div', 'nb f' + (on === x[0] ? ' on' : ''), x[1]); b.tabIndex = 0;
    b.onclick = function () { root(x[0]); }; n.appendChild(b);
  });
}
function status() {
  $('#status').textContent = 'v' + VER + '  \u2022  ' + (navigator.onLine ? 'Online' : 'Offline') + '  \u2022  Shorts filter: ' + (S.filter ? 'ON (hides \u2264 ' + fmt(S.maxShort) + ')' : 'OFF') + '  \u2022  Region: ' + S.region + '  \u2022  API key: ' + (S.apiKey ? 'set' : 'missing') + '  \u2022  Yellow: save / remove';
}
function render() { buildNav(); var m = $('#main'); m.innerHTML = ''; m.scrollTop = 0; status(); SC[cur.n](m, cur.p); afterLoad(); }
function go(n, p) { stack.push(cur); cur = { n: n, p: p }; render(); }
function root(n) { stack = []; cur = { n: n }; render(); }
function back() {
  if (stack.length) { cur = stack.pop(); render(); return true; }
  if (cur.n !== 'home') { root('home'); return true; }
  return false;
}

/* ---------- UI building blocks ---------- */
function btn(label, fn) { var b = el('div', 'btn f', label); b.tabIndex = 0; b.onclick = fn; return b; }
function errBox(e, retry) {
  var b = el('div', 'msg', '<p>' + esc(errMsg(e)) + '</p>');
  b.appendChild(btn(e && e.code === 'nokey' ? 'Open Settings' : 'Retry', function () { if (e && e.code === 'nokey') root('set'); else { b.remove(); retry(); } }));
  return b;
}
function card(v, ctx, mode) {
  var c = el('div', 'card f'); c.tabIndex = 0;
  var extra = mode === 'hist' && v.t ? ' \u00b7 ' + new Date(v.t).toLocaleDateString() : (v.views ? ' \u00b7 ' + fv(v.views) : '');
  c.innerHTML = '<div class="th"><img src="' + esc(v.thumb) + '" alt=""><span class="du">' + (v.live ? 'LIVE' : fmt(v.dur)) + '</span><b class="ac"></b></div><div class="ti">' + esc(v.title) + '</div><div class="ch">' + esc(v.channel) + esc(extra) + '</div>';
  var ac = $('.ac', c);
  function sync() { ac.textContent = mode ? 'Remove' : (Fav.has(v.id) ? 'Saved' : '+ Save'); }
  sync();
  c._act = function () {
    if (mode) {
      if (mode === 'hist') Hist.remove(v.id); else Fav.remove(v.id);
      var n = c.nextSibling || c.previousSibling; c.remove(); toast('Removed');
      if (n && n.classList && n.classList.contains('f')) focusEl(n); else afterLoad();
    } else { toast(Fav.toggle(v) ? 'Added to Favorites' : 'Removed from Favorites'); sync(); }
  };
  ac.onclick = function (e) { e.stopPropagation(); c._act(); };
  c.onclick = function () { Player.open(v, ctx); };
  return c;
}
function gridScreen(host, pager) {
  var g = el('div', 'grid'), more = null;
  host.appendChild(g);
  function add(vs) {
    vs.forEach(function (v) { g.appendChild(card(v, pager.items)); });
    if (more) { more.remove(); more = null; }
    if (!pager.done && pager.items.length) more = btn('Load more', load), host.appendChild(more);
  }
  function load() {
    var sp = el('div', 'spin', 'Loading\u2026'), had = more;
    if (had) had.remove(); more = null; host.appendChild(sp);
    pager.more().then(function (a) {
      sp.remove();
      if (!pager.items.length) host.appendChild(el('div', 'spin', 'No videos found. Try different words, or lower the Shorts duration limit in Settings.'));
      add(a); afterLoad();
    }).catch(function (e) { sp.remove(); host.appendChild(errBox(e, load)); afterLoad(); });
  }
  load();
}
function listMode(host, list, mode, empty) {
  if (!list.length) { host.appendChild(el('div', 'spin', empty)); return; }
  var g = el('div', 'grid'); host.appendChild(g);
  var items = list.slice();
  items.forEach(function (v) { g.appendChild(card(v, items, mode)); });
}
function addRow(h, title, pager, optional) {
  var s = el('section', 'sec', '<h2>' + title + '</h2>'), row = el('div', 'row');
  s.appendChild(row); h.appendChild(s); row.appendChild(el('div', 'spin', 'Loading\u2026'));
  pager.more().then(function () {
    row.innerHTML = ''; var items = pager.items.slice(0, 20);
    if (!items.length) { if (optional) s.remove(); else row.appendChild(el('div', 'spin', 'No videos found.')); return; }
    items.forEach(function (v) { row.appendChild(card(v, items)); }); afterLoad();
  }).catch(function (e) {
    if (optional) { s.remove(); return; }
    row.innerHTML = ''; row.appendChild(errBox(e, function () { s.remove(); addRow(h, title, pager, optional); }));
  });
}

/* ---------- Screens ---------- */
SC.home = function (h) {
  var b = el('div', 'banner', '<h1>Welcome to YouTube Freedom TV</h1><p>Regular YouTube videos only \u2014 no Shorts, no sign-in.</p>');
  b.appendChild(btn('Explore Videos', function () { root('cats'); }));
  b.appendChild(btn('Search', function () { root('search'); }));
  if (CFG.clientId && !Auth.on()) b.appendChild(btn('Sign in', function () { go('signin'); }));
  h.appendChild(b);
  if (!S.apiKey) { h.appendChild(errBox({ code: 'nokey' })); return; }
  if (Auth.on()) addRow(h, 'From your subscriptions', new Pager(subsSrc()), true);
  addRow(h, 'Popular videos', new Pager(function (t) { return popular(t); }));
  var last = Hist.list[0];
  addRow(h, 'Recommended for you', new Pager(last ? searchSrc(last.channel + ' ' + last.title.split(/\s+/).slice(0, 4).join(' ')) : function (t) { return popular(t, '27'); }), true);
};
SC.search = function (h) {
  var bar = el('div', 'sbar'), res = el('div'), inp = el('input', 'f');
  inp.type = 'text'; inp.placeholder = 'Search videos'; inp.value = lastQ; inp.tabIndex = 0;
  function run() {
    var q = inp.value.trim(); if (!q) { toast('Type something to search'); return; }
    lastQ = q; inp.blur(); res.innerHTML = ''; gridScreen(res, new Pager(searchSrc(q)));
  }
  inp.onkeydown = function (e) { if (e.keyCode === 13 && inp.value.trim() !== lastQ) { e.preventDefault(); run(); } };
  var b = btn('Search', run); b.className += ' sbtn';
  bar.appendChild(inp); bar.appendChild(b); h.appendChild(bar); h.appendChild(res);
  if (lastQ) run();
};
var CATS = [['Education', 'educational lectures explained', '27'], ['Technology', 'technology reviews', '28'], ['Science', 'science explained', '28'], ['News', 'world news today', '25'], ['Documentary', 'full documentary', ''], ['Entertainment', 'entertainment', '24'], ['Music', 'music', '10'], ['Sports', 'sports highlights', '17'], ['Travel', 'travel vlog', '19'], ['Cooking', 'cooking recipes', ''], ['Kids and Family', 'kids cartoons family friendly', '']];
SC.cats = function (h) {
  CATS.forEach(function (c) { var t = el('div', 'tile f', c[0]); t.tabIndex = 0; t.onclick = function () { go('cat', c); }; h.appendChild(t); });
};
SC.cat = function (h, c) { h.appendChild(el('h2', 'sec', c[0])); gridScreen(h, new Pager(searchSrc(c[1], c[2]))); };
SC.fav = function (h) { listMode(h, Fav.list, 'fav', 'No favorites yet. Press Yellow (or click + Save) on any video.'); };
SC.hist = function (h) {
  if (Hist.list.length) h.appendChild(btn('Clear all history', function () { Hist.clear(); render(); toast('History cleared'); }));
  listMode(h, Hist.list, 'hist', 'No watch history yet.');
};
SC.signin = function (h) {
  if (!CFG.clientId || !CFG.clientSecret) { h.appendChild(el('div', 'msg', '<p>Sign-in is not set up yet. Add clientId and clientSecret to config.js (see README).</p>')); return; }
  var me = ++Auth.run, box = el('div', 'msg', '<p>Requesting a sign-in code\u2026</p>'); h.appendChild(box);
  function fail(e) {
    var t = e && e.err === 'net' ? 'Could not reach Google sign-in. Check the connection and try again.' : 'Sign-in failed' + (e && e.desc ? ': ' + e.desc : '.');
    box.innerHTML = '<p>' + esc(t) + '</p>'; box.appendChild(btn('Try again', function () { render(); })); afterLoad();
  }
  Auth.post('https://oauth2.googleapis.com/device/code', { client_id: CFG.clientId, scope: 'https://www.googleapis.com/auth/youtube.readonly' }).then(function (j) {
    box.innerHTML = '<p>On your phone or computer, open <b>' + esc(j.verification_url || j.verification_uri) + '</b> and enter this code:</p><div class="code">' + esc(j.user_code) + '</div><p>Waiting for you to approve\u2026</p>';
    var iv = (j.interval || 5) * 1000, end = Date.now() + j.expires_in * 1000;
    function poll() {
      if (me !== Auth.run || cur.n !== 'signin') return;
      if (Date.now() > end) { fail({ desc: 'the code expired' }); return; }
      Auth.post('https://oauth2.googleapis.com/token', { client_id: CFG.clientId, client_secret: CFG.clientSecret, device_code: j.device_code, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' }).then(function (t) {
        Auth.d = { access: t.access_token, refresh: t.refresh_token, exp: Date.now() + t.expires_in * 1000 }; Auth.save(); cache = {};
        api('channels', { part: 'snippet', mine: 'true' }, true).then(function (r) { var c = r.items && r.items[0]; if (c) { Auth.d.name = c.snippet.title; Auth.save(); } }).catch(function () {}).then(function () { toast('Signed in'); root('home'); });
      }).catch(function (e) {
        if (e && e.err === 'authorization_pending') setTimeout(poll, iv);
        else if (e && e.err === 'slow_down') { iv += 5000; setTimeout(poll, iv); }
        else fail(e);
      });
    }
    setTimeout(poll, iv);
  }).catch(fail);
};
SC.lib = function (h) {
  [['Subscriptions', 'subs'], ['Liked videos', 'liked'], ['My playlists', 'pls']].forEach(function (x) {
    var t = el('div', 'tile f', x[0]); t.tabIndex = 0; t.onclick = function () { go(x[1]); }; h.appendChild(t);
  });
};
SC.subs = function (h) { h.appendChild(el('h2', 'sec', 'Subscriptions')); gridScreen(h, new Pager(subsSrc())); };
SC.liked = function (h) { h.appendChild(el('h2', 'sec', 'Liked videos')); gridScreen(h, new Pager(likedSrc)); };
SC.pls = function (h) {
  h.appendChild(el('h2', 'sec', 'My playlists'));
  var box = el('div'); h.appendChild(box); box.appendChild(el('div', 'spin', 'Loading\u2026'));
  api('playlists', { part: 'snippet', mine: 'true', maxResults: 50 }, true).then(function (j) {
    box.innerHTML = ''; var l = j.items || [];
    if (!l.length) { box.appendChild(el('div', 'spin', 'No playlists found.')); return; }
    l.forEach(function (p) { var t = el('div', 'tile f', esc(p.snippet.title)); t.tabIndex = 0; t.onclick = function () { go('plist', { id: p.id, title: p.snippet.title }); }; box.appendChild(t); });
    afterLoad();
  }).catch(function (e) { box.innerHTML = ''; box.appendChild(errBox(e, function () { render(); })); afterLoad(); });
};
SC.plist = function (h, p) { var t = el('h2', 'sec'); t.textContent = p.title; h.appendChild(t); gridScreen(h, new Pager(plSrc(p.id))); };
var REG = { BD: 'Bangladesh', US: 'United States', GB: 'United Kingdom', IN: 'India', PK: 'Pakistan', AU: 'Australia', CA: 'Canada', DE: 'Germany', FR: 'France', JP: 'Japan', SA: 'Saudi Arabia', AE: 'UAE', MY: 'Malaysia', SG: 'Singapore', TR: 'Turkey', ID: 'Indonesia' };
var QL = { auto: 'Auto', medium: '360p', large: '480p', hd720: '720p', hd1080: '1080p', highres: 'Highest (4K)' };
SC.set = function (h) {
  var w = el('div', 'sets'); h.appendChild(w);
  function row(label, val, adj) {
    var r = el('div', 'set f'), v = el('span', 'sv'); r.tabIndex = 0;
    r.appendChild(el('span', 'sl', label)); r.appendChild(v);
    function u() { v.textContent = val(); } u();
    r._adj = function (d) { adj(d); u(); status(); }; r.onclick = function () { r._adj(1); };
    w.appendChild(r); return r;
  }
  function arr(r) { r._arr = 1; return r; }
  function bool(l, k) { arr(row(l, function () { return S[k] ? 'On' : 'Off'; }, function () { S[k] = !S[k]; save(); if (k === 'dark') theme(); })); }
  function cyc(l, k, o, f) { arr(row(l, function () { return f(S[k]); }, function (d) { S[k] = o[(o.indexOf(S[k]) + d + o.length) % o.length]; save(); })); }
  function danger(l, fn, msg) {
    var r; r = row(l, function () { return r && r._c ? 'Press OK again to confirm' : ''; }, function () {
      if (r._c) { clearTimeout(r._t); r._c = 0; fn(); toast(msg); }
      else { r._c = 1; r._t = setTimeout(function () { r._c = 0; r.querySelector('.sv').textContent = ''; }, 4000); }
    });
  }
  function who() { return 'Signed in' + (Auth.d && Auth.d.name ? ' as ' + Auth.d.name : ''); }
  var ar; ar = row('YouTube Account', function () { return Auth.on() ? (ar && ar._c ? 'Press OK again to sign out' : who()) : 'Sign in'; }, function () {
    if (!Auth.on()) { go('signin'); return; }
    if (ar._c) { clearTimeout(ar._t); ar._c = 0; Auth.out(); toast('Signed out'); render(); }
    else { ar._c = 1; ar._t = setTimeout(function () { ar._c = 0; ar.querySelector('.sv').textContent = who(); }, 4000); }
  });
  bool('Shorts Filter', 'filter');
  cyc('Maximum Short Duration', 'maxShort', [30, 60, 90, 120, 180, 240, 300, 420, 600], function (d) { return d + ' sec (' + fmt(d) + ')'; });
  bool('Dark Mode', 'dark'); bool('Auto Play', 'autoplay'); bool('Autoplay Next', 'autoNext');
  cyc('Search Region', 'region', Object.keys(REG), function (c) { return REG[c] || c; });
  cyc('Video Quality', 'quality', Object.keys(QL), function (q) { return QL[q] || q; });
  var kr = el('div', 'set'), ki = el('input', 'f');
  kr.appendChild(el('span', 'sl', 'YouTube API Key')); ki.type = 'text'; ki.tabIndex = 0; ki.value = S.apiKey; ki.placeholder = 'Paste your API key';
  ki.onchange = function () { S.apiKey = ki.value.trim(); save(); status(); toast('API key saved'); };
  kr.appendChild(ki); w.appendChild(kr);
  danger('Clear History', function () { Hist.clear(); }, 'History cleared');
  danger('Clear Favorites', function () { Fav.clear(); }, 'Favorites cleared');
  w.appendChild(el('div', 'about', '<b>About</b><br>YouTube Freedom TV v' + VER + ' \u2014 an independent, Shorts-free YouTube client for LG webOS. Uses the YouTube Data API v3 and the official embedded player. No sign-in; favorites and history stay on this TV. Not affiliated with YouTube or Google.'));
};

/* ---------- Video player ---------- */
var Player = {
  v: null, ctx: [], yt: null, ready: false, playing: false, n: 0,
  open: function (v, ctx) {
    var P = this; P.v = v; P.ctx = ctx || [v]; P.prev = document.activeElement;
    $('#player').hidden = false; $('#pt').textContent = v.title; $('#pc').textContent = v.channel; $('#pmsg').textContent = '';
    Hist.add(v); P.fb(); P.buildBtns();
    P.ensure(function () { P.start(); });
    clearInterval(P.iv); P.iv = setInterval(function () { P.tick(); }, 1000); P.show();
  },
  buildBtns: function () {
    var P = this, b = $('#pb'); if (b.firstChild) return;
    [['rw', '\u00ab 10s', function () { P.seek(-10); }], ['pp', 'Pause', function () { P.toggle(); }], ['ff', '10s \u00bb', function () { P.seek(10); }],
     ['fav', 'Save', function () { Fav.toggle(P.v); P.fb(); }], ['nx', 'Next', function () { P.next(); }], ['ex', 'Exit', function () { P.close(); }]].forEach(function (x) {
      var e = el('div', 'btn f', x[1]); e.tabIndex = 0; e.id = 'b-' + x[0]; e.onclick = x[2]; b.appendChild(e);
    });
    $('#bar').onclick = function (ev) { if (P.ready) { var r = this.getBoundingClientRect(); P.yt.seekTo((ev.clientX - r.left) / r.width * (P.yt.getDuration() || 0), true); } };
    $('#player').onmousemove = function () { if (!$('#player').hidden) P.show(true); };
  },
  fb: function () { var f = $('#b-fav'); if (f) f.textContent = Fav.has(this.v.id) ? 'Saved' : 'Save'; },
  ensure: function (cb) {
    var P = this;
    if (window.YT && window.YT.Player) { cb(); return; }
    P.q = cb; if (P.loading) return; P.loading = true;
    window.onYouTubeIframeAPIReady = function () { P.loading = false; if (P.q) P.q(); };
    var s = el('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = function () { P.loading = false; P.msg(navigator.onLine ? 'Could not load the YouTube player.' : 'No internet connection.'); };
    document.head.appendChild(s);
  },
  start: function () {
    var P = this, v = P.v, h = Hist.get(v.id), pos = h ? h.pos : 0, st = (pos > 10 && (!v.dur || pos < v.dur - 15)) ? Math.floor(pos) : 0;
    $('#pmsg').textContent = '';
    if (!P.yt) {
      P.yt = new window.YT.Player('yt', {
        width: '100%', height: '100%', videoId: v.id,
        playerVars: { autoplay: S.autoplay ? 1 : 0, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, disablekb: 1, fs: 0, start: st },
        events: { onReady: function () { P.ready = true; }, onStateChange: function (e) { P.sc(e.data); }, onError: function (e) { P.er(e.data); } }
      });
    } else if (P.ready) {
      var o = { videoId: v.id, startSeconds: st }; if (S.quality !== 'auto') o.suggestedQuality = S.quality;
      if (S.autoplay) P.yt.loadVideoById(o); else P.yt.cueVideoById(o);
    }
  },
  sc: function (s) {
    var P = this, pp = $('#b-pp');
    if (s === 1) { P.playing = true; pp.textContent = 'Pause'; if (S.quality !== 'auto') { try { P.yt.setPlaybackQuality(S.quality); } catch (e) {} } }
    else if (s === 2) { P.playing = false; pp.textContent = 'Play'; P.show(); }
    else if (s === 5) { P.playing = false; pp.textContent = 'Play'; P.show(); }
    else if (s === 0) { P.playing = false; Hist.set(P.v.id, 0); if (S.autoNext) P.next(); else P.show(); }
  },
  er: function (c) {
    var m = { 2: 'This video link is invalid.', 5: 'The player hit an error. Please try again.', 100: 'This video is unavailable or private.', 101: 'The owner does not allow this video to be played outside YouTube.', 150: 'The owner does not allow this video to be played outside YouTube.', 153: 'Playback was blocked (embedded player configuration error).' };
    this.msg((m[c] || 'This video cannot be played.') + ' (error ' + c + ', Chromium ' + ((/Chrom(?:e|ium)\/(\d+)/.exec(navigator.userAgent) || [])[1] || '?') + ')'); this.show();
    var P = this; if (S.autoNext && P.ctx.length > 1) { clearTimeout(P.skip); P.skip = setTimeout(function () { if (!$('#player').hidden) P.next(); }, 3500); }
  },
  msg: function (t) { $('#pmsg').textContent = t; this.show(); },
  tick: function () {
    var P = this; if (!P.ready || !P.yt.getCurrentTime) return;
    var t = P.yt.getCurrentTime() || 0, d = P.yt.getDuration() || P.v.dur;
    $('#fill').style.width = (d ? Math.min(100, t / d * 100) : 0) + '%'; $('#tm').textContent = fmt(t) + ' / ' + fmt(d);
    if (P.playing && ++P.n % 5 === 0 && t > 5) Hist.set(P.v.id, t);
  },
  toggle: function () { var P = this; if (!P.ready) return; var s = P.yt.getPlayerState(); if (s === 1) P.yt.pauseVideo(); else P.yt.playVideo(); P.show(); },
  seek: function (d) { var P = this; if (!P.ready) return; P.yt.seekTo(Math.max(0, (P.yt.getCurrentTime() || 0) + d), true); P.show(true); P.tick(); },
  next: function () {
    var P = this, i = -1; P.ctx.forEach(function (x, k) { if (x.id === P.v.id) i = k; });
    var nx = P.ctx[i + 1]; if (!nx) { toast('No more videos'); P.show(); return; }
    P.v = nx; $('#pt').textContent = nx.title; $('#pc').textContent = nx.channel; $('#pmsg').textContent = ''; Hist.add(nx); P.fb(); P.ensure(function () { P.start(); });
  },
  visible: function () { return !$('#ctl').classList.contains('off'); },
  show: function (keepFocus) {
    var P = this, c = $('#ctl'); c.classList.remove('off'); clearTimeout(P.ht);
    P.ht = setTimeout(function () { if (P.playing) { c.classList.add('off'); if (document.activeElement) document.activeElement.blur(); } }, 6000);
    if (!keepFocus && !c.contains(document.activeElement)) $('#b-pp').focus({ preventScroll: true });
  },
  cycle: function (d) {
    var P = this, bs = [].slice.call($('#pb').children), i = bs.indexOf(document.activeElement);
    if (!P.visible()) { P.show(); return; }
    bs[(i + d + bs.length) % bs.length].focus({ preventScroll: true }); P.show(true);
  },
  close: function () {
    var P = this; clearInterval(P.iv); clearTimeout(P.ht); clearTimeout(P.skip);
    if (P.ready) { try { var t = P.yt.getCurrentTime(); if (t > 5 && P.playing) Hist.set(P.v.id, t); P.yt.stopVideo(); } catch (e) {} }
    P.playing = false; $('#player').hidden = true; $('#ctl').classList.add('off');
    if (cur.n === 'hist' || cur.n === 'home') render();
    if (P.prev && P.prev.isConnected) P.prev.focus({ preventScroll: true }); else afterLoad();
  },
  key: function (e) {
    var P = this, k = e.keyCode; e.preventDefault();
    if (k === 461 || k === 27 || k === 8 || k === 413) { P.close(); return; }
    if (k === 415) { if (P.ready) P.yt.playVideo(); P.show(); return; }
    if (k === 19) { if (P.ready) P.yt.pauseVideo(); return; }
    if (k === 179) { P.toggle(); return; }
    if (k === 417) { P.seek(30); return; }
    if (k === 412) { P.seek(-30); return; }
    if (k === 37) { P.seek(-10); return; }
    if (k === 39) { P.seek(10); return; }
    if (k === 40) { P.cycle(1); return; }
    if (k === 38) { P.cycle(-1); return; }
    if (k === 13) { var a = document.activeElement; if (P.visible() && a && a.classList.contains('f') && $('#ctl').contains(a)) { a.click(); P.show(true); } else P.toggle(); }
  }
};

/* ---------- Global key handling ---------- */
document.addEventListener('keydown', function (e) {
  var k = e.keyCode;
  if (!$('#player').hidden) { Player.key(e); return; }
  var a = document.activeElement, inp = a && a.tagName === 'INPUT';
  if (k === 461 || k === 27 || (k === 8 && !inp)) {
    e.preventDefault();
    if (inp) { a.blur(); var sb = $('.sbtn'); if (sb) sb.focus(); return; }
    if (!back()) exitApp(); return;
  }
  var d = { 37: 'left', 38: 'up', 39: 'right', 40: 'down' }[k];
  if (d) {
    if (inp && ((d === 'left' && a.selectionStart > 0) || (d === 'right' && a.selectionEnd < a.value.length))) return;
    e.preventDefault();
    if (a && a._adj && a._arr && (d === 'left' || d === 'right')) { a._adj(d === 'left' ? -1 : 1); return; }
    move(d); return;
  }
  if (k === 13) { if (a && a.classList && a.classList.contains('f') && !inp) { e.preventDefault(); a.click(); } return; }
  if (k === 405 || k === 89 || k === 70) { if (a && a._act) { e.preventDefault(); a._act(); } }
});
document.addEventListener('mouseover', function (e) {
  var t = e.target.closest && e.target.closest('.f'), a = document.activeElement;
  if (t && t !== a && !(a && a.tagName === 'INPUT')) t.focus({ preventScroll: true });
});
window.addEventListener('online', status); window.addEventListener('offline', status);

theme(); root('home');
})();
