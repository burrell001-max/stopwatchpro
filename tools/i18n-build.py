#!/usr/bin/env python3
"""Build the 10-language layer for this site.

English stays the source in every HTML file. This script reads the English
markup and writes:

  i18n/pages/<page>.<lang>.json   translated page regions + metadata
  i18n-chrome.js                  shared UI labels for [data-i18n]
  app.js                          five generated locales (pt, it, ja, ko, ar)
                                  injected between i18n:generated markers

Ported from the YesNoWheel i18n build: same page-pack model, same
"fetch only the pack you need" runtime, same language set (with Dutch in
place of Chinese, because this site ships Dutch).

Text is translated a whole inline run at a time: a paragraph, list item or
table cell is sent as one string with its inline tags replaced by [[0]]-style
tokens, so the sentence is translated in context and the markup is restored
exactly. If tokens do not survive, that run falls back to per-fragment
translation. Results are cached in the system temp folder, so re-runs only
translate new or changed strings.

English chrome strings come from app.js. i18n/chrome-overrides.json holds the
hand-reviewed translations for the labels that must not be machine-translated
(the nav row: All Tools, Timers/Clocks/Utilities, Learn, Guides and the three
new timers); it is merged over the generated table for every language, so the
labels survive a rebuild.

Run from the repository root:

    python tools/i18n-build.py                 full build (packs + chrome)
    python tools/i18n-build.py --chrome-only   regenerate chrome/app.js only
"""

import hashlib
import html
import importlib.util
import json
import os
import re
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Spanish copy is written in the informal register (tú), so every Spanish
# string this build produces goes through the same pass that tools/
# es-informal.py applies. See i18n/es-informal.json for the rules.
_spec = importlib.util.spec_from_file_location(
    'es_informal', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'es-informal.py'))
_es = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_es)
informalize = _es.informalize
informalize_html = _es.informalize_html
CACHE_PATH = (os.environ.get('I18N_CACHE') or
              os.path.join(tempfile.gettempdir(), 'sp-i18n-cache.json'))
OVERRIDES_PATH = os.path.join(ROOT, 'i18n', 'chrome-overrides.json')
LINK_KEYS_PATH = os.path.join(ROOT, 'i18n', 'link-keys.json')
ENDPOINT = 'https://translate.googleapis.com/translate_a/single'
VERSION = '20261201'

LANGS = [
    ('en', 'English'), ('es', 'Español'), ('fr', 'Français'), ('de', 'Deutsch'),
    ('pt', 'Português'), ('it', 'Italiano'), ('nl', 'Nederlands'),
    ('ja', '日本語'), ('ko', '한국어'), ('ar', 'العربية'),
]
TARGETS = [code for code, _ in LANGS if code != 'en']

SKIP_PAGES = {
    'countdown.html', 'googled689e5fb78af45db.html',
    'index-content-section.html', 'index-content-snippet.html',
    'index-head-changes.html', 'index-head-snippet.html',
    'countdown-timer-changes.html', 'stopwatch-changes.html',
}

ATTRS = ('title', 'placeholder', 'aria-label', 'alt')
INLINE = {
    'a', 'abbr', 'b', 'bdi', 'bdo', 'br', 'cite', 'code', 'data', 'dfn', 'em',
    'i', 'kbd', 'mark', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub',
    'sup', 'time', 'u', 'var', 'wbr',
}
PROTECT = re.compile(r'(?is)<(script|style|noscript|template)\b.*?</\1>')
TOKEN_RE = re.compile(r'\[\[\s*(\d+)\s*\]\]')
SWITCHER_RE = re.compile(
    r'(?is)\s*<select\b[^>]*langSelect[^>]*>.*?</select>')
TOKEN_ANY = re.compile(r'\[\[\s*\d+\s*\]\]')
BRAND = 'StopwatchPro'
BRAND_TOKEN = '[[B]]'
CACHE_SALT = 'v2-brand'


def pages():
    return sorted(f for f in os.listdir(ROOT)
                  if f.endswith('.html') and f not in SKIP_PAGES)


def load_overrides():
    """Hand-reviewed labels, merged over the generated chrome table."""
    try:
        with open(OVERRIDES_PATH, encoding='utf-8') as handle:
            data = json.load(handle)
    except FileNotFoundError:
        return {}
    return {code: {k: v for k, v in entries.items() if isinstance(v, str)}
            for code, entries in data.items() if len(code) == 2}


def norm(text):
    return re.sub(r'\s+', ' ', text).strip()


def brand_only(text):
    stripped = text.replace(BRAND, '')
    stripped = re.sub(r'[0-9©|·•—–\-\s:.,!?()\[\]]', '', stripped)
    return stripped == ''


def ok_unit(text):
    if len(text) < 2:
        return False
    if not re.search(r'[A-Za-zÀ-ÖØ-öø-ÿ]', text):
        return False
    return not brand_only(text)


REGION_RE = {
    'header': r'(?is)<header\b[^>]*>(.*?)</header>',
    'main': r'(?is)<main\b[^>]*>(.*?)</main>',
    'footer': r'(?is)<footer\b[^>]*>(.*?)</footer>',
    'info': r'(?is)<section\b[^>]*\binfo-block\b[^>]*>(.*?)</section>',
}


def region(html_text, kind):
    match = re.search(REGION_RE[kind], html_text)
    return match.group(1) if match else None


def page_sections(html_text):
    """[(selector, English inner HTML)] for the translatable regions."""
    out = []
    html_text = SWITCHER_RE.sub("", html_text)
    if 'id="app"' in html_text:
        intro = re.search(r'(?is)<p\b[^>]*\bid="toolIntro"[^>]*>(.*?)</p>', html_text)
        if intro:
            out.append(('#toolIntro', intro.group(1)))
        info = region(html_text, 'info')
        if info is not None:
            out.append(('.info-block', info))
    else:
        head = region(html_text, 'header')
        if head is not None:
            out.append(('header', head))
        main = region(html_text, 'main')
        if main is not None:
            out.append(('main', main))
    foot = region(html_text, 'footer')
    if foot is not None:
        out.append(('footer', foot))
    return out


LD_KEYS = {'name', 'headline', 'description', 'text'}


def ld_unit(text):
    """True for JSON-LD values worth translating (not URLs or dates)."""
    text = norm(text)
    if not ok_unit(text):
        return False
    if re.match(r'^(https?://|mailto:|[\w.+-]+@)', text):
        return False
    if re.fullmatch(r'\d{4}-\d{2}-\d{2}', text):
        return False
    return True


def page_ld(html_text):
    """English name/headline/description/text strings from the JSON-LD blocks."""
    found = []
    for match in re.finditer(r'(?is)<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', html_text):
        try:
            data = json.loads(match.group(1))
        except Exception:
            continue

        def walk(node):
            if isinstance(node, list):
                for item in node:
                    walk(item)
            elif isinstance(node, dict):
                for key, value in node.items():
                    if key in LD_KEYS and isinstance(value, str):
                        text = norm(value)
                        if ld_unit(text) and text not in found:
                            found.append(text)
                    else:
                        walk(value)

        walk(data)
    return found


def page_meta(html_text):
    metas = {}
    for match in re.finditer(r'(?is)<meta\b([^>]*)>', html_text):
        attrs = dict(re.findall(r'([\w:.-]+)\s*=\s*"([^"]*)"', match.group(1)))
        key = attrs.get('name') or attrs.get('property')
        if key and 'content' in attrs:
            metas[key.lower()] = html.unescape(attrs['content'])
    title = re.search(r'(?is)<title>(.*?)</title>', html_text)
    return {
        'title': html.unescape(norm(title.group(1))) if title else '',
        'description': metas.get('description', ''),
        'ogTitle': metas.get('og:title', ''),
        'ogDescription': metas.get('og:description', ''),
        'twitterTitle': metas.get('twitter:title', ''),
        'twitterDescription': metas.get('twitter:description', ''),
    }


def tag_name(tag):
    match = re.match(r'</?\s*([a-zA-Z0-9:-]+)', tag)
    return match.group(1).lower() if match else ''


def pieces_of(english):
    saved = []

    def keep(match):
        saved.append(match.group(0))
        return '\x00%d\x00' % (len(saved) - 1)

    text = PROTECT.sub(keep, english)
    pieces = []
    for part in re.split(r'(<[^>]+>)', text):
        if not part:
            continue
        if part.startswith('<'):
            pieces.append(('tag', part))
        elif re.fullmatch(r'\x00\d+\x00', part):
            pieces.append(('raw', saved[int(part[1:-1])]))
        else:
            pieces.append(('text', part))
    return pieces


def split_runs(pieces):
    runs, current = [], []
    for kind, value in pieces:
        if kind == 'tag':
            if tag_name(value) in INLINE:
                current.append((kind, value))
                continue
            if current:
                runs.append(current)
                current = []
            runs.append([(kind, value)])
        else:
            current.append((kind, value))
    if current:
        runs.append(current)
    return runs


def unit_of(run):
    """('text with [[n]] tokens', [tag, ...], has_letters)."""
    tags, parts, letters = [], [], False
    for kind, value in run:
        if kind == 'text':
            decoded = html.unescape(value)
            if re.search(r'[A-Za-zÀ-ÖØ-öø-ÿ]', decoded):
                letters = True
            parts.append(decoded)
        else:
            parts.append('[[%d]]' % len(tags))
            tags.append(value)
    return ''.join(parts), tags, letters


def attr_units(tag_text, attrs):
    if tag_text.startswith('</'):
        return
    for name, value in re.findall(r'([\w:-]+)\s*=\s*"([^"]*)"', tag_text):
        if name.lower() in ATTRS:
            key = norm(html.unescape(value))
            if ok_unit(key):
                attrs.add(key)


def collect(english, texts, attrs):
    for run in split_runs(pieces_of(english)):
        unit, tags, letters = unit_of(run)
        for tag in tags:
            attr_units(tag, attrs)
        if not letters:
            continue
        key = norm(unit)
        if ok_unit(norm(TOKEN_ANY.sub(' ', key))):
            texts.add(key)


def esc_attr(value):
    return (value.replace('&', '&amp;').replace('"', '&quot;')
            .replace('<', '&lt;').replace('>', '&gt;'))


def rewrite_tag(tag_text, trans):
    if tag_text.startswith('</'):
        return tag_text

    def repl(match):
        name, raw = match.group(1), match.group(2)
        key = norm(html.unescape(raw))
        if not ok_unit(key):
            return match.group(0)
        translated = trans.get(key)
        if not translated:
            return match.group(0)
        return '%s="%s"' % (name, esc_attr(translated))

    return re.sub(r'(?i)\b(title|placeholder|aria-label|alt)\s*=\s*"([^"]*)"', repl, tag_text)


def tokens_ok(text, count):
    found = [int(x) for x in TOKEN_RE.findall(text)]
    return len(found) == count and found == list(range(count))


def restore(translated, tags, trans):
    escaped = html.escape(translated, quote=False)
    return TOKEN_RE.sub(lambda m: rewrite_tag(tags[int(m.group(1))], trans), escaped)


MARKER_RE = re.compile(r'\{\{\s*(\d+)\s*\}\}')


def protect_tokens(text):
    """Send [[n]] as {{n}}: a plain bracket marker is sometimes dropped."""
    return TOKEN_RE.sub(lambda m: '{{%s}}' % m.group(1), text)


def unprotect_tokens(text):
    return MARKER_RE.sub(lambda m: '[[%s]]' % m.group(1), text)


def load_link_keys():
    """href -> chrome key maps, the footer label key, and every chrome-owned key.

    "pages" carries the short nav wording used by the header and the legal
    links, "footer" the long wording the footer prints ("Countdown Timer").
    Shared with tools/check-labels.mjs so the builder and the drift check use
    one list of labels rather than two copies of it."""
    data = json.load(open(LINK_KEYS_PATH, encoding='utf-8'))
    pages = data.get('pages', {})
    footer = data.get('footer', {})
    label = data.get('footer_label', 'footer_tools')
    owned = set(pages.values()) | set(footer.values()) | {label}
    return pages, footer, label, owned


def chrome_links(english, chrome):
    """Label the footer from the chrome table instead of translating it.

    nav.js renders the header from that table, so the footer repeats the same
    wording; the translator never touches these labels (machine output gave
    'Leitfaden' for Guides and 'Wie man Benutzung' for How to Use)."""
    def repl_link(match):
        tag, inner = match.group(1), match.group(2)
        if '<' in inner or not inner.strip():
            return match.group(0)
        href = re.search(r'href="([^"]*)"', tag)
        if not href:
            return match.group(0)
        clean = href.group(1).split('?')[0].split('#')[0].replace('./', '')
        key = FOOTER_MAP.get(clean) or LINK_MAP.get(clean)
        value = chrome.get(key) if key else None
        if not value:
            return match.group(0)
        # The pack text is final: drop the page's data-i18n hint so site-i18n
        # cannot overwrite the long footer label with the short nav one.
        tag = re.sub(r'\s+data-i18n="[^"]*"', '', tag)
        return '%s%s</a>' % (tag, html.escape(value, quote=False))

    out = re.sub(r'(?is)(<a\b[^>]*>)([^<]*)</a>', repl_link, english)

    def repl_strong(match):
        value = chrome.get(FOOTER_LABEL_KEY)
        if not value:
            return match.group(0)
        return '%s%s</strong>' % (match.group(1), html.escape(value, quote=False))

    return re.sub(r'(?is)(<strong\b[^>]*>)[^<]*</strong>', repl_strong, out)


def chrome_attrs(english, chrome):
    """Header labels (title, aria-label) are chrome keys named by data-i18n-*."""
    def repl(match):
        tag = match.group(0)
        for attr, key in re.findall(r'data-i18n-([a-z-]+)="([^"]*)"', tag):
            value = chrome.get(key)
            if not value:
                continue
            tag = re.sub(r'\b%s="[^"]*"' % attr,
                         '%s="%s"' % (attr, esc_attr(value)), tag, count=1)
        return tag

    return re.sub(r'(?i)<[a-z][^>]*\bdata-i18n-[a-z-]+="[^"]*"[^>]*>', repl, english)


def render_region(selector, english, table, chrome):
    """Chrome owns the header and footer labels; the body goes to the translator."""
    if selector == 'footer':
        return chrome_links(english, chrome)
    if selector == 'header':
        return chrome_attrs(english, chrome)
    return build_html(english, table)


def build_chrome(en_pairs, dicts, cached_table, overrides):
    """Chrome labels are shared by every page, so they do not depend on the
    packs being complete: a page without a pack keeps its English text, but the
    header, footer and settings labels stay translated."""
    chrome = {}
    for code, _ in LANGS:
        if code == 'en':
            chrome[code] = {key: value for key, value in en_pairs}
        else:
            existing = dict(dicts.get(code, []))
            table = cached_table(code)
            chrome[code] = {key: existing.get(key) or table.get(norm(value)) or value
                            for key, value in en_pairs}
            chrome[code]['language'] = table.get('Language') or 'Language'
        chrome[code].update(overrides.get(code, {}))
    if 'es' in chrome:
        chrome['es'] = {key: informalize(value) for key, value in chrome['es'].items()}
    return chrome


def build_html(english, trans):
    """Translate a region, keeping every tag and attribute in place."""
    out = []
    for run in split_runs(pieces_of(english)):
        unit, tags, letters = unit_of(run)
        key = norm(unit)
        translated = None
        if letters and ok_unit(norm(TOKEN_ANY.sub(' ', key))):
            candidate = trans.get(key)
            if candidate and tokens_ok(candidate, len(tags)):
                translated = restore(candidate, tags, trans)
        if translated is not None:
            out.append(translated)
            continue
        for kind, value in run:
            if kind == 'text':
                single = norm(html.unescape(value))
                hit = trans.get(single) if ok_unit(single) else None
                out.append(html.escape(hit, quote=False) if hit else value)
            elif kind == 'tag':
                out.append(rewrite_tag(value, trans))
            else:
                out.append(value)
    return ''.join(out)


def appjs_dicts(source):
    """Parse the en/es/fr/de/nl dictionaries out of app.js."""
    result = {}
    for code in ('en', 'es', 'fr', 'de', 'nl'):
        match = re.search(
            r'(?s)\b%s:\s*\{(.*?)\}\s*,?\s*\r?\n\s*(?:[a-z]{2}\s*:\s*\{|};)' % code, source)
        if not match:
            continue
        pairs = []
        for key, raw in re.findall(r'(\w+)\s*:\s*"((?:[^"\\]|\\.)*)"', match.group(1)):
            value = re.sub(r'\\(.)',
                           lambda m: {'n': '\n', 't': '\t', '"': '"', '\\': '\\'}.get(m.group(1), m.group(1)),
                           raw)
            pairs.append((key, value))
        result[code] = pairs
    return result


def protect_brand(text):
    return text.replace(BRAND, BRAND_TOKEN)


def unprotect_brand(text):
    return re.sub(r'\[\[\s*B\s*\]\]', BRAND, text)


def gtx_request(lines, lang):
    """One request with several lines joined by newlines.

    Uses the GET form of the endpoint: it answers up to roughly four thousand
    characters per request, while the POST form now redirects and is refused.
    """
    query = '\n'.join(protect_tokens(protect_brand(line)) for line in lines)
    # client=gtx: the same endpoint, and the quota the 'at' client was hitting
    # answers 429 from a home connection while this one still serves.
    url = (ENDPOINT + '?client=gtx&sl=en&dt=t&tl=' + lang +
           '&q=' + urllib.parse.quote(query))
    request = urllib.request.Request(url, headers={
        'User-Agent': 'Mozilla/5.0',
        'Referer': 'https://translate.google.com/',
        'Accept': 'application/json',
    })
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read().decode('utf-8'))


def gtx_text(payload):
    segments = payload[0] if payload else []
    return ''.join(seg[0] for seg in segments if seg and seg[0] is not None)


class RateLimited(Exception):
    """Raised when the translation endpoint keeps refusing for too long."""


def translate_batch(lines, lang, depth=0):
    """Translate newline-joined lines; bisect only when alignment is lost.

    Rate limiting is waited out with exponential backoff instead of being
    split into smaller batches, which would only make the throttling worse.
    """
    delay = 10
    for attempt in range(6):
        try:
            text = gtx_text(gtx_request(lines, lang))
            parts = text.split('\n')
            if len(parts) == len(lines) + 1 and parts[-1].strip() == '':
                parts.pop()
            if len(parts) == len(lines):
                return [norm(unprotect_tokens(unprotect_brand(part))) for part in parts]
            break
        except urllib.error.HTTPError as error:
            if error.code == 429 or error.code >= 500:
                if attempt == 5:
                    raise RateLimited('HTTP %d from the translation endpoint' % error.code)
                print('  [%s] HTTP %d, backing off %ds' % (lang, error.code, delay), flush=True)
                time.sleep(delay)
                delay = min(delay * 2, 120)
                continue
            time.sleep(2)
        except Exception:
            time.sleep(2)
    if len(lines) == 1:
        try:
            return [norm(unprotect_tokens(unprotect_brand(
                gtx_text(gtx_request(lines, lang)))))]
        except Exception:
            return [None]
    if depth > 5:
        return [None] * len(lines)
    middle = len(lines) // 2
    return (translate_batch(lines[:middle], lang, depth + 1) +
            translate_batch(lines[middle:], lang, depth + 1))


def make_batches(units, max_chars=1500, max_units=60):
    batch, size = [], 0
    for unit in units:
        if batch and (size + len(unit) + 1 > max_chars or len(batch) >= max_units):
            yield batch
            batch, size = [], 0
        batch.append(unit)
        size += len(unit) + 1
    if batch:
        yield batch


def cache_key(lang, text):
    return hashlib.sha1((CACHE_SALT + '\x00' + lang + '\x00' + text).encode('utf-8')).hexdigest()


BRAND_FIX = re.compile(
    r'\b(?:Cronómetro|Cronometro|Chronomètre|Chronometre|Stoppuhr|Kronometre|Stopwatch|Sekundometer)\s?Pro\b',
    re.IGNORECASE)


def fix_brand(text):
    """Repair older cached strings where the brand itself was translated."""
    return BRAND_FIX.sub(BRAND, text)


def translate_language(lang, units, cache, waits=24, pause=240):
    """Translate one language, waiting out rate limits instead of failing."""
    table = {}
    pending = []
    for unit in units:
        cached = cache.get(cache_key(lang, unit))
        if cached:
            table[unit] = fix_brand(cached)
        else:
            pending.append(unit)
    print('[%s] cached %d, to translate %d' % (lang, len(table), len(pending)), flush=True)
    for attempt in range(waits):
        try:
            for batch in make_batches([unit for unit in pending if unit not in table]):
                for unit, value in zip(batch, translate_batch(batch, lang)):
                    if value:
                        table[unit] = fix_brand(value)
                        cache[cache_key(lang, unit)] = table[unit]
                json.dump(cache, open(CACHE_PATH, 'w', encoding='utf-8'))
                print('  [%s] %d/%d' % (lang, len(table), len(units)), flush=True)
                time.sleep(1.2)
            break
        except RateLimited as error:
            print('[%s] %s - waiting %ds before resuming' % (lang, error, pause), flush=True)
            time.sleep(pause)
    else:
        print('[%s] gave up after %d waits' % (lang, waits), flush=True)
    json.dump(cache, open(CACHE_PATH, 'w', encoding='utf-8'))
    print('[%s] %d/%d units translated' % (lang, len(table), len(units)), flush=True)
    return table


LINK_MAP, FOOTER_MAP, FOOTER_LABEL_KEY, CHROME_OWNED = load_link_keys()


def main():
    names = pages()
    overrides = load_overrides()
    chrome_only = '--chrome-only' in sys.argv
    sections, metas, lds = {}, {}, {}
    texts, attrs = set(), set()
    for name in names:
        source = open(os.path.join(ROOT, name), encoding='utf-8', errors='replace').read()
        sections[name] = page_sections(source)
        metas[name] = page_meta(source)
        lds[name] = page_ld(source)
        for selector, english in sections[name]:
            if selector in ('header', 'footer'):
                continue  # these labels come from the chrome table, not the translator
            collect(english, texts, attrs)
        for value in metas[name].values():
            key = norm(value)
            if ok_unit(key):
                texts.add(key)
        for value in lds[name]:
            texts.add(value)

    app_source = open(os.path.join(ROOT, 'app.js'), encoding='utf-8', errors='replace').read()
    dicts = appjs_dicts(app_source)
    en_pairs = dicts.get('en', [])
    for _, value in en_pairs:
        key = norm(value)
        if ok_unit(key):
            texts.add(key)
    texts.add('Language')

    units = sorted(texts | attrs)
    print('pages: %d | sections: %d | text units: %d | attr units: %d | app.js keys: %d'
          % (len(names), sum(len(v) for v in sections.values()), len(texts), len(attrs), len(en_pairs)))
    print('app.js dictionaries parsed:', sorted(dicts))

    used_keys = set()
    for name in names:
        source = open(os.path.join(ROOT, name), encoding='utf-8', errors='replace').read()
        used_keys |= set(re.findall(r'data-i18n="([^"]+)"', source))
    missing = sorted(used_keys - {key for key, _ in en_pairs})
    if missing:
        print('WARNING: data-i18n keys not in app.js:', missing)

    cache = {}
    if os.path.exists(CACHE_PATH):
        try:
            cache = json.load(open(CACHE_PATH, encoding='utf-8'))
        except Exception:
            cache = {}

    # A chrome-only run reads the cache and the overrides, so it never needs
    # the network: the page packs are not being rewritten.
    wanted = [] if chrome_only else ([a for a in sys.argv[1:] if a in TARGETS] or TARGETS)
    translations = {}
    for lang in wanted:
        table = translate_language(lang, units, cache)
        if len(table) < len(units):
            print('[%s] incomplete: %d/%d units, packs left untouched'
                  % (lang, len(table), len(units)))
            continue
        translations[lang] = table

    def cached_table(code):
        """Rebuild a language's table from the cache (used by incremental runs)."""
        if code in translations:
            return translations[code]
        out = {}
        for unit in units:
            value = cache.get(cache_key(code, unit))
            if value:
                out[unit] = fix_brand(value)
        return out

    chrome = build_chrome(en_pairs, dicts, cached_table, overrides)

    out_dir = os.path.join(ROOT, 'i18n', 'pages')
    os.makedirs(out_dir, exist_ok=True)
    written = 0
    pack_names = [] if chrome_only else names
    for name in pack_names:
        slug = name[:-5]
        for lang in TARGETS:
            if lang not in translations:
                print('[%s] not translated yet, skipped' % lang)
                continue
            table = translations[lang]
            pack_sections = [{'sel': selector,
                              'html': render_region(selector, english, table, chrome[lang])}
                             for selector, english in sections[name]]
            meta = {}
            for key, value in metas[name].items():
                if not value:
                    continue
                plain = norm(value)
                meta[key] = table.get(plain, value) if ok_unit(plain) else value
            pack = {'v': 1, 'meta': meta, 'sections': pack_sections,
                    'ld': {key: table[key] for key in lds[name] if table.get(key)}}
            if lang == 'es':
                for section in pack['sections']:
                    section['html'] = informalize_html(section['html'])
                pack['meta'] = {key: informalize(value) for key, value in pack['meta'].items()}
                pack['ld'] = {key: informalize(value) for key, value in pack['ld'].items()}
            with open(os.path.join(out_dir, '%s.%s.json' % (slug, lang)),
                      'w', encoding='utf-8', newline='\n') as handle:
                json.dump(pack, handle, ensure_ascii=False, separators=(',', ':'))
            written += 1
    print('pack files written:', written)

    available = ['en']
    for code in TARGETS:
        if all(os.path.exists(os.path.join(out_dir, '%s.%s.json' % (name[:-5], code)))
               for name in names):
            available.append(code)
    if not chrome_only:
        with open(os.path.join(ROOT, 'i18n-languages.js'), 'w', encoding='utf-8', newline='\n') as handle:
            handle.write('/* Languages with a complete page-pack set (generated by tools/i18n-build.py). */\n'
                         'window.I18N_AVAILABLE = %s;\n' % json.dumps(available))
        print('languages available:', available)

    lang_js = ',\n    '.join("{ code: '%s', name: '%s' }" % (code, label) for code, label in LANGS)
    chrome_js = (
        '/* Shared UI strings for the site language layer (10 languages).\n'
        '   Generated by tools/i18n-build.py - edit the English in the pages and\n'
        '   app.js, then re-run the builder. */\n'
        'window.I18NC = {\n'
        '  LANGS: [\n    ' + lang_js + '\n  ],\n'
        '  chrome: ' + json.dumps(chrome, ensure_ascii=False, indent=2) + '\n'
        '};\n'
    )
    with open(os.path.join(ROOT, 'i18n-chrome.js'), 'w', encoding='utf-8', newline='\n') as handle:
        handle.write(chrome_js)
    print('wrote i18n-chrome.js')

    generated = []
    for code in ('pt', 'it', 'ja', 'ko', 'ar'):
        if code not in available:
            continue
        table = cached_table(code)
        # nav_/menu_ labels are owned by i18n-chrome.js (nav.js and app.js both
        # read them from there), so they are not copied into app.js again.
        pairs = [(key, overrides.get(code, {}).get(key) or table.get(norm(value)) or value)
                 for key, value in en_pairs
                 if not key.startswith(('nav_', 'menu_')) and key not in CHROME_OWNED]
        body = ', '.join('%s:%s' % (key, json.dumps(value, ensure_ascii=False)) for key, value in pairs)
        generated.append('  %s:{ %s }' % (code, body))
    if not generated:
        print('app.js: no new locales ready yet, unchanged')
        return 0
    block = (',\r\n  /* i18n:generated:start */\r\n' + ',\r\n'.join(generated) +
             '\r\n  /* i18n:generated:end */')
    if '/* i18n:generated:start */' in app_source:
        updated = re.sub(r',\r?\n\s*/\* i18n:generated:start \*/[\s\S]*?/\* i18n:generated:end \*/',
                         block, app_source, count=1)
    else:
        match = re.search(r'\r?\n\};\r?\n\r?\nlet LANG', app_source)
        if not match:
            print('ERROR: could not find the end of the I18N dictionary in app.js')
            return 1
        updated = app_source[:match.start()] + block + app_source[match.start():]
    with open(os.path.join(ROOT, 'app.js'), 'w', encoding='utf-8', newline='') as handle:
        handle.write(updated)
    print('app.js: injected pt, it, ja, ko, ar')
    return 0


if __name__ == '__main__':
    sys.exit(main())
