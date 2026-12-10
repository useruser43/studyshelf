"""Build a Break Room card image (320x320 JPEG) from a logo.

Usage:
  python3 scripts/make-card.py <slug> <logo file or URL>
  python3 scripts/make-card.py <slug> --flashpoint <flashpoint id>

Writes public/thumbs/<slug>.jpg: the whole logo centered on a blurred,
darkened cover-fill of itself (no cropping, no flat bars). The card is picked
up automatically on the next build. Requires Pillow (python3 -m pip install pillow).

Find a Flashpoint id with:  python3 scripts/flashpoint-search.py "platform:Flash <title words>"
(add  dev:"Developer Name"  to narrow it down).
"""
import io, os, sys, urllib.request
from PIL import Image, ImageEnhance, ImageFilter

SIZE, PAD = 320, 14


def load(src: str) -> Image.Image:
    if src.startswith('http'):
        req = urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0'})
        return Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read()))
    return Image.open(src)


def card(im: Image.Image) -> Image.Image:
    im = im.convert('RGBA')
    s = max(SIZE / im.width, SIZE / im.height)
    bg = im.convert('RGB').resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    l, t = (bg.width - SIZE) // 2, (bg.height - SIZE) // 2
    bg = bg.crop((l, t, l + SIZE, t + SIZE)).filter(ImageFilter.GaussianBlur(18))
    bg = ImageEnhance.Brightness(bg).enhance(0.45)
    s = min((SIZE - 2 * PAD) / im.width, (SIZE - 2 * PAD) / im.height)
    fg = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    bg.paste(fg, ((SIZE - fg.width) // 2, (SIZE - fg.height) // 2), fg)
    return bg


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    slug = sys.argv[1]
    if sys.argv[2] == '--flashpoint':
        i = sys.argv[3]
        src = f'https://infinity.unstable.life/images/Logos/{i[:2]}/{i[2:4]}/{i}.png'
    else:
        src = sys.argv[2]
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'thumbs')
    out = os.path.join(root, f'{slug}.jpg')
    card(load(src)).save(out, 'JPEG', quality=82, optimize=True, progressive=True)
    print('wrote', os.path.normpath(out))
