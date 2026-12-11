"""Strip other sites' trackers and ads from an HTML5 title before adding it.

Usage:
  python3 scripts/clean-html-title.py public/apps/<slug> "<Name>"

In every .html file in the folder it removes <script> tags that load or set up
Google Analytics/Tag Manager, AdSense, OneSignal push, arc.io, AdinPlay, Baidu
and similar, plus leftover mirror-site scripts (/js/main.js, /cloak.js), and
sets the page <title> to <Name>. Then check the title in a browser: anything
it still loads from another host shows up in the Network tab.
"""
import html, pathlib, re, sys

BAD = (r'googletagmanager|googlesyndication|google-analytics|onesignal|arc\.io|adinplay|igroutka|'
       r'goatcounter|gz-associates|hm\.baidu|wgplayer|statcounter|histats|mc\.yandex|adsbygoogle|'
       r'gtag\(|dataLayer|OneSignal|aiptag|_hmt|GoogleAnalyticsObject')
SCRIPT = re.compile(r'<script\b[^>]*>.*?</script\s*>', re.S | re.I)
ADSLOT = re.compile(r'<ins\b[^>]*adsbygoogle[^>]*>.*?</ins>', re.S | re.I)
MIRROR = re.compile(r'<script\b[^>]*src=["\']/(js/main\.js|cloak\.js)["\'][^>]*>\s*</script>', re.I)


def clean(folder: pathlib.Path, name: str) -> int:
    removed = 0
    for f in folder.rglob('*.htm*'):
        t = f.read_text(errors='surrogateescape')
        before = len(SCRIPT.findall(t)) + len(ADSLOT.findall(t)) + len(MIRROR.findall(t))
        t2 = SCRIPT.sub(lambda m: '' if re.search(BAD, m.group(0)) else m.group(0), t)
        t2 = MIRROR.sub('', ADSLOT.sub('', t2))
        if f.name == 'index.html' and f.parent == folder:
            title = f'<title>{html.escape(name)}</title>'
            t2, n = re.subn(r'<title[^>]*>.*?</title>', title, t2, count=1, flags=re.S | re.I)
            if not n:
                t2 = re.sub(r'(<head[^>]*>)', r'\1' + title, t2, count=1, flags=re.I)
        removed += before - (len(SCRIPT.findall(t2)) + len(ADSLOT.findall(t2)) + len(MIRROR.findall(t2)))
        if t2 != t:
            f.write_text(t2, errors='surrogateescape')
    for junk in [*folder.rglob('ahrefs_*'), *folder.rglob('@source.txt'), *folder.rglob('webcopy-origin.txt')]:
        junk.unlink()
    return removed


if __name__ == '__main__':
    folder, name = pathlib.Path(sys.argv[1]), sys.argv[2]
    if not (folder / 'index.html').exists():
        sys.exit(f'{folder} has no index.html')
    print(f'removed {clean(folder, name)} tracker/ad tags')
    big = [p for p in folder.rglob('*') if p.is_file() and p.stat().st_size > 25 * 1024 * 1024]
    if big:
        sys.exit('over 25 MiB (Cloudflare will refuse these): ' + ', '.join(map(str, big)))
