"""Translate the site with Bing's own web translator (no API key).

Google's translate_a endpoints throttle this IP with HTTP 429 for long
stretches, and the offline Argos models are too weak for Japanese, Korean and
Arabic. The Bing translator page evaluates translations through
ttranslatev3, which only needs the page's IG, IID and abuse-prevention token
plus the page cookie, so this wrapper fills any unit the shared cache is still
missing with Bing's output.

Everything else is i18n-build.py: same extraction, same packs, same chrome and
app.js injection. Units already translated by Google come from the cache, so
only the gaps are requested.

Usage:
    python tools/i18n-bing.py [lang ...]
"""

import http.cookiejar
import importlib.util
import json
import os
import re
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

PAGE = 'https://www.bing.com/translator'
UA = {
    'User-Agent': ('Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                   'AppleWebKit/537.36 (KHTML, like Gecko) '
                   'Chrome/120.0.0.0 Safari/537.36'),
    'Accept-Language': 'en-US,en;q=0.9',
}
TOKEN_TTL = 20 * 60  # the page token is good for about an hour
MIN_GAP = 0.25


class Session(object):
    """One Bing translator page session: cookies, IG/IID and token."""

    def __init__(self):
        self.opener = None
        self.url = None
        self.token = None
        self.key = None
        self.born = 0.0
        self.last = 0.0

    def refresh(self):
        jar = http.cookiejar.CookieJar()
        opener = urllib.request.build_opener(
            urllib.request.HTTPCookieProcessor(jar))
        request = urllib.request.Request(PAGE, headers=UA)
        page = opener.open(request, timeout=30).read().decode('utf-8', 'replace')
        ig = re.search(r'IG:"([^"]+)"', page).group(1)
        iid = re.search(r'data-iid="([^"]+)"', page).group(1)
        parts = [piece.strip().strip('"') for piece in
                 re.search(r'params_AbusePreventionHelper\s*=\s*\[([^\]]+)\]',
                           page).group(1).split(',')]
        self.opener = opener
        self.url = ('https://www.bing.com/ttranslatev3?isVertical=1&IG=%s&IID=%s'
                    % (ig, iid))
        self.key = parts[0]
        self.token = parts[1]
        self.born = time.time()
        print('  [bing] new page session', flush=True)

    def call(self, text, lang, retry=True):
        if self.opener is None or time.time() - self.born > TOKEN_TTL:
            self.refresh()
        wait = MIN_GAP - (time.time() - self.last)
        if wait > 0:
            time.sleep(wait)
        self.last = time.time()
        body = urllib.parse.urlencode({
            'fromLang': 'en', 'to': lang, 'text': text,
            'token': self.token, 'key': self.key,
        }).encode()
        headers = dict(UA)
        headers.update({
            'Content-Type': 'application/x-www-form-urlencoded',
            'Referer': PAGE,
            'Origin': 'https://www.bing.com',
        })
        request = urllib.request.Request(self.url, data=body, headers=headers)
        try:
            payload = json.loads(self.opener.open(request, timeout=45)
                                 .read().decode('utf-8', 'replace'))
        except urllib.error.HTTPError as error:
            if error.code in (401, 403, 429) and retry:
                time.sleep(5)
                self.refresh()
                return self.call(text, lang, retry=False)
            raise
        if not isinstance(payload, list) or not payload:
            if retry and isinstance(payload, dict) and payload.get('statusCode') in (401, 403):
                time.sleep(2)
                self.refresh()
                return self.call(text, lang, retry=False)
            raise ValueError('unexpected payload: %r' % (payload,))
        return payload[0]['translations'][0]['text']


SESSION = Session()


def cost(text):
    """The endpoint's ceiling is about a thousand *bytes*, not characters."""
    return len(text.encode('utf-8')) + 1


def make_batches(units, max_bytes=900, max_units=40):
    """Keep every request under the endpoint's byte ceiling."""
    batch, size = [], 0
    for unit in units:
        if batch and (size + cost(unit) > max_bytes or len(batch) >= max_units):
            yield batch
            batch, size = [], 0
        batch.append(unit)
        size += cost(unit)
    if batch:
        yield batch


SEPARATORS = (r'\n\s*\n', r'\s*\|\|\|\s*', r'\s*\n\s*')


def split_parts(text, expected):
    """Recover one translated chunk per input line.

    A single newline survives Japanese and Korean but Arabic merges the lines,
    so a blank line is the default separator and the alternatives are only
    tried when the count does not line up.
    """
    for pattern in SEPARATORS:
        parts = [piece.strip() for piece in re.split(pattern, text)]
        if len(parts) == expected and all(parts):
            return parts
    return None


def translate_batch(lines, lang, depth=0):
    """Translate a block of lines, keeping one chunk per input line."""
    if not lines:
        return []
    total = sum(cost(line) for line in lines)
    if total > 900 and len(lines) > 1:
        middle = len(lines) // 2
        return (translate_batch(lines[:middle], lang, depth + 1) +
                translate_batch(lines[middle:], lang, depth + 1))
    joined = '\n\n'.join(build.protect_brand(line) for line in lines)
    try:
        text = SESSION.call(joined, lang)
    except Exception as error:
        print('  [%s] request failed: %s' % (lang, error), flush=True)
        text = ''
    parts = split_parts(text, len(lines)) if text else None
    if parts:
        return [build.norm(build.unprotect_brand(part)) for part in parts]
    if len(lines) == 1:
        return [build.norm(build.unprotect_brand(text)) if text else None]
    if depth > 6:
        return [None] * len(lines)
    middle = len(lines) // 2
    return (translate_batch(lines[:middle], lang, depth + 1) +
            translate_batch(lines[middle:], lang, depth + 1))


def main():
    build.translate_batch = translate_batch
    build.make_batches = make_batches
    # The builder paces itself for Google's throttle; Bing answers in well under
    # a second, so the 1.2s pause after every batch is most of the run time.
    real_sleep = time.sleep

    def quick_sleep(seconds):
        real_sleep(0.15 if seconds <= 2 else seconds)

    build.time.sleep = quick_sleep
    sys.argv = ['i18n-build.py'] + sys.argv[1:]
    return build.main()


if __name__ == '__main__':
    sys.exit(main())
