/* ============================================================
   STOPWATCHPRO — nav.js
   The header navigation, in one place: the six top links, the
   "All Tools" panel, the mobile toggle, and the behaviour
   (hover/click open, outside click, Escape, link click).
   Every page loads this file before its content renders, so no
   page has to hand-write the nav, and nothing is duplicated.

   The trigger is a button with aria-haspopup="true", aria-expanded and
   aria-controls, so screen readers hear a popup they can expand.
   ============================================================ */
(function(){
"use strict";

/* Top row: [href, i18n key, English label] */
const TOP_LINKS = [
  ['/', 'nav_home', 'Home'],
  ['stopwatch.html', 'nav_stopwatch', 'Stopwatch'],
  ['countdown-timer.html', 'nav_countdown', 'Countdown'],
  ['interval-timer.html', 'nav_interval', 'Interval'],
  ['clock.html', 'nav_clock', 'Clock'],
];

/* All Tools panel: three columns of real links. */
const MENU_GROUPS = [
  { key:'menu_timers', label:'Timers', items:[
    ['stopwatch.html', 'nav_stopwatch', 'Stopwatch'],
    ['countdown-timer.html', 'nav_countdown', 'Countdown Timer'],
    ['splits.html', 'nav_splits', 'Split Timer'],
    ['lap-timer.html', 'nav_lap', 'Lap Timer'],
    ['interval-timer.html', 'nav_interval', 'Interval Timer'],
    ['pomodoro-timer.html', 'nav_pomodoro', 'Pomodoro Timer'],
    ['exam-timer.html', 'nav_exam', 'Exam Timer'],
    ['speech-timer.html', 'nav_speech', 'Speech Timer'],
    ['breathing-timer.html', 'nav_breathe', 'Breathing Timer'],
  ]},
  { key:'menu_clocks', label:'Clocks', items:[
    ['clock.html', 'nav_clock', 'Digital Clock'],
    ['alarm.html', 'nav_alarm', 'Alarm Clock'],
    ['chess-clock.html', 'nav_chess', 'Chess Clock'],
    ['date-countdown.html', 'nav_datecount', 'Date Countdown'],
  ]},
  { key:'menu_utilities', label:'Utilities', items:[
    ['metronome.html', 'nav_metronome', 'Metronome'],
    ['tally-counter.html', 'nav_tally', 'Tally Counter'],
    ['reaction-time-test.html', 'nav_reaction', 'Reaction Test'],
    ['work-hours-calculator.html', 'nav_hours', 'Work Hours Calculator'],
  ]},
];

/* Content pages, reached from the bottom of the panel rather than a seventh
   top-level link: the five tools in the top row stay the only top links. */
const LEARN_LINKS = [
  ['guides.html', 'nav_guides', 'Guides'],
  ['blog.html', 'nav_blog', 'Blog'],
];

/* Labels come from the shared chrome layer, so the nav is translated even on
   pages where site-i18n.js ran before this file built the markup. */
function currentLang(){
  try {
    const saved = localStorage.getItem('sp_lang');
    if(saved) return saved;
  } catch(e){ /* private mode */ }
  return document.documentElement.lang || 'en';
}
function label(key, fallback){
  const chrome = window.I18NC && window.I18NC.chrome;
  const dict = chrome && (chrome[currentLang()] || chrome.en);
  return (dict && dict[key]) || fallback;
}
function link(href, key, text){
  return '<a href="' + href + '"' + (key ? ' data-i18n="' + key + '"' : '') + '>' + text + '</a>';
}

/* hrefs may carry ?lang= from the language layer, so compare the file only. */
function hrefFile(href){
  const clean = (href || '').split('?')[0].split('#')[0];
  const last = clean.split('/').pop();
  return last && /\.html$/.test(last) ? last : 'index.html';
}

const TOGGLE = '<button class="nav-toggle" id="navToggle" type="button" aria-label="Menu" ' +
  'aria-expanded="false" aria-controls="primaryNav"><span aria-hidden="true">&#9776;</span></button>';

function build(){
  const nav = document.getElementById('primaryNav');
  if(!nav || nav.getAttribute('data-nav-built')) return;
  nav.setAttribute('data-nav-built', '1');
  if(!document.getElementById('navToggle')) nav.insertAdjacentHTML('beforebegin', TOGGLE);
  const menu = MENU_GROUPS.map(g=>
    '<div class="tools-col">' +
      '<p class="tools-col-title" data-i18n="' + g.key + '">' + label(g.key, g.label) + '</p>' +
      g.items.map(it=>link(it[0], it[1], label(it[1], it[2]))).join('') +
    '</div>'
  ).join('') +
  '<div class="tools-more">' +
    '<p class="tools-col-title" data-i18n="menu_learn">' + label('menu_learn', 'Learn') + '</p>' +
    LEARN_LINKS.map(it=>link(it[0], it[1], label(it[1], it[2]))).join('') +
  '</div>';
  nav.innerHTML =
    TOP_LINKS.map(it=>link(it[0], it[1], label(it[1], it[2]))).join('') +
    '<div class="tools-wrap">' +
      '<button class="tools-btn" id="toolsBtn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="toolsMenu">' +
        '<span data-i18n="nav_all_tools">' + label('nav_all_tools', 'All Tools') + '</span>' +
        '<span class="tools-caret" aria-hidden="true">&#9662;</span>' +
      '</button>' +
      '<div class="tools-menu" id="toolsMenu">' + menu + '</div>' +
    '</div>';
  wire();
}

/* The current page's own link — in the top row or in the panel — is active. */
function setActive(){
  const here = hrefFile(location.pathname);
  document.querySelectorAll('.primary-nav a').forEach(a=>{
    a.classList.toggle('active', hrefFile(a.getAttribute('href')) === here);
  });
}

/* ---------------------------------------------------------
   Behaviour. Desktop (hover-capable, >900px): opens on hover and
   on click. Mobile: the toggle shows/hides the nav and All Tools
   is an accordion, using the same .is-open class.
--------------------------------------------------------- */
const HOVER_NAV = window.matchMedia
  ? window.matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)')
  : null;
let wired = false;
let hoverOpened = false;
let hoverTimer = null;

function menuOpen(){
  const menu = document.getElementById('toolsMenu');
  return !!menu && menu.classList.contains('is-open');
}
function setMenu(open){
  const btn = document.getElementById('toolsBtn');
  const menu = document.getElementById('toolsMenu');
  if(!btn || !menu) return;
  menu.classList.toggle('is-open', !!open);
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  if(!open) hoverOpened = false;
}
function setNav(open){
  const nav = document.getElementById('primaryNav');
  const toggle = document.getElementById('navToggle');
  if(nav) nav.classList.toggle('is-open', !!open);
  if(toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  if(!open) setMenu(false);
}

function wire(){
  const btn = document.getElementById('toolsBtn');
  const menu = document.getElementById('toolsMenu');
  const wrap = document.querySelector('.tools-wrap');
  const nav = document.getElementById('primaryNav');
  if(!btn || !menu) return;

  btn.addEventListener('click', (e)=>{
    e.stopPropagation();
    /* A panel opened by hover stays open on the first click. */
    if(menuOpen() && hoverOpened){ hoverOpened = false; return; }
    setMenu(!menuOpen());
  });
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>{
    setMenu(false);
    setNav(false);
  }));

  if(wrap && HOVER_NAV){
    wrap.addEventListener('mouseenter', ()=>{
      if(!HOVER_NAV.matches) return;
      clearTimeout(hoverTimer);
      if(!menuOpen()){ hoverOpened = true; setMenu(true); }
    });
    wrap.addEventListener('mouseleave', ()=>{
      if(!HOVER_NAV.matches) return;
      hoverOpened = false;
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(()=>setMenu(false), 160);
    });
    /* Tabbing out of the trigger or the panel closes it again. */
    wrap.addEventListener('focusout', (e)=>{
      if(HOVER_NAV.matches && !wrap.contains(e.relatedTarget)) setMenu(false);
    });
  }
  if(nav) nav.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>setNav(false)));

  if(wired) return;
  wired = true;

  const toggle = document.getElementById('navToggle');
  if(toggle){
    toggle.addEventListener('click', (e)=>{
      e.stopPropagation();
      const el = document.getElementById('primaryNav');
      setNav(!(el && el.classList.contains('is-open')));
    });
  }
  document.addEventListener('click', (e)=>{
    const w = document.querySelector('.tools-wrap');
    if(!w || !w.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown', (e)=>{
    if(e.key !== 'Escape') return;
    if(menuOpen()){
      setMenu(false);
      const b = document.getElementById('toolsBtn');
      if(b) b.focus();
    }
    setNav(false);
  });
}

/* app.js re-applies the highlight when it renders a tool. build() stays exported
   so an app.js still cached from before this refactor keeps working (it is
   idempotent via the data-nav-built guard). */
window.SPNav = { build:build, setActive:setActive };

if(document.getElementById('primaryNav')){
  build();
  setActive();
} else if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', ()=>{ build(); setActive(); });
} else {
  build();
  setActive();
}
})();
