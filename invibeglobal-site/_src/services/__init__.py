"""Service pages: one page per service and language, plus an overview page (Hizmetler / Services / Услуги).

  tr.py, en.py, ru.py   the texts of every service (one dict per service, plain text, no HTML)
  service.html          the page template
  __init__.py           this file: order, cover photo, photo pair, URL slugs and related articles of every service

The name and the short description of a service (home page cards, footer, overview page, "other services") are read from
the home page cards in template.html (v1t..v6t and v1..v6) and strings.json, so there is one place to edit them.

Images are chosen here as (file, alt-text key); the alt keys live in strings.json under "alt". To use a new photo for a
service, add the file to img/, add an "alt" entry (tr / en / ru) and change the pair below.
"""
from . import en, ru, tr

ORDER = ['launch', 'congress', 'corporate', 'culture', 'video', 'private']

# card   key of the home page card (template.html: v1t = name, v1 = short description)
# cover  big sticker photo under the page header      pair  two small sticker photos next to the planning tips
# slugs  the last part of the page address, per language
# posts  slugs of blog articles that fit the service (shown as "related articles" when at least two exist in that language)
META = {
    'launch': dict(
        card='v1', cover=('img/hizmet-1.jpg', 's1'), pair=[('img/foto-3.jpg', 'p3'), ('img/foto-2.jpg', 'p2')],
        slugs=dict(tr='lansman-etkinlikleri', en='launch-events', ru='zapusk-produktov'),
        posts=['istanbul-da-kurumsal-etkinliklerde-medya-ve-pr-yonetimi', 'istanbul-da-kurumsal-etkinlik-planlamanin-puf-noktalari',
               'snowqueen-istanbul', 'event-and-mice-services-in-turkey']),
    'congress': dict(
        card='v2', cover=('img/hizmet-2.jpg', 's2'), pair=[('img/gal-2.jpg', 'g2'), ('img/gal-6.jpg', 'g6')],
        slugs=dict(tr='kongre-ve-konferans', en='congress-conference', ru='kongressy-i-konferentsii'),
        posts=['istanbul-da-uluslararasi-kongre-ve-zirve-yonetimi', 'istanbul-un-prestijli-zirvelerinde-sponsorluk-ve-marka-entegrasyonu-yonetimi',
               'istanbul-da-uluslararasi-markalar-icin-b2b-ag-kurma-ve-vip-zirve-yonetimi', 'event-and-mice-services-in-turkey']),
    'corporate': dict(
        card='v3', cover=('img/foto-6.jpg', 'p6'), pair=[('img/gal-3.jpg', 'g3'), ('img/gal-1.jpg', 'g1')],
        slugs=dict(tr='kurumsal-programlar', en='corporate-programs', ru='korporativnye-programmy'),
        posts=['corporate-events-turkey', 'istanbul-da-kurumsal-etkinliklerde-lojistik-ve-filo-yonetimi',
               'istanbul-da-kurumsal-etkinliklerde-gastronomi-ve-gurme-konseptler', 'event-and-mice-services-in-turkey']),
    'culture': dict(
        card='v4', cover=('img/hizmet-4.jpg', 's4'), pair=[('img/gal-9.jpg', 'g9'), ('img/gal-7.jpg', 'g7')],
        slugs=dict(tr='kultur-ve-sehir-deneyimleri', en='culture-city-experiences', ru='kultura-i-gorod'),
        posts=['historical-peninsula', 'kapalicarsi-ve-misir-carsisi-nda-alisveris-ve-tarih-kulturu',
               'istanbul-da-luxury-lifestyle-ve-bogaz-turu-deneyimi']),
    'video': dict(
        card='v5', cover=('img/hizmet-5.jpg', 's5'), pair=[('img/foto-6.jpg', 'p6'), ('img/foto-3.jpg', 'p3')],
        slugs=dict(tr='video-produksiyon', en='video-production', ru='videoprodakshn'),
        posts=['istanbul-da-kurumsal-etkinliklerde-yeni-trend-hibrit-cozumler-ve-luks-agirlama',
               'istanbul-da-kurumsal-etkinliklerde-medya-ve-pr-yonetimi', 'snowqueen-istanbul']),
    'private': dict(
        card='v6', cover=('img/foto-4.jpg', 'p4'), pair=[('img/gal-6.jpg', 'g6'), ('img/hizmet-6.jpg', 's6')],
        slugs=dict(tr='ozel-etkinlikler', en='private-events', ru='chastnye-meropriyatiya'),
        posts=['invibe-global-vizyonuyla-istanbul-da-luks-etkinlik-ve-vip-agirlama-yonetimi',
               'istanbul-da-kurumsal-etkinliklerde-gastronomi-ve-gurme-konseptler', 'istanbul-da-luxury-lifestyle-ve-bogaz-turu-deneyimi']),
}

TEXT = {'tr': tr.TEXT, 'en': en.TEXT, 'ru': ru.TEXT}
COUNTS = (('scope', 6), ('tips', 4), ('faq', 3))   # how many items every page has


def check():
    """problems in the texts: a missing field, a wrong number of items, markup characters"""
    bad = []
    slugs = {}
    for key in ORDER:
        for lang, slug in META[key]['slugs'].items():
            if slug in slugs.setdefault(lang, set()):
                bad.append('services: duplicate address %s (%s)' % (slug, lang))
            slugs[lang].add(slug)
    for lang, texts in TEXT.items():
        for key in ORDER:
            t = texts.get(key)
            if not t:
                bad.append('services/%s.py: "%s" is missing' % (lang, key))
                continue
            flat = []
            for f in ('h1', 'seo', 'desc', 'lead', 'intro'):
                if not t.get(f):
                    bad.append('services/%s.py %s: "%s" is empty' % (lang, key, f))
                flat.append(t.get(f, ''))
            for f, n in COUNTS:
                items = t.get(f, [])
                if len(items) != n:
                    bad.append('services/%s.py %s: "%s" needs %d items, has %d' % (lang, key, f, n, len(items)))
                for it in items:
                    if len(it) != 2 or not all(it):
                        bad.append('services/%s.py %s: an item of "%s" is incomplete' % (lang, key, f))
                    flat += list(it)
            if any('<' in s or '>' in s for s in flat):
                bad.append('services/%s.py %s: plain text only (no < or >)' % (lang, key))
    return bad
