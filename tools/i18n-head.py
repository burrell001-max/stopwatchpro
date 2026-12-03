#!/usr/bin/env python3
"""Add the language switcher, hreflang alternates and JSON-LD inLanguage.

Idempotent. For every page it:

  - puts a <select id="langSelect"> in the header with all ten languages in
    their native names (tool pages already have one, so its options are
    refreshed; static pages get the markup after </nav> plus a small style rule
    that matches the site's pill language picker)
  - writes one <link rel="alternate" hreflang="..."> per language, plus
    x-default, directly after the page's canonical link
  - adds "inLanguage": "en" to the top-level JSON-LD node of each page

site-i18n.js keeps <html lang>, rel=canonical, hreflang and the JSON-LD
inLanguage in step with the language the visitor picks.

Run from the repository root:

    python tools/i18n-head.py
"""

import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SKIP_PAGES = {
    'countdown.html', 'googled689e5fb78af45db.html',
    'index-content-section.html', 'index-content-snippet.html',
    'index-head-changes.html', 'index-head-snippet.html',
    'countdown-timer-changes.html', 'stopwatch-changes.html',
}

LANGS = [
    ('en', 'English'), ('es', 'Español'), ('fr', 'Français'), ('de', 'Deutsch'),
    ('pt', 'Português'), ('it', 'Italiano'), ('nl', 'Nederlands'),
    ('ja', '日本語'), ('ko', '한국어'), ('ar', 'العربية'),
]

LD_TYPES = {
    'WebApplication', 'SoftwareApplication', 'WebPage', 'WebSite', 'Article',
    'BlogPosting', 'FAQPage', 'HowTo', 'CollectionPage', 'AboutPage',
    'ContactPage', 'TechArticle',
}

SELECT_RE = re.compile(r'(?is)<select\b[^>]*id="langSelect"[^>]*>.*?</select>')

# The rule this script writes, recognised so a re-run can move or drop it.
ADDED_RE = re.compile(
    r'(?m)^[ \t]*select#langSelect\{ border:1px solid var\(--border\); '
    r'background:var\(--surface\);\r?\n'
    r'[ \t]*color:var\(--text\); border-radius:999px; padding:7px 9px; '
    r'font:inherit;\r?\n'
    r'[ \t]*font-size:0\.78rem; font-weight:600; cursor:pointer; \}\r?\n')


def style_rule(indent='  '):
    inner = indent + '  '
    return (indent + 'select#langSelect{ border:1px solid var(--border); '
            'background:var(--surface);\r\n' +
            inner + 'color:var(--text); border-radius:999px; padding:7px 9px; '
            'font:inherit;\r\n' +
            inner + 'font-size:0.78rem; font-weight:600; cursor:pointer; }\r\n')


def pages():
    return sorted(f for f in os.listdir(ROOT)
                  if f.endswith('.html') and f not in SKIP_PAGES)


def canonical_of(source):
    match = re.search(r'(?is)<link\s+rel="canonical"\s+href="([^"]+)"', source)
    return match.group(1) if match else None


def hreflang_block(canonical, indent):
    lines = []
    for code, _ in LANGS:
        href = canonical if code == 'en' else canonical + (
            '&lang=' + code if '?' in canonical else '?lang=' + code)
        lines.append('%s<link rel="alternate" hreflang="%s" href="%s" />'
                     % (indent, code, href))
    lines.append('%s<link rel="alternate" hreflang="x-default" href="%s" />'
                 % (indent, canonical))
    return ''.join(line + '\r\n' for line in lines)


def add_hreflang(source):
    if 'hreflang="x-default"' in source:
        return source, False
    canonical = canonical_of(source)
    if not canonical:
        return source, False
    match = re.search(r'(?im)^([ \t]*)<link\s+rel="canonical"\s+href="[^"]+"\s*/?>[ \t]*\r?\n',
                      source)
    if not match:
        return source, False
    indent = match.group(1)
    block = hreflang_block(canonical, indent)
    end = match.end()
    return source[:end] + block + source[end:], True


def add_inlanguage(source):
    changed = False
    out = []
    position = 0
    for match in re.finditer(r'(?is)(<script[^>]*type="application/ld\+json"[^>]*>)(.*?)(</script>)',
                             source):
        body = match.group(2)
        out.append(source[position:match.start()])
        position = match.start()
        try:
            data = json.loads(body)
        except Exception:
            data = None
        node = data
        if isinstance(data, list):
            node = data[0] if len(data) == 1 and isinstance(data[0], dict) else None
        if (isinstance(node, dict) and node.get('@type') in LD_TYPES
                and 'inLanguage' not in node):
            insert = re.search(r'("@type"\s*:\s*"[^"]+"\s*,)', body)
            if insert:
                candidate = (body[:insert.end()] + ' "inLanguage": "en",' +
                             body[insert.end():])
                try:
                    json.loads(candidate)
                    body = candidate
                    changed = True
                except Exception:
                    pass
        out.append(match.group(1) + body + match.group(3))
        position = match.end()
    out.append(source[position:])
    return ''.join(out), changed


def select_markup(indent):
    option_indent = indent + '  '
    return ('<select id="langSelect" aria-label="Language">\r\n' +
            ''.join('%s<option value="%s">%s</option>\r\n'
                    % (option_indent, code, name) for code, name in LANGS) +
            indent + '</select>')


def add_select(source):
    """Refresh an existing switcher, or add one to the header."""
    existing = SELECT_RE.search(source)
    if existing:
        indent = re.match(r'[ \t]*', source[existing.start():]).group(0)
        if not indent:
            line_start = source.rfind('\n', 0, existing.start())
            indent = re.match(r'[ \t]*', source[line_start + 1:]).group(0)
        text = select_markup(indent)
        if existing.group(0) == text:
            return source, False
        return source[:existing.start()] + text + source[existing.end():], True

    header = re.search(r'(?is)<header\b[^>]*>.*?</header>', source)
    if not header:
        return source, False
    inner = header.group(0)
    actions = re.search(r'(?is)<div class="header-actions">\r?\n([ \t]*)', inner)
    if actions:
        child_indent = actions.group(1)
        block = (child_indent + select_markup(child_indent) + '\r\n')
        end = actions.start(1)
        new_inner = inner[:end] + block + inner[end:]
    elif '</nav>' in inner:
        new_inner = inner.replace('</nav>', '</nav>\r\n  ' + select_markup('  '), 1)
    else:
        new_inner = inner.replace('</header>', '  ' + select_markup('  ') +
                                  '\r\n</header>', 1)
    source = source[:header.start()] + new_inner + source[header.end():]
    return source, True


def add_style(source):
    """Add the switcher rule once, and only on pages that style it nowhere."""
    indent = '  '
    cleaned = ADDED_RE.sub('', source)
    if 'select#langSelect{' in cleaned:
        return cleaned, cleaned != source
    index = cleaned.find('</style>')
    if index < 0:
        return cleaned, cleaned != source
    prefix = cleaned[:index]
    tail = re.search(r'[ \t]*$', prefix).group(0)
    prefix = prefix[:len(prefix) - len(tail)]
    return prefix + style_rule(indent) + tail + cleaned[index:], True


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    totals = {'select': 0, 'hreflang': 0, 'jsonld': 0, 'style': 0}
    for name in pages():
        path = os.path.join(ROOT, name)
        with open(path, encoding='utf-8', errors='replace', newline='') as handle:
            source = handle.read()
        original = source
        source, did_select = add_select(source)
        source, did_style = add_style(source)
        source, did_hreflang = add_hreflang(source)
        source, did_jsonld = add_inlanguage(source)
        for key, flag in (('select', did_select), ('style', did_style),
                          ('hreflang', did_hreflang), ('jsonld', did_jsonld)):
            totals[key] += 1 if flag else 0
        if source != original:
            with open(path, 'w', encoding='utf-8', newline='') as handle:
                handle.write(source)
            print('updated', name)
    print('switcher: %(select)d | style: %(style)d | hreflang: %(hreflang)d | '
          'jsonld: %(jsonld)d' % totals)
    return 0


if __name__ == '__main__':
    sys.exit(main())
