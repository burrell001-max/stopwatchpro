#!/usr/bin/env python3
"""Write sitemap.xml: one <url> per public page, no language variants.

site-i18n.js translates a page in the browser and keeps one canonical URL per
page, with no <link rel="alternate" hreflang> tags. This script writes the
sitemap to match that: a plain <urlset> with a <loc> and a <lastmod> per page.
An <xhtml:link rel="alternate"> per language would advertise the ?lang= views
as separate documents, against the canonical URL the page declares.

<lastmod> is the date of the last commit that touched the page, so it needs a
git checkout and a committed page.

    python tools/i18n-sitemap.py          # write sitemap.xml
    python tools/i18n-sitemap.py --check  # fail when it is out of date
"""

import importlib.util
import os
import subprocess
import sys
from datetime import date

TOOLS = os.path.dirname(os.path.abspath(__file__))

spec = importlib.util.spec_from_file_location(
    'i18n_build', os.path.join(TOOLS, 'i18n-build.py'))
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)

SITE = 'https://stopwatchpro.xyz'
PATH = os.path.join(build.ROOT, 'sitemap.xml')


def lastmod(name):
    """The date of the last commit that touched the page, or today if new."""
    done = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', name],
                          cwd=build.ROOT, capture_output=True, text=True)
    if done.returncode != 0:
        sys.exit('git log failed for %s: %s' % (name, done.stderr.strip()))
    return done.stdout.strip() or date.today().isoformat()


def page_url(name):
    return SITE + ('/' if name == 'index.html' else '/' + name)


def build_xml():
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for name in build.pages():
        lines.append('  <url>')
        lines.append('    <loc>%s</loc>' % page_url(name))
        lines.append('    <lastmod>%s</lastmod>' % lastmod(name))
        lines.append('  </url>')
    lines.append('</urlset>')
    return '\n'.join(lines) + '\n'


def main():
    xml = build_xml()
    check = '--check' in sys.argv[1:]

    if check:
        try:
            current = open(PATH, encoding='utf-8', newline='').read()
        except FileNotFoundError:
            current = ''
        # Compare on content: a CRLF checkout is not a change to the sitemap.
        if current.replace('\r\n', '\n') != xml:
            print('sitemap.xml is out of date: run python tools/i18n-sitemap.py')
            return 1
        print('sitemap.xml is up to date (%d pages)' % len(build.pages()))
        return 0

    with open(PATH, 'w', encoding='utf-8', newline='') as handle:
        handle.write(xml)
    print('sitemap.xml written: %d pages, no hreflang alternates'
          % len(build.pages()))
    return 0


if __name__ == '__main__':
    sys.exit(main())
