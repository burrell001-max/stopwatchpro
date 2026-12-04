#!/usr/bin/env python3
"""Write sitemap.xml with a hreflang alternate for every language.

The site routes a language through the query string (?lang=xx), and every page
carries <link rel="alternate" hreflang> tags in its head. This script keeps the
sitemap in step with that: one <url> per public page, each carrying an
<xhtml:link rel="alternate"> for the languages that page actually has a pack for,
plus x-default. A page with no pack for a language is not advertised in it: an
alternate that serves the English page is duplicate content, not a translation.

Run from the repository root after adding a page or a language:

    python tools/i18n-sitemap.py          # write sitemap.xml
    python tools/i18n-sitemap.py --check  # fail when it is out of date
"""

import importlib.util
import json
import os
import re
import sys

TOOLS = os.path.dirname(os.path.abspath(__file__))

spec = importlib.util.spec_from_file_location(
    'i18n_build', os.path.join(TOOLS, 'i18n-build.py'))
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)

SITE = 'https://stopwatchpro.xyz'
LASTMOD = '2026-12-03'
# Pages edited after the date above carry their own lastmod, so a new post does
# not silently claim to have been updated on the day of the last bulk change.
LASTMOD_BY_PAGE = {
    'blog.html': '2026-12-04',
    'blog-pomodoro-ratios.html': '2026-12-04',
    'blog-negative-splits.html': '2026-12-04',
    'blog-90-minute-focus-block.html': '2026-12-04',
    'blog-parkinsons-law.html': '2026-12-04',
    'author.html': '2026-12-04',
    'editorial-standards.html': '2026-12-04',
    'privacy.html': '2026-12-04',
    'terms.html': '2026-12-04',
}


def languages():
    """The languages advertised by the pages: en plus i18n-languages.js."""
    path = os.path.join(build.ROOT, 'i18n-languages.js')
    try:
        source = open(path, encoding='utf-8').read()
        found = json.loads(re.search(r'\[(.*?)\]', source, re.S).group(1))
    except Exception:
        found = [code for code, _ in build.LANGS]
    known = [code for code, _ in build.LANGS]
    return ['en'] + [code for code in found if code in known and code != 'en']


def has_pack(name, code):
    """True when i18n/pages/<page>.<lang>.json exists, so the page can serve it."""
    if code == 'en':
        return True
    path = os.path.join(build.ROOT, 'i18n', 'pages',
                        '%s.%s.json' % (name[:-5], code))
    return os.path.exists(path)


def languages_for(name):
    """The languages one page can serve, English first."""
    return [code for code in languages() if has_pack(name, code)]


def page_url(name, code):
    path = '/' if name == 'index.html' else '/' + name
    if code == 'en':
        return SITE + path
    separator = '&' if '?' in path else '?'
    return SITE + path + separator + 'lang=' + code


def build_xml():
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'
        ' xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ]
    for name in build.pages():
        lines.append('  <url>')
        lines.append('    <loc>%s</loc>' % page_url(name, 'en'))
        lines.append('    <lastmod>%s</lastmod>'
                     % LASTMOD_BY_PAGE.get(name, LASTMOD))
        for code in languages_for(name):
            lines.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>'
                         % (code, page_url(name, code)))
        lines.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>'
                     % page_url(name, 'en'))
        lines.append('  </url>')
    lines.append('</urlset>')
    return '\r\n'.join(lines) + '\r\n'


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    xml = build_xml()
    path = os.path.join(build.ROOT, 'sitemap.xml')
    check = '--check' in sys.argv[1:]

    if check:
        current = open(path, encoding='utf-8', newline='').read()
        if current != xml:
            print('sitemap.xml is out of date: run python tools/i18n-sitemap.py')
            return 1
        print('sitemap.xml is up to date (%d pages)' % len(build.pages()))
        return 0

    with open(path, 'w', encoding='utf-8', newline='') as handle:
        handle.write(xml)
    alternates = sum(len(languages_for(name)) for name in build.pages())
    print('sitemap.xml written: %d pages, %d hreflang alternates plus x-default'
          % (len(build.pages()), alternates))
    return 0


if __name__ == '__main__':
    sys.exit(main())
