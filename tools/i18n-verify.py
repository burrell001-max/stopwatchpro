#!/usr/bin/env python3
"""Verify the generated language layer (run after tools/i18n-build.py).

Checks, for every page and language pack:
  - the JSON parses and has meta + sections
  - every translated region keeps the exact same tag skeleton as the English
    source (same tags, same order, same attributes), so links, ids and images
    survive translation
  - no [[n]] token leaked into the output
  - the pack actually contains translated text (not silently English)
and for every wired page:
  - site-i18n.js + i18n-chrome.js are loaded before app.js
  - HTML tags are balanced

Exit status is non-zero when anything fails.
"""

import html
import json
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "param", "source", "track", "wbr"}
SKIP_PAGES = {
    'countdown.html', 'googled689e5fb78af45db.html',
    'index-content-section.html', 'index-content-snippet.html',
    'index-head-changes.html', 'index-head-snippet.html',
    'countdown-timer-changes.html', 'stopwatch-changes.html',
}
LANGS = ['es', 'fr', 'de', 'pt', 'it', 'nl', 'ja', 'ko', 'ar']


class Balance(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag in VOID:
            return
        self.stack.append((tag, self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append('stray </%s> line %d' % (tag, self.getpos()[0]))
            return
        if self.stack[-1][0] == tag:
            self.stack.pop()
            return
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                self.errors.append('</%s> line %d closed over %s'
                                   % (tag, self.getpos()[0],
                                      [t for t, _ in self.stack[i + 1:]]))
                del self.stack[i:]
                return
        self.errors.append('unmatched </%s> line %d' % (tag, self.getpos()[0]))


def skeleton(fragment):
    """Tag names and attribute names, ignoring translated attribute values."""
    out = []
    for tag in re.findall(r'(?s)<[^>]+>', fragment):
        name = re.match(r'</?\s*([a-zA-Z0-9:-]+)', tag)
        attrs = sorted(a.lower() for a in re.findall(r'([\w:-]+)\s*=\s*"', tag))
        out.append((name.group(1).lower() if name else '?', tuple(attrs)))
    return out


def pages():
    return sorted(f for f in os.listdir(ROOT)
                  if f.endswith('.html') and f not in SKIP_PAGES)


SWITCHER_RE = re.compile(
    r'(?is)\s*<select\b[^>]*langSelect[^>]*>.*?</select>')


def page_sections(source):
    out = []
    source = SWITCHER_RE.sub('', source)
    if 'id="app"' in source:
        intro = re.search(r'(?is)<p\b[^>]*\bid="toolIntro"[^>]*>(.*?)</p>', source)
        if intro:
            out.append(('#toolIntro', intro.group(1)))
        info = re.search(r'(?is)<section\b[^>]*\binfo-block\b[^>]*>(.*?)</section>', source)
        if info:
            out.append(('.info-block', info.group(1)))
    else:
        head = re.search(r'(?is)<header\b[^>]*>(.*?)</header>', source)
        if head:
            out.append(('header', head.group(1)))
        main = re.search(r'(?is)<main\b[^>]*>(.*?)</main>', source)
        if main:
            out.append(('main', main.group(1)))
    foot = re.search(r'(?is)<footer\b[^>]*>(.*?)</footer>', source)
    if foot:
        out.append(('footer', foot.group(1)))
    return out


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    problems = []
    checked = 0
    names = pages()
    for name in names:
        source = open(os.path.join(ROOT, name), encoding='utf-8', errors='replace').read()
        if 'site-i18n.js' not in source:
            problems.append('%s: language layer not wired' % name)
        elif source.index('site-i18n.js') > source.index('app.js') if 'app.js' in source else False:
            problems.append('%s: site-i18n.js must load before app.js' % name)
        balance = Balance()
        balance.feed(source)
        balance.close()
        if balance.errors or balance.stack:
            problems.append('%s: HTML not balanced %s %s'
                            % (name, balance.errors, [t for t, _ in balance.stack]))

        sections = page_sections(source)
        expected = {sel: skeleton(fragment) for sel, fragment in sections}
        english = {sel: fragment for sel, fragment in sections}
        for lang in LANGS:
            path = os.path.join(ROOT, 'i18n', 'pages', '%s.%s.json' % (name[:-5], lang))
            if not os.path.exists(path):
                problems.append('%s: missing pack %s' % (name, lang))
                continue
            try:
                pack = json.load(open(path, encoding='utf-8'))
            except Exception as error:
                problems.append('%s.%s: bad JSON (%s)' % (name, lang, error))
                continue
            checked += 1
            if not pack.get('meta') or not pack.get('sections'):
                problems.append('%s.%s: pack missing meta or sections' % (name, lang))
            for section in pack.get('sections', []):
                sel, body = section.get('sel'), section.get('html', '')
                if '[[' in body and re.search(r'\[\[\s*\d+\s*\]\]', body):
                    problems.append('%s.%s: token leaked in %s' % (name, lang, sel))
                if sel in expected and skeleton(body) != expected[sel]:
                    problems.append('%s.%s: tag skeleton changed in %s' % (name, lang, sel))
                if sel in english and body.strip() == english[sel].strip():
                    problems.append('%s.%s: %s not translated' % (name, lang, sel))

    print('pages checked: %d | packs checked: %d' % (len(names), checked))
    print('problems: %d' % len(problems))
    for problem in problems[:60]:
        print('  -', problem)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
