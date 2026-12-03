#!/usr/bin/env python3
"""Fill the translation cache offline with local Argos models.

The Google endpoints used by i18n-build.py rate-limit this machine, so this
helper translates the missing units with locally installed Argos models and
writes them into the same cache file the builder reads. After it finishes, run

    python tools/i18n-argos.py --cached-only

(or i18n-build.py directly) and every unit is a cache hit, so the packs are
written in one deterministic pass with no network access.

Usage:
    python tools/i18n-prefetch.py de pt it
    python tools/i18n-prefetch.py            # all languages with a model
"""

import concurrent.futures
import importlib.util
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SPEC = importlib.util.spec_from_file_location(
    'i18nbuild', os.path.join(HERE, 'i18n-build.py'))
build = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(build)

SEED_DIR = os.environ.get('I18N_SEED_DIR') or os.path.join(
    os.environ.get('LOCALAPPDATA') or os.path.expanduser('~'), 'Temp', 'sp-i18n')
# One process per language writes its own file, so several can run at once
# without racing on a single cache. The build's cache is read as a seed.
CACHE_OUT = os.environ.get('I18N_CACHE_OUT') or build.CACHE_PATH
WORKERS = int(os.environ.get('I18N_WORKERS', '1'))


def units():
    names = build.pages()
    texts, attrs = set(), set()
    for name in names:
        source = open(os.path.join(ROOT, name), encoding='utf-8', errors='replace').read()
        for _, english in build.page_sections(source):
            build.collect(english, texts, attrs)
        for value in build.page_meta(source).values():
            key = build.norm(value)
            if build.ok_unit(key):
                texts.add(key)
        for value in build.page_ld(source):
            texts.add(value)
    app_source = open(os.path.join(ROOT, 'app.js'), encoding='utf-8', errors='replace').read()
    for _, value in build.appjs_dicts(app_source).get('en', []):
        key = build.norm(value)
        if build.ok_unit(key):
            texts.add(key)
    texts.add('Language')
    return sorted(texts | attrs)


def seed_cache(lang, cache):
    path = os.path.join(SEED_DIR, 'cache-%s.json' % lang)
    if os.path.exists(path):
        try:
            data = json.load(open(path, encoding='utf-8'))
        except Exception:
            data = {}
        added = 0
        for key, value in data.items():
            if key not in cache:
                cache[key] = value
                added += 1
        print('[%s] seeded %d cached strings from %s' % (lang, added, os.path.basename(path)),
              flush=True)


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    from argostranslate import translate as argos

    # One thread per process: several languages run side by side, and letting
    # each model claim every core makes the whole set slower, not faster.
    try:
        import argostranslate.settings as settings
        settings.intra_threads = int(os.environ.get('I18N_THREADS', '1'))
        settings.inter_threads = 1
    except Exception:
        pass

    wanted = [code for code in sys.argv[1:] if len(code) == 2]
    languages = {item.code: item for item in argos.get_installed_languages()}
    if 'en' not in languages:
        raise SystemExit('English package is not installed')

    cache = {}
    for path in {build.CACHE_PATH, CACHE_OUT}:
        if not os.path.exists(path):
            continue
        try:
            cache.update(json.load(open(path, encoding='utf-8')))
        except Exception:
            pass

    all_units = units()
    print('units: %d | cache: %d | seed dir: %s' % (len(all_units), len(cache), SEED_DIR),
          flush=True)
    for lang in wanted or sorted(languages):
        if lang == 'en':
            continue
        if lang not in languages:
            print('[%s] no Argos model installed' % lang, flush=True)
            continue
        seed_cache(lang, cache)
        model = languages['en'].get_translation(languages[lang])
        missing = [unit for unit in all_units if build.cache_key(lang, unit) not in cache]
        print('[%s] to translate: %d' % (lang, len(missing)), flush=True)
        if not missing:
            continue

        def work(unit):
            guarded = build.protect_brand(unit)
            try:
                value = model.translate(guarded)
            except Exception:
                return unit, None
            return unit, build.norm(build.unprotect_brand(value)) if value else None

        started = time.time()
        done = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
            for unit, value in pool.map(work, missing, chunksize=4):
                if value:
                    cache[build.cache_key(lang, unit)] = value
                done += 1
                if done % 20 == 0:
                    json.dump(cache, open(CACHE_OUT, 'w', encoding='utf-8'))
                    rate = done / max(0.1, time.time() - started)
                    print('  [%s] %d/%d (%.1f units/s)'
                          % (lang, done, len(missing), rate), flush=True)
        json.dump(cache, open(CACHE_OUT, 'w', encoding='utf-8'))
        filled = sum(1 for unit in all_units if build.cache_key(lang, unit) in cache)
        print('[%s] %d/%d units available' % (lang, filled, len(all_units)), flush=True)

    json.dump(cache, open(CACHE_OUT, 'w', encoding='utf-8'))
    print('cache saved to %s: %d entries' % (CACHE_OUT, len(cache)), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
