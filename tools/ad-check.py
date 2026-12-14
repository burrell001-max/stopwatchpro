#!/usr/bin/env python3
"""Guard ad placement and ad-slot layout.

Run from the repository root:

    python tools/ad-check.py

The checks, all static so they need no browser:

  - Legal and utility pages carry no ad slot, no `<ins class="adsbygoogle">`
    and no AdSense script tag. Those pages load only the shared consent
    script, and consent.js skips the ad request when a page has no
    configured slot.
  - A public page carries at most one `.ad-slot`, it has a `data-ad-slot`
    attribute, and it sits after `</main>`: the timer card and the
    Start/Stop buttons are drawn inside `<main>`, so a slot can never be
    placed above them.
  - No slot uses position fixed or sticky, and no slot uses min-height:
    both would let a creative move the controls.
  - `nav-menu.css` keeps the slot collapsed while `data-ad-slot` is empty,
    and gives it a fixed 90 px (desktop) / 100 px (phone) height once a real
    unit ID is set.
  - `consent.js` asks for an ad only when a unit is configured.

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

SLOT = re.compile(r'<aside class="ad-slot[^"]*"[^>]*>', re.S)
NEEDS = (
    ('data-ad-slot=', 'has no data-ad-slot attribute'),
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
            continue

        if len(slots) > 1:
            problems.append('%s: %d ad slots; keep one per page' % (name, len(slots)))
        if not slots:
            continue
        slot_pages += 1

        tag = slots[0]
        for needle, reason in NEEDS:
            if needle not in tag:
                problems.append('%s: ad slot %s' % (name, reason))
        if re.search(r'position\s*:\s*(fixed|sticky)', tag):
            problems.append('%s: ad slot is fixed or sticky' % name)
        if 'min-height' in tag:
            problems.append('%s: ad slot sets min-height instead of a fixed height' % name)

        main_end = source.rfind('</main>')
        slot_at = source.index(tag)
        if main_end < 0 or slot_at < main_end:
            problems.append('%s: ad slot is placed above the timer controls (before </main>)' % name)

    css = open(os.path.join(ROOT, 'nav-menu.css'), encoding='utf-8').read()
    base = re.search(r'\.ad-slot\{([^}]*)\}', css)
    if not base:
        problems.append('nav-menu.css: no .ad-slot rule')
    else:
        if 'display:none' not in base.group(1).replace(' ', ''):
            problems.append('nav-menu.css: an empty ad slot is not collapsed')
        if 'min-height' in base.group(1):
            problems.append('nav-menu.css: .ad-slot uses min-height; it can grow and shift the page')

    required = [
        (r'\.ad-slot\[data-ad-slot\]:not\(\[data-ad-slot=""\]\)\s*\{[^}]*display\s*:\s*flex',
         'a configured slot is not shown'),
        (r'\.ad-slot\.leaderboard\s*\{[^}]*height\s*:\s*100px',
         'the phone leaderboard height is not fixed at 100 px'),
        (r'\.ad-slot\.leaderboard\s*\{[^}]*height\s*:\s*90px',
         'the desktop leaderboard height is not fixed at 90 px'),
        (r'\.ad-slot\.rectangle\s*\{[^}]*height\s*:\s*250px',
         'the rectangle height is not fixed at 250 px'),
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
