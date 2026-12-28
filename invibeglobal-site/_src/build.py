#!/usr/bin/env python3
"""InvibeGlobal site builder (Python 3, standard library only).

    python3 _src/build.py                     # build the whole site into the folder above _src/
    python3 _src/build.py --explicit          # links end in index.html (for previews that cannot open folders)
    python3 _src/build.py --out DIR           # write somewhere else
    python3 _src/build.py --drafts            # also build posts marked "draft: true" or dated in the future
    python3 _src/build.py new "Post title"    # create a new blog post file (add --lang en|ru for other languages)
    python3 _src/build.py package --zip FILE  # build the upload package (zip) for Cloudflare Pages / Netlify and check it

What it builds
  /, /en/, /ru/                      home pages (template.html + strings.json)
  /hizmetler/, /en/services/, /ru/services/
                                     service overview pages, and one page per service below them (6 services x 3 languages,
                                     texts in _src/services/, layout in _src/services/service.html)
  /blog/, /en/blog/, /ru/blog/       blog index pages (paginated) and  /<lang>/blog/<slug>/  article pages
  blog/feed.xml (and en/ru)          RSS feeds
  sitemap.xml, _redirects, tr/...    sitemap with hreflang, redirect rules and stubs for the old site's URLs
                                     (extra old addresses go into _src/redirects.json; the rules are checked, see check_redirects)
  css/*.css, js/*.js                 copied from _src/css and _src/js

Content lives in _src/posts/<slug>.<lang>.md (Markdown with a small front matter) and, for the service pages, in
_src/services/{tr,en,ru}.py. Everything under hizmetler/, blog/, en/, ru/, tr/, css/ and js/ in the output folder is
generated: do not edit it by hand.
"""
import argparse
import datetime
import hashlib
import html as htmllib
import json
import os
import posixpath
import re
import shutil
import struct
import sys
from email.utils import format_datetime

sys.dont_write_bytecode = True  # do not leave a __pycache__ folder in the project
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import faq  # noqa: E402
import mdlite  # noqa: E402
import legal  # noqa: E402
import services  # noqa: E402
import turkeymap  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('cmd', nargs='?', default='build', choices=['build', 'new', 'package'])
ap.add_argument('title', nargs='?')
ap.add_argument('--zip', default=None)
ap.add_argument('--lang', default='tr')
ap.add_argument('--explicit', action='store_true')
ap.add_argument('--drafts', action='store_true')
ap.add_argument('--out', default=os.path.dirname(HERE))
args = ap.parse_args()

SITE = 'https://www.invibeglobal.com/'
LANGS = ['tr', 'en', 'ru']
PER_PAGE = 9          # cards in the grid of one page; page 1 also shows one featured article on top (10 in total)
TEASER = 3
OUT = os.path.abspath(args.out)


def rd(*p):
    with open(os.path.join(HERE, *p), encoding='utf-8') as f:
        return f.read()


S = json.loads(rd('strings.json'))
META, UI = S['meta'], S['ui']
STR = {'en': S['en'], 'ru': S['ru']}
warnings, problems = [], []
GEN_KEYS = set()   # translation keys used by generated fragments (the map, the FAQ), for the unused-key check

# ------------------------------------------------------------------ _redirects rules
REDIRECT_CODES = ('301', '302', '303', '307', '308')   # no 200 (proxy) and no 4xx: "/old - 410" is not accepted by Cloudflare


def check_redirects(text):
    """problems found in the text of a _redirects file, by the rules of Cloudflare Pages / Workers static assets:
    every rule is "/old /new 301" (old: a path; new: a path or an http(s) address; status 301/302/303/307/308), at most 2000
    static and 100 dynamic (with * or :) rules. An invalid line, such as the "/old - 410" lines some SEO checklists suggest,
    makes the upload fail or silently drops the rule, so the build stops instead of writing such a file."""
    bad, static, dynamic = [], 0, 0
    for n, raw in enumerate(text.split('\n'), 1):
        line = raw.strip()
        if not line or line.startswith('#'):
            continue
        t = line.split()
        if len(t) not in (2, 3) or (len(t) == 3 and t[2] not in REDIRECT_CODES):
            bad.append('_redirects line %d must look like "/old /new 301" (status 301, 302, 303, 307 or 308 only): %s' % (n, line[:80]))
            continue
        if not t[0].startswith('/') or not (t[1].startswith('/') or re.match(r'https?://[^/\s:]+(/|$)', t[1])):
            bad.append('_redirects line %d: the old address must start with / and the new one must be a path or an http(s) address: %s' % (n, line[:80]))
        if len(line) > 1000:
            bad.append('_redirects line %d is longer than 1000 characters' % n)
        if re.search(r'[:*]', t[0]):
            dynamic += 1
        else:
            static += 1
    if static > 2000 or dynamic > 100:
        bad.append('_redirects has %d static and %d dynamic rules (the limits are 2000 and 100)' % (static, dynamic))
    return bad


# ------------------------------------------------------------------ upload package (zip)
def package(zip_path):
    """build the site into a temporary folder and zip exactly what a static host needs, with the files at the top level of the
    zip (index.html first level, no wrapper folder), then read the zip back and check it. Left out on purpose: _src/, README.md,
    the tr/ stubs (only for hosts that ignore _redirects, such as GitHub Pages) and hidden files."""
    import subprocess
    import tempfile
    import zipfile
    root = os.path.dirname(HERE)
    tmp = tempfile.mkdtemp(prefix='invibeglobal-package-')
    try:
        skip = shutil.ignore_patterns('.*', 'Thumbs.db', '__pycache__')
        for d in ('img', 'logos', 'fonts'):
            shutil.copytree(os.path.join(root, d), os.path.join(tmp, d), ignore=skip)
        for f in ('robots.txt', '404.html'):
            shutil.copy(os.path.join(root, f), os.path.join(tmp, f))
        if subprocess.run([sys.executable, '-I', '-B', os.path.abspath(__file__), '--out', tmp]).returncode:
            sys.exit('the build reported problems (see above): no zip written')
        shutil.rmtree(os.path.join(tmp, 'tr'), ignore_errors=True)
        names = sorted(os.path.relpath(os.path.join(dp, f), tmp).replace(os.sep, '/') for dp, _, fs in os.walk(tmp) for f in fs)
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as z:
            for n in names:
                z.write(os.path.join(tmp, n), n)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    bad = []
    with zipfile.ZipFile(zip_path) as z:
        infos = z.infolist()
        listed = [i.filename for i in infos]
        if z.testzip():
            bad.append('the zip is damaged')
        for need in ('index.html', '_redirects', '_headers', 'sitemap.xml', 'robots.txt'):
            if need not in listed:
                bad.append('%s is not at the top level of the zip' % need)
        if len(infos) > 20000:
            bad.append('more than 20000 files (Cloudflare limit)')
        for i in infos:
            if i.file_size > 25 * 1024 * 1024:
                bad.append('%s is larger than 25 MiB (Cloudflare limit)' % i.filename)
            if not re.fullmatch(r'[A-Za-z0-9._/-]+', i.filename) or i.filename.startswith(('_src/', 'tr/', '.')) or '/.' in i.filename:
                bad.append('file that should not be uploaded or has a risky name: %s' % i.filename)
        bad += check_redirects(z.read('_redirects').decode('utf-8'))
        total = sum(i.file_size for i in infos)
    if bad:
        sys.exit('the zip is NOT fine:\n - ' + '\n - '.join(bad))
    print('zip ok: %s  (%d files, %.1f MB unpacked, %.1f MB zipped); index.html is at the top level' % (
        zip_path, len(infos), total / 1e6, os.path.getsize(zip_path) / 1e6))


if args.cmd == 'package':
    if not args.zip:
        sys.exit('usage: build.py package --zip /path/to/invibeglobal-site.zip')
    package(os.path.abspath(args.zip))
    sys.exit(0)

# ------------------------------------------------------------------ new post scaffold
if args.cmd == 'new':
    if not args.title:
        sys.exit('usage: build.py new "Post title" [--lang tr|en|ru]')
    slug = mdlite.slugify(args.title, 'yazi')
    path = os.path.join(HERE, 'posts', '%s.%s.md' % (slug, args.lang))
    if os.path.exists(path):
        sys.exit('already exists: ' + path)
    with open(path, 'w', encoding='utf-8') as f:
        f.write('---\ntitle: %s\ndate: %s\ndescription: \ncategory: \ncover: img/gal-2.jpg\ncover_alt: \nauthor: InvibeGlobal\n---\n'
                'Giriş paragrafı: okuyucunun aradığı cevabı ilk 2-3 cümlede verin.\n\n## İlk başlık\n\nMetin...\n' % (args.title, datetime.date.today().isoformat()))
    print('created', os.path.relpath(path, os.path.dirname(HERE)))
    sys.exit(0)


# ------------------------------------------------------------------ paths and links
def home_path(lang):
    return '/' if lang == 'tr' else '/%s/' % lang


def blog_path(lang, page=1):
    base = home_path(lang) + 'blog/'
    return base if page == 1 else base + 'page/%d/' % page


def post_path(p):
    return blog_path(p['lang']) + p['slug'] + '/'


def hub_path(lang):
    """overview of all services: /hizmetler/, /en/services/, /ru/services/"""
    return '/hizmetler/' if lang == 'tr' else '/%s/services/' % lang


def legal_path(lang):
    """privacy / KVKK notice: /gizlilik/, /en/privacy/, /ru/privacy/"""
    return '/gizlilik/' if lang == 'tr' else '/%s/privacy/' % lang


def service_path(lang, key):
    return hub_path(lang) + services.META[key]['slugs'][lang] + '/'


def url(path):
    return SITE + path.lstrip('/')


def rel(src, dst):
    """relative link from the page at site path src to site path dst (directory paths end with /)"""
    sdir = src if src.endswith('/') else posixpath.dirname(src) + '/'
    r = posixpath.relpath(dst, sdir)
    if dst.endswith('/'):
        r = '' if r == '.' else r
        r = (r + '/') if r else './'
    if args.explicit and dst.endswith('/'):
        r = (r if r != './' else '') + 'index.html'
    return r


def out_file(path):
    return os.path.join(OUT, path.lstrip('/'), 'index.html') if path.endswith('/') else os.path.join(OUT, path.lstrip('/'))


def esc(s):
    return htmllib.escape(str(s), quote=True)


def jdump(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def img_size(path):
    """(width, height) of a JPEG/PNG file in the output tree, without Pillow"""
    try:
        with open(os.path.join(OUT, path), 'rb') as f:
            d = f.read(65536)
            if d[:8] == b'\x89PNG\r\n\x1a\n':
                return struct.unpack('>II', d[16:24])
            if d[:2] == b'\xff\xd8':
                i = 2
                while i < len(d):
                    if d[i] != 0xFF:
                        i += 1
                        continue
                    mk = d[i + 1]
                    if mk in (0xC0, 0xC1, 0xC2):
                        h, w = struct.unpack('>HH', d[i + 5:i + 9])
                        return w, h
                    i += 2 + struct.unpack('>H', d[i + 2:i + 4])[0]
    except OSError:
        pass
    return None


# ------------------------------------------------------------------ posts
def load_posts():
    posts = []
    pdir = os.path.join(HERE, 'posts')
    today = datetime.date.today()
    for fn in sorted(os.listdir(pdir)):
        if not fn.endswith('.md') or fn.startswith('_'):
            continue
        stem = fn[:-3]
        m = re.match(r'^(.*)\.(tr|en|ru)$', stem)
        slug, lang = (m.group(1), m.group(2)) if m else (stem, None)
        meta, body = mdlite.parse_front_matter(rd('posts', fn))
        lang = lang or meta.get('lang', 'tr')
        slug = meta.get('slug', slug)
        try:
            date = datetime.date.fromisoformat(str(meta.get('date', '')))
        except ValueError:
            problems.append('%s: date must be YYYY-MM-DD' % fn)
            continue
        if (meta.get('draft') or date > today) and not args.drafts:
            print('  skipped (draft/future):', fn)
            continue
        upd = meta.get('updated')
        html_body, heads, words = mdlite.render(body)
        desc = meta.get('description') or re.sub(r'\s+', ' ', htmllib.unescape(re.sub(r'<[^>]+>', ' ', html_body.split('</p>')[0])))[:155].strip()
        p = dict(file=fn, lang=lang, slug=slug, key=meta.get('key', slug), title=meta.get('title', slug), seo_title=meta.get('seo_title'),
                 date=date, updated=datetime.date.fromisoformat(str(upd)) if upd else None, description=desc,
                 category=meta.get('category', ''), tags=meta.get('tags', []), cover=meta.get('cover', 'img/og.jpg'),
                 cover_alt=meta.get('cover_alt', ''), cover_pos=meta.get('cover_pos', ''), author=meta.get('author', 'InvibeGlobal'),
                 order=int(meta.get('order', 99)),
                 aliases=meta.get('aliases', []) if isinstance(meta.get('aliases', []), list) else [meta['aliases']],
                 html=html_body, heads=heads, words=words, minutes=max(1, round(words / 200)))
        if not os.path.exists(os.path.join(OUT, p['cover'])):
            problems.append('%s: cover image not found: %s' % (fn, p['cover']))
        # light SEO lint
        tt = p['seo_title'] or p['title']
        if len(tt) > 62:
            warnings.append('%s: <title> is %d characters (search results show about 60); add a shorter seo_title' % (fn, len(tt)))
        if not meta.get('description'):
            warnings.append('%s: no description in the front matter' % fn)
        elif not 70 <= len(desc) <= 175:
            warnings.append('%s: description is %d characters (aim for 120-160)' % (fn, len(desc)))
        if words < 250:
            warnings.append('%s: only %d words (aim for 600+ for competitive topics)' % (fn, words))
        if not any(h[0] == 2 for h in heads) and words > 250:
            warnings.append('%s: no ## subheadings' % fn)
        if not p['cover_alt']:
            warnings.append('%s: no cover_alt (image description)' % fn)
        posts.append(p)
    seen = {}
    for p in posts:
        k = (p['lang'], p['slug'])
        if k in seen:
            problems.append('duplicate post address: %s/%s' % k)
        seen[k] = p
    posts.sort(key=lambda p: (p['date'], -p['order'], p['slug']), reverse=True)
    return posts


# ------------------------------------------------------------------ small formatting helpers
def fdate(d, lang):
    u = UI[lang]
    return u['datefmt'].format(d=d.day, m=u['months'][d.month - 1], y=d.year)


def ui(lang, key, **kw):
    s = UI[lang][key]
    return s.format(**kw) if kw else s


def translate(h, lang):
    """data-k / data-kp / data-kal / data-a markers -> text of the page language"""
    pat = re.compile(r'<(?P<tag>\w+)(?P<a1>[^<>]*?)\sdata-k="(?P<k>\w+)"(?P<a2>[^<>]*)>(?P<inner>.*?)</(?P=tag)>', re.S)

    def sub_text(m):
        inner = m.group('inner')
        if 'data-k=' in inner:
            problems.append('nested data-k inside ' + m.group('k'))
        if lang != 'tr':
            if m.group('k') not in STR[lang]:
                problems.append('missing %s key: %s' % (lang, m.group('k')))
            else:
                inner = STR[lang][m.group('k')]
        return '<%s%s%s>%s</%s>' % (m.group('tag'), m.group('a1'), m.group('a2'), inner, m.group('tag'))

    h = pat.sub(sub_text, h)

    def sub_ph(m):
        tag, key = m.group(0), m.group(1)
        if lang != 'tr':
            if 'p_' + key not in STR[lang]:
                problems.append('missing %s placeholder: p_%s' % (lang, key))
            else:
                tag = re.sub(r'placeholder="[^"]*"', 'placeholder="%s"' % esc(STR[lang]['p_' + key]), tag)
        return tag.replace(' data-kp="%s"' % key, '')

    h = re.sub(r'<(?:input|textarea)[^>]*?data-kp="(\w+)"[^>]*>', sub_ph, h)

    def sub_kal(m):
        tag, key = m.group(0), m.group(1)
        if lang != 'tr':
            if key not in STR[lang]:
                problems.append('missing %s key: %s' % (lang, key))
            else:
                tag = re.sub(r'aria-label="[^"]*"', 'aria-label="%s"' % esc(STR[lang][key]), tag)
        return tag.replace(' data-kal="%s"' % key, '')

    h = re.sub(r'<\w+[^>]*?data-kal="(\w+)"[^>]*>', sub_kal, h)

    def sub_alt(m):
        tag, key = m.group(0), m.group(1)
        idx = re.search(r' data-i="(\d+)"', tag)
        text = S['alt'][key][lang] + (' ' + idx.group(1) if idx else '')
        tag = re.sub(r' data-a="\w+"', '', tag)
        tag = re.sub(r' data-i="\d+"', '', tag)
        return tag[:-1] + ' alt="%s">' % esc(text)

    return re.sub(r'<img[^>]*?data-a="(\w+)"[^>]*>', sub_alt, h)


# ------------------------------------------------------------------ assets (css / js are copied with a cache-busting hash)
def prepare_assets():
    ver = {}
    for sub, ext in (('css', '.css'), ('js', '.js')):
        d = os.path.join(OUT, sub)
        shutil.rmtree(d, ignore_errors=True)
        os.makedirs(d)
        for fn in sorted(os.listdir(os.path.join(HERE, sub))):
            if fn.endswith(ext):
                data = open(os.path.join(HERE, sub, fn), 'rb').read()
                open(os.path.join(d, fn), 'wb').write(data)
                ver['%s/%s' % (sub, fn)] = hashlib.md5(data).hexdigest()[:8]
    return ver


# ------------------------------------------------------------------ page assembly
PARTIALS = {n[:-5]: rd('partials', n) for n in os.listdir(os.path.join(HERE, 'partials')) if n.endswith('.html')}
FILEVER = {}
written = []


def home_cards():
    """{lang: {service key: (name, short description)}} read from the home page cards (Turkish: template.html, others: strings.json)"""
    tpl = rd('template.html')
    out = {l: {} for l in LANGS}
    for key in services.ORDER:
        c = services.META[key]['card']
        nm = re.search(r'data-k="%st"[^>]*>(.*?)</' % c, tpl, re.S)
        tx = re.search(r'data-k="%s"[^>]*>(.*?)</' % c, tpl, re.S)
        if not (nm and tx):
            problems.append('home card %s (service %s) not found in template.html' % (c, key))
            continue
        out['tr'][key] = (htmllib.unescape(nm.group(1)).strip(), htmllib.unescape(tx.group(1)).strip())
        for lang in ('en', 'ru'):
            out[lang][key] = (htmllib.unescape(STR[lang][c + 't']), htmllib.unescape(STR[lang][c]))
    return out


SVC = home_cards()


def svc_name(lang, key):
    return SVC[lang][key][0]


def langlinks(lang, links):
    g = '<div class="lang" role="group" aria-label="%s">' % esc(META[lang]['label'])
    for l in LANGS:
        g += '<a href="%s" data-l="%s" hreflang="%s" lang="%s" aria-label="%s · %s"%s>%s</a>' % (
            links[l], l, l, l, l.upper(), META[l]['name'], ' class="on" aria-current="true"' if l == lang else '', l.upper())
    return g + '</div>'


def head_common(pg):
    p, lang = pg['path'], pg['lang']
    h = ''
    for rel_, sizes, f in (('icon', '32x32', 'favicon-32.png'), ('icon', '192x192', 'icon-192.png')):
        h += '<link rel="%s" type="image/png" sizes="%s" href="logos/%s">\n' % (rel_, sizes, f)
    h += '<link rel="apple-touch-icon" href="logos/apple-touch-icon.png">\n'
    if pg.get('feed'):
        h += '<link rel="alternate" type="application/rss+xml" title="InvibeGlobal Blog" href="%s">\n' % rel(p, pg['feed'])
    h += '<link rel="preload" as="font" type="font/woff2" href="fonts/manrope-normal-latin.woff2" crossorigin>\n'
    h += '<link rel="preload" as="font" type="font/woff2" href="fonts/fraunces-normal-latin.woff2" crossorigin>\n'
    h += '<link rel="preload" as="font" type="font/woff2" href="fonts/tenorsans-normal-latin.woff2" crossorigin>\n'
    h += "<script>document.documentElement.classList.add('js')</script>\n"
    if pg['kind'] == 'home' and lang == 'tr':
        m = {l: rel(p, home_path(l)) for l in LANGS if l != 'tr'}
        h += "<script>try{var p=localStorage.getItem('ig_lang'),m=%s;if(m[p])location.replace(m[p]+location.hash)}catch(e){}</script>\n" % jdump(m)
    h += '<link rel="stylesheet" href="css/site.css?v=%s">\n' % FILEVER['css/site.css']
    if pg['kind'] != 'home':
        h += '<link rel="stylesheet" href="css/blog.css?v=%s">\n' % FILEVER['css/blog.css']
    return h


def scripts(pg):
    lang = pg['lang']
    pages = {l: (rel(pg['path'], pg['hreflang'][l]) if pg['hreflang'].get(l) else None) for l in LANGS}
    cfg = {'L': lang, 'home': pg['kind'] == 'home', 'TXT': S['txt'][lang], 'BANNER': S['banner'], 'PAGES': pages}
    h = '<script>window.IG=%s</script>\n<script src="js/site.js?v=%s" defer></script>\n' % (jdump(cfg), FILEVER['js/site.js'])
    if pg['kind'] == 'home':
        h += '<script src="js/home.js?v=%s" defer></script>\n' % FILEVER['js/home.js']
    if pg['kind'] == 'post':
        h += '<script src="js/blog.js?v=%s" defer></script>\n' % FILEVER['js/blog.js']
    return h


def alternates_head(pg):
    """canonical + hreflang (true translations only) + og:locale"""
    lang = pg['lang']
    a = '<link rel="canonical" href="%s">\n' % url(pg['path'])
    langs = [l for l in LANGS if pg['hreflang'].get(l)]
    if len(langs) > 1:
        for l in langs:
            a += '<link rel="alternate" hreflang="%s" href="%s">\n' % (l, url(pg['hreflang'][l]))
        a += '<link rel="alternate" hreflang="x-default" href="%s">\n' % url(pg['hreflang'].get('en') or pg['hreflang'][langs[0]])
    og = '<meta property="og:locale" content="%s">' % META[lang]['locale']
    for l in langs:
        if l != lang:
            og += '\n<meta property="og:locale:alternate" content="%s">' % META[l]['locale']
    return a.rstrip('\n'), og


def finish(text, pg):
    """includes, translation, placeholders, asset paths -> final html"""
    p, lang = pg['path'], pg['lang']
    for _ in range(4):
        text = re.sub(r'\{\{>(\w+)\}\}', lambda m: PARTIALS[m.group(1)], text)
    text = translate(text, lang)
    blog_cur = ' class="cur" aria-current="page"' if pg['kind'] in ('blog', 'post') else ''
    home_prefix = '' if pg['kind'] == 'home' else rel(p, home_path(lang))
    if pg['kind'] != 'home' and args.explicit:
        home_prefix = home_prefix  # already ends with index.html; anchors are appended after it
    alt, og = alternates_head(pg)
    reps = {
        '{{LANG}}': lang, '{{SITE}}': SITE, '{{HOME}}': home_prefix, '{{BLOG}}': rel(p, blog_path(lang)), '{{BLOGCUR}}': blog_cur,
        '{{NAVCLS}}': '' if pg['kind'] == 'home' else ' solid keep', '{{HEADCOMMON}}': head_common(pg), '{{SCRIPTS}}': scripts(pg),
        '{{LANGLINKS}}': langlinks(lang, {l: rel(p, pg['links'][l]) for l in LANGS}), '{{ALTERNATES}}': alt, '{{OGLOCALE}}': og,
        '{{FORMAPI}}': rd('form_api.txt').strip(), '{{PRIVACY}}': rel(p, legal_path(lang)), '{{KUNYE}}': kunye(lang), '{{URL}}': url(p), '{{SVCHUB}}': rel(p, hub_path(lang)),
        '{{SVCLINKS}}': ''.join('<a href="%s">%s</a>' % (rel(p, service_path(lang, k)), esc(svc_name(lang, k))) for k in services.ORDER),
    }
    for i, k in enumerate(services.ORDER, 1):   # {{SV1}}..{{SV6}}: links of the home page service cards
        reps['{{SV%d}}' % i] = rel(p, service_path(lang, k))
    for k, v in pg.get('reps', {}).items():
        reps[k] = v
    for k, v in reps.items():
        text = text.replace(k, v)
    # root-relative asset paths written in the templates -> relative to this page
    pre = '../' * len([x for x in p.split('/') if x])
    if pre:
        text = re.sub(r'(src|href|srcset)="(img|logos|fonts|css|js)/', r'\1="' + pre + r'\2/', text)
    for left in re.findall(r'\{\{[^}]*\}\}|data-k=|data-kp=|data-kal=|data-a="', text):
        problems.append('%s: leftover %s' % (p, left))
    return text


WEBP_SKIP = re.compile(r'<meta\b[^>]*>|<script type="application/ld\+json">.*?</script>', re.S)


def webpify(text):
    """img/NAME.jpg -> img/NAME.webp in the page body when a WebP copy exists (about a third lighter). Left alone on purpose:
    <meta> tags (og:image, twitter:image: social networks want JPEG) and the JSON-LD blocks."""
    def swap(m):
        return m.group(0)[:-4] + '.webp' if os.path.exists(os.path.join(OUT, 'img', m.group(1) + '.webp')) else m.group(0)
    parts, last, out = [], 0, []
    for m in WEBP_SKIP.finditer(text):
        out.append(re.sub(r'img/([A-Za-z0-9_-]+)\.jpg', swap, text[last:m.start()]))
        out.append(m.group(0))
        last = m.end()
    out.append(re.sub(r'img/([A-Za-z0-9_-]+)\.jpg', swap, text[last:]))
    return ''.join(out)


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if path.endswith('.html'):
        text = webpify(text)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)
    written.append(os.path.relpath(path, OUT))


# ------------------------------------------------------------------ cards and fragments
def cover_img(p, pg_path, eager=False, cls=''):
    w, h = img_size(p['cover']) or (1200, 630)
    style = ' style="object-position:%s"' % esc(p['cover_pos']) if p['cover_pos'] else ''
    return '<img src="%s" width="%d" height="%d" alt="%s"%s%s decoding="async"%s>' % (
        p['cover'], w, h, esc(p['cover_alt']), ' loading="lazy"' if not eager else ' fetchpriority="high"', style, cls)


def card(p, pg_path, big=False, foreign=False):
    lang = p['lang']
    href = rel(pg_path, post_path(p))
    lang_attr = ' lang="%s"' % lang if foreign else ''
    badge = '<span class="pc-l">%s</span>' % lang.upper() if foreign else ''
    cat = '<span class="pc-cat">%s</span>' % esc(p['category']) if p['category'] else ''
    return ('<article class="pc%s rv"%s><a class="pc-img stk" href="%s" tabindex="-1" aria-hidden="true">%s</a><div class="pc-b">'
            '<p class="pc-m">%s%s<time datetime="%s">%s</time><span>%s</span></p>'
            '<h3 class="pc-t"><a href="%s">%s</a></h3><p class="pc-x">%s</p>%s</div></article>') % (
        ' pc-big' if big else '', lang_attr, href, cover_img(p, pg_path, eager=big), badge, cat, p['date'].isoformat(), fdate(p['date'], lang),
        ui(lang, 'min', n=p['minutes']), href, esc(p['title']), esc(p['description']),
        '<a class="pc-go" href="%s"><span>%s</span><i aria-hidden="true">→</i></a>' % (href, ui(lang, 'read')) if big else '')


def resolve_links(p, posts, path):
    """[text](post:slug) -> another article in the same language; [text](site:#contact) -> a section of the home page"""
    lang = p['lang']

    def sub(m):
        kind, target = m.group(1), m.group(2)
        if kind == 'site':
            if target in ('', 'home'):
                return 'href="%s"' % rel(path, home_path(lang))
            if target == 'blog':
                return 'href="%s"' % rel(path, blog_path(lang))
            return 'href="%s%s"' % (rel(path, home_path(lang)), target)
        q = next((x for x in posts if x['lang'] == lang and x['slug'] == target), None)
        if not q:
            problems.append('%s: link to unknown article "%s" (or it is a draft)' % (p['file'], target))
            return 'href="%s"' % rel(path, blog_path(lang))
        return 'href="%s"' % rel(path, post_path(q))
    return re.sub(r'href="(post|site):([^"]*)"', sub, p['html'])


def alt_map(p, posts):
    """languages in which this article exists (same key)"""
    return {q['lang']: post_path(q) for q in posts if q['key'] == p['key']}


# ------------------------------------------------------------------ home
def build_home(lang, posts):
    own = [p for p in posts if p['lang'] == lang]
    pg = dict(kind='home', lang=lang, path=home_path(lang), links={l: home_path(l) for l in LANGS}, hreflang={l: home_path(l) for l in LANGS},
              feed=blog_path(lang) + 'feed.xml' if own else None)
    meta = META[lang]
    teaser = ''
    if len(own) >= TEASER:
        cards = ''.join(card(p, pg['path']) for p in own[:TEASER])
        teaser = ('<section class="white blogsec" id="blog"><div class="wrap"><div class="bs-head"><div><div class="eyebrow">%s</div><h2>%s</h2></div>'
                  '<a class="btn line-d" href="%s"><span>%s</span><i aria-hidden="true">→</i></a></div><div class="pgrid">%s</div></div></section>') % (
            ui(lang, 'blog'), ui(lang, 'home_t'), rel(pg['path'], blog_path(lang)), ui(lang, 'all'), cards)
    org = {'@type': ['Organization', 'ProfessionalService'], '@id': SITE + '#org', 'name': 'InvibeGlobal',
           'alternateName': 'invibeglobal', 'url': url(pg['path']), 'logo': SITE + 'logos/icon-192.png', 'image': SITE + 'img/og.jpg',
           'description': meta['ld'], 'inLanguage': lang, 'email': 'i@invibeglobal.ru', 'telephone': '+905330189770',
           'address': {'@type': 'PostalAddress', 'streetAddress': 'Küçükbakkalköy Mah. Kayışdağı Cad. Allianz Plaza No: 1/108',
                       'addressLocality': 'Ataşehir', 'addressRegion': 'İstanbul', 'addressCountry': 'TR'},
           'areaServed': 'TR', 'knowsLanguage': ['tr', 'en', 'ru'],
           'sameAs': ['https://www.instagram.com/invibeglobal/', 'https://www.linkedin.com/company/invibeglobal', 'https://www.youtube.com/@invibeglobal', 'https://clutch.co/profile/nvibeglobal', 'https://www.sortlist.com/agency/invibeglobal', 'https://www.eventplanner.net/directory/15659_invibeglobal.html', 'https://t.me/invibeglobalistanbul']}
    faq_ld = {'@type': 'FAQPage', '@id': url(pg['path']) + '#faq', 'url': url(pg['path']) + '#faq', 'inLanguage': lang,
              'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faq.pairs(lang, STR)]}
    ld = {'@context': 'https://schema.org', '@graph': [org, faq_ld]}
    frag = turkeymap.render()
    GEN_KEYS.update(re.findall(r'data-k="(\w+)"', frag))
    fq_frag = faq.render()
    GEN_KEYS.update(re.findall(r'data-k="(\w+)"', fq_frag))
    pg['reps'] = {'{{TITLE}}': esc(meta['title']), '{{DESC}}': esc(meta['desc']), '{{LDJSON}}': jdump(ld), '{{BLOGSEC}}': teaser,
                  '{{MAP}}': translate(frag, lang), '{{FAQ}}': translate(fq_frag, lang), '{{OGIMG}}': SITE + 'img/og.jpg'}
    write(out_file(pg['path']), finish(rd('template.html'), pg))


# ------------------------------------------------------------------ blog index
def build_blog_index(lang, posts):
    own = [p for p in posts if p['lang'] == lang]
    own_keys = {p['key'] for p in own}
    others = [p for p in posts if p['lang'] != lang and p['key'] not in own_keys]
    fallback = not own
    langs_with_posts = [l for l in LANGS if any(p['lang'] == l for p in posts)]
    pages_n = 1 + max(0, -(-(len(own) - (PER_PAGE + 1)) // PER_PAGE))
    base_hreflang = {l: blog_path(l) for l in langs_with_posts}
    base_links = {l: blog_path(l) for l in LANGS}
    for n in range(1, pages_n + 1):
        path = blog_path(lang, n)
        chunk = own[:PER_PAGE + 1] if n == 1 else own[PER_PAGE + 1 + (n - 2) * PER_PAGE:PER_PAGE + 1 + (n - 1) * PER_PAGE]
        pg = dict(kind='blog', lang=lang, path=path, links=base_links, hreflang=base_hreflang if (n == 1 and not fallback) else {lang: path},
                  feed=blog_path(lang) + 'feed.xml' if own else None)
        title = ui(lang, 'idx_title') + ('' if n == 1 else ' · ' + ui(lang, 'page_n', n=n, m=pages_n))
        desc = ui(lang, 'idx_desc')
        featured = ''
        chunk_all = list(chunk)
        if n == 1 and chunk:
            featured = card(chunk[0], path, big=True)
            chunk = chunk[1:]
        grid = ''.join(card(p, path) for p in chunk)
        pager = ''
        if pages_n > 1:
            def pl(k, label, rel_):
                return '<a href="%s" rel="%s">%s</a>' % (rel(path, blog_path(lang, k)), rel_, label)
            pager = '<nav class="pager" aria-label="%s">' % esc(ui(lang, 'pages'))
            pager += pl(n - 1, '← ' + ui(lang, 'newer'), 'prev') if n > 1 else '<span></span>'
            pager += '<span class="pn">%s</span>' % ui(lang, 'page_n', n=n, m=pages_n)
            pager += pl(n + 1, ui(lang, 'older') + ' →', 'next') if n < pages_n else '<span></span>'
            pager += '</nav>'
        extra = ''
        if others and n == pages_n:
            extra = ('<div class="other"><h2 class="oh">%s</h2><p class="lead">%s</p><div class="pgrid">%s</div></div>') % (
                ui(lang, 'other_t'), ui(lang, 'other_p' if own else 'empty_p'), ''.join(card(p, path, foreign=True) for p in others[:24]))
        crumbs = [(ui(lang, 'home'), home_path(lang)), (ui(lang, 'blog'), None)]
        ld = {'@context': 'https://schema.org', '@graph': [
            {'@type': 'Blog', '@id': url(blog_path(lang)) + '#blog', 'name': 'InvibeGlobal ' + ui(lang, 'blog'), 'url': url(blog_path(lang)), 'description': desc,
             'inLanguage': lang, 'publisher': {'@id': SITE + '#org'},
             'blogPost': [{'@type': 'BlogPosting', 'headline': p['title'], 'url': url(post_path(p)), 'datePublished': p['date'].isoformat()} for p in chunk_all]},
            breadcrumb_ld(lang, crumbs, path)]}
        robots = 'noindex, follow' if fallback else 'index, follow, max-image-preview:large'
        pg['reps'] = {
            '{{TITLE}}': esc(title + ' | InvibeGlobal'), '{{DESC}}': esc(desc), '{{LDJSON}}': jdump(ld), '{{ROBOTS}}': robots,
            '{{OGIMG}}': SITE + 'img/og.jpg', '{{OGTYPE}}': 'website', '{{ARTMETA}}': '',
            '{{H1}}': ui(lang, 'idx_h1'), '{{LEAD}}': ui(lang, 'idx_lead'), '{{EYEBROW}}': ui(lang, 'blog'),
            '{{CRUMBS}}': crumbs_html(lang, crumbs, path), '{{ALLH}}': ('<h2 class="vh">%s</h2>' % ui(lang, 'all')) if chunk_all else '', '{{FEATURED}}': featured, '{{GRID}}': ('<div class="pgrid">%s</div>' % grid) if grid else '',
            '{{PAGER}}': pager, '{{OTHER}}': extra, '{{CTA}}': cta_block(lang, path),
            '{{RSS}}': ('<a class="rss" href="%s">%s</a>' % (rel(path, blog_path(lang) + 'feed.xml'), ui(lang, 'rss'))) if own else '',
        }
        write(out_file(path), finish(rd('blog', 'index.html'), pg))


def breadcrumb_ld(lang, crumbs, path):
    items = []
    for i, (name, p) in enumerate(crumbs, 1):
        it = {'@type': 'ListItem', 'position': i, 'name': name}
        if p:
            it['item'] = url(p)
        else:
            it['item'] = url(path)
        items.append(it)
    return {'@type': 'BreadcrumbList', 'itemListElement': items}


def crumbs_html(lang, crumbs, path):
    parts = []
    for name, p in crumbs:
        parts.append('<li><a href="%s">%s</a></li>' % (rel(path, p), esc(name)) if p else '<li aria-current="page">%s</li>' % esc(name))
    return '<nav class="crumbs" aria-label="%s"><ol>%s</ol></nav>' % (esc(ui(lang, 'crumbs')), ''.join(parts))


def cta_block(lang, path):
    return ('<section class="dark tex ctaband"><div class="wrap"><div><h2>%s</h2><p class="lead">%s</p></div>'
            '<a class="btn solid pink" href="%s"><span>%s</span><i aria-hidden="true">→</i></a></div></section>') % (
        ui(lang, 'cta_t'), ui(lang, 'cta_p'), rel(path, home_path(lang)) + '#contact', ui(lang, 'cta_b'))


# ------------------------------------------------------------------ post pages
def build_post(p, posts):
    lang, path = p['lang'], post_path(p)
    alts = alt_map(p, posts)
    pg = dict(kind='post', lang=lang, path=path, links={l: alts.get(l) or blog_path(l) for l in LANGS},
              hreflang=alts if len(alts) > 1 else {lang: path}, feed=blog_path(lang) + 'feed.xml')
    own = [q for q in posts if q['lang'] == lang]
    i = own.index(p)
    newer = own[i - 1] if i > 0 else None
    older = own[i + 1] if i + 1 < len(own) else None
    # related: shared category or tags first, then newest
    def score(q):
        return (2 if q['category'] and q['category'] == p['category'] else 0) + len(set(q['tags']) & set(p['tags']))
    rel_posts = sorted([q for q in own if q is not p], key=lambda q: (score(q), q['date']), reverse=True)[:3]
    crumbs = [(ui(lang, 'home'), home_path(lang)), (ui(lang, 'blog'), blog_path(lang)), (p['title'], None)]
    heads = [h for h in p['heads'] if h[0] == 2]
    toc = ''
    if len(heads) >= 3:
        toc = '<nav class="toc" aria-label="%s"><p class="toc-t">%s</p><ol>%s</ol></nav>' % (
            esc(ui(lang, 'toc')), ui(lang, 'toc'), ''.join('<li><a href="#%s">%s</a></li>' % (h[1], esc(h[2])) for h in heads))
    w, h_ = img_size(p['cover']) or (1200, 630)
    full_title = p['seo_title'] or p['title']
    page_title = full_title if 'InvibeGlobal' in full_title else full_title + ' | InvibeGlobal'
    author = {'@type': 'Organization', 'name': p['author'], 'url': SITE} if p['author'] in ('InvibeGlobal', '') else {'@type': 'Person', 'name': p['author']}
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'BlogPosting', '@id': url(path) + '#article', 'headline': p['title'][:110], 'description': p['description'],
         'image': [SITE + p['cover']], 'datePublished': p['date'].isoformat(), 'dateModified': (p['updated'] or p['date']).isoformat(),
         'author': author, 'publisher': {'@id': SITE + '#org'}, 'mainEntityOfPage': {'@type': 'WebPage', '@id': url(path)},
         'inLanguage': lang, 'wordCount': p['words'], 'articleSection': p['category'] or None, 'keywords': ', '.join(p['tags']) or None},
        {'@type': 'Organization', '@id': SITE + '#org', 'name': 'InvibeGlobal', 'url': SITE, 'logo': {'@type': 'ImageObject', 'url': SITE + 'logos/icon-192.png'}},
        breadcrumb_ld(lang, crumbs, path)]}
    ld['@graph'][0] = {k: v for k, v in ld['@graph'][0].items() if v}
    art = '<meta property="article:published_time" content="%s">\n<meta property="article:modified_time" content="%s">\n' % (
        p['date'].isoformat(), (p['updated'] or p['date']).isoformat())
    if p['category']:
        art += '<meta property="article:section" content="%s">\n' % esc(p['category'])
    for t in p['tags']:
        art += '<meta property="article:tag" content="%s">\n' % esc(t)
    share_url = url(path)
    shares = ('<div class="share" data-url="%s" data-title="%s"><span class="sh-l">%s</span>'
              '<a href="https://wa.me/?text=%s" target="_blank" rel="noopener">WhatsApp</a>'
              '<a href="https://t.me/share/url?url=%s&amp;text=%s" target="_blank" rel="noopener">Telegram</a>'
              '<a href="https://www.linkedin.com/sharing/share-offsite/?url=%s" target="_blank" rel="noopener">LinkedIn</a>'
              '<button type="button" class="sh-copy" data-ok="%s">%s</button></div>') % (
        esc(share_url), esc(p['title']), ui(lang, 'share'), esc(requote(p['title'] + ' ' + share_url)), esc(requote(share_url)), esc(requote(p['title'])),
        esc(requote(share_url)), esc(ui(lang, 'copied')), ui(lang, 'copy'))
    pager = ''
    if newer or older:
        pager = '<nav class="pp" aria-label="%s">%s%s</nav>' % (
            esc(ui(lang, 'adj')),
            ('<a class="pp-o" href="%s"><small>← %s</small><span>%s</span></a>' % (rel(path, post_path(older)), ui(lang, 'prev'), esc(older['title']))) if older else '<span></span>',
            ('<a class="pp-n" href="%s"><small>%s →</small><span>%s</span></a>' % (rel(path, post_path(newer)), ui(lang, 'next'), esc(newer['title']))) if newer else '<span></span>')
    related = ''
    if rel_posts:
        related = '<section class="light relsec"><div class="wrap"><h2>%s</h2><div class="pgrid">%s</div></div></section>' % (
            ui(lang, 'related'), ''.join(card(q, path) for q in rel_posts))
    upd = ''
    if p['updated'] and p['updated'] != p['date']:
        upd = '<span>%s: <time datetime="%s">%s</time></span>' % (ui(lang, 'updated'), p['updated'].isoformat(), fdate(p['updated'], lang))
    pg['reps'] = {
        '{{TITLE}}': esc(page_title), '{{DESC}}': esc(p['description']), '{{LDJSON}}': jdump(ld), '{{ROBOTS}}': 'index, follow, max-image-preview:large',
        '{{OGIMG}}': SITE + p['cover'], '{{OGTYPE}}': 'article', '{{ARTMETA}}': art, '{{H1}}': esc(p['title']), '{{LEAD}}': esc(p['description']),
        '{{CATEGORY}}': ('<span class="pc-cat">%s</span>' % esc(p['category'])) if p['category'] else '',
        '{{DATE}}': '<time datetime="%s">%s</time>' % (p['date'].isoformat(), fdate(p['date'], lang)), '{{UPDATED}}': upd,
        '{{READ}}': ui(lang, 'min', n=p['minutes']), '{{AUTHOR}}': esc(p['author']), '{{BYLINE}}': ui(lang, 'by'),
        '{{CRUMBS}}': crumbs_html(lang, crumbs, path), '{{COVER}}': cover_img(p, path, eager=True), '{{COVERW}}': str(w), '{{COVERH}}': str(h_),
        '{{TOC}}': toc, '{{ARTCLS}}': ' has-toc' if toc else '', '{{BODY}}': resolve_links(p, posts, path), '{{SHARE}}': shares, '{{PAGER}}': pager, '{{RELATED}}': related, '{{CTA}}': cta_block(lang, path),
        '{{BACK}}': '<a class="back" href="%s">← %s</a>' % (rel(path, blog_path(lang)), ui(lang, 'all')),
    }
    write(out_file(path), finish(rd('blog', 'post.html'), pg))


def requote(s):
    from urllib.parse import quote
    return quote(s, safe='')


# ------------------------------------------------------------------ service pages
def pic(src, alt_key, lang, eager=False):
    """<img> of a site photo with its real size and the alt text of the page language (strings.json "alt")"""
    w, h = img_size(src) or (1400, 933)
    return '<img src="%s" width="%d" height="%d" alt="%s"%s decoding="async">' % (
        src, w, h, esc(S['alt'][alt_key][lang]), ' fetchpriority="high"' if eager else ' loading="lazy"')


def qlink(h):
    """the first "Invibe Quest" in already escaped text becomes a link to the Quest site"""
    return h.replace('Invibe Quest', '<a class="ext" href="https://questinvibe.com" target="_blank" rel="noopener">Invibe Quest</a>', 1)


def company():
    try:
        c = json.loads(rd('legal.json'))
    except OSError:
        c = {}
    return {k: str(c.get(k, '')).strip() for k in ('unvan', 'isletme', 'vergi_dairesi', 'vergi_no', 'mersis', 'esnaf_sicil', 'oda')}


def kunye(lang):
    """footer line with the legal entity data that has been filled in (empty string when none)"""
    c, L = company(), legal.LABELS[lang]
    parts = [('unvan', c['unvan']), ('vd', c['vergi_dairesi']), ('vn', c['vergi_no']), ('mersis', c['mersis']), ('esnaf', c['esnaf_sicil'])]
    parts = ['%s: %s' % (L[k], esc(v)) for k, v in parts if v]
    return '<br>' + ' · '.join(parts) if parts else ''


def controller_line(lang):
    c, L = company(), legal.LABELS[lang]
    parts = [('unvan', c['unvan']), ('isletme', c['isletme']), ('vd', c['vergi_dairesi']), ('vn', c['vergi_no']), ('mersis', c['mersis']),
             ('esnaf', c['esnaf_sicil']), ('oda', c['oda'])]
    return '; '.join('%s: %s' % (L[k], v) for k, v in parts if v)


def build_legal(lang):
    t = legal.TEXT[lang]
    path = legal_path(lang)
    pg = dict(kind='legal', lang=lang, path=path, links={l: legal_path(l) for l in LANGS}, hreflang={l: legal_path(l) for l in LANGS})
    crumbs = [(ui(lang, 'home'), home_path(lang)), (t['crumb'], None)]
    title = t['seo'] + ' | InvibeGlobal'
    body = []
    for h, items in t['body']:
        body.append('<h2>%s</h2>' % esc(h))
        for it in items:
            if isinstance(it, list):
                body.append('<ul>%s</ul>' % ''.join('<li>%s</li>' % esc(x) for x in it))
            elif it == '{CONTROLLER}':
                line = controller_line(lang)
                if line:
                    body.append('<p>%s</p>' % esc(line))
            else:
                body.append('<p>%s</p>' % esc(it))
        # a list of bullets directly given as an item of a one-item section ([[...]]) is handled above
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebPage', '@id': url(path) + '#page', 'name': t['h1'], 'url': url(path), 'description': t['desc'], 'inLanguage': lang,
         'isPartOf': {'@id': SITE + '#org'}}, org_node(), breadcrumb_ld(lang, crumbs, path)]}
    pg['reps'] = {
        '{{TITLE}}': esc(title), '{{DESC}}': esc(t['desc']), '{{LDJSON}}': jdump(ld), '{{ROBOTS}}': 'index, follow',
        '{{OGIMG}}': SITE + 'img/og.jpg', '{{CRUMBS}}': crumbs_html(lang, crumbs, path), '{{EYEBROW}}': esc(t['crumb']),
        '{{H1}}': esc(t['h1']), '{{LEAD}}': esc(t['lead']), '{{BODY}}': '\n'.join(body), '{{UPDATED}}': esc(t['updated']),
    }
    write(out_file(path), finish(rd('legal', 'page.html'), pg))


def org_node():
    return {'@type': 'Organization', '@id': SITE + '#org', 'name': 'InvibeGlobal', 'url': SITE,
            'logo': {'@type': 'ImageObject', 'url': SITE + 'logos/icon-192.png'},
            'founder': {'@type': 'Person', 'name': 'Okay Yıldız', 'jobTitle': 'Co-founder', 'image': SITE + 'img/okay-yildiz.jpg'}}


def svc_card(lang, key, from_path):
    """card of the overview page (same markup as an article card)"""
    cover, alt = services.META[key]['cover']
    href = rel(from_path, service_path(lang, key))
    return ('<article class="pc rv"><a class="pc-img stk" href="%s" tabindex="-1" aria-hidden="true">%s</a><div class="pc-b">'
            '<p class="pc-m"><span class="pc-cat">%02d</span></p><h3 class="pc-t"><a href="%s">%s</a></h3><p class="pc-x">%s</p>'
            '<a class="pc-go" href="%s"><span>%s</span><i aria-hidden="true">→</i></a></div></article>') % (
        href, pic(cover, alt, lang), services.ORDER.index(key) + 1, href, esc(svc_name(lang, key)), esc(SVC[lang][key][1]), href, ui(lang, 'sv_go'))


def build_hub(lang):
    """/hizmetler/, /en/services/, /ru/services/: overview of the six services (uses the blog index template)"""
    path = hub_path(lang)
    pg = dict(kind='hub', lang=lang, path=path, links={l: hub_path(l) for l in LANGS}, hreflang={l: hub_path(l) for l in LANGS})
    crumbs = [(ui(lang, 'home'), home_path(lang)), (ui(lang, 'sv_crumb'), None)]
    title, desc = ui(lang, 'sv_hub_t') + ' | InvibeGlobal', ui(lang, 'sv_hub_d')
    if len(title) > (70 if lang == 'ru' else 62):
        warnings.append('%s: <title> is %d characters' % (path, len(title)))
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'CollectionPage', '@id': url(path) + '#page', 'name': ui(lang, 'sv_hub_h1'), 'url': url(path), 'description': desc, 'inLanguage': lang,
         'about': {'@id': SITE + '#org'},
         'mainEntity': {'@type': 'ItemList', 'itemListElement': [
             {'@type': 'ListItem', 'position': i, 'name': svc_name(lang, k), 'url': url(service_path(lang, k))} for i, k in enumerate(services.ORDER, 1)]}},
        org_node(), breadcrumb_ld(lang, crumbs, path)]}
    pg['reps'] = {
        '{{TITLE}}': esc(title), '{{DESC}}': esc(desc), '{{LDJSON}}': jdump(ld), '{{ROBOTS}}': 'index, follow, max-image-preview:large',
        '{{OGIMG}}': SITE + 'img/og.jpg', '{{OGTYPE}}': 'website', '{{ARTMETA}}': '',
        '{{H1}}': esc(ui(lang, 'sv_hub_h1')), '{{LEAD}}': esc(ui(lang, 'sv_hub_lead')), '{{EYEBROW}}': ui(lang, 'sv_crumb'),
        '{{CRUMBS}}': crumbs_html(lang, crumbs, path), '{{ALLH}}': '<h2 class="vh">%s</h2>' % ui(lang, 'sv_crumb'), '{{FEATURED}}': '',
        '{{GRID}}': '<div class="pgrid">%s</div>' % ''.join(svc_card(lang, k, path) for k in services.ORDER),
        '{{PAGER}}': '', '{{OTHER}}': '', '{{CTA}}': cta_block(lang, path), '{{RSS}}': '',
    }
    write(out_file(path), finish(rd('blog', 'index.html'), pg))


def build_service(lang, key, posts):
    m, t = services.META[key], services.TEXT[lang][key]
    path = service_path(lang, key)
    n = services.ORDER.index(key) + 1
    name = svc_name(lang, key)
    pg = dict(kind='service', lang=lang, path=path, links={l: service_path(l, key) for l in LANGS}, hreflang={l: service_path(l, key) for l in LANGS})
    crumbs = [(ui(lang, 'home'), home_path(lang)), (ui(lang, 'sv_crumb'), hub_path(lang)), (name, None)]
    title = t['seo'] + ' | InvibeGlobal'
    if len(title) > (70 if lang == 'ru' else 62):
        warnings.append('%s: <title> is %d characters (search results show about 60)' % (path, len(title)))
    if not 70 <= len(t['desc']) <= 175:
        warnings.append('%s: description is %d characters (aim for 120-160)' % (path, len(t['desc'])))
    cover, cover_alt = m['cover']
    w, h = img_size(cover) or (1400, 933)
    for src, _alt in [m['cover']] + m['pair']:
        if not os.path.exists(os.path.join(OUT, src)):
            problems.append('%s: image not found: %s' % (path, src))
    scope = ''.join('<li class="rv"><span class="sn" aria-hidden="true">%02d</span><h3>%s</h3><p>%s</p></li>' % (
        i, qlink(esc(a)), esc(b) if 'Invibe Quest' in a else qlink(esc(b))) for i, (a, b) in enumerate(t['scope'], 1))
    tips = ''.join('<li class="rv"><span class="tn" aria-hidden="true">%02d</span><h3>%s</h3><p>%s</p></li>' % (i, esc(a), esc(b))
                   for i, (a, b) in enumerate(t['tips'], 1))
    faq_html = ''.join('<details class="fq" name="faq"%s><summary><span>%s</span></summary><div class="fa"><p>%s</p></div></details>' % (
        ' open' if i == 0 else '', esc(q), qlink(esc(a))) for i, (q, a) in enumerate(t['faq']))
    pair = ''.join('<figure class="stk %s">%s</figure>' % (c, pic(src, ak, lang)) for (src, ak), c in zip(m['pair'], ('a', 'b')))
    own = [q for q in posts if q['lang'] == lang]
    rel_posts = [q for s in m['posts'] for q in own if q['slug'] == s]
    bg = iter(['white', 'light'])
    related = ''
    if len(rel_posts) >= 2:
        related = '<section class="%s relsec"><div class="wrap"><h2>%s</h2><div class="pgrid">%s</div></div></section>' % (
            next(bg), ui(lang, 'sv_rel'), ''.join(card(q, path) for q in rel_posts[:3]))
    others = '<section class="%s osec"><div class="wrap"><h2>%s</h2><ul class="oth">%s</ul></div></section>' % (
        next(bg), ui(lang, 'sv_more'), ''.join(
            '<li class="rv"><a class="oc" href="%s"><span class="oc-n lb" aria-hidden="true">%02d</span><span class="oc-t">%s</span><i aria-hidden="true">→</i></a></li>' % (
                rel(path, service_path(lang, k)), i, esc(svc_name(lang, k))) for i, k in enumerate(services.ORDER, 1) if k != key))
    country = {'tr': 'Türkiye', 'en': 'Turkey', 'ru': 'Турция'}[lang]
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'Service', '@id': url(path) + '#service', 'name': t['h1'], 'serviceType': name, 'description': t['desc'], 'url': url(path),
         'inLanguage': lang, 'image': SITE + cover, 'areaServed': {'@type': 'Country', 'name': country}, 'provider': {'@id': SITE + '#org'},
         'hasOfferCatalog': {'@type': 'OfferCatalog', 'name': ui(lang, 'sv_scope'), 'itemListElement': [
             {'@type': 'Offer', 'itemOffered': {'@type': 'Service', 'name': a, 'description': b}} for a, b in t['scope']]}},
        {'@type': 'FAQPage', '@id': url(path) + '#faq', 'url': url(path), 'inLanguage': lang,
         'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in t['faq']]},
        org_node(), breadcrumb_ld(lang, crumbs, path)]}
    pg['reps'] = {
        '{{TITLE}}': esc(title), '{{DESC}}': esc(t['desc']), '{{LDJSON}}': jdump(ld), '{{ROBOTS}}': 'index, follow, max-image-preview:large',
        '{{OGIMG}}': SITE + cover, '{{COVERW}}': str(w), '{{COVERH}}': str(h), '{{CRUMBS}}': crumbs_html(lang, crumbs, path),
        '{{EYEBROW}}': '%s %02d' % (ui(lang, 'svc'), n), '{{H1}}': esc(t['h1']), '{{LEAD}}': esc(t['lead']), '{{COVER}}': pic(cover, cover_alt, lang, eager=True),
        '{{SCOPEH}}': ui(lang, 'sv_scope'), '{{INTRO}}': esc(t['intro']), '{{SCOPE}}': scope, '{{TIPSH}}': ui(lang, 'sv_tips'), '{{TIPS}}': tips,
        '{{PAIR}}': pair, '{{FAQEYE}}': esc(name), '{{FAQH}}': ui(lang, 'sv_faq'), '{{FAQ}}': faq_html, '{{RELATED}}': related, '{{OTHERS}}': others,
        '{{CTA}}': cta_block(lang, path),
    }
    write(out_file(path), finish(rd('services', 'service.html'), pg))


# ------------------------------------------------------------------ feeds, sitemap, redirects
def build_feed(lang, posts):
    own = [p for p in posts if p['lang'] == lang]
    if not own:
        return
    items = ''
    for p in own[:30]:
        items += ('<item><title>%s</title><link>%s</link><guid isPermaLink="true">%s</guid><pubDate>%s</pubDate>%s<description>%s</description>'
                  '<content:encoded><![CDATA[%s]]></content:encoded></item>\n') % (
            esc(p['title']), url(post_path(p)), url(post_path(p)),
            format_datetime(datetime.datetime.combine(p['date'], datetime.time(9, 0), tzinfo=datetime.timezone.utc)),
            ('<category>%s</category>' % esc(p['category'])) if p['category'] else '', esc(p['description']),
            re.sub(r'href="(?:post|site):[^"]*"', 'href="%s"' % url(post_path(p)), p['html']).replace(']]>', ']]&gt;').replace('src="img/', 'src="%simg/' % SITE).replace('href="img/', 'href="%simg/' % SITE))
    feed = ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">\n'
            '<channel><title>InvibeGlobal %s</title><link>%s</link><description>%s</description><language>%s</language>'
            '<atom:link href="%s" rel="self" type="application/rss+xml"/>\n%s</channel></rss>\n') % (
        ui(lang, 'blog'), url(blog_path(lang)), esc(ui(lang, 'idx_desc')), lang, url(blog_path(lang) + 'feed.xml'), items)
    write(os.path.join(OUT, blog_path(lang).lstrip('/'), 'feed.xml'), feed)


def build_sitemap(posts):
    sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']

    def entry(loc, alts, prio, freq, lastmod=None):
        sm.append('  <url>\n    <loc>%s</loc>' % url(loc))
        if lastmod:
            sm.append('    <lastmod>%s</lastmod>' % lastmod)
        if len(alts) > 1:
            for l, a in alts.items():
                sm.append('    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (l, url(a)))
            sm.append('    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % url(alts.get('en') or list(alts.values())[0]))
        sm.append('    <changefreq>%s</changefreq>\n    <priority>%s</priority>\n  </url>' % (freq, prio))
    latest = max([p['date'] for p in posts], default=None)
    homes = {l: home_path(l) for l in LANGS}
    for l in LANGS:
        entry(homes[l], homes, '1.0' if l == 'tr' else '0.9', 'monthly', latest.isoformat() if latest else None)
    hubs = {l: hub_path(l) for l in LANGS}
    for l in LANGS:
        entry(hubs[l], hubs, '0.8', 'monthly')
    for k in services.ORDER:
        alts = {l: service_path(l, k) for l in LANGS}
        for l in LANGS:
            entry(alts[l], alts, '0.8', 'monthly')
    lg = {l: legal_path(l) for l in LANGS}
    for l in LANGS:
        entry(lg[l], lg, '0.3', 'yearly')
    idx = {l: blog_path(l) for l in LANGS if any(p['lang'] == l for p in posts)}
    for l, pth in idx.items():
        entry(pth, idx, '0.8', 'weekly', max(p['date'] for p in posts if p['lang'] == l).isoformat())
    for p in posts:
        entry(post_path(p), alt_map(p, posts), '0.7', 'monthly', (p['updated'] or p['date']).isoformat())
    sm.append('</urlset>')
    write(os.path.join(OUT, 'sitemap.xml'), '\n'.join(sm) + '\n')


OLD_PAGES = {'tr/about': '/#about', 'tr/gallery': '/#gallery', 'tr/contact': '/#contact', 'tr/services': hub_path('tr'),
             'tr/services/corporate-events': service_path('tr', 'corporate'), 'tr/services/exclusive-events': service_path('tr', 'private'),
             'tr/services/transfer': hub_path('tr'), 'tr/services/video-production': service_path('tr', 'video'),
             'tr/russian': '/ru/', 'tr/privacy': legal_path('tr'), 'tr/terms': legal_path('tr')}


def build_redirects(posts):
    """redirect rules and small redirect pages for the URLs of the previous (Bonero) site"""
    red = {'/tr': '/', '/tr/blog': '/blog/'}
    for p in posts:
        if p['lang'] == 'tr':
            red['/tr/blog/%s' % p['slug']] = post_path(p)
            red['/en/blog/%s' % p['slug']] = post_path(p)
            red['/ru/blog/%s' % p['slug']] = post_path(p)
    for p in posts:
        for a in p['aliases']:
            for l in LANGS:
                red['/%s/blog/%s' % (l if l != 'tr' else 'tr', a)] = post_path(p)
    for p in posts:  # a real page of that language wins over the old redirect
        if p['lang'] != 'tr':
            red.pop('/%s/blog/%s' % (p['lang'], p['slug']), None)
    try:
        extra = json.loads(rd('redirects.json'))
    except OSError:
        extra = {}
    for k in extra:
        if not k.startswith('/') or k.endswith('/') or re.search(r'\s', k):
            problems.append('redirects.json: "%s" must start with / and not end with / (the build adds the trailing-slash form itself)' % k)
    red.update(extra)
    for old, new in OLD_PAGES.items():
        red['/' + old] = new
    lines = ['# generated by _src/build.py: 301 redirects from the previous site (Netlify / Cloudflare Pages format)']
    for old in sorted(red):
        lines.append('%s %s 301' % (old, red[old]))
        lines.append('%s/ %s 301' % (old, red[old]))
    text = '\n'.join(lines) + '\n'
    problems.extend(check_redirects(text))
    write(os.path.join(OUT, '_redirects'), text)
    # static fallback pages (GitHub Pages and other hosts that cannot redirect): only under /tr/
    for old, new in red.items():
        if not old.startswith('/tr'):
            continue
        base, _, anchor = new.partition('#')
        base = base or '/'
        dest = rel(old + '/', base) + ('#' + anchor if anchor else '')
        page = ('<!DOCTYPE html>\n<html lang="tr"><head><meta charset="utf-8"><title>InvibeGlobal</title>'
                '<meta name="robots" content="noindex, follow"><link rel="canonical" href="%s">'
                '<meta http-equiv="refresh" content="0; url=%s"></head><body><p><a href="%s">%s</a></p>'
                '<script>location.replace(%s)</script></body></html>\n') % (url(base), esc(dest), esc(dest), esc(url(new)), json.dumps(dest))
        write(os.path.join(OUT, old.lstrip('/'), 'index.html'), page)


# ------------------------------------------------------------------ main
def main():
    for d in ('blog', 'en', 'ru', 'tr', 'hizmetler', 'gizlilik'):
        shutil.rmtree(os.path.join(OUT, d), ignore_errors=True)
    FILEVER.update(prepare_assets())
    posts = load_posts()
    print('%d posts: %s' % (len(posts), ', '.join('%s %d' % (l, sum(1 for p in posts if p['lang'] == l)) for l in LANGS)))
    problems.extend(services.check())
    for l in LANGS:
        build_home(l, posts)
        build_hub(l)
        build_legal(l)
        for k in services.ORDER:
            build_service(l, k, posts)
        build_blog_index(l, posts)
        build_feed(l, posts)
    for p in posts:
        build_post(p, posts)
    build_sitemap(posts)
    build_redirects(posts)
    write(os.path.join(OUT, '_headers'), rd('headers.txt'))
    # strings sanity
    used = set(re.findall(r'data-k="(\w+)"', rd('template.html') + ''.join(PARTIALS.values()))) | \
        {'p_' + k for k in re.findall(r'data-kp="(\w+)"', rd('template.html'))} | set(re.findall(r'data-kal="(\w+)"', rd('template.html'))) | GEN_KEYS
    for l in ('en', 'ru'):
        unused = sorted(set(STR[l]) - used)
        if unused:
            problems.append('unused %s keys: %s' % (l, ', '.join(unused)))
    if set(STR['en']) != set(STR['ru']):
        problems.append('EN/RU key difference: %s' % sorted(set(STR['en']) ^ set(STR['ru'])))
    for l in ('en', 'ru'):
        miss = sorted(set(UI['tr']) - set(UI[l]))
        if miss:
            problems.append('ui %s is missing: %s' % (l, ', '.join(miss)))
    print('wrote %d files' % len(written))
    if warnings:
        print('\nSEO notes:')
        for w in warnings:
            print(' ~', w)
    if problems:
        print('\nPROBLEMS:')
        for q in problems:
            print(' -', q)
        sys.exit(1)
    print('ok')


main()
