#!/usr/bin/env python3
"""Rewrite the Spanish copy from the formal register (usted) to informal (tú).

The site speaks to the reader as "tú" everywhere it is hand-written, but the
machine translation of the English bodies came back formal ("Presione",
"Úselo", "en su navegador"). This normaliser makes the Spanish consistent:

  * formal imperatives -> informal imperatives ("Presione" -> "Presiona"),
    including the negative and subjunctive forms ("No presione" ->
    "No presiones", "que elija" -> "que elijas") and the clitic forms
    ("Úselo" -> "Úsalo");
  * "usted"/"ustedes" -> "tú", with the verb that follows it;
  * possessives that refer to the reader ("su navegador" -> "tu navegador");
  * "le/les" only in the phrasings that address the reader ("le permite" ->
    "te permite"), never where they refer to a third party.

The rules live in i18n/es-informal.json, which the drift check
(tools/check-labels.mjs) reads too, so a formal string that creeps back into
the Spanish is caught. The builder runs this pass over every Spanish string,
so a rebuild keeps the register.

Run from the repository root:

    python tools/es-informal.py            rewrite chrome, app.js, packs
    python tools/es-informal.py --check    list formal wording, exit 1 if any
    python tools/es-informal.py --report es-changes.txt   before/after pairs
"""

import difflib
import glob
import html
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RULES_PATH = os.path.join(ROOT, 'i18n', 'es-informal.json')
PACK_DIR = os.path.join(ROOT, 'i18n', 'pages')

TAG_RE = re.compile(r'(?s)<[^>]+>')
TRANSLATABLE_ATTRS = ('title', 'placeholder', 'aria-label', 'alt')

with open(RULES_PATH, encoding='utf-8') as _handle:
    RULES = json.load(_handle)

VERBS = {key.lower(): value for key, value in RULES['verbs'].items()}
CLITICS = {key.lower(): value for key, value in RULES['clitics'].items()}
PHRASES = RULES['phrases']
PROTECT = RULES['protect']
AFTER_TU = {key.lower(): value for key, value in RULES['verbs_after_tu'].items()}
QUESTIONS = RULES.get('questions', {})
NOUNS = RULES['possessive_nouns']
FIXES = RULES.get('fixes', {})

MARK = '\u0001%d\u0001'
RESTORE_RE = re.compile('\u0001(\\d+)\u0001')


def _alt(words):
    return '|'.join(re.escape(w) for w in sorted(words, key=len, reverse=True))


# Where a Spanish imperative can stand: the start of a sentence or clause, a
# comma, a connector, or the "no"/"que" that turns it negative or subjunctive.
POSITION = (
    r'(^|[.!?\u00bf\u00a1:;\u2014\u2013\"\u201c\u00ab(\[]\s*|,\s*|\bno\s+|'
    r'\b(?:y luego|y despu\u00e9s|por eso|as\u00ed que)\s+|'
    r'\b(?:y|luego|despu\u00e9s|entonces|tambi\u00e9n|adem\u00e1s|simplemente|solo|s\u00f3lo|'
    r'ahora|primero|pero|o)\s+)'
)
VERB_RE = re.compile(POSITION + r'(\s*)(%s)\b' % _alt(VERBS), re.IGNORECASE | re.MULTILINE)
SUBJUNCTIVE_TAIL = re.compile(r'\bno\s+$', re.IGNORECASE)
ASIQUE_TAIL = re.compile(r'as\u00ed que\s+$', re.IGNORECASE)
CLITIC_RE = re.compile(r'\b(%s)\b' % _alt(CLITICS), re.IGNORECASE)
PHRASE_LIST = sorted(PHRASES.items(), key=lambda kv: len(kv[0]), reverse=True)
PHRASE_RES = [(re.compile(r'\b%s\b' % re.escape(k), re.IGNORECASE), v) for k, v in PHRASE_LIST]
QUESTION_RE = re.compile(r'(¿\s*)(%s)\b' % _alt(QUESTIONS))

NOUN_RE = re.compile(
    r'\b(su|sus)\s+((?:propio|propia|propios|propias)\s+)?(%s)(es|s)?\b'
    % '|'.join(sorted(NOUNS, key=len, reverse=True)), re.IGNORECASE)
AFTER_TU_RE = re.compile(
    r'\btú\s+((?:lo|la|los|las|le|les|me|te|se|nos)\s+)?(%s)\b'
    % _alt(AFTER_TU), re.IGNORECASE)


def match_case(sample, replacement):
    """Carry the capitalisation of the matched text onto the replacement."""
    if sample.isupper() and len(sample) > 1:
        return replacement.upper()
    if sample[:1].isupper():
        return replacement[:1].upper() + replacement[1:]
    return replacement


def informalize(text):
    """Return the informal-register version of one Spanish string."""
    if not text:
        return text

    # Third-party possessives and pronouns are not about the reader: hide them
    # so no rule below can touch them.
    saved = []

    def hide(match):
        saved.append(match.group(0))
        return MARK % (len(saved) - 1)

    for phrase in PROTECT:
        text = re.sub(re.escape(phrase), hide, text, flags=re.IGNORECASE)

    for before, after in FIXES.items():
        text = text.replace(before, after)

    text = QUESTION_RE.sub(lambda m: m.group(1) + QUESTIONS[m.group(2)], text)

    for pattern, replacement in PHRASE_RES:
        text = pattern.sub(lambda m: match_case(m.group(0), replacement), text)

    def verb(match):
        lead, space, word = match.group(1), match.group(2), match.group(3)
        informal, subjunctive = VERBS[word.lower()]
        before = match.string[max(0, match.start() - 10):match.start() + len(lead)].lower()
        negative = bool(SUBJUNCTIVE_TAIL.search(before)) and not ASIQUE_TAIL.search(before)
        form = subjunctive if negative else informal
        return lead + space + match_case(word, form)

    text = VERB_RE.sub(verb, text)
    text = CLITIC_RE.sub(lambda m: match_case(m.group(0), CLITICS[m.group(0).lower()]), text)

    def possessive(match):
        plural = match.group(1).lower() == 'sus' or bool(match.group(4))
        head = 'Tus' if plural else 'Tu'
        if match.group(0)[:1].islower():
            head = head.lower()
        middle = match.group(2) or ''
        if middle and match.group(2)[:1].isupper():
            middle = middle[:1].upper() + middle[1:]
        return '%s %s%s%s' % (head, middle, match.group(3), match.group(4) or '')

    text = NOUN_RE.sub(possessive, text)

    def after_tu(match):
        clitic = match.group(1) or ''
        return 'tú %s%s' % (clitic, match_case(match.group(2), AFTER_TU[match.group(2).lower()]))

    text = AFTER_TU_RE.sub(after_tu, text)
    for before, after in FIXES.items():
        text = text.replace(before, after)
    text = RESTORE_RE.sub(lambda m: saved[int(m.group(1))], text)
    return text


def informalize_html(markup):
    """Rewrite the text nodes and the translatable attributes of a fragment."""
    if not markup:
        return markup
    out = []
    for part in re.split(r'(<[^>]*>)', markup):
        if part.startswith('<'):
            def attr(match):
                name, value = match.group(1), match.group(2)
                if name.lower() not in TRANSLATABLE_ATTRS:
                    return match.group(0)
                new = informalize(html.unescape(value))
                if new == html.unescape(value):
                    return match.group(0)
                return '%s="%s"' % (name, new.replace('&', '&amp;').replace('"', '&quot;'))
            out.append(re.sub(r'([\w:-]+)\s*=\s*"([^"]*)"', attr, part))
        else:
            out.append(informalize(part))
    return ''.join(out)


def formal_markers(text):
    """[(marker, context)] for the formal wording left in a Spanish string."""
    found = []
    for phrase in PROTECT:
        text = re.sub(re.escape(phrase), ' ', text, flags=re.IGNORECASE)

    def note(match, word=None):
        at = match.start(match.lastindex) if match.lastindex else match.start()
        window = text[max(0, at - 60):at + 70]
        found.append((word or match.group(0), re.sub(r'\s+', ' ', window)))

    for match in VERB_RE.finditer(text):
        note(match, match.group(3))
    for match in CLITIC_RE.finditer(text):
        note(match)
    for match in NOUN_RE.finditer(text):
        note(match)
    for word in ('usted', 'ustedes'):
        for match in re.finditer(r'\b%s\b' % word, text, re.IGNORECASE):
            note(match)
    for match in AFTER_TU_RE.finditer(text):
        note(match)
    return found


# ---------------------------------------------------------------- file access

def read(rel):
    with open(os.path.join(ROOT, rel), encoding='utf-8') as handle:
        return handle.read()


def write(rel, text):
    with open(os.path.join(ROOT, rel), 'w', encoding='utf-8', newline='') as handle:
        handle.write(text)


def chrome_block(source):
    match = re.search(r'(chrome:\s*)(\{.*?\})(\n\};)', source, re.S)
    return match


def rewrite_chrome(changes):
    source = read('i18n-chrome.js')
    match = chrome_block(source)
    data = json.loads(match.group(2))
    before = json.dumps(data['es'], ensure_ascii=False, sort_keys=True)
    for key, value in list(data['es'].items()):
        new = informalize(value)
        if new != value:
            changes.append(('i18n-chrome.js', key, value, new))
            data['es'][key] = new
    after = json.dumps(data['es'], ensure_ascii=False, sort_keys=True)
    if before == after:
        return False
    block = json.dumps(data, ensure_ascii=False, indent=2)
    source = source[:match.start(2)] + block + source[match.end(2):]
    write('i18n-chrome.js', source)
    return True


def rewrite_overrides(changes):
    path = os.path.join(ROOT, 'i18n', 'chrome-overrides.json')
    data = json.load(open(path, encoding='utf-8'))
    touched = False
    for key, value in list(data.get('es', {}).items()):
        if not isinstance(value, str):
            continue
        new = informalize(value)
        if new != value:
            changes.append(('i18n/chrome-overrides.json', key, value, new))
            data['es'][key] = new
            touched = True
    if touched:
        with open(path, 'w', encoding='utf-8', newline='') as handle:
            json.dump(data, handle, ensure_ascii=False, indent=2)
            handle.write('\n')
    return touched


def rewrite_appjs(changes):
    source = read('app.js')
    start = source.index('\n  es:{')
    end = source.index('\n  fr:{', start)
    body = source[start:end]
    touched = False

    def repl(match):
        nonlocal touched
        key, raw = match.group(1), match.group(2)
        value = re.sub(r'\\(.)', lambda m: {'n': '\n', 't': '\t', '"': '"', '\\': '\\'}.get(m.group(1), m.group(1)), raw)
        new = informalize(value)
        if new == value:
            return match.group(0)
        touched = True
        changes.append(('app.js', key, value, new))
        escaped = new.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n')
        return '%s:"%s"' % (key, escaped)

    body = re.sub(r'(\w+)\s*:\s*"((?:[^"\\]|\\.)*)"', repl, body)
    if touched:
        write('app.js', source[:start] + body + source[end:])
    return touched


def rewrite_packs(changes):
    touched = 0
    for path in sorted(glob.glob(os.path.join(PACK_DIR, '*.es.json'))):
        rel = os.path.relpath(path, ROOT).replace(os.sep, '/')
        data = json.load(open(path, encoding='utf-8'))
        dirty = False
        for section in data.get('sections', []):
            old = section.get('html', '')
            new = informalize_html(old)
            if new != old:
                changes.append((rel, section.get('sel', '?'), plain(old), plain(new)))
                section['html'] = new
                dirty = True
        for bucket in ('meta', 'ld'):
            for key, value in list(data.get(bucket, {}).items()):
                if not isinstance(value, str):
                    continue
                new = informalize(value)
                if new != value:
                    changes.append((rel, '%s.%s' % (bucket, key), value, new))
                    data[bucket][key] = new
                    dirty = True
        if dirty:
            with open(path, 'w', encoding='utf-8', newline='') as handle:
                json.dump(data, handle, ensure_ascii=False, separators=(',', ':'))
            touched += 1
    return touched


def plain(markup):
    return re.sub(r'\s+', ' ', TAG_RE.sub(' ', markup or '')).strip()


def fragments(before, after):
    """Only the words that changed, with a little context on each side."""
    old, new = before.split(), after.split()
    matcher = difflib.SequenceMatcher(a=old, b=new, autojunk=False)
    out = []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == 'equal':
            continue
        left = ' '.join(old[max(0, i1 - 3):i1])
        right = ' '.join(old[i2:i2 + 3])
        out.append('… %s [-%s-] {+%s+} %s …' % (left, ' '.join(old[i1:i2]),
                                                ' '.join(new[j1:j2]), right))
    return out or ['(no word-level change)']


# --------------------------------------------------------------------- checks

def check():
    bad = []
    source = read('i18n-chrome.js')
    for key, value in json.loads(chrome_block(source).group(2))['es'].items():
        for marker in formal_markers(value):
            bad.append(('i18n-chrome.js', key, marker, value))
    source = read('app.js')
    start = source.index('\n  es:{')
    end = source.index('\n  fr:{', start)
    for match in re.finditer(r'(\w+)\s*:\s*"((?:[^"\\]|\\.)*)"', source[start:end]):
        value = match.group(2)
        for marker in formal_markers(value):
            bad.append(('app.js', match.group(1), marker, value))
    for path in sorted(glob.glob(os.path.join(PACK_DIR, '*.es.json'))):
        rel = os.path.relpath(path, ROOT).replace(os.sep, '/')
        data = json.load(open(path, encoding='utf-8'))
        for section in data.get('sections', []):
            text = plain(section.get('html', ''))
            for marker in formal_markers(text):
                bad.append((rel, section.get('sel', '?'), marker, text))
        for bucket in ('meta', 'ld'):
            for key, value in data.get(bucket, {}).items():
                if isinstance(value, str):
                    for marker in formal_markers(value):
                        bad.append((rel, '%s.%s' % (bucket, key), marker, value))
    if not bad:
        print('es register OK — no formal wording left')
        return 0
    print('es formal wording: %d hit(s)' % len(bad))
    for where, key, marker, context in bad:
        print('  %-30s %-14s %-14s %s' % (where, key, marker, context[:150]))
    return 1


def main():
    args = sys.argv[1:]
    if '--check' in args:
        return check()
    changes = []
    files = set()
    if rewrite_chrome(changes):
        files.add('i18n-chrome.js')
    if rewrite_overrides(changes):
        files.add('i18n/chrome-overrides.json')
    if rewrite_appjs(changes):
        files.add('app.js')
    if rewrite_packs(changes):
        files.add('i18n/pages/*.es.json')
    report = None
    if '--report' in args:
        report = args[args.index('--report') + 1]
    if report:
        with open(report, 'w', encoding='utf-8') as handle:
            for where, key, before, after in changes:
                handle.write('%s  [%s]\n' % (where, key))
                for line in fragments(before, after):
                    handle.write('  %s\n' % line)
                handle.write('\n')
    print('strings changed: %d' % len(changes))
    counts = {}
    for where, key, before, after in changes:
        counts[where] = counts.get(where, 0) + 1
    for where in sorted(counts):
        print('  %-34s %d' % (where, counts[where]))
    print('files touched:', len(files) + len({w for w, *_ in changes} - files))
    return 0


if __name__ == '__main__':
    sys.exit(main())
