#!/usr/bin/env python3
"""Wire the language layer into every page (idempotent).

Adds, once per page:
    <script src="i18n-chrome.js"></script>
    <script src="site-i18n.js"></script>

They are placed just before app.js on the timer pages (so app.js reads the saved
language) and just before </body> on the static pages. Timer pages keep app.js
exactly where it was; nothing else in the page is touched.

Run from the repository root:

    python tools/i18n-wire.py
"""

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

VERSION = '20261203'
SNIPPET = ('<script src="i18n-languages.js?v=%s"></script>\r\n'
           '<script src="i18n-chrome.js?v=%s"></script>\r\n'
           '<script src="site-i18n.js?v=%s"></script>\r\n') % (VERSION, VERSION, VERSION)


def main():
    changed = []
    skipped = []
    for name in sorted(f for f in os.listdir(ROOT) if f.endswith('.html')):
        if name in SKIP_PAGES:
            continue
        path = os.path.join(ROOT, name)
        source = open(path, encoding='utf-8', errors='replace').read()
        if 'site-i18n.js' in source:
            updated = source
            if 'i18n-languages.js' not in updated:
                updated = updated.replace('<script src="i18n-chrome.js"></script>',
                                          '<script src="i18n-languages.js"></script>\r\n'
                                          '<script src="i18n-chrome.js"></script>', 1)
            for plain in ('i18n-languages.js', 'i18n-chrome.js', 'site-i18n.js'):
                updated = re.sub(r'<script src="%s(?:\?v=[0-9]+)?"></script>' % re.escape(plain),
                                 '<script src="%s?v=%s"></script>' % (plain, VERSION), updated)
            if updated != source:
                with open(path, 'w', encoding='utf-8', newline='') as handle:
                    handle.write(updated)
                changed.append(name + ' (versioned scripts)')
                continue
            skipped.append(name)
            continue
        if '<script src="app.js"></script>' in source:
            updated = source.replace('<script src="app.js"></script>',
                                     SNIPPET + '<script src="app.js"></script>', 1)
        else:
            updated = source.replace('</body>', SNIPPET + '</body>', 1)
        if updated == source:
            print('WARNING: no insertion point in', name)
            continue
        with open(path, 'w', encoding='utf-8', newline='') as handle:
            handle.write(updated)
        changed.append(name)
    print('wired: %d pages' % len(changed))
    print('already wired: %d' % len(skipped))
    for name in changed:
        print('  ', name)
    return 0


if __name__ == '__main__':
    sys.exit(main())
