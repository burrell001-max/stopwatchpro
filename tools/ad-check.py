#!/usr/bin/env python3
"""Guard that the site carries no third-party ad code.

Run from the repository root:

    python tools/ad-check.py

Checks, all static:
  - No HTML page carries Adsterra, bicea.org, 3nbf4, atOptions, an
    `ADVERTISEMENT` ad slot or any other third-party ad markup.
  - The push-ad service worker `sw.js` is gone.
  - `consent.js` keeps the AdSense unit guard and unregisters the old
    `/sw.js` push worker for returning visitors.

Exit status is non-zero when any check fails.
"""

import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SKIP = {'googled689e5fb78af45db.html'}
BAD_TERMS = (
    'atOptions', 'bicea.org', '3nbf4', 'monetag', 'adsterra',
    'importScripts', 'ad-slot', 'ad-slot-label', 'ad-box',
    '>ADVERTISEMENT<', 'aria-label="Advertisement"',
)


def main():
    problems = []
    pages = sorted(f for f in glob.glob(os.path.join(ROOT, '*.html'))
                   if os.path.basename(f) not in SKIP)
    for path in pages:
        name = os.path.basename(path)
        source = open(path, encoding='utf-8', errors='replace').read()
        for term in BAD_TERMS:
            if term.lower() in source.lower():
                problems.append('%s: contains %s' % (name, term))

    if os.path.exists(os.path.join(ROOT, 'sw.js')):
        problems.append('sw.js: push ad service worker still present')

    consent = open(os.path.join(ROOT, 'consent.js'), encoding='utf-8').read()
    if 'hasConfiguredSlot' not in consent:
        problems.append('consent.js: no guard on the configured unit ID')
    if "path === '/sw.js'" not in consent:
        problems.append('consent.js: no /sw.js unregister snippet')
    if 'ca-pub-5783852883880667' not in consent:
        problems.append('consent.js: AdSense publisher ID missing')

    print('pages checked: %d | problems: %d' % (len(pages), len(problems)))
    for problem in problems:
        print('  ' + problem)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
