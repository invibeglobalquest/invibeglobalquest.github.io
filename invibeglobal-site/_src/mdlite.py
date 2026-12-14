"""A very small Markdown renderer for the InvibeGlobal blog (standard library only).

Supported: front matter, headings (#..####; "#" is rendered as h2 because the post title is the page h1), paragraphs,
bullet and numbered lists (one nested level), blockquotes, horizontal rules, tables, fenced code, images with
captions, raw HTML blocks, and inline bold / italic / code / links / images / autolinks.
"""
import html
import re

TR = str.maketrans({'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'Ç': 'c', 'Ğ': 'g', 'İ': 'i', 'I': 'i',
                    'Ö': 'o', 'Ş': 's', 'Ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u', 'é': 'e'})
RU = dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя',
              ['a', 'b', 'v', 'g', 'd', 'e', 'e', 'zh', 'z', 'i', 'y', 'k', 'l', 'm', 'n', 'o', 'p', 'r', 's', 't', 'u', 'f',
               'h', 'ts', 'ch', 'sh', 'sch', '', 'y', '', 'e', 'yu', 'ya']))


def slugify(text, default='bolum'):
    t = text.translate(TR).lower()
    t = ''.join(RU.get(c, c) for c in t)
    t = re.sub(r'[^a-z0-9]+', '-', t).strip('-')
    return t or default


def parse_front_matter(text):
    """returns (meta, body); meta values are str, bool or list[str]"""
    text = text.lstrip('﻿')
    if not text.startswith('---'):
        return {}, text
    m = re.match(r'---[ \t]*\n(.*?)\n---[ \t]*(?:\n|$)', text, re.S)
    if not m:
        return {}, text
    meta = {}
    for line in m.group(1).split('\n'):
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        k, _, v = line.partition(':')
        k, v = k.strip(), v.strip()
        if v.startswith('[') and v.endswith(']'):
            meta[k] = [x.strip().strip('"\'') for x in v[1:-1].split(',') if x.strip()]
        elif v.lower() in ('true', 'false'):
            meta[k] = v.lower() == 'true'
        else:
            if len(v) >= 2 and v[0] == v[-1] and v[0] in '"\'':
                v = v[1:-1]
            meta[k] = v
    return meta, text[m.end():]


def esc(s):
    return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def _text_escape(s):
    s = re.sub(r'&(?!#?\w+;)', '&amp;', s)
    return re.sub(r'<(?![a-zA-Z/!])', '&lt;', s)


def inline(s, site_host='invibeglobal.com'):
    codes = []

    def keep_code(m):
        codes.append('<code>' + esc(m.group(1)) + '</code>')
        return '\x00%d\x00' % (len(codes) - 1)

    s = re.sub(r'`([^`]+)`', keep_code, s)
    s = _text_escape(s)
    # images
    s = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)',
               lambda m: '<img src="%s" alt="%s" loading="lazy" decoding="async">' % (m.group(2), esc(m.group(1))), s)

    # links
    def link(m):
        url = m.group(2)
        rel = ''
        if re.match(r'https?://', url) and site_host not in url:
            rel = ' rel="noopener"'
        elif url.startswith('mailto:') or url.startswith('tel:'):
            rel = ''
        title = ' title="%s"' % esc(m.group(3)) if m.group(3) else ''
        return '<a href="%s"%s%s>%s</a>' % (url, title, rel, m.group(1))

    s = re.sub(r'\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)', link, s)
    s = re.sub(r'&lt;(https?://[^\s&]+)&gt;', r'<a href="\1" rel="noopener">\1</a>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<!\w)__(.+?)__(?!\w)', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', s)
    s = re.sub(r'(?<![\w])_(?!\s)(.+?)(?<!\s)_(?![\w])', r'<em>\1</em>', s)
    s = re.sub(r'  \n', '<br>\n', s)
    return re.sub(r'\x00(\d+)\x00', lambda m: codes[int(m.group(1))], s)


HTML_BLOCK = re.compile(r'^<(div|figure|iframe|section|table|details|aside|hr|p|ul|ol|blockquote|h[1-6]|video|picture|script|style|nav)\b', re.I)
LIST_RE = re.compile(r'^(\s*)([-*+]|\d+[.)])\s+(.*)$')


def render(md):
    """returns (html, headings, word_count); headings = [(level, id, text)]"""
    lines = md.replace('\r\n', '\n').replace('\r', '\n').split('\n')
    out, heads, used = [], [], set()
    i, n = 0, len(lines)

    def hid(text):
        base = slugify(re.sub(r'<[^>]+>', '', text))
        k, c = base, 2
        while k in used:
            k, c = '%s-%d' % (base, c), c + 1
        used.add(k)
        return k

    def para_html(text):
        text = text.strip()
        m = re.fullmatch(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)', text)
        if m:
            cap = '<figcaption>%s</figcaption>' % inline(m.group(3)) if m.group(3) else ''
            return '<figure><img src="%s" alt="%s" loading="lazy" decoding="async">%s</figure>' % (m.group(2), esc(m.group(1)), cap)
        return '<p>%s</p>' % inline(text)

    while i < n:
        line = lines[i]
        if not line.strip():
            i += 1
            continue
        # fenced code
        if line.startswith('```'):
            j = i + 1
            while j < n and not lines[j].startswith('```'):
                j += 1
            out.append('<pre><code>%s</code></pre>' % esc('\n'.join(lines[i + 1:j])))
            i = j + 1
            continue
        # heading
        m = re.match(r'^(#{1,4})\s+(.*?)\s*#*\s*$', line)
        if m:
            lvl = max(2, len(m.group(1)))
            text = m.group(2)
            ident = hid(text)
            heads.append((lvl, ident, re.sub(r'<[^>]+>', '', inline(text))))
            out.append('<h%d id="%s">%s</h%d>' % (lvl, ident, inline(text), lvl))
            i += 1
            continue
        # hr
        if re.match(r'^(-{3,}|\*{3,}|_{3,})\s*$', line):
            out.append('<hr>')
            i += 1
            continue
        # raw html block
        if HTML_BLOCK.match(line):
            j = i
            while j < n and lines[j].strip():
                j += 1
            out.append('\n'.join(lines[i:j]))
            i = j
            continue
        # blockquote
        if line.startswith('>'):
            j = i
            buf = []
            while j < n and lines[j].startswith('>'):
                buf.append(re.sub(r'^>\s?', '', lines[j]))
                j += 1
            inner, _, _ = render('\n'.join(buf))
            out.append('<blockquote>%s</blockquote>' % inner)
            i = j
            continue
        # table
        if '|' in line and i + 1 < n and re.match(r'^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$', lines[i + 1]):
            def cells(r):
                r = r.strip()
                if r.startswith('|'):
                    r = r[1:]
                if r.endswith('|'):
                    r = r[:-1]
                return [c.strip() for c in r.split('|')]
            head = cells(line)
            j = i + 2
            rows = []
            while j < n and '|' in lines[j] and lines[j].strip():
                rows.append(cells(lines[j]))
                j += 1
            t = '<div class="tbl"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>' % (
                ''.join('<th>%s</th>' % inline(c) for c in head),
                ''.join('<tr>%s</tr>' % ''.join('<td>%s</td>' % inline(c) for c in r) for r in rows))
            out.append(t)
            i = j
            continue
        # list
        if LIST_RE.match(line):
            j = i
            items = []  # (indent, ordered, text)
            while j < n:
                lm = LIST_RE.match(lines[j])
                if lm:
                    items.append([len(lm.group(1).replace('\t', '    ')), lm.group(2)[0].isdigit(), lm.group(3)])
                    j += 1
                elif lines[j].strip() and lines[j].startswith('  ') and items:
                    items[-1][2] += ' ' + lines[j].strip()
                    j += 1
                else:
                    break
            base = min(x[0] for x in items)
            html_l, stack = [], []

            def close_to(depth):
                while len(stack) > depth:
                    html_l.append('</li></%s>' % stack.pop())

            for ind, ordered, text in items:
                depth = 1 if ind > base else 0
                tag = 'ol' if ordered else 'ul'
                if len(stack) == depth + 1:
                    html_l.append('</li><li>%s' % inline(text))
                elif len(stack) < depth + 1:
                    html_l.append('<%s><li>%s' % (tag, inline(text)))
                    stack.append(tag)
                else:
                    close_to(depth + 1)
                    html_l.append('</li><li>%s' % inline(text))
                    continue
            close_to(0)
            out.append(''.join(html_l))
            i = j
            continue
        # paragraph
        j = i
        buf = []
        while j < n and lines[j].strip() and not re.match(r'^(#{1,4}\s|```|>|-{3,}\s*$)', lines[j]) and not (j > i and LIST_RE.match(lines[j])) and not (j > i and HTML_BLOCK.match(lines[j])):
            buf.append(lines[j])
            j += 1
        out.append(para_html('\n'.join(buf)))
        i = j
    text_only = re.sub(r'<[^>]+>', ' ', ' '.join(out))
    words = len(re.findall(r'[^\W_]+', html.unescape(text_only)))
    return '\n'.join(out), heads, words
