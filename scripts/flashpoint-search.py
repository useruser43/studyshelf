"""Print Flashpoint search candidates for each query given on the command line.

Usage: python3 -I look.py "<query>" ["<query>" ...]
"""
import json, sys, urllib.parse, urllib.request

for q in sys.argv[1:]:
    url = 'https://flashpointarchive.org/api/search?' + urllib.parse.urlencode({'query': q, 'limit': 100})
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        games = json.load(urllib.request.urlopen(req, timeout=90))['games']
    except Exception as e:
        print(f'## {q}: ERROR {e}'); continue
    print(f'## {q}: {len(games)}')
    for g in games[:12]:
        print(f"   {g['id']} | {g['primaryPlatform']:6s} | {g['title'][:55]:55s} | {(g['developer'] or '')[:28]} | logo={bool(g['logoPath'])}")
