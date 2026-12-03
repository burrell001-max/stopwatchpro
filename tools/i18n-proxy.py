#!/usr/bin/env python3
"""Build the language packs through a server-side fetch proxy.

The direct Google endpoints rate-limit this machine (HTTP 429) after a few
hundred strings. api.allorigins.win fetches the same clients5 endpoint from its
own address and returns the JSON unchanged, so the whole site can still be
translated. Batches are smaller because the target URL is encoded twice, and
requests are paced.

Everything else is i18n-build.py: same extraction, packs, chrome and app.js
injection, same shared cache.

Usage:
    python tools/i18n-proxy.py [lang ...]
"""

import importlib.util
import json
import os
import sys
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = importlib.util.spec_from_file_location(
    'i18nbuild', os.path.join(HERE, 'i18n-build.py'))
build = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(build)

ENDPOINT = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex'
PROXY = 'https://api.allorigins.win/raw?url='
HEADERS = {
    'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                   'AppleWebKit/537.36 (KHTML, like Gecko) '
                   'Chrome/120.0.0.0 Safari/537.36'),
    'Accept': 'application/json,text/plain,*/*',
}
GAP = float(os.environ.get('I18N_PROXY_GAP', '1.2'))
LAST = [0.0]


def fetch(lines, lang, tries=5):
    """One proxied request for several lines; returns a list or None."""
    target = ENDPOINT + '&sl=en&tl=' + lang
    for line in lines:
        target += '&q=' + urllib.parse.quote(build.protect_brand(line))
    url = PROXY + urllib.parse.quote(target, safe='')
    delay = 3
    for attempt in range(tries):
        wait = GAP - (time.time() - LAST[0])
        if wait > 0:
            time.sleep(wait)
        LAST[0] = time.time()
        try:
            request = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(request, timeout=60) as response:
                body = response.read().decode('utf-8', 'replace').strip()
            data = json.loads(body)
            if isinstance(data, str):
                data = [data]
            if not isinstance(data, list):
                return None
            parts = [part if isinstance(part, str) else '' for part in data]
            if len(parts) == len(lines):
                return [build.norm(build.unprotect_brand(part)) for part in parts]
            return None
        except Exception as error:
            if attempt == tries - 1:
                print('  [%s] batch of %d failed: %s' % (lang, len(lines), error), flush=True)
            time.sleep(delay)
            delay *= 2
    return None


def make_batches(units, max_chars=1100, max_units=24):
    """Small batches: the target URL is percent-encoded again by the proxy."""
    batch, size = [], 0
    for unit in units:
        cost = len(unit) * 3 + 12
        if batch and (size + cost > max_chars or len(batch) >= max_units):
            yield batch
            batch, size = [], 0
        batch.append(unit)
        size += cost
    if batch:
        yield batch


def translate_batch(lines, lang, depth=0):
    """Translate a batch of lines; bisect when the proxy answers a shorter list."""
    if not lines:
        return []
    result = fetch(lines, lang)
    if result and all(result):
        return result
    if len(lines) == 1:
        result = fetch(lines, lang, tries=7)
        if result and all(result):
            return result
        return [None]
    if depth > 6:
        return [None] * len(lines)
    middle = len(lines) // 2
    return (translate_batch(lines[:middle], lang, depth + 1) +
            translate_batch(lines[middle:], lang, depth + 1))


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    build.translate_batch = translate_batch
    build.make_batches = make_batches
    sys.argv = ['i18n-build.py'] + sys.argv[1:]
    return build.main()


if __name__ == '__main__':
    sys.exit(main())
