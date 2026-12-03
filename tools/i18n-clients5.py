"""Translate the site with the unthrottled Google clients5 endpoint.

The endpoint in i18n-build.py (translate.googleapis.com) rate-limits this IP
with HTTP 429 after a few hundred units. The Chrome dictionary endpoint
(clients5.google.com/translate_a/t?client=dict-chrome-ex) accepts the same
translation job, answers one string per repeated ?q= parameter, and does not
throttle, so the whole site can be built in one pass.

Everything else is i18n-build.py: same extraction, same packs, same chrome and
app.js injection. Results still land in the shared cache, so a re-run only
translates new or changed strings.

Usage:
    python tools/i18n-clients5.py [lang ...]
"""

import importlib.util
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
SPEC = importlib.util.spec_from_file_location(
    'i18nbuild', os.path.join(HERE, 'i18n-build.py'))
build = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(build)

ENDPOINT = 'https://clients5.google.com/translate_a/t?client=dict-chrome-ex'
HEADERS = {
    'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                   'AppleWebKit/537.36 (KHTML, like Gecko) '
                   'Chrome/120.0.0.0 Safari/537.36'),
    'Accept': 'application/json',
    'Accept-Language': 'en-US,en;q=0.9',
}


LAST_REQUEST = [0.0]
MIN_GAP = 1.6  # seconds between requests, so the endpoint does not throttle


def fetch(lines, lang, tries=6):
    """One request for several lines; returns a list or None."""
    url = ENDPOINT + '&sl=en&tl=' + lang
    for line in lines:
        url += '&q=' + urllib.parse.quote(build.protect_brand(line))
    delay = 4
    for attempt in range(tries):
        wait = MIN_GAP - (time.time() - LAST_REQUEST[0])
        if wait > 0:
            time.sleep(wait)
        LAST_REQUEST[0] = time.time()
        try:
            request = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(request, timeout=45) as response:
                data = json.loads(response.read().decode('utf-8'))
            if isinstance(data, str):
                data = [data]
            if not isinstance(data, list):
                return None
            parts = [part if isinstance(part, str) else '' for part in data]
            if len(parts) == len(lines):
                return [build.norm(build.unprotect_brand(part)) for part in parts]
            return None
        except urllib.error.HTTPError as error:
            if error.code == 429:
                pause = min(60 * (attempt + 1), 300)
                print('  [%s] throttled, waiting %ds (try %d/%d)'
                      % (lang, pause, attempt + 1, tries), flush=True)
                time.sleep(pause)
                continue
            time.sleep(delay)
            delay *= 2
        except Exception as error:
            if attempt == tries - 1:
                print('  [%s] batch of %d failed: %s'
                      % (lang, len(lines), error), flush=True)
            time.sleep(delay)
            delay *= 2
    return None


def make_batches(units, max_chars=4200, max_units=70):
    """Bigger batches than the builder's: the endpoint takes ~8k-char URLs."""
    batch, size = [], 0
    for unit in units:
        cost = len(unit) * 3 + 12  # percent-encoded size plus '&q='
        if batch and (size + cost > max_chars or len(batch) >= max_units):
            yield batch
            batch, size = [], 0
        batch.append(unit)
        size += cost
    if batch:
        yield batch


def translate_batch(lines, lang, depth=0):
    """Translate newline-aligned units; bisect until a batch answers."""
    if not lines:
        return []
    if sum(len(line) * 3 + 12 for line in lines) > 7000 and len(lines) > 1:
        middle = len(lines) // 2
        return (translate_batch(lines[:middle], lang, depth + 1) +
                translate_batch(lines[middle:], lang, depth + 1))
    result = fetch(lines, lang)
    if result and all(result):
        return result
    if len(lines) == 1:
        # One stubborn line: try once more alone, then leave it for a re-run.
        result = fetch(lines, lang, tries=6)
        if result and all(result):
            return result
        return [None]
    if depth > 6:
        return [None] * len(lines)
    middle = len(lines) // 2
    return (translate_batch(lines[:middle], lang, depth + 1) +
            translate_batch(lines[middle:], lang, depth + 1))


def main():
    build.translate_batch = translate_batch
    build.make_batches = make_batches
    sys.argv = ['i18n-build.py'] + sys.argv[1:]
    return build.main()


if __name__ == '__main__':
    sys.exit(main())
