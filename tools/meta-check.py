#!/usr/bin/env python3
"""Audit meta descriptions on every public page.

Run from the repository root:

    python tools/meta-check.py

Checks every root-level HTML page (the Google site-verification file is not a
public page and is skipped):

  - a <meta name="description"> is present;
  - its length is between 120 and 160 characters;
  - no two pages share the same description;
  - when og:description or twitter:description is present, it matches the
    meta description.

Exit status is non-zero when any check fails.
"""

import glob
import html
import os
import re
import sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SKIP = {'googled689e5fb78af45db.html'}
MIN_LEN = 120
MAX_LEN = 160

DESC_RE = re.compile(
    r'<meta\s+name="description"\s+content="([^"]*)"', re.I)
OG_RE = re.compile(
    r'<meta\s+property="og:description"\s+content="([^"]*)"', re.I)
TW_RE = re.compile(
    r'<meta\s+name="twitter:description"\s+content="([^"]*)"', re.I)


def pages():
    return sorted(
        os.path.basename(path)
        for path in glob.glob(os.path.join(ROOT, '*.html'))
        if os.path.basename(path) not in SKIP)


def meta_value(source, pattern):
    match = pattern.search(source)
    return html.unescape(match.group(1)).strip() if match else None


def audit():
    missing, short, long_, mismatch = [], [], [], []
    descriptions = []
    groups = defaultdict(list)

    for name in pages():
        source = open(os.path.join(ROOT, name), encoding='utf-8',
                      errors='replace').read()
        desc = meta_value(source, DESC_RE)
        if not desc:
            missing.append(name)
            continue
        descriptions.append((name, desc))
        if len(desc) < MIN_LEN:
            short.append((name, len(desc)))
        elif len(desc) > MAX_LEN:
            long_.append((name, len(desc)))
        groups[desc].append(name)

        for label, pattern in (('og:description', OG_RE),
                               ('twitter:description', TW_RE)):
            value = meta_value(source, pattern)
            if value is not None and value != desc:
                mismatch.append((name, label, len(value)))

    duplicates = {d: names for d, names in groups.items() if len(names) > 1}
    return missing, short, long_, duplicates, mismatch, descriptions


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    missing, short, long_, duplicates, mismatch, descriptions = audit()

    print('pages checked: %d' % len(pages()))
    print('missing description: %d' % len(missing))
    for name in missing:
        print('  missing: %s' % name)
    print('under %d characters: %d' % (MIN_LEN, len(short)))
    for name, length in short:
        print('  short (%d): %s' % (length, name))
    print('over %d characters: %d' % (MAX_LEN, len(long_)))
    for name, length in long_:
        print('  long (%d): %s' % (length, name))
    print('duplicated descriptions: %d group(s)' % len(duplicates))
    for desc, names in duplicates.items():
        print('  duplicate (%d chars): %s' % (len(desc), ', '.join(names)))
    print('social description mismatches: %d' % len(mismatch))
    for name, label, length in mismatch:
        print('  %s: %s differs (%d chars)' % (name, label, length))

    lengths = [len(d) for _, d in descriptions]
    if lengths:
        print('length range: %d to %d' % (min(lengths), max(lengths)))
    print('listed descriptions:')
    for name, desc in descriptions:
        print('  %3d  %-45s %s' % (len(desc), name, desc))

    failed = missing or short or long_ or duplicates or mismatch
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
