#!/usr/bin/env python3
"""Validate the generated 10-language page packs.

Run from the repository root after tools/i18n-build.py:

    python tools/i18n-check.py

For every i18n/pages/<page>.<lang>.json pack this checks:

  - layout: the pack is saved exactly the way the builder saves it - one
    compact line, json.dumps(..., ensure_ascii=False, separators=(',', ':')),
    with no trailing newline - so re-saving a pack cannot reformat it and fill
    the diff with churn;
  - keys: the top-level keys, metadata keys, section selectors and JSON-LD
    keys match the English page the pack was built from, so a pack cannot
    drift away from the English source;
  - schema: the pack matches i18n/schema.json, the shared contract that
    documents the format and keeps the key set identical everywhere;
  - language: no visible sentence is still the English sentence (brand names,
    numbers, units and labels that are genuinely the same in the target
    language are ignored). Attribute values are not compared.

Exit status is non-zero when any pack fails.
"""

import importlib.util
import json
import os
import re
import sys

TOOLS = os.path.dirname(os.path.abspath(__file__))

spec = importlib.util.spec_from_file_location(
    'i18n_build', os.path.join(TOOLS, 'i18n-build.py'))
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)

PACK_DIR = os.path.join(build.ROOT, 'i18n', 'pages')
SCHEMA_PATH = os.path.join(build.ROOT, 'i18n', 'schema.json')

TYPES = {
    'object': dict, 'array': list, 'string': str,
    'number': (int, float), 'integer': int, 'boolean': bool,
}


def schema_errors(value, schema, path):
    """The parts of the JSON Schema subset the pack contract uses."""
    errors = []
    if 'const' in schema and value != schema['const']:
        errors.append('%s: expected %r' % (path, schema['const']))
    if 'enum' in schema and value not in schema['enum']:
        errors.append('%s: %r is not one of %s' % (path, value, schema['enum']))
    kind = schema.get('type')
    if kind and not isinstance(value, TYPES[kind]):
        return errors + ['%s: expected %s' % (path, kind)]
    if isinstance(value, dict):
        for name in schema.get('required', []):
            if name not in value:
                errors.append('%s: missing required %r' % (path, name))
        properties = schema.get('properties', {})
        extra = schema.get('additionalProperties', True)
        for name, child in value.items():
            if name in properties:
                errors.extend(schema_errors(child, properties[name],
                                            '%s.%s' % (path, name)))
            elif extra is False:
                errors.append('%s: unexpected key %r' % (path, name))
            elif isinstance(extra, dict):
                errors.extend(schema_errors(child, extra,
                                            '%s.%s' % (path, name)))
    if isinstance(value, list):
        minimum = schema.get('minItems', 0)
        if len(value) < minimum:
            errors.append('%s: needs at least %d item(s)' % (path, minimum))
        items = schema.get('items')
        if isinstance(items, dict):
            for index, child in enumerate(value):
                errors.extend(schema_errors(child, items,
                                            '%s[%d]' % (path, index)))
    if isinstance(value, str):
        minimum = schema.get('minLength', 0)
        if len(value) < minimum:
            errors.append('%s: shorter than %d characters' % (path, minimum))
        if schema.get('pattern') and not re.search(schema['pattern'], value):
            errors.append('%s: does not match %s' % (path, schema['pattern']))
    return errors

# Common English words: a run that still matches the English source and
# contains one of these is an untranslated sentence, not a shared label.
STOPWORDS = set("""
a an and are as at be been but by can could did do does for from had has
have how if in into is it its just like may more most no not of on or our
out over should so some such than that the their them then there these they
this those to too up very was we were what when where which while who why
will with would you your
""".split())

WORD_RE = re.compile(r"[A-Za-z\u00c0-\u00d6\u00d8-\u00f6\u00f8-\u00ff][\w'-]*")
FILE_RE = re.compile(r'^[\w./-]+\.(?:html?|json|js|css|png|jpe?g|svg|ico)$')


def units(region):
    texts, _ = set(), set()
    build.collect(region, texts, _)
    return texts


def english_left(english, translated):
    found = []
    for unit in sorted(units(translated) & units(english)):
        plain = build.TOKEN_ANY.sub(' ', unit).strip()
        if FILE_RE.match(plain):
            continue
        words = [word.lower() for word in WORD_RE.findall(plain)]
        if len([word for word in words if len(word) > 1]) < 2:
            continue
        if not any(word in STOPWORDS for word in words):
            continue
        found.append(unit)
    return found


def layout_problem(raw, canonical):
    if raw == canonical:
        return None
    if raw.startswith('\ufeff'):
        return 'starts with a byte-order mark'
    if '\n' in raw or '\r' in raw:
        return 'saved as multi-line JSON instead of one compact line'
    if raw.rstrip('\n') != raw:
        return 'ends with a newline'
    if '\\u' in raw:
        return 'escapes non-ASCII as \\uXXXX'
    if re.search(r'[:,{\[]\s', raw):
        return 'has spaces after JSON separators'
    return 'is not in the repository JSON layout'


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

    schema = json.load(open(SCHEMA_PATH, encoding='utf-8'))
    layout, keys, leftovers, invalid = [], [], [], []
    checked = 0

    for name in build.pages():
        slug = name[:-5]
        source = open(os.path.join(build.ROOT, name),
                      encoding='utf-8', errors='replace').read()
        sections = build.page_sections(source)
        meta = build.page_meta(source)
        english_ld = build.page_ld(source)
        expected_meta = [key for key, value in meta.items() if value]
        expected_sels = [sel for sel, _ in sections]
        english_regions = dict(sections)

        for code, _ in build.LANGS:
            if code == 'en':
                continue
            label = '%s.%s' % (slug, code)
            path = os.path.join(PACK_DIR, '%s.json' % label)
            if not os.path.exists(path):
                layout.append('%s: pack missing' % label)
                continue
            checked += 1

            raw = open(path, encoding='utf-8', newline='').read()
            try:
                pack = json.loads(raw)
            except Exception as error:
                layout.append('%s: invalid JSON (%s)' % (label, error))
                continue

            canonical = json.dumps(pack, ensure_ascii=False,
                                   separators=(',', ':'))
            reason = layout_problem(raw, canonical)
            if reason:
                layout.append('%s: %s' % (label, reason))
                continue

            for problem in schema_errors(pack, schema, '$'):
                invalid.append('%s: %s' % (label, problem))

            if list(pack) != ['v', 'meta', 'sections', 'ld']:
                keys.append('%s: top-level keys %s' % (label, list(pack)))
                continue

            if list(pack['meta']) != expected_meta:
                keys.append('%s: meta keys %s, expected %s'
                            % (label, list(pack['meta']), expected_meta))

            sels = [section.get('sel') for section in pack['sections']]
            if sels != expected_sels:
                keys.append('%s: section selectors %s, expected %s'
                            % (label, sels, expected_sels))

            ld = pack.get('ld') or {}
            unknown = [key for key in ld if key not in english_ld]
            missing = [key for key in english_ld if key not in ld]
            if unknown:
                keys.append('%s: JSON-LD keys not in the English page: %s'
                            % (label, unknown[:3]))
            if missing:
                keys.append('%s: JSON-LD keys missing: %s'
                            % (label, missing[:3]))

            for section in pack['sections']:
                sel = section.get('sel')
                if sel not in english_regions:
                    continue
                found = english_left(english_regions[sel],
                                     section.get('html', ''))
                if found:
                    leftovers.append((label, sel, found))

    print('packs checked: %d | layout: %d | schema: %d | key problems: %d | '
          'English leftovers: %d'
          % (checked, len(layout), len(invalid), len(keys), len(leftovers)))
    for problem in layout:
        print('  layout:', problem)
    for problem in invalid:
        print('  schema:', problem)
    for problem in keys:
        print('  keys:', problem)
    for label, sel, found in leftovers:
        print('  untranslated: %s %s (%d): %s'
              % (label, sel, len(found), ' | '.join(found[:3])))

    return 1 if layout or invalid or keys or leftovers else 0


if __name__ == '__main__':
    sys.exit(main())
