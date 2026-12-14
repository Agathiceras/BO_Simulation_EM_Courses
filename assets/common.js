/* BO Copy · shared helpers: safe STORE, language, i18n, LMS bridge, dev mode, icons. */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);

  /* ---------- safe STORE (localStorage with in-memory fallback) ---------- */
  var mem = {};
  var STORE = {
    get: function (k, d) {
      try { var v = localStorage.getItem('bocopy:' + k); return v == null ? d : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set: function (k, v) {
      mem[k] = v;
      try { localStorage.setItem('bocopy:' + k, JSON.stringify(v)); } catch (e) { /* private mode / blocked */ }
    },
    del: function (k) { delete mem[k]; try { localStorage.removeItem('bocopy:' + k); } catch (e) {} }
  };

  /* ---------- language ---------- */
  var LANGS = ['en', 'es', 'pt', 'it', 'pl'];
  var lang = (Q.get('lang') || STORE.get('lang', 'en') || 'en').toLowerCase();
  if (LANGS.indexOf(lang) < 0) lang = 'en';
  STORE.set('lang', lang);
  var DEV = Q.get('dev') === '1';

  function t(key, vars) {
    var dict = (window.BO_UI && window.BO_UI[lang]) || {};
    var base = (window.BO_UI && window.BO_UI.en) || {};
    var s = key in dict ? dict[key] : (key in base ? base[key] : key);
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  /* value that can be a plain string or {en:..., es:..., pt:...} */
  function tv(v) { return v && typeof v === 'object' && !Array.isArray(v) ? (v[lang] || v.en || '') : v; }

  /* keeps lang + dev in every internal link */
  function link(path, params) {
    var p = new URLSearchParams(params || {});
    p.set('lang', lang);
    if (DEV) p.set('dev', '1');
    var hashIdx = path.indexOf('#'), hash = '';
    if (hashIdx >= 0) { hash = path.slice(hashIdx); path = path.slice(0, hashIdx); }
    return path + '?' + p.toString() + hash;
  }
  function switchLang(to) {
    var p = new URLSearchParams(location.search);
    p.set('lang', to);
    STORE.set('lang', to);
    location.href = location.pathname + '?' + p.toString() + location.hash;
  }

  /* ---------- LMS bridge (same contract as the other Kodland trainings) ---------- */
  var TRAINING = 'bo-copy';
  function lmsSend(event, extra) {
    if (window.parent === window) return;
    var msg = { source: 'kodland-training', training: TRAINING, lang: lang, event: event };
    if (extra) Object.keys(extra).forEach(function (k) { msg[k] = extra[k]; });
    try { window.parent.postMessage(msg, '*'); } catch (e) {}
  }
  window.addEventListener('message', function (e) {
    if (e.source !== window.parent || !e.data || e.data.source !== 'kodland-lms') return;
    if (e.data.event === 'progress' && e.data.progress && typeof e.data.progress === 'object') {
      var cur = STORE.get('visited', {});
      Object.keys(e.data.progress.visited || {}).forEach(function (k) { cur[k] = true; });
      STORE.set('visited', cur);
    }
  });
  function markVisited(key) {
    var v = STORE.get('visited', {});
    if (!v[key]) { v[key] = true; STORE.set('visited', v); }
    lmsSend('progress', { progress: { visited: v }, done: Object.keys(v).length });
  }

  /* ---------- small DOM helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = function () { rej(new Error('Cannot load ' + src)); };
      document.head.appendChild(s);
    });
  }

  /* ---------- icons (inline SVG, stroke = currentColor) ---------- */
  function sv(d, o) {
    o = o || {};
    return '<svg viewBox="' + (o.vb || '0 0 24 24') + '" width="' + (o.s || 24) + '" height="' + (o.s || 24) + '" fill="' + (o.fill || 'none') + '" stroke="' + (o.fill && !o.stroke ? 'none' : 'currentColor') + '" stroke-width="' + (o.w || 1.6) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var I = {
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'),
    users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6.2 6.5-6.2s6.5 2.6 6.5 6.2"/><path d="M15 4.8a3.5 3.5 0 0 1 0 6.4M17.5 14.2c2.4.8 4 2.9 4 5.8"/>'),
    book: sv('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 17h14M9 7h6M9 11h6"/>'),
    book2: sv('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 17h14"/>'),
    cap: sv('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>'),
    bell: sv('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
    bug: sv('<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M9 8V6a3 3 0 0 1 6 0v2M3 13h4M17 13h4M4 8l3 2M20 8l-3 2M4 19l3-2M20 19l-3-2M12 11v9"/>'),
    translate: sv('<path d="M3 5h10M8 3v2M5 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8"/><path d="M13 21l4-9 4 9M14.5 18h5"/>'),
    monitor: sv('<rect x="3" y="4" width="18" height="13" rx="1"/><path d="M2 20h20"/>'),
    logout: sv('<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>'),
    filter: sv('<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>', { w: 2 }),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    search: sv('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', { w: 2 }),
    chevDown: sv('<path d="M6 9l6 6 6-6"/>', { w: 2 }),
    chevUp: sv('<path d="M6 15l6-6 6 6"/>', { w: 2 }),
    chevRight: sv('<path d="M9 6l6 6-6 6"/>', { w: 2 }),
    dblRight: sv('<path d="M6 6l6 6-6 6M12 6l6 6-6 6"/>', { w: 2 }),
    dblDown: sv('<path d="M6 6l6 6 6-6M6 12l6 6 6-6"/>', { w: 2 }),
    copy: sv('<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>'),
    folder: sv('<rect x="3" y="5" width="18" height="15" rx="1.5"/><path d="M3 9h18M8 5v4"/>'),
    bookOpen: sv('<path d="M3 5h6a3 3 0 0 1 3 3v12a2.5 2.5 0 0 0-2.5-2.5H3zM21 5h-6a3 3 0 0 0-3 3v12a2.5 2.5 0 0 1 2.5-2.5H21z"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>', { w: 2.2 }),
    cross: sv('<path d="M6 6l12 12M18 6L6 18"/>', { w: 2.2 }),
    arrowUp: sv('<path d="M12 19V5M5 12l7-7 7 7"/>', { w: 2.2 }),
    arrowLeft: sv('<path d="M19 12H5M11 6l-6 6 6 6"/>', { w: 2 }),
    arrowRight: sv('<path d="M5 12h14M13 6l6 6-6 6"/>', { w: 2 }),
    globe: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'),
    userPlus: sv('<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3.1-7 7-7 1.3 0 2.5.3 3.5.9"/><circle cx="17.5" cy="17.5" r="3"/><path d="M15.5 19.5l4-4"/>'),
    cert: sv('<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M10 14l2 2 3-4"/>'),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>'),
    moon: sv('<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/>'),
    atom: sv('<circle cx="12" cy="12" r="1.6" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>', { w: 1.4 }),
    star: sv('<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"/>', { fill: '#ffd43b', stroke: true, w: 1 }),
    cube: sv('<path d="M12 2.5l8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z" fill="currentColor"/><path d="M3.5 7.2L12 12l8.5-4.8M12 12v9.5" stroke="#fff"/>', { w: 1.4 }),
    list: sv('<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/>', { w: 2 }),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', { w: 1.8 }),
    quizList: sv('<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M8 11v5M8 8h.01M11.5 12.5h4.5M11.5 15.5h4.5"/>'),
    heart: sv('<path d="M12 20s-7.5-4.6-9-9.3C1.9 7.3 4 4.5 7.1 4.5c2 0 3.6 1.2 4.9 3 1.3-1.8 2.9-3 4.9-3 3.1 0 5.2 2.8 4.1 6.2C19.5 15.4 12 20 12 20z"/>'),
    grip: sv('<circle cx="9" cy="6" r="1.4"/><circle cx="15" cy="6" r="1.4"/><circle cx="9" cy="12" r="1.4"/><circle cx="15" cy="12" r="1.4"/><circle cx="9" cy="18" r="1.4"/><circle cx="15" cy="18" r="1.4"/>', { fill: 'currentColor' }),
    swap: sv('<path d="M4 8h15l-4-4M20 16H5l4 4"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>', { w: 2 }),
    smile: sv('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><circle cx="9" cy="10" r=".8" fill="currentColor"/><circle cx="15" cy="10" r=".8" fill="currentColor"/>'),
    thumbUp: sv('<path d="M7 10v11H3V10zM7 10l4-7c1.7 0 2.7 1.2 2.4 2.9L12.8 9H19a2 2 0 0 1 2 2.3l-1.3 7.4A2.8 2.8 0 0 1 17 21H7" fill="currentColor"/>', { w: 1.2 }),
    thumbDown: sv('<path d="M7 14V3H3v11zM7 14l4 7c1.7 0 2.7-1.2 2.4-2.9L12.8 15H19a2 2 0 0 0 2-2.3l-1.3-7.4A2.8 2.8 0 0 0 17 3H7" fill="currentColor"/>', { w: 1.2 }),
    report: '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M5 8.5c0-2.5 2-4 4.5-4h1c2.5 0 4.5 1.5 4.5 4V15H5z" fill="#4f7cf7"/><circle cx="8.3" cy="10" r="1.2" fill="#fff"/><circle cx="11.7" cy="10" r="1.2" fill="#fff"/><rect x="4" y="15" width="12" height="5" rx="1.5" fill="#2f5fe0"/><path d="M17.5 7l5 9h-10z" fill="#ff3b30"/><path d="M17.5 10v3M17.5 14.6v.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
    file: sv('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>')
  };

  window.BO = {
    Q: Q, STORE: STORE, lang: lang, LANGS: LANGS, DEV: DEV, t: t, tv: tv, link: link, switchLang: switchLang,
    lmsSend: lmsSend, markVisited: markVisited, esc: esc, loadScript: loadScript, I: I
  };
})();
