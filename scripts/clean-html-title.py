"""Strip other sites' trackers and ads from an HTML5 title before adding it.

Usage:
  python3 scripts/clean-html-title.py public/apps/<slug> "<Name>"
  python3 scripts/clean-html-title.py ~/Documents/studyledge-files/apps/<slug> "<Name>" --storage

--storage is for titles served from R2 (files.studyledge.com), where public/_headers
doesn't apply: it puts the same tracker-blocking CSP into index.html as a <meta> tag.

In every .html file in the folder it removes <script> tags that load or set up
Google Analytics/Tag Manager, AdSense, OneSignal push, arc.io, AdinPlay, Baidu
and similar, plus leftover mirror-site scripts (/js/main.js, /js/all.js, /cloak.js), and
sets the page <title> to <Name>. Then check the title in a browser: anything
it still loads from another host shows up in the Network tab.
"""
import html, pathlib, re, sys

BAD = (r'googletagmanager|googlesyndication|google-analytics|onesignal|arc\.io|adinplay|igroutka|'
       r'goatcounter|gz-associates|hm\.baidu|wgplayer|statcounter|histats|mc\.yandex|adsbygoogle|'
       r'gtag\(|dataLayer|OneSignal|aiptag|_hmt|GoogleAnalyticsObject')
SCRIPT = re.compile(r'<script\b[^>]*>.*?</script\s*>', re.S | re.I)
ADSLOT = re.compile(r'<ins\b[^>]*adsbygoogle[^>]*>.*?</ins>', re.S | re.I)
MIRROR = re.compile(r'<script\b[^>]*src=["\']/(js/main\.js|js/all\.js|cloak\.js)["\'][^>]*>\s*</script>', re.I)


def clean(folder: pathlib.Path, name: str) -> int:
    removed = 0
    for f in folder.rglob('*.htm*'):
        t = f.read_text(errors='surrogateescape')
        before = len(SCRIPT.findall(t)) + len(ADSLOT.findall(t)) + len(MIRROR.findall(t))
        def drop(m):
            if not re.search(BAD, m.group(0)):
                return m.group(0)
            # A long inline script may set up the title as well as a tracker
            # (Slope's start-up code shared one with a proxy hack): keep it
            # and flag it for a person to trim by hand.
            inner = re.sub(r'^<script\b[^>]*>|</script\s*>$', '', m.group(0), flags=re.I)
            if len(inner.strip()) > 800:
                print(f'CHECK BY HAND: {f}: long script mentions a tracker: {" ".join(inner.split())[:120]}')
                return m.group(0)
            return ''
        t2 = SCRIPT.sub(drop, t)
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


def storage_csp() -> str:
    """The /apps/* CSP from public/_headers, minus what a <meta> tag can't carry."""
    headers = (pathlib.Path(__file__).resolve().parent.parent / 'public' / '_headers').read_text()
    block = headers.split('/apps/*', 1)[1]
    csp = re.search(r'Content-Security-Policy:\s*(.+)', block).group(1).strip()
    return '; '.join(p for p in csp.split('; ') if not p.startswith(('frame-ancestors', 'report-')))


def add_meta_csp(folder: pathlib.Path) -> None:
    f = folder / 'index.html'
    t = f.read_text(errors='surrogateescape')
    if 'data-storage-csp' in t:
        return
    tag = f'<meta http-equiv="Content-Security-Policy" data-storage-csp content="{html.escape(storage_csp())}">'
    t, n = re.subn(r'(<head[^>]*>)', lambda m: m.group(1) + tag, t, count=1, flags=re.I)
    if not n:
        t = tag + t
    f.write_text(t, errors='surrogateescape')
    print('added the tracker-blocking CSP as a <meta> tag')


if __name__ == '__main__':
    folder, name = pathlib.Path(sys.argv[1]), sys.argv[2]
    storage = '--storage' in sys.argv[3:]
    if not (folder / 'index.html').exists():
        sys.exit(f'{folder} has no index.html')
    print(f'removed {clean(folder, name)} tracker/ad tags')
    if storage:
        add_meta_csp(folder)
        sys.exit(0)
    big = [p for p in folder.rglob('*') if p.is_file() and p.stat().st_size > 25 * 1024 * 1024]
    if big:
        sys.exit('over 25 MiB (Cloudflare will refuse these): ' + ', '.join(map(str, big)))
