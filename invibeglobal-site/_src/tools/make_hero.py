#!/usr/bin/env python3
"""Make the two full-screen hero backgrounds from one landscape photo (needs Pillow and numpy; the site builder itself does not).

    python3 _src/tools/make_hero.py PHOTO.jpg [--out img] [--subject-x 0.49]

Writes  hero-d.jpg  (2400 x 1200, desktop and landscape tablets) and
        hero-m.jpg  (1000 x 1800, phones and portrait tablets) into the --out folder.

Why composites: the text sits on the left of the screen, so the photo's subject (the whirling dervish) has to sit right of
centre. The photo is therefore placed on the right of a wider canvas and its left edge melts into a blurred, darkened copy of
itself; on a very wide screen that gives calm dark space for the headline instead of a hard edge. The phone version is a tall
crop around the subject whose lower part melts into the same dark backdrop, where the headline sits.
--subject-x is where the subject stands in the original photo (0 = left edge, 1 = right edge).
A sharper original (2400 px wide or more) gives a visibly sharper result: the supplied photo is only 1280 px wide.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

INK = (10, 10, 13)


def smooth(t):
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3 - 2 * t)


def backdrop(photo, size, blur, dim):
    """blurred, darkened copy of the photo that covers the whole canvas"""
    w, h = size
    s = max(w / photo.width, h / photo.height)
    big = photo.resize((round(photo.width * s), round(photo.height * s)), Image.LANCZOS)
    x, y = (big.width - w) // 2, (big.height - h) // 2
    big = big.crop((x, y, x + w, y + h))
    # blur a small copy (fast, same look), then scale back up
    small = big.resize((w // 8, h // 8), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur / 8))
    out = small.resize((w, h), Image.BICUBIC)
    out = ImageEnhance.Brightness(out).enhance(dim)
    return out


def shade(im, factor):
    """multiply the picture by factor(x, y) (arrays of pixel columns and rows), e.g. to darken one side"""
    a = np.asarray(im, dtype=np.float32)
    h, w = a.shape[:2]
    xs = np.broadcast_to(np.arange(w, dtype=np.float32)[None, :], (h, w))
    ys = np.broadcast_to(np.arange(h, dtype=np.float32)[:, None], (h, w))
    f = np.asarray(factor(xs, ys), dtype=np.float32)[..., None]
    return Image.fromarray(np.clip(a * f, 0, 255).astype(np.uint8), 'RGB')


def sharpen(im):
    return im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))


def desktop(photo, subject_x, out_path):
    W, H = 2400, 1200
    base = shade(backdrop(photo, (W, H), blur=70, dim=0.6), lambda xs, ys: 0.5 + 0.5 * smooth(xs / (W * 0.45)))
    s = H / photo.height
    sw = round(photo.width * s)
    layer = sharpen(photo.resize((sw, H), Image.LANCZOS))
    if sw >= W:                                     # very wide photo: plain crop, subject at 64 % of the width
        x0 = -round(min(max(subject_x * sw - 0.64 * W, 0), sw - W))
        feather = 0
    else:                                           # normal photo: right-aligned, left edge melts into the backdrop
        x0 = W - sw
        feather = round(W * 0.20)
    canvas = base.copy()
    mask = np.ones((H, W), dtype=np.float32)
    if feather:
        xs = np.arange(W, dtype=np.float32)
        ramp = smooth((xs - x0) / feather)
        mask *= ramp[None, :]
    mask_img = Image.fromarray((mask * 255).astype(np.uint8), 'L')
    placed = Image.new('RGB', (W, H), INK)
    placed.paste(layer, (x0, 0))
    canvas = Image.composite(placed, canvas, mask_img)
    canvas.save(out_path, 'JPEG', quality=76, optimize=True, progressive=True, subsampling='4:2:0')
    return (x0 + subject_x * sw) / W


def mobile(photo, subject_x, out_path):
    W, H = 1000, 1800
    cw = round(photo.width * 0.5)                   # half of the photo's width, centred on the subject
    left = round(min(max(subject_x * photo.width - cw / 2, 0), photo.width - cw))
    crop = photo.crop((left, 0, left + cw, photo.height))
    s = W / cw
    ph = round(photo.height * s)
    layer = sharpen(crop.resize((W, ph), Image.LANCZOS))
    base = shade(backdrop(crop, (W, H), blur=60, dim=0.55), lambda xs, ys: 1.0 - 0.62 * smooth((ys - ph * 0.5) / (H - ph * 0.5)))
    placed = Image.new('RGB', (W, H), INK)
    placed.paste(layer, (0, 0))
    ys = np.arange(H, dtype=np.float32)
    start, end = ph * 0.50, ph * 1.0
    ramp = 1.0 - smooth((ys - start) / (end - start))
    mask_img = Image.fromarray((np.repeat(ramp[:, None], W, axis=1) * 255).astype(np.uint8), 'L')
    canvas = Image.composite(placed, base, mask_img)
    canvas.save(out_path, 'JPEG', quality=76, optimize=True, progressive=True, subsampling='4:2:0')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('photo')
    ap.add_argument('--out', default='img')
    ap.add_argument('--subject-x', type=float, default=0.49)
    a = ap.parse_args()
    if not os.path.isfile(a.photo):
        sys.exit('photo not found: ' + a.photo)
    photo = Image.open(a.photo).convert('RGB')
    if photo.width < photo.height:
        sys.exit('please use a landscape photo')
    os.makedirs(a.out, exist_ok=True)
    pos = desktop(photo, a.subject_x, os.path.join(a.out, 'hero-d.jpg'))
    mobile(photo, a.subject_x, os.path.join(a.out, 'hero-m.jpg'))
    print('hero-d.jpg: subject at %.0f %% of the width; hero-m.jpg written (%dx%d source)' % (pos * 100, photo.width, photo.height))


if __name__ == '__main__':
    main()
