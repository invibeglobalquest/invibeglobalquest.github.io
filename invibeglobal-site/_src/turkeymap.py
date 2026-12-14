"""Dotted map of Turkey for the home page (standard library only).

render() returns an HTML fragment: layered inline SVGs (dots, twinkling dots, routes) plus the city pins as a real <ul>.
The text inside carries data-k markers, so build.py runs the page translator over the fragment.

The outline is Natural Earth 1:110m "Admin 0 - Countries" (public domain, naturalearthdata.com), stored as lon/lat rings in
map/turkey.json. To add or move a city edit CITIES below; nothing else needs to change.
"""
import json
import math
import os

HERE = os.path.dirname(os.path.abspath(__file__))

# lon0, lon1, lat0, lat1 of the drawn area (Turkey spans lon 26.0-44.8, lat 35.8-42.1; the rest is margin for labels)
LON0, LON1, LAT0, LAT1 = 25.5, 45.3, 35.5, 42.5
W = 1000                                             # viewBox width; the height follows from the projection
COS = math.cos(math.radians(38.8))                   # equirectangular, x squeezed by cos(mid latitude) so Turkey is not stretched
S = W / ((LON1 - LON0) * COS)
H = round((LAT1 - LAT0) * S)
DX = 13.0                                            # dot spacing (viewBox units); rows are offset by half a step (hex grid)
DY = DX * 0.866
NEAR = 46                                            # dots closer than this to a city glow

# translation key of the name, its Turkish text, lon, lat, side of the label (u=above, r=right, l=left, b=below, br=below and to the right), kind
# (the English and Russian names live in strings.json under the same key; kind: "hq" = head office, "you" = hollow "your city" pin)
CITIES = [
    ('c1', 'İstanbul', 28.978, 41.008, 'u', 'hq'),
    ('c2', 'Ankara', 32.860, 39.930, 'r', ''),
    ('c3', 'Antalya', 30.710, 36.900, 'r', ''),
    ('c4', 'Kapadokya', 34.830, 38.640, 'br', ''),
    ('c5', 'Bodrum', 27.430, 37.040, 'b', ''),
    ('c6', 'İzmir', 27.140, 38.420, 'r', ''),
    ('mp_you', 'Sizin şehriniz', 40.300, 38.900, 'u', 'you'),
]
BOW = 0.17                                           # how far the routes arc away from a straight line


def proj(lon, lat):
    return (lon - LON0) * COS * S, (LAT1 - lat) * S


def _inside(x, y, rings):
    """even-odd point in polygon test over all rings"""
    hit = False
    for ring in rings:
        j = len(ring) - 1
        for i in range(len(ring)):
            xi, yi = ring[i]
            xj, yj = ring[j]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
                hit = not hit
            j = i
    return hit


def _num(v):
    s = ('%.1f' % v).rstrip('0').rstrip('.')
    return s if s else '0'


def _path(points):
    """dots as zero-length subpaths (round caps draw them): M x y h0 m dx 0 h0 ... ; points are (row, col) sorted by row then col"""
    out, row, last = [], None, 0
    for r, c, x, y in points:
        if r != row:
            out.append('M%s %sh0' % (_num(x), _num(y)))
            row, last = r, c
        else:
            out.append('m%sh0' % ('%d 0' % round((c - last) * DX)))
            last = c
    return ''.join(out)


def render():
    rings = [[proj(lon, lat) for lon, lat in ring] for ring in json.load(open(os.path.join(HERE, 'map', 'turkey.json'), encoding='utf-8'))]
    pins = [(k, proj(lon, lat), side, kind) for k, _, lon, lat, side, kind in CITIES]
    base, near, tw1, tw2 = [], [], [], []
    seed = 7
    rows = int(H / DY)
    for r in range(rows):
        y = DY * (r + 0.5)
        for c in range(int(W / DX)):
            x = DX * (c + 0.5 + 0.5 * (r % 2))
            if x > W - 4 or not _inside(x, y, rings):
                continue
            seed = (seed * 0x41C64E6D + 12345) & 0x7fffffff   # classic LCG constants
            rnd = (seed >> 8) % 100
            item = (r, c, x, y)
            if any(math.hypot(x - px, y - py) < NEAR for _, (px, py), _, _ in pins):
                near.append(item)
            elif rnd < 5:
                tw1.append(item)
            elif rnd < 10:
                tw2.append(item)
            else:
                base.append(item)

    # routes: from the head office to every other pin, arcing to the left of the direction of travel
    hx, hy = pins[0][1]
    routes, comets = [], []
    for i, (k, (px, py), side, kind) in enumerate(pins[1:], 1):
        dx, dy = px - hx, py - hy
        ln = math.hypot(dx, dy)
        cx, cy = (hx + px) / 2 + dy / ln * BOW * ln * 2, (hy + py) / 2 - dx / ln * BOW * ln * 2
        cy = max(cy, 6)
        d = 'M%s %sQ%s %s %s %s' % (_num(hx), _num(hy), _num(cx), _num(cy), _num(px), _num(py))
        routes.append('<path class="rt%s" style="--i:%d" d="%s"/>' % (' you' if kind == 'you' else '', i, d))
        comets.append('<path class="cm" style="--i:%d;--t:%.1fs" pathLength="100" d="%s"/>' % (i, 2.6 + ln / 150, d))

    svg = lambda cls, inner: ('<svg class="%s" viewBox="0 0 %d %d" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">%s</svg>'
                              % (cls, W, H, inner))
    li = []
    for i, (k, (px, py), side, kind) in enumerate(pins):
        label = '<b data-k="%s">%s</b>' % (k, CITIES[i][1])
        if kind == 'hq':
            label += '<small data-k="mp_hq">Merkez</small>'
        li.append('<li class="pin %s%s" style="left:%.2f%%;top:%.2f%%;--i:%d"><i class="d" aria-hidden="true"></i><span class="t">%s</span></li>' % (
            side, ' ' + kind if kind else '', px / W * 100, py / H * 100, i, label))
    return (
        '<figure class="map rv" style="aspect-ratio:%d/%d">'
        '%s%s%s%s'
        '<ul class="pins">%s</ul>'
        '<figcaption class="vh" data-k="mp_cap">Türkiye haritası: merkez ofis İstanbul. Ankara, Antalya, Kapadokya, Bodrum ve İzmir başta olmak üzere her şehirde hizmet.</figcaption>'
        '</figure>') % (
        W, H,
        svg('mdots', '<path class="d0" d="%s"/><path class="dn" d="%s"/>' % (_path(base), _path(near))),
        svg('mtw a', '<path d="%s"/>' % _path(tw1)),
        svg('mtw b', '<path d="%s"/>' % _path(tw2)),
        svg('mroutes', ''.join(routes) + ''.join(comets)),
        ''.join(li))


if __name__ == '__main__':          # python3 turkeymap.py  -> prints size info
    frag = render()
    print('viewBox %d x %d, %d bytes' % (W, H, len(frag.encode('utf-8'))))
