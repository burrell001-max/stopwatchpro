#!/usr/bin/env python3
"""Translate the missing units offline, in batches, with the Argos models.

argostranslate translates one sentence at a time and re-runs sentence
boundary detection for every call, which is far too slow for a whole site.
This uses the same installed models directly: the sentencepiece tokenizer and
the CTranslate2 translator they ship with, applied to a batch of strings at
once. Results land in the shared cache the builder reads.

    python tools/i18n-argos-batch.py de pt it
    python tools/i18n-argos-batch.py            # every installed language

Requires the venv that has argostranslate and ctranslate2 installed.
"""

import importlib.util
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = importlib.util.spec_from_file_location(
    'prefetch', os.path.join(HERE, 'i18n-prefetch.py'))
prefetch = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(prefetch)
build = prefetch.build

BATCH = int(os.environ.get('I18N_BATCH', '64'))
THREADS = int(os.environ.get('I18N_THREADS', '6'))


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    import ctranslate2
    from argostranslate import translate as argos
    import argostranslate.settings as settings

    wanted = [code for code in sys.argv[1:] if len(code) == 2]
    languages = {item.code: item for item in argos.get_installed_languages()}
    if 'en' not in languages:
        raise SystemExit('English package is not installed')

    cache = {}
    if os.path.exists(build.CACHE_PATH):
        try:
            cache = json.load(open(build.CACHE_PATH, encoding='utf-8'))
        except Exception:
            cache = {}

    all_units = prefetch.units()
    print('units: %d | cache: %d' % (len(all_units), len(cache)), flush=True)

    for lang in wanted or sorted(languages):
        if lang == 'en' or lang not in languages:
            continue
        prefetch.seed_cache(lang, cache)
        out_path = os.path.join(prefetch.SEED_DIR, 'out-%s.json' % lang)
        if os.path.exists(out_path):
            try:
                cache.update(json.load(open(out_path, encoding='utf-8')))
            except Exception:
                pass

        missing = [unit for unit in all_units if build.cache_key(lang, unit) not in cache]
        print('[%s] to translate: %d' % (lang, len(missing)), flush=True)
        if not missing:
            continue

        translation = languages['en'].get_translation(languages[lang])
        if translation is None:
            print('[%s] no model' % lang, flush=True)
            continue
        # get_translation() wraps the package translation in a cache layer.
        while not hasattr(translation, 'pkg') and getattr(translation, 'underlying', None):
            translation = translation.underlying
        model_path = str(translation.pkg.package_path / 'model')
        tokenizer = translation.pkg.tokenizer
        translator = ctranslate2.Translator(
            model_path, device='cpu', inter_threads=1, intra_threads=THREADS,
            compute_type=settings.compute_type)

        started = time.time()
        done = 0
        for start in range(0, len(missing), BATCH):
            chunk = missing[start:start + BATCH]
            tokens = [tokenizer.encode(build.protect_brand(unit)) for unit in chunk]
            try:
                results = translator.translate_batch(
                    tokens, replace_unknowns=True, beam_size=1, num_hypotheses=1,
                    length_penalty=0.2, max_batch_size=BATCH, batch_type='examples')
            except Exception as error:
                print('  [%s] batch failed: %s' % (lang, error), flush=True)
                continue
            for unit, result in zip(chunk, results):
                text = tokenizer.decode(result.hypotheses[0])
                text = build.norm(build.unprotect_brand(text)) if text else ''
                if text:
                    cache[build.cache_key(lang, unit)] = text
            done += len(chunk)
            json.dump(cache, open(build.CACHE_PATH, 'w', encoding='utf-8'))
            rate = done / max(0.1, time.time() - started)
            print('  [%s] %d/%d (%.1f units/s)' % (lang, done, len(missing), rate), flush=True)
        del translator

    json.dump(cache, open(build.CACHE_PATH, 'w', encoding='utf-8'))
    print('cache saved: %d entries' % len(cache), flush=True)
    return 0


if __name__ == '__main__':
    sys.exit(main())
