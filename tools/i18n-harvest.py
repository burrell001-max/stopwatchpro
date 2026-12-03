#!/usr/bin/env python3
"""Recover translations from existing page packs into the build cache.

When the cache is lost but the packs survive, the translated HTML already
contains every string the builder needs. This walks each pack, aligns its text
runs with the English page, and stores the pairs in the cache the builder
reads, so a rebuild reuses that translation instead of translating again.

Run before a rebuild overwrites the packs:

    python tools/i18n-harvest.py es fr
"""

import importlib.util
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SPEC = importlib.util.spec_from_file_location(
    'i18nbuild', os.path.join(HERE, 'i18n-build.py'))
build = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(build)


def runs_of(fragment):
    out = []
    for run in build.split_runs(build.pieces_of(fragment)):
        unit, tags, letters = build.unit_of(run)
        out.append((build.norm(unit), letters, len(tags)))
    return out


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    langs = [code for code in sys.argv[1:] if len(code) == 2] or ['es', 'fr']
    cache = {}
    if os.path.exists(build.CACHE_PATH):
        try:
            cache = json.load(open(build.CACHE_PATH, encoding='utf-8'))
        except Exception:
            cache = {}

    for lang in langs:
        pairs = 0
        mismatched = 0
        missing = 0
        for name in build.pages():
            path = os.path.join(ROOT, 'i18n', 'pages',
                                '%s.%s.json' % (name[:-5], lang))
            if not os.path.exists(path):
                missing += 1
                continue
            try:
                pack = json.load(open(path, encoding='utf-8'))
            except Exception:
                continue
            source = open(os.path.join(ROOT, name), encoding='utf-8', errors='replace').read()
            english = {sel: html for sel, html in build.page_sections(source)}
            for section in pack.get('sections', []):
                sel = section.get('sel')
                if sel not in english:
                    continue
                src_runs = runs_of(english[sel])
                dst_runs = runs_of(section.get('html', ''))
                if len(src_runs) != len(dst_runs):
                    mismatched += 1
                    continue
                for (unit, letters, tokens), (value, _, out_tokens) in zip(src_runs, dst_runs):
                    if not letters or tokens != out_tokens:
                        continue
                    if not build.ok_unit(build.norm(build.TOKEN_ANY.sub(' ', unit))):
                        continue
                    if not value or value == unit:
                        continue
                    cache[build.cache_key(lang, unit)] = value
                    pairs += 1
        print('[%s] harvested %d strings (%d packs missing, %d sections misaligned)'
              % (lang, pairs, missing, mismatched), flush=True)

    json.dump(cache, open(build.CACHE_PATH, 'w', encoding='utf-8'))
    print('cache saved: %d entries' % len(cache), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
