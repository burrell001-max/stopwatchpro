#!/usr/bin/env python3
"""Guard ad placement and ad-slot layout.

Run from the repository root:

    python tools/ad-check.py

The checks, all static so they need no browser:

  - Legal and utility pages carry no ad slot, no `<ins class="adsbygoogle">`,
    no AdSense script tag and no Adsterra banner script.
  - A public page carries at most one `.ad-slot`, it sits after `</main>`,
    it has the `ADVERTISEMENT` label above the ad box, and it holds the
    Adsterra 300x250 banner script with key 43416dcff768bd3262eca8250d5020ee.
  - No slot uses position fixed or sticky.
  - `nav-menu.css` shows the slot centered with a 20-24 px top/bottom
    margin, no dashed placeholder border and no background box, and keeps
    the ad box at 300x250.
  - `consent.js` asks for an AdSense unit only when a unit is configured.

Exit status is non-zero when any check fails.
"""

import glob
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Pages that must stay free of advertising: legal, trust and reference pages.
AD_FREE = {
    'about.html', 'contact.html', 'privacy.html', 'terms.html',
    'faq.html', 'how-to-use.html', 'author.html', 'editorial-standards.html',
}
SKIP = {'googled689e5fb78af45db.html'}

AD_KEY = '43416dcff768bd3262eca8250d5020ee'
AD_SRC = 'https://bicea.org/22/' + AD_KEY
SLOT = re.compile(r'<aside class="ad-slot[^"]*"[^>]*>', re.S)
LABEL = '<div class="ad-slot-label">ADVERTISEMENT</div>'
SCRIPT = (
    "<script>\n"
    "  atOptions = {\n"
    "    'key' : '%s',\n"
    "    'format' : 'iframe',\n"
    "    'height' : 250,\n"
    "    'width' : 300,\n"
    "    'params' : {}\n"
    "  };\n"
    "</script>\n"
    '<script data-cfasync="false" src="%s"></script>' % (AD_KEY, AD_SRC)
)


def main():
    problems = []
    pages = sorted(f for f in glob.glob(os.path.join(ROOT, '*.html'))
                   if os.path.basename(f) not in SKIP)
    slot_pages = 0

    for path in pages:
        name = os.path.basename(path)
        source = open(path, encoding='utf-8', errors='replace').read()
        slots = SLOT.findall(source)

        if 'pagead2.googlesyndication.com' in source or '<ins' in source:
            problems.append('%s: loads AdSense markup directly instead of consent.js' % name)

        if name in AD_FREE:
            if slots:
                problems.append('%s: legal or utility page carries an ad slot' % name)
            if '.ad-slot' in source:
                problems.append('%s: legal or utility page still references .ad-slot' % name)
            if 'bicea.org' in source or AD_KEY in source:
                problems.append('%s: ad-free page carries the Adsterra script' % name)
            continue

        if len(slots) > 1:
            problems.append('%s: %d ad slots; keep one per page' % (name, len(slots)))
        if not slots:
            continue
        slot_pages += 1

        tag = slots[0]
        if 'aria-label="Advertisement"' not in tag:
            problems.append('%s: ad slot has no Advertisement aria-label' % name)
        if re.search(r'position\s*:\s*(fixed|sticky)', tag):
            problems.append('%s: ad slot is fixed or sticky' % name)
        if 'min-height' in tag:
            problems.append('%s: ad slot sets min-height inline instead of in the shared CSS' % name)

        main_end = source.rfind('</main>')
        if main_end < 0 or source.index(tag) < main_end:
            problems.append('%s: ad slot is placed above the timer controls (before </main>)' % name)

        slot_end = source.find('</aside>', source.index(tag))
        block = source[source.index(tag):slot_end + len('</aside>')] if slot_end > 0 else tag
        if LABEL not in block:
            problems.append('%s: ad slot has no visible ADVERTISEMENT label' % name)
        if '<div class="ad-box">' not in block:
            problems.append('%s: ad slot has no .ad-box around the ad script' % name)
        if SCRIPT not in block:
            problems.append('%s: ad slot does not hold the exact Adsterra 300x250 script' % name)

    css = open(os.path.join(ROOT, 'nav-menu.css'), encoding='utf-8').read()
    base = re.search(r'\.ad-slot\{([^}]*)\}', css)
    if not base:
        problems.append('nav-menu.css: no .ad-slot rule')
    else:
        rule = base.group(1).replace(' ', '')
        if 'display:none' in rule:
            problems.append('nav-menu.css: .ad-slot is hidden before the ad loads')
        if 'dashed' in rule:
            problems.append('nav-menu.css: .ad-slot still has a dashed placeholder border')
        if 'background:transparent' not in rule:
            problems.append('nav-menu.css: .ad-slot has a visible placeholder background')
        if not re.search(r'margin:(2[0-4])pxauto', rule):
            problems.append('nav-menu.css: .ad-slot needs a centered top/bottom margin of 20-24 px')
        if 'align-items:center' not in rule or 'justify-content:center' not in rule:
            problems.append('nav-menu.css: .ad-slot is not centered')

    required = [
        (r'\.ad-slot-label\{[^}]*text-transform\s*:\s*uppercase',
         'the ADVERTISEMENT label is not styled above the ad box'),
        (r'\.ad-slot\s+\.ad-box\{[^}]*width\s*:\s*300px',
         'the ad box is not 300 px wide'),
        (r'\.ad-slot\s+\.ad-box\{[^}]*min-height\s*:\s*250px',
         'the ad box does not reserve 250 px'),
    ]
    for pattern, reason in required:
        if not re.search(pattern, css):
            problems.append('nav-menu.css: %s' % reason)

    consent = open(os.path.join(ROOT, 'consent.js'), encoding='utf-8').read()
    if 'hasConfiguredSlot' not in consent:
        problems.append('consent.js: no guard on the configured unit ID')
    if not re.search(r'if \(ads && hasConfiguredSlot\(\)\)\s*loadAds\(\)', consent):
        problems.append('consent.js: AdSense can load without a configured unit')

    print('pages checked: %d | pages with a slot: %d | ad-free pages: %d | problems: %d'
          % (len(pages), slot_pages, len(AD_FREE), len(problems)))
    for problem in problems:
        print('  ' + problem)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
