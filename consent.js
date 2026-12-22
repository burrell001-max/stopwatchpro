/* ============================================================
   STOPWATCHPRO — consent.js  (shared, loaded on every page)

   One small cookie banner with Accept all, Reject and Manage.
   No analytics, advertising or AdSense script runs until the
   visitor makes a choice. The choice is kept in localStorage
   under "sp_consent" and can be changed again from the
   "Cookie settings" link in the footer.

   Google Consent Mode v2 defaults (ad_storage, ad_user_data,
   ad_personalization, analytics_storage) are set to "denied"
   here, before any Google tag can load.

   INFRA NOTE (not a code change):
   For EEA/UK/Swiss traffic you must ALSO turn on Google's
   certified CMP under AdSense > Privacy & messaging >
   EU user consent policy, and publish a consent message there.
   This banner is the site-side switch; Google's certified CMP is
   what AdSense requires for those regions, and it works with the
   Consent Mode signals sent below.
   ============================================================ */
(function () {
  'use strict';

  /* Remove the old third-party push service worker (/sw.js) for returning visitors. */
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations().then(function (regs) {
        for (var i = 0; i < regs.length; i++) {
          var reg = regs[i];
          var worker = reg.active || reg.waiting || reg.installing;
          if (!worker || !worker.scriptURL) continue;
          try {
            var path = new URL(worker.scriptURL).pathname;
            if (path === '/sw.js') reg.unregister();
          } catch (err) { /* ignore bad URL */ }
        }
      }).catch(function () { /* ignore */ });
    }
  } catch (err) { /* no service worker support */ }

  var KEY = 'sp_consent';
  var GA_ID = 'G-4QM7BFWC5G';
  var ADS_CLIENT = 'ca-pub-5783852883880667';
  var GOAT = 'https://stopwatch.goatcounter.com/count';
  var VERSION = 1;

  /* ---- Consent Mode v2 defaults: denied until a choice is made ---- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (!window.gtag) window.gtag = gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    wait_for_update: 500
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', true);

  /* ---- Stored choice ---- */
  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return null;
      return { analytics: !!data.analytics, ads: !!data.ads, ts: data.ts || 0 };
    } catch (e) { return null; }
  }
  function store(choice) {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        v: VERSION, analytics: !!choice.analytics, ads: !!choice.ads, ts: Date.now()
      }));
    } catch (e) { /* private mode: the choice lasts for this page only */ }
  }

  /* ---- Tag loaders: each runs only after the matching consent ---- */
  function loadGtag() {
    if (document.getElementById('sp-gtag')) return;
    var s = document.createElement('script');
    s.id = 'sp-gtag';
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID);
  }
  function loadAds() {
    if (document.getElementById('sp-ads')) return;
    var s = document.createElement('script');
    s.id = 'sp-ads';
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADS_CLIENT;
    document.head.appendChild(s);
  }
  /* ---- Ad units inside the fixed-height slots ----
     Every .ad-slot reserves its height in CSS, so a creative arriving later
     cannot move the timer digits or the start/stop buttons above it. A slot
     whose data-ad-slot is empty stays a labelled, reserved box: paste the
     numeric unit ID from AdSense > Ads > By ad unit to make it live. ---- */
  /* True when the page carries at least one slot with a real unit ID.
     Without one there is nothing to request, so the AdSense script is not
     loaded at all: the legal and trust pages have no slots, and every
     other page keeps its slot collapsed until an ID is filled in. */
  function hasConfiguredSlot() {
    return !!document.querySelector('.ad-slot[data-ad-slot]:not([data-ad-slot=""])');
  }

  function mountAds() {
    var slots = document.querySelectorAll('.ad-slot[data-ad-slot]');
    for (var i = 0; i < slots.length; i++) {
      (function (slot) {
        var unit = (slot.getAttribute('data-ad-slot') || '').trim();
        if (!unit || slot.getAttribute('data-ad-mounted') === '1') return;
        var ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.style.width = '100%';
        ins.style.height = '100%';
        ins.setAttribute('data-ad-client', ADS_CLIENT);
        ins.setAttribute('data-ad-slot', unit);
        ins.setAttribute('data-ad-format', 'fixed');
        ins.setAttribute('data-full-width-responsive', 'false');
        slot.appendChild(ins);
        slot.setAttribute('data-ad-mounted', '1');
        if (window.MutationObserver) {
          new MutationObserver(function () {
            if (ins.getAttribute('data-ad-status') === 'filled') slot.classList.add('is-filled');
          }).observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
        }
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* blocked */ }
      }(slots[i]));
    }
  }

  function loadGoat() {
    if (document.getElementById('sp-goat')) return;
    var s = document.createElement('script');
    s.id = 'sp-goat';
    s.async = true;
    s.setAttribute('data-goatcounter', GOAT);
    s.src = 'https://gc.zgo.at/count.js';
    document.head.appendChild(s);
  }

  function apply(choice) {
    var analytics = !!(choice && choice.analytics);
    var ads = !!(choice && choice.ads);
    gtag('consent', 'update', {
      ad_storage: ads ? 'granted' : 'denied',
      ad_user_data: ads ? 'granted' : 'denied',
      ad_personalization: ads ? 'granted' : 'denied',
      analytics_storage: analytics ? 'granted' : 'denied'
    });
    /* Rejecting ads collapses the reserved slots; the timer is above them,
       so its digits and buttons stay exactly where they were. */
    document.documentElement.setAttribute('data-ads', ads ? 'on' : 'off');
    if (ads || analytics) loadGtag();
    if (ads && hasConfiguredSlot()) loadAds();
    if (ads && hasConfiguredSlot()) mountAds();
    if (analytics) loadGoat();
  }

  /* ---- Strings: shared chrome dictionary, English fallback ---- */
  var FALLBACK = {
    cookie_settings: 'Cookie settings',
    consent_title: 'Cookies on StopwatchPro',
    consent_body: 'We use cookies for anonymous visit counts and to show ads that keep the tools free. Nothing loads until you choose. You can change your choice at any time from the footer.',
    consent_accept: 'Accept all',
    consent_reject: 'Reject non-essential',
    consent_manage: 'Manage',
    consent_save: 'Save choices',
    consent_close: 'Close',
    consent_necessary: 'Strictly necessary',
    consent_necessary_desc: 'Your language, theme and saved timers. Always on, stored in your browser.',
    consent_analytics: 'Analytics',
    consent_analytics_desc: 'Google Analytics and GoatCounter count visits so we know which tools to improve.',
    consent_ads: 'Advertising',
    consent_ads_desc: 'Google AdSense cookies allow personalised ads and keep the site free.',
    consent_privacy: 'Read the privacy policy',
    consent_saved: 'Your cookie choice was saved.'
  };

  function lang() {
    try {
      var saved = localStorage.getItem('sp_lang');
      if (saved) return saved;
    } catch (e) { /* private mode */ }
    return document.documentElement.lang || 'en';
  }
  function t(key) {
    var dict = window.I18NC && window.I18NC.chrome && window.I18NC.chrome[lang()];
    return (dict && dict[key]) || FALLBACK[key] || key;
  }

  /* ---- Styles: existing design tokens, light and dark ---- */
  function addStyle() {
    if (document.getElementById('sp-consent-style')) return;
    var style = document.createElement('style');
    style.id = 'sp-consent-style';
    style.textContent =
      '.sp-consent{position:fixed;left:0;right:0;bottom:0;z-index:400;display:flex;justify-content:center;' +
      'padding:14px;pointer-events:none;overflow-anchor:none;}' +
      '.sp-consent[hidden]{display:none;}' +
      '.sp-consent-inner{pointer-events:auto;width:100%;max-width:560px;' +
      'background:var(--surface,#fff);color:var(--text,#14181f);border:1px solid var(--border,#e2e8f0);' +
      'border-radius:var(--radius,14px);box-shadow:var(--shadow,0 8px 24px rgba(20,24,31,.12));' +
      'padding:18px 20px;font-family:var(--sans,Inter,sans-serif);font-size:.86rem;line-height:1.6;' +
      'max-height:80vh;overflow:auto;}' +
      '.sp-consent-inner h2{font-family:var(--display,inherit);font-size:1rem;margin:0 0 6px;}' +
      '.sp-consent-inner p{margin:0 0 10px;color:var(--muted,#5b6779);}' +
      '.sp-consent-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px;}' +
      '.sp-btn{font:inherit;font-weight:700;border-radius:var(--radius-sm,8px);padding:9px 16px;cursor:pointer;' +
      'border:1px solid var(--border,#e2e8f0);background:var(--surface-alt,#f1f4f8);color:var(--text,#14181f);}' +
      '.sp-btn:hover{filter:brightness(.97);}' +
      '.sp-btn-primary{background:var(--accent,#2952e3);border-color:transparent;color:#fff;}' +
      '.sp-btn-link{background:transparent;border-color:transparent;color:var(--accent,#2952e3);' +
      'text-decoration:underline;padding-left:6px;padding-right:6px;}' +
      '.sp-consent-prefs{margin:12px 0 4px;padding:12px;border:1px solid var(--border,#e2e8f0);' +
      'border-radius:var(--radius-sm,8px);background:var(--surface-alt,#f1f4f8);}' +
      '.sp-consent-prefs[hidden]{display:none;}' +
      '.sp-consent-prefs label{display:flex;gap:8px;align-items:flex-start;margin-bottom:10px;color:var(--text,#14181f);}' +
      '.sp-consent-prefs input{margin-top:3px;}' +
      '.sp-consent-prefs .sp-hint{display:block;font-weight:400;color:var(--muted,#5b6779);font-size:.8rem;}' +
      '.sp-consent-prefs .sp-btn{margin-top:2px;}' +
      '.sp-consent-foot{font-size:.78rem;margin:10px 0 0;}' +
      '.sp-consent-foot a{color:var(--accent,#2952e3);}' +
      '@media (max-width:520px){.sp-consent{padding:8px;}.sp-consent-inner{padding:14px;}}' +
      '@media (max-height:839px){.sp-consent{position:static;padding:0;}.sp-consent-inner{padding:6px 8px;font-size:.76rem;line-height:1.3;max-height:none;}.sp-consent-inner h2{font-size:.84rem;margin:0 0 2px;}.sp-consent-inner p{margin:0 0 4px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}.sp-consent-actions{gap:5px;margin-top:2px;}.sp-btn{padding:5px 10px;font-size:.76rem;}.sp-consent-prefs{margin:6px 0 2px;padding:6px;}.sp-consent-prefs label{margin-bottom:4px;}.sp-consent-foot{margin:4px 0 0;font-size:.7rem;}}' +
      '@media (prefers-reduced-motion:reduce){.sp-consent *{transition:none;}}';
    document.head.appendChild(style);
  }

  /* ---- Banner markup ---- */
  var box = null;
  var prefs = null;
  var manageBtn = null;
  var prefsOpen = false;

  function build() {
    if (box) return box;
    addStyle();
    box = document.createElement('div');
    box.className = 'sp-consent';
    box.id = 'spConsent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'false');
    box.setAttribute('aria-labelledby', 'spConsentTitle');
    box.setAttribute('aria-describedby', 'spConsentBody');
    box.innerHTML =
      '<div class="sp-consent-inner">' +
        '<h2 id="spConsentTitle"></h2>' +
        '<p id="spConsentBody"></p>' +
        '<div class="sp-consent-actions">' +
          '<button type="button" class="sp-btn sp-btn-primary" data-act="accept"></button>' +
          '<button type="button" class="sp-btn" data-act="reject"></button>' +
          '<button type="button" class="sp-btn sp-btn-link" data-act="manage" aria-expanded="false" aria-controls="spConsentPrefs"></button>' +
        '</div>' +
        '<div class="sp-consent-prefs" id="spConsentPrefs" hidden>' +
          '<label><input type="checkbox" checked disabled><span><b data-key="consent_necessary"></b>' +
            '<span class="sp-hint" data-key="consent_necessary_desc"></span></span></label>' +
          '<label><input type="checkbox" data-pref="analytics"><span><b data-key="consent_analytics"></b>' +
            '<span class="sp-hint" data-key="consent_analytics_desc"></span></span></label>' +
          '<label><input type="checkbox" data-pref="ads"><span><b data-key="consent_ads"></b>' +
            '<span class="sp-hint" data-key="consent_ads_desc"></span></span></label>' +
          '<button type="button" class="sp-btn sp-btn-primary" data-act="save"></button>' +
        '</div>' +
        '<p class="sp-consent-foot"><a href="privacy.html" data-key="consent_privacy"></a></p>' +
      '</div>';
    /* The banner always goes at the top of the document. On short screens
       the CSS above puts it in the page flow there, so it never floats over
       the Start button (or any other control); on tall screens the CSS puts
       it back at the bottom of the viewport. */
    var anchor = document.querySelector('main') || document.body.firstChild;
    document.body.insertBefore(box, anchor);

    prefs = box.querySelector('#spConsentPrefs');
    manageBtn = box.querySelector('[data-act="manage"]');

    box.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var act = btn.getAttribute('data-act');
      if (act === 'accept') decide({ analytics: true, ads: true });
      else if (act === 'reject') decide({ analytics: false, ads: false });
      else if (act === 'manage') togglePrefs(true);
      else if (act === 'save') decide({
        analytics: !!prefs.querySelector('[data-pref="analytics"]').checked,
        ads: !!prefs.querySelector('[data-pref="ads"]').checked
      });
    });

    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); hide(); }
    });

    label();
    return box;
  }

  function label() {
    var b = build();
    b.querySelector('#spConsentTitle').textContent = t('consent_title');
    b.querySelector('#spConsentBody').textContent = t('consent_body');
    b.querySelector('[data-act="accept"]').textContent = t('consent_accept');
    b.querySelector('[data-act="reject"]').textContent = t('consent_reject');
    manageBtn.textContent = t('consent_manage');
    b.querySelector('[data-act="save"]').textContent = t('consent_save');
    var keys = b.querySelectorAll('[data-key]');
    for (var i = 0; i < keys.length; i++) keys[i].textContent = t(keys[i].getAttribute('data-key'));
    /* Keep the footer trigger translated too. */
    var foot = document.querySelectorAll('[data-consent-settings]');
    for (var j = 0; j < foot.length; j++) foot[j].textContent = t('cookie_settings');
  }

  function togglePrefs(open) {
    prefsOpen = !!open;
    prefs.hidden = !prefsOpen;
    manageBtn.setAttribute('aria-expanded', prefsOpen ? 'true' : 'false');
    if (prefsOpen) {
      var saved = read() || { analytics: false, ads: false };
      prefs.querySelector('[data-pref="analytics"]').checked = !!saved.analytics;
      prefs.querySelector('[data-pref="ads"]').checked = !!saved.ads;
      var first = prefs.querySelector('[data-pref="analytics"]');
      if (first) first.focus();
    }
  }

  function toTop() {
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
    catch (e) { window.scrollTo(0, 0); }
  }

  function show(manageFirst) {
    build();
    box.hidden = false;
    label();
    togglePrefs(!!manageFirst);
    if (!manageFirst) {
      var accept = box.querySelector('[data-act="accept"]');
      if (accept && !(window.matchMedia && window.matchMedia('(max-height: 839px)').matches)) {
        accept.focus({ preventScroll: true });
      }
    }
    if (window.matchMedia && window.matchMedia('(max-height: 839px)').matches) {
      /* Instant, not the page's smooth scroll: the banner must be in view now. */
      toTop();
      setTimeout(toTop, 60);
    }
  }
  function hide() {
    if (box) box.hidden = true;
  }
  function decide(choice) {
    store(choice);
    apply(choice);
    hide();
  }

  /* ---- Start-up: apply a saved choice, else ask ---- */
  function start() {
    var saved = read();
    if (saved) { apply(saved); return; }
    show(false);
  }

  /* ---- Footer "Cookie settings" link (also added in the static footer) ---- */
  document.addEventListener('click', function (e) {
    var node = e.target;
    while (node && node.nodeType === 1 && node.tagName !== 'A') node = node.parentNode;
    if (!node || node.tagName !== 'A') return;
    if (!node.hasAttribute('data-consent-settings') && node.getAttribute('href') !== '#cookie-settings') return;
    e.preventDefault();
    show(true);
  }, true);

  /* ---- Follow the language switcher ---- */
  function relabel() { if (box && !box.hidden) label(); }
  document.addEventListener('change', function (e) {
    if (e.target && (e.target.id === 'langSelect' || e.target.id === 'siteLang')) setTimeout(relabel, 0);
  });
  if (window.MutationObserver) {
    new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  window.SPConsent = {
    open: function () { show(true); },
    get: read,
    set: function (choice) { decide({ analytics: !!choice.analytics, ads: !!choice.ads }); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
