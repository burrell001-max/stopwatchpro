/* ============================================================
   SITE LANGUAGE LAYER (10 languages)
   Ported from the YesNoWheel i18n architecture:
     - English markup in every page is the source, never translated in storage.
     - i18n/pages/<page>.<lang>.json  one pack per page and language
       (translated header/main/footer/info regions + page metadata).
     - i18n-chrome.js                 shared UI labels for [data-i18n].
   A pack is fetched only for the page and language actually selected, and
   nothing is fetched for English. ?lang= and a saved choice keep the language
   across reloads and internal links. Arabic switches the page to dir="rtl".
   Load this BEFORE app.js so app.js reads the saved language.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'sp_lang';
  var VERSION = '20261231';
  var RTL = 'ar';
  var REGIONS = ['header', 'main', '#toolIntro', '.info-block', 'footer'];

  var LANGS = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'de', name: 'Deutsch' },
    { code: 'pt', name: 'Português' },
    { code: 'it', name: 'Italiano' },
    { code: 'nl', name: 'Nederlands' },
    { code: 'ja', name: '日本語' },
    { code: 'ko', name: '한국어' },
    { code: 'ar', name: 'العربية' }
  ];

  /* i18n-languages.js lists the languages that have a complete pack set. The
     switcher and the hreflang tags only offer those, so a half-translated
     language is never advertised. */
  if (window.I18N_AVAILABLE && window.I18N_AVAILABLE.length) {
    var ready = window.I18N_AVAILABLE;
    LANGS = LANGS.filter(function (item) { return ready.indexOf(item.code) >= 0; });
  }
  if (!LANGS.length) LANGS = [{ code: 'en', name: 'English' }];

  function has(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return true;
    return false;
  }
  function isRtl(code) { return code === RTL; }

  function pick() {
    var q = null;
    try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { /* old browser */ }
    if (q && has(q)) return q;
    try {
      var stored = localStorage.getItem(KEY);
      if (stored && has(stored)) return stored;
    } catch (e) { /* private mode */ }
    return 'en';
  }

  var lang = pick();
  var slug = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  var select = null;
  var packs = {};
  var ticket = 0;
  var captured = [];
  var metaEN = null;
  var canonicalEN = '';

  function metaContent(selector) {
    var el = document.querySelector(selector);
    return el ? el.getAttribute('content') || '' : '';
  }
  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el && value != null) el.setAttribute('content', value);
  }

  function snapshot() {
    select = document.getElementById('langSelect') || select;
    metaEN = {
      title: document.title,
      description: metaContent('meta[name="description"]'),
      ogTitle: metaContent('meta[property="og:title"]'),
      ogDescription: metaContent('meta[property="og:description"]'),
      twitterTitle: metaContent('meta[name="twitter:title"]'),
      twitterDescription: metaContent('meta[name="twitter:description"]')
    };
    var canonical = document.querySelector('link[rel="canonical"]');
    canonicalEN = canonical ? canonical.getAttribute('href') || '' : '';
    /* Capture the actual elements, in document order. The tool pages add more
       .info-block sections from app.js after this runs, so a selector lookup
       later would hit the wrong node. */
    captured = [];
    function add(selector, el) {
      captured.push({ sel: selector, el: el, html: el.innerHTML, touched: false });
    }
    var header = document.querySelector('header');
    if (header) add('header', header);
    var main = document.querySelector('main');
    if (main) add('main', main);
    var intro = document.getElementById('toolIntro');
    if (intro) add('#toolIntro', intro);
    var infos = document.querySelectorAll('.info-block');
    for (var i = 0; i < infos.length; i++) add('.info-block', infos[i]);
    var footer = document.querySelector('footer');
    if (footer) add('footer', footer);
  }

  function setDoc() {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = isRtl(lang) ? 'rtl' : 'ltr';
  }


  function syncUrl() {
    var url = '';
    try {
      var here = new URL(location.href);
      here.hash = '';
      var params = new URLSearchParams(here.search);
      params.delete('lang');
      if (lang !== 'en') params.set('lang', lang);
      var q = params.toString();
      url = here.origin + here.pathname + (q ? '?' + q : '');
    } catch (e) { return; }
    try { history.replaceState(null, '', url + location.hash); } catch (e) { /* file:// */ }
  }

  /* Language variants are translated in the browser from the same HTML, so
     they are not separate documents. Alternate hreflang pairs would tell
     search engines otherwise and split ranking between duplicate URLs.
     Every ?lang= view therefore keeps one clean canonical URL and no
     hreflang links. The switcher still works because it rewrites ?lang= and
     applies the page pack locally. */
  function applyAlt() {
    var head = document.head;
    if (!head) return;
    var old = document.querySelectorAll('link[rel="alternate"][hreflang]');
    for (var i = old.length - 1; i >= 0; i--) old[i].parentNode.removeChild(old[i]);
    if (canonicalEN) {
      var canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', canonicalEN);
      setMeta('meta[property="og:url"]', canonicalEN);
    }
  }

  function applyJsonLd(ld) {
    var nodes = document.querySelectorAll('script[type="application/ld+json"]');
    function walk(node) {
      if (node && typeof node === 'object') {
        if (Object.prototype.toString.call(node) === '[object Array]') {
          for (var i = 0; i < node.length; i++) node[i] = walk(node[i]);
          return node;
        }
        for (var key in node) {
          if (!Object.prototype.hasOwnProperty.call(node, key)) continue;
          if (key === 'inLanguage') node[key] = lang;
          else node[key] = walk(node[key]);
        }
        return node;
      }
      if (typeof node === 'string' && ld && ld[node]) return ld[node];
      return node;
    }
    for (var i = 0; i < nodes.length; i++) {
      var data;
      try { data = JSON.parse(nodes[i].textContent); } catch (e) { continue; }
      var next = walk(data);
      try { nodes[i].textContent = JSON.stringify(next); } catch (e) { /* keep original */ }
    }
  }

  function applyMeta(meta) {
    var m = meta || {};
    var src = metaEN || {};
    document.title = m.title || src.title || document.title;
    setMeta('meta[name="description"]', m.description || src.description);
    setMeta('meta[property="og:title"]', m.ogTitle || src.ogTitle);
    setMeta('meta[property="og:description"]', m.ogDescription || src.ogDescription);
    setMeta('meta[name="twitter:title"]', m.twitterTitle || src.twitterTitle);
    setMeta('meta[name="twitter:description"]', m.twitterDescription || src.twitterDescription);
  }

  /* Attribute hooks: data-i18n-aria-label, data-i18n-aria-description,
     data-i18n-title, data-i18n-placeholder and data-i18n-alt name a chrome
     key, so labels outside the page regions are translated too. */
  var ATTR_HOOKS = [
    ['data-i18n-aria-label', 'aria-label'],
    ['data-i18n-aria-description', 'aria-description'],
    ['data-i18n-title', 'title'],
    ['data-i18n-placeholder', 'placeholder'],
    ['data-i18n-alt', 'alt']
  ];

  function applyAttrs(chrome) {
    for (var a = 0; a < ATTR_HOOKS.length; a++) {
      var hook = ATTR_HOOKS[a][0], attr = ATTR_HOOKS[a][1];
      var nodes = document.querySelectorAll('[' + hook + ']');
      for (var i = 0; i < nodes.length; i++) {
        var value = chrome[nodes[i].getAttribute(hook)];
        if (value != null) nodes[i].setAttribute(attr, value);
      }
    }
  }

  function applyChrome() {
    var chrome = (window.I18NC && window.I18NC.chrome && window.I18NC.chrome[lang]) || null;
    if (!chrome) return;
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      /* Static blocks kept through translation carry the page's own English
         wording. Keep that wording on English pages instead of swapping in
         the shorter chrome labels. */
      if (lang === 'en' && nodes[i].closest && nodes[i].closest('[data-static]')) continue;
      var value = chrome[nodes[i].getAttribute('data-i18n')];
      if (value != null && nodes[i].textContent !== value) nodes[i].textContent = value;
    }
    applyAttrs(chrome);
  }

  function replace(selector, html) {
    if (typeof html !== 'string') return;
    /* The header is built by nav.js and translated through the chrome layer
       ([data-i18n]), so the per-page packs must not overwrite it: theirs still
       carry the old page-specific nav and would drop the All Tools menu. */
    if (selector === 'header') return;
    for (var i = 0; i < captured.length; i++) {
      var item = captured[i];
      if (item.sel !== selector) continue;
      /* The packs' footer snapshots predate the footer tools list and the
         Cookie settings link, so keep the page's own nodes around the
         translation. */
      var tools = selector === 'footer' ? item.el.querySelector('.tool-links') : null;
      var consentLink = selector === 'footer' ? item.el.querySelector('[data-consent-settings]') : null;
      /* The packs were generated from older page text, so they do not carry the
         blocks added to the static pages later. Mark such blocks with
         data-static and keep the page's own nodes, in order, after the
         translated text. */
      var keepNodes = [];
      var keep = item.el.querySelectorAll('[data-static]');
      for (var k = 0; k < keep.length; k++) keepNodes.push(keep[k]);
      item.el.innerHTML = html;
      if (tools && !item.el.querySelector('.tool-links')) item.el.appendChild(tools);
      for (var n = 0; n < keepNodes.length; n++) {
        if (!item.el.contains(keepNodes[n])) item.el.appendChild(keepNodes[n]);
      }
      if (consentLink && !item.el.querySelector('[data-consent-settings]')) {
        var holder = item.el.querySelector('p');
        if (holder) holder.appendChild(consentLink);
        else item.el.appendChild(consentLink);
      }
      if (selector === 'header' && select && !document.contains(select)) {
        item.el.appendChild(select);
      }
      item.touched = true;
      return;
    }
  }

  function restore() {
    for (var i = 0; i < captured.length; i++) {
      var item = captured[i];
      if (!item.touched) continue;
      item.el.innerHTML = item.html;
      if (item.sel === 'header' && select && !document.contains(select)) {
        item.el.appendChild(select);
      }
      item.touched = false;
    }
  }

  function apply() {
    setDoc();
    var pack = lang === 'en' ? null : packs[lang];
    if (!pack) {
      restore();
      applyMeta(null);
    } else {
      var sections = pack.sections || [];
      for (var i = 0; i < sections.length; i++) replace(sections[i].sel, sections[i].html);
      applyMeta(pack.meta);
    }
    applyChrome();
    ensureSelect();
    applyAlt();
    applyJsonLd(pack && pack.ld);
    decorateLinks();
    try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
  }

  function internalHref(href) {
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return null;
    var url;
    try { url = new URL(href, location.href); } catch (e) { return null; }
    if (url.origin !== location.origin) return null;
    if (!/\.html$/.test(url.pathname) && url.pathname !== '/') return null;
    return url;
  }

  function withLang(href) {
    if (!internalHref(href)) return href;
    var hashAt = href.indexOf('#');
    var hash = hashAt >= 0 ? href.slice(hashAt) : '';
    var base = hashAt >= 0 ? href.slice(0, hashAt) : href;
    var queryAt = base.indexOf('?');
    var path = queryAt >= 0 ? base.slice(0, queryAt) : base;
    var query = queryAt >= 0 ? base.slice(queryAt + 1) : '';
    var params = new URLSearchParams(query);
    params.delete('lang');
    if (lang !== 'en') params.set('lang', lang);
    var next = params.toString();
    return path + (next ? '?' + next : '') + hash;
  }

  /* Keep the chosen language on every internal page link, including the ones
     app.js rebuilds after this script runs. */
  function decorateLinks() {
    var links = document.querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i++) {
      var raw = links[i].getAttribute('href');
      if (!internalHref(raw)) continue;
      var next = withLang(raw);
      if (next !== raw) links[i].setAttribute('href', next);
    }
  }

  document.addEventListener('click', function (event) {
    var node = event.target;
    while (node && node.nodeType === 1 && node.tagName !== 'A') node = node.parentNode;
    if (!node || node.tagName !== 'A') return;
    var raw = node.getAttribute('href');
    if (!internalHref(raw)) return;
    node.setAttribute('href', withLang(raw));
  }, true);

  function addStyle() {
    if (document.getElementById('site-lang-style')) return;
    var style = document.createElement('style');
    style.id = 'site-lang-style';
    style.textContent =
      'header select#langSelect,header select.site-lang{font:inherit;font-size:.78rem;' +
      'color:var(--muted,#5a6b7a);background:transparent;border:1px solid var(--border,#d6e4f0);' +
      'border-radius:8px;padding:4px 6px;cursor:pointer;max-width:11rem;}' +
      'header select#langSelect:focus-visible,header select.site-lang:focus-visible{' +
      'outline:2px solid var(--accent,#1e6fa8);outline-offset:2px;}' +
      'html[dir="rtl"] body{direction:rtl;}' +
      'html[dir="rtl"] header nav a{margin-left:0;margin-right:24px;}' +
      'html[dir="rtl"] .footer-social a{margin-left:0;margin-right:10px;}' +
      'html[dir="rtl"] th,html[dir="rtl"] td{text-align:right;}' +
      /* Timers, lap/split times and counters are numbers, not prose: isolate
         them and keep them left-to-right so RTL pages cannot flip the digits. */
      '[role="timer"],.big-display,.cs-time,.lap-t,.preview,.si-sub,' +
      '.metro-bpm,.tally-count{unicode-bidi:isolate;}' +
      '.big-display,.cs-time,.lap-t,.preview,.si-sub,.metro-bpm,' +
      '.tally-count{direction:ltr;}';
    document.head.appendChild(style);
  }

  function populate(el) {
    el.innerHTML = '';
    for (var i = 0; i < LANGS.length; i++) {
      var option = document.createElement('option');
      option.value = LANGS[i].code;
      option.textContent = LANGS[i].name;
      el.appendChild(option);
    }
    el.addEventListener('change', function () { choose(this.value); });
  }

  function ensureSelect() {
    if (!select) {
      select = document.getElementById('langSelect') || document.getElementById('siteLang');
      if (!select) {
        var header = document.querySelector('header');
        if (!header) return null;
        select = document.createElement('select');
        select.id = 'siteLang';
        select.className = 'site-lang';
        select.setAttribute('aria-label', 'Language');
        header.appendChild(select);
      }
    }
    /* The static #langSelect in the markup is also wired by app.js for the
       tool labels. Populate it here too, so choosing a language applies the
       page pack, metadata and the ?lang= URL - not just the tool strings. */
    if (select.dataset.i18nBound !== '1') {
      populate(select);
      select.dataset.i18nBound = '1';
    }
    if (!document.contains(select)) {
      var host = document.querySelector('header .header-actions') ||
                 document.querySelector('header') || document.body;
      host.appendChild(select);
    }
    /* A translated region carries its own copy of the markup; keep the one
       element that has the change listener and drop the copies. */
    var copies = document.querySelectorAll('select#langSelect,select#siteLang,select.site-lang');
    for (var c = 0; c < copies.length; c++) {
      if (copies[c] !== select && copies[c].parentNode) {
        copies[c].parentNode.removeChild(copies[c]);
      }
    }
    var chrome = (window.I18NC && window.I18NC.chrome && window.I18NC.chrome[lang]) || null;
    select.setAttribute('aria-label', (chrome && chrome.language) || 'Language');
    select.value = lang;
    return select;
  }

  function load(code, done) {
    if (packs[code] !== undefined) { done(); return; }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', 'i18n/pages/' + slug + '.' + code + '.json?v=' + VERSION, true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      var data = null;
      if (xhr.status === 200) {
        try { data = JSON.parse(xhr.responseText); } catch (e) { data = null; }
      }
      packs[code] = data;
      done();
    };
    xhr.onerror = function () { packs[code] = null; done(); };
    xhr.send();
  }

  function choose(code) {
    if (!has(code)) return;
    lang = code;
    setDoc();
    try { localStorage.setItem(KEY, code); } catch (e) { /* private mode */ }
    syncUrl();
    if (window.goatcounter && typeof window.goatcounter.count === 'function') {
      window.goatcounter.count({ path: 'language_change', title: 'Language: ' + code, event: true });
    }
    if (code === 'en') { apply(); return; }
    var mine = ++ticket;
    load(code, function () {
      if (mine !== ticket || lang !== code) return;
      apply();
    });
  }

  snapshot();
  addStyle();
  setDoc();
  ensureSelect();
  try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ }
  syncUrl();
  if (lang !== 'en') load(lang, function () { apply(); });
  else apply();

  /* app.js rebuilds the primary nav after this script runs, so put the saved
     language on those links once the page has finished loading too. */
  function refreshSelection() { if (select) select.value = lang; }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', refreshSelection);
  } else {
    refreshSelection();
  }
  window.addEventListener('load', refreshSelection);
})();
