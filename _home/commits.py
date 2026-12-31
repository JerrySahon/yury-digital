"""Commits of JerrySahon since September for the plate on the home page. Run from the repository root.
commits-base.json: commits counted in all repositories, private too, on 31 December 2026 (GitHub's own calendar misses an old mail address). Later days: the public calendar."""
import json, re, urllib.request
h = urllib.request.urlopen(urllib.request.Request('https://github.com/users/JerrySahon/contributions', headers={'User-Agent': 'yury.digital'}), timeout=30).read().decode()
day = {m[1]: m[0] for m in re.findall(r'data-date="([\d-]+)"[^>]*?id="([^"]+)"', h)} or {i: d for d, i in re.findall(r'data-date="([\d-]+)"[^>]*?id="([^"]+)"', h)}
out = {day[i]: 0 if n == 'No' else int(n) for i, n in re.findall(r'<tool-tip[^>]*for="([^"]+)"[^>]*>(No|\d+) contribution', h) if i in day}
out = [[d, n] for d, n in sorted(out.items()) if d >= '2026-09-01']; assert len(out) > 30, 'GitHub changed the page'
base = json.load(open('_home/commits-base.json')); out = base + [x for x in out if x[0] > base[-1][0]]
json.dump(out, open('commits.json', 'w'), separators=(',', ':')); print(len(out), 'days', sum(n for _, n in out))
