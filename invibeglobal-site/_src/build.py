#!/usr/bin/env python3
"""InvibeGlobal site builder: template.html + strings.json  ->  index.html (TR), en/index.html, ru/index.html, sitemap.xml

    python3 _src/build.py              # writes the site into the folder above _src/
    python3 _src/build.py --explicit   # language links end in index.html (for previews that cannot open folders)
    python3 _src/build.py --out DIR    # write somewhere else

Turkish text lives in template.html (as the page itself). English and Russian text lives in strings.json,
under the same keys (the data-k="..." attribute in the template). Only the Python standard library is used.
"""
import argparse
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser()
ap.add_argument('--explicit', action='store_true')
ap.add_argument('--out', default=os.path.dirname(HERE))
args = ap.parse_args()

S = json.load(open(os.path.join(HERE, 'strings.json'), encoding='utf-8'))
TEMPLATE = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
FONTS = open(os.path.join(HERE, 'fonts.css'), encoding='utf-8').read()

SITE = 'https://www.invibeglobal.com/'
LANGS = ['tr', 'en', 'ru']
META = S['meta']
STR = {'en': S['en'], 'ru': S['ru']}
problems = []


def url(lang):
    return SITE + META[lang]['path']


def link(src, dst):
    """relative link from the page of language src to the page of language dst"""
    if src == dst:
        return 'index.html' if args.explicit else './'
    base = '' if src == 'tr' else '../'
    return base + META[dst]['path'] + ('index.html' if args.explicit else '')


def esc(s):
    return s.replace('&', '&amp;').replace('"', '&quot;')


def render(lang):
    html = TEMPLATE

    # ---- 1. text: data-k="key" -> inner HTML in this language
    pat = re.compile(r'<(?P<tag>\w+)(?P<a1>[^<>]*?)\sdata-k="(?P<k>\w+)"(?P<a2>[^<>]*)>(?P<inner>.*?)</(?P=tag)>', re.S)

    def sub_text(m):
        if 'data-k=' in m.group('inner'):
            problems.append('nested data-k inside ' + m.group('k'))
        inner = m.group('inner')
        if lang != 'tr':
            if m.group('k') not in STR[lang]:
                problems.append('missing %s key: %s' % (lang, m.group('k')))
            else:
                inner = STR[lang][m.group('k')]
        return '<%s%s%s>%s</%s>' % (m.group('tag'), m.group('a1'), m.group('a2'), inner, m.group('tag'))

    html = pat.sub(sub_text, html)

    # ---- 2. placeholders (data-kp="city" -> placeholder from key p_city)
    def sub_ph(m):
        tag, key = m.group(0), m.group(1)
        if lang != 'tr':
            if 'p_' + key not in STR[lang]:
                problems.append('missing %s placeholder: p_%s' % (lang, key))
            else:
                tag = re.sub(r'placeholder="[^"]*"', 'placeholder="%s"' % esc(STR[lang]['p_' + key]), tag)
        return tag.replace(' data-kp="%s"' % key, '')

    html = re.sub(r'<(?:input|textarea)[^>]*?data-kp="(\w+)"[^>]*>', sub_ph, html)

    # ---- 3. aria-label from a key (data-kal="key")
    def sub_kal(m):
        tag, key = m.group(0), m.group(1)
        if lang != 'tr':
            if key not in STR[lang]:
                problems.append('missing %s key: %s' % (lang, key))
            else:
                tag = re.sub(r'aria-label="[^"]*"', 'aria-label="%s"' % esc(STR[lang][key]), tag)
        return tag.replace(' data-kal="%s"' % key, '')

    html = re.sub(r'<\w+[^>]*?data-kal="(\w+)"[^>]*>', sub_kal, html)

    # ---- 4. image alt text (data-a="key" [data-i="n"])
    def sub_alt(m):
        tag, key = m.group(0), m.group(1)
        idx = re.search(r' data-i="(\d+)"', tag)
        text = S['alt'][key][lang] + (' ' + idx.group(1) if idx else '')
        tag = re.sub(r' data-a="\w+"', '', tag)
        tag = re.sub(r' data-i="\d+"', '', tag)
        return tag[:-1] + ' alt="%s">' % esc(text)

    html = re.sub(r'<img[^>]*?data-a="(\w+)"[^>]*>', sub_alt, html)

    # ---- 5. page-level placeholders
    meta = META[lang]
    alternates = '<link rel="canonical" href="%s">\n' % url(lang)
    for l in LANGS:
        alternates += '<link rel="alternate" hreflang="%s" href="%s">\n' % (l, url(l))
    alternates += '<link rel="alternate" hreflang="x-default" href="%s">' % url('en')
    og_locale = '<meta property="og:locale" content="%s">' % meta['locale']
    for l in LANGS:
        if l != lang:
            og_locale += '\n<meta property="og:locale:alternate" content="%s">' % META[l]['locale']
    langlinks = '<div class="lang" role="group" aria-label="%s">' % esc(meta['label'])
    for l in LANGS:
        on = l == lang
        langlinks += '<a href="%s" data-l="%s" hreflang="%s" lang="%s" aria-label="%s · %s"%s>%s</a>' % (
            link(lang, l), l, l, l, l.upper(), META[l]['name'], ' class="on" aria-current="true"' if on else '', l.upper())
    langlinks += '</div>'
    ld = {
        '@context': 'https://schema.org', '@type': ['Organization', 'ProfessionalService'],
        'name': 'InvibeGlobal', 'alternateName': 'Invibe Global', 'url': url(lang),
        'logo': SITE + 'logos/icon-192.png', 'image': SITE + 'img/og.jpg', 'description': meta['ld'],
        'inLanguage': lang, 'email': 'i@invibeglobal.ru', 'telephone': '+905330189770',
        'address': {'@type': 'PostalAddress', 'streetAddress': 'Küçükbakkalköy Mah. Kayışdağı Cad. Allianz Plaza No: 1/108',
                    'addressLocality': 'Ataşehir', 'addressRegion': 'İstanbul', 'addressCountry': 'TR'},
        'areaServed': 'TR', 'knowsLanguage': ['tr', 'en', 'ru'],
        'sameAs': ['https://www.instagram.com/invibeglobal/', 'https://www.linkedin.com/in/invibeglobal-ig-3662312b0/',
                   'https://t.me/invibeglobalistanbul'],
    }
    pages = {l: link(lang, l) for l in LANGS}
    reps = {
        '{{SITE}}': SITE, '{{LANG}}': lang, '{{HTMLATTR}}': ' data-root' if lang == 'tr' else '',
        '{{TITLE}}': esc(meta['title']), '{{DESC}}': esc(meta['desc']), '{{URL}}': url(lang),
        '{{ALTERNATES}}': alternates, '{{OGLOCALE}}': og_locale, '{{LANGLINKS}}': langlinks,
        '{{LDJSON}}': json.dumps(ld, ensure_ascii=False, separators=(',', ':')),
    }
    for k, v in reps.items():
        html = html.replace(k, v)

    # ---- 6. scripts' data and fonts
    j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    html = html.replace('/*TXT*/', j(S['txt'][lang])).replace('/*BANNER*/', j(S['banner'])).replace('/*PAGES*/', j(pages))
    html = html.replace('/*FONTS*/', FONTS)

    # ---- 7. asset paths for pages in a sub folder
    if lang != 'tr':
        html = re.sub(r'(src|href)="(img|logos|fonts)/', r'\1="../\2/', html)
        html = html.replace('url(fonts/', 'url(../fonts/')

    # ---- checks
    for left in re.findall(r'\{\{\w+\}\}|data-k=|data-kp=|data-kal=|data-a=', html):
        problems.append('%s: leftover %s' % (lang, left))
    return html


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


for lang in LANGS:
    out = os.path.join(args.out, META[lang]['path'], 'index.html')
    write(out, render(lang))
    print('wrote', os.path.relpath(out, args.out))

# unused strings
used = set(re.findall(r'data-k="(\w+)"', TEMPLATE)) | {'p_' + k for k in re.findall(r'data-kp="(\w+)"', TEMPLATE)} | \
       set(re.findall(r'data-kal="(\w+)"', TEMPLATE))
for l in ('en', 'ru'):
    unused = sorted(set(STR[l]) - used)
    if unused:
        problems.append('unused %s keys: %s' % (l, ', '.join(unused)))
if set(STR['en']) != set(STR['ru']):
    problems.append('EN/RU key difference: %s' % sorted(set(STR['en']) ^ set(STR['ru'])))

# sitemap with language alternates
sm = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
for lang in LANGS:
    sm.append('  <url>\n    <loc>%s</loc>' % url(lang))
    for l in LANGS:
        sm.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (l, url(l)))
    sm.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % url('en'))
    sm.append('    <changefreq>monthly</changefreq>\n    <priority>%s</priority>\n  </url>' % ('1.0' if lang == 'tr' else '0.9'))
sm.append('</urlset>')
write(os.path.join(args.out, 'sitemap.xml'), '\n'.join(sm) + '\n')
print('wrote sitemap.xml')

if problems:
    print('\nPROBLEMS:')
    for p in problems:
        print(' -', p)
    sys.exit(1)
print('ok')
