#!/usr/bin/env node
/* ============================================================
   STOPWATCHPRO — label drift check
   Compares the shared labels (nav, footer, header, All Tools)
   across the three places they live:

     i18n-chrome.js   the runtime table the header renders from
     app.js           the English source the builder reads
     i18n/pages/*.json the generated page packs

   It also keeps the Spanish copy in the informal register: the rules in
   i18n/es-informal.json list the formal (usted) wording that must not come
   back, and tools/es-informal.py rewrites any that does.

   Exits 1 and lists every mismatch. Run:  node tools/check-labels.mjs
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

/* ---------- chrome ---------- */
const sandbox = { window: {} };
vm.runInNewContext(read('i18n-chrome.js'), sandbox, { filename: 'i18n-chrome.js' });
const chrome = sandbox.window.I18NC.chrome;
const LANGS = Object.keys(chrome);
const EN = chrome.en;

const linkKeys = JSON.parse(read('i18n/link-keys.json'));
const byHref = linkKeys.pages;          // short nav wording: header, legal links
const footerHref = linkKeys.footer || {}; // long wording: what the footer prints
const footerLabelKey = linkKeys.footer_label;
const labelKeys = [...new Set([
  ...Object.values(byHref),
  ...Object.values(footerHref),
  ...Object.keys(EN).filter((k) => k.startsWith('nav_') || k.startsWith('menu_')),
  footerLabelKey,
])].sort();

/* ---------- app.js dictionaries ---------- */
function appLocales(source) {
  const out = {};
  const blocks = [...source.matchAll(/\n {2}([a-z]{2}):\{/g)];
  blocks.forEach((m, i) => {
    const end = i + 1 < blocks.length ? blocks[i + 1].index : source.length;
    const body = source.slice(m.index, end);
    const pairs = {};
    for (const p of body.matchAll(/(\w+)\s*:\s*"((?:[^"\\]|\\.)*)"/g)) pairs[p[1]] = p[2];
    out[m[1]] = pairs;
  });
  return out;
}
const appDicts = appLocales(read('app.js'));

/* ---------- packs ---------- */
const PACK_DIR = path.join(ROOT, 'i18n', 'pages');
const packs = fs.readdirSync(PACK_DIR).filter((f) => f.endsWith('.json'));

const unescape = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

const norm = (s) => String(s).replace(/\s+/g, ' ').trim();

const problems = [];
const seen = new Set();

function fail(kind, lang, where, key, got, want) {
  const id = [kind, lang, where, key].join('|');
  if (seen.has(id)) return;
  seen.add(id);
  problems.push({ kind, lang, where, key, got: norm(got), want: norm(want) });
}

/* 1. chrome table completeness: every language, every shared label */
for (const lang of LANGS) {
  for (const key of labelKeys) {
    const value = chrome[lang]?.[key];
    if (!value) fail('chrome', lang, 'i18n-chrome.js', key, '(missing)', EN[key] || key);
  }
}

/* 2. app.js against chrome — only where app.js still defines the label */
for (const [lang, dict] of Object.entries(appDicts)) {
  for (const key of labelKeys) {
    if (!(key in dict)) continue;
    const want = chrome[lang]?.[key];
    if (want && dict[key] !== want) fail('app.js', lang, 'app.js', key, dict[key], want);
  }
}

/* 3. Spanish register: the copy speaks to the reader as "tú"
   The rules live in i18n/es-informal.json, the same file tools/es-informal.py
   rewrites with, so a formal string that comes back is caught here. */
const esRules = JSON.parse(read('i18n/es-informal.json'));
const esAlt = (words) => [...words].sort((a, b) => b.length - a.length)
  .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const esProtect = esRules.protect.map((p) => new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'));

// \\b is ASCII-only in JavaScript, so accented words need explicit bounds
// ("té" would otherwise match inside "términos").
const WORD = '[\\p{L}\\p{N}_]';
const BEFORE = '(?<!' + WORD + ')';
const AFTER = '(?!' + WORD + ')';
const ES_POSITION = '^|[.!?¿¡:;—–"“«(\\[]\\s*|,\\s*|' + BEFORE + 'no\\s+|' + BEFORE +
  '(?:y luego|y después|por eso|así que)\\s+|' + BEFORE +
  '(?:y|luego|después|entonces|también|además|simplemente|solo|sólo|ahora|primero|pero|o)\\s+';
const esVerbs = new RegExp('(' + ES_POSITION + ')(\\s*)(' +
  esAlt(Object.keys(esRules.verbs)) + ')' + AFTER, 'giu');
const esClitics = new RegExp(BEFORE + '(' + esAlt(Object.keys(esRules.clitics)) + ')' + AFTER, 'giu');
const esPossessive = new RegExp(
  BEFORE + '(?:su|sus)\\s+(?:(?:propio|propia|propios|propias)\\s+)?(?:' +
  esAlt(esRules.possessive_nouns) + ')(?:es|s)?' + AFTER, 'giu');
const esGuards = (esRules.possessive_guard || []).map((p) => new RegExp(p, 'giu'));
// A sentence already written to the reader ("tú", "puedes", "Presiona")
const esInformal = new RegExp(BEFORE + '(?:' + esAlt([
  ...esRules.informal_markers,
  ...Object.values(esRules.verbs).map((pair) => pair[0]),
]) + ')' + AFTER, 'iu');
const esAddress = new RegExp(BEFORE + '(?:' + esAlt([
  ...esRules.informal_markers.filter((word) => word !== 'tu' && word !== 'tus'),
  ...Object.values(esRules.verbs).map((pair) => pair[0]),
]) + ')' + AFTER, 'iu');
const esFormalExtra = new RegExp(BEFORE + '(' + esAlt(esRules.formal_extra) + ')' + AFTER, 'giu');
const esFormalStrong = new RegExp(BEFORE + '(' + esAlt(esRules.formal_strong || []) + ')' + AFTER, 'giu');
// Third-person forms are formal only when the reader is the subject, which
// shows up inside one clause: "coloca la pantalla donde pueda verla" is mixed,
// "para que el reloj se pueda leer" is not.
const CLAUSE_SPLIT = /(?<=[,;:—–()])|\b(?:y|pero|o|porque|que|cuando|si|mientras|aunque|así que|para que)\b/;
// "para que tu reloj pueda crecer" is about the clock, not the reader.
const ES_THIRD_SUBJECT = new RegExp('(?:^|[^\\p{L}])(?:el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus|'
  + 'cada|cualquier|todos|todas|algunos|algunas|otro|otra)\\s+\\p{L}+'
  + '(?:\\s+(?:de|del|la|el|los|las|que))?\\s+(?:(?:no|se|te|me|le|les|nos|ya)\\s+)?$', 'u');

function thirdPartySubject(clause, at) {
  return ES_THIRD_SUBJECT.test(clause.slice(0, at));
}

const mixed = [];
const mixedSeen = new Set();

function checkMixed(where, key, text) {
  for (const sentence of String(text || '').split(/(?<=[.!?])\s+/)) {
    const clean = sentence.trim();
    if (clean.length < 20 || !esInformal.test(clean)) continue;
    const found = [...formalWords(clean, []), ...[...clean.matchAll(esFormalStrong)].map((m) => m[1])];
    for (const clause of clean.split(CLAUSE_SPLIT)) {
      if (clause.trim().length < 8 || !esAddress.test(clause)) continue;
      for (const hit of clause.matchAll(esFormalExtra)) {
        if (thirdPartySubject(clause, hit.index)) continue;
        found.push(hit[1]);
      }
    }
    if (!found.length) continue;
    const id = clean;
    if (mixedSeen.has(id)) continue;
    mixedSeen.add(id);
    mixed.push({ where, key, sentence: clean, formal: [...new Set(found)].join(', ') });
  }
}

esVerbs.lastIndex = 0;
esPossessive.lastIndex = 0;

function formalWords(text, found) {
  let prepared = String(text || '');
  for (const pattern of esProtect) prepared = prepared.replace(pattern, ' ');
  for (const pattern of esGuards) prepared = prepared.replace(pattern, ' ');
  for (const match of prepared.matchAll(esVerbs)) found.push(match[3]);
  for (const match of prepared.matchAll(esClitics)) found.push(match[1]);
  for (const match of prepared.matchAll(esPossessive)) found.push(match[0]);
  for (const match of prepared.matchAll(/\busted(?:es)?\b/giu)) found.push(match[0]);
  return found;
}

const plainText = (markup) => unescape(String(markup || '').replace(/<[^>]*>/g, ' '));

for (const [key, value] of Object.entries(chrome.es || {})) {
  for (const word of formalWords(value, [])) {
    fail('register', 'es', 'i18n-chrome.js', key + ':' + word, word, 'informal');
  }
  checkMixed('i18n-chrome.js', key, value);
}
for (const [key, value] of Object.entries(appDicts.es || {})) {
  for (const word of formalWords(value, [])) {
    fail('register', 'es', 'app.js', key + ':' + word, word, 'informal');
  }
  checkMixed('app.js', key, value);
}

/* 4. generated packs against chrome */
for (const file of packs) {
  const match = file.match(/^(.*)\.([a-z]{2})\.json$/);
  if (!match) continue;
  const [, page, lang] = match;
  if (!chrome[lang]) continue;
  let pack;
  try {
    pack = JSON.parse(fs.readFileSync(path.join(PACK_DIR, file), 'utf8'));
  } catch (error) {
    fail('pack', lang, file, '(json)', error.message, 'valid JSON');
    continue;
  }
  if (lang === 'es') {
    for (const section of pack.sections || []) {
      const text = plainText(section.html);
      for (const word of formalWords(text, [])) {
        fail('register', 'es', page + '.html', section.sel + ':' + word, word, 'informal');
      }
      checkMixed(page + '.html', section.sel, text);
    }
    for (const bucket of ['meta', 'ld']) {
      for (const [key, value] of Object.entries(pack[bucket] || {})) {
        if (typeof value !== 'string') continue;
        for (const word of formalWords(value, [])) {
          fail('register', 'es', page + '.html', bucket + '.' + key + ':' + word, word, 'informal');
        }
        checkMixed(page + '.html', bucket + '.' + key, value);
      }
    }
  }

  for (const section of pack.sections || []) {
    if (section.sel !== 'footer' && section.sel !== 'header') continue;
    const html = String(section.html || '');
    for (const a of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)) {
      const href = (a[1].match(/href="([^"]*)"/i) || [])[1] || '';
      const clean = href.split('?')[0].split('#')[0].replace(/^\.?\//, '');
      const key = (section.sel === 'footer' ? footerHref[clean] || byHref[clean] : byHref[clean]);
      if (!key) continue;
      const text = unescape(a[2].replace(/<[^>]+>/g, ''));
      if (!text) continue;
      const want = chrome[lang][key];
      if (want && text !== norm(want)) {
        fail(section.sel, lang, page + '.html', key, text, want);
      }
    }
    const strong = html.match(new RegExp('<strong[^>]*>([\\s\\S]*?)</strong>', 'i'));
    if (strong && section.sel === 'footer') {
      const text = unescape(strong[1].replace(/<[^>]+>/g, ''));
      const want = chrome[lang][footerLabelKey];
      if (want && text !== norm(want)) {
        fail('footer', lang, page + '.html', footerLabelKey, text, want);
      }
    }
    for (const el of html.matchAll(/data-i18n-([a-z-]+)="([^"]+)"/g)) {
      const [, attr, key] = el;
      const want = chrome[lang][key];
      if (!want) continue;
      const tagStart = html.lastIndexOf('<', el.index);
      const tagEnd = html.indexOf('>', el.index);
      const tag = html.slice(tagStart, tagEnd + 1);
      const got = (tag.match(new RegExp('\\b' + attr + '="([^"]*)"')) || [])[1];
      if (got && unescape(got) !== norm(want)) {
        fail(section.sel, lang, page + '.html', key, unescape(got), want);
      }
    }
  }
}

/* ---------- report ---------- */
if (mixed.length) {
  console.log(`mixed register: ${mixed.length} Spanish sentence(s) mix informal and formal wording\n`);
  for (const m of mixed.slice(0, 40)) {
    console.log(`  ${m.where}  [${m.key}]  (${m.formal})`);
    console.log(`    "${m.sentence.slice(0, 190)}"`);
  }
  if (mixed.length > 40) console.log(`  … ${mixed.length - 40} more`);
  console.log('');
}

if (!problems.length) {
  if (mixed.length) process.exit(1);
  console.log(`labels OK — ${LANGS.length} languages, ${labelKeys.length} shared labels, ${packs.length} packs`);
  process.exit(0);
}

const byLang = new Map();
for (const p of problems) {
  if (!byLang.has(p.lang)) byLang.set(p.lang, []);
  byLang.get(p.lang).push(p);
}
console.log(`label drift: ${problems.length} mismatch${problems.length === 1 ? '' : 'es'} in ${byLang.size} language(s)\n`);
for (const [lang, rows] of [...byLang.entries()].sort()) {
  console.log(`${lang}  (${rows.length})`);
  for (const r of rows.slice(0, 12)) {
    console.log(`  ${r.kind.padEnd(6)} ${r.where.padEnd(34)} ${r.key.padEnd(16)} "${r.got}" != chrome "${r.want}"`);
  }
  if (rows.length > 12) console.log(`  … ${rows.length - 12} more`);
  console.log('');
}
process.exit(1);
