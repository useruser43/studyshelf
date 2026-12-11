"""Build a Break Room card picture (480x300 JPEG): a frame of the title in action.

Usage:
  python3 scripts/make-shot.py <slug> --flashpoint <flashpoint id>
  python3 scripts/make-shot.py <slug> <image file or URL>
  python3 scripts/make-shot.py --all          # every title with an id in flashpoint-logos.json

Writes public/shots/<slug>.jpg (cover-cropped to 16:10), downloaded once and
self-hosted, so visitors never contact Flashpoint. Picked up on the next build.
Titles with no Flashpoint screenshot: capture one with scripts/capture-shot.mjs.
Requires Pillow.
"""
import io, json, os, sys, urllib.request
from PIL import Image

W, H = 480, 300
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'shots')


def load(src: str) -> Image.Image:
    if src.startswith('http'):
        req = urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0'})
        return Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read()))
    return Image.open(src)


def fp_url(i: str) -> str:
    return f'https://infinity.unstable.life/images/Screenshots/{i[:2]}/{i[2:4]}/{i}.png'


def shot(im: Image.Image) -> Image.Image:
    im = im.convert('RGB')
    s = max(W / im.width, H / im.height)
    im = im.resize((max(W, round(im.width * s)), max(H, round(im.height * s))), Image.LANCZOS)
    l, t = (im.width - W) // 2, (im.height - H) // 2
    return im.crop((l, t, l + W, t + H))


def save(slug: str, src: str) -> None:
    os.makedirs(OUT, exist_ok=True)
    out = os.path.join(OUT, f'{slug}.jpg')
    shot(load(src)).save(out, 'JPEG', quality=80, optimize=True, progressive=True)
    print('wrote', os.path.normpath(out))


if __name__ == '__main__':
    args = sys.argv[1:]
    if args == ['--all']:
        ids = json.load(open(os.path.join(HERE, 'flashpoint-logos.json')))
        for slug, v in ids.items():
            if not v.get('id') or os.path.exists(os.path.join(OUT, f'{slug}.jpg')):
                continue
            try:
                save(slug, fp_url(v['id']))
            except Exception as e:  # no screenshot for this id
                print('skip', slug, e)
    elif len(args) == 3 and args[1] == '--flashpoint':
        save(args[0], fp_url(args[2]))
    elif len(args) == 2:
        save(args[0], args[1])
    else:
        sys.exit(__doc__)
