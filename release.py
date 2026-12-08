#!/usr/bin/env python3
"""Copies the current build of my version (dev/) to beta/, the link shared with people.
beta/ only changes when this is run, so dev work never reaches it by accident.
Run: python3 build.py && python3 release.py"""
import pathlib,shutil,json,time
root=pathlib.Path(__file__).parent;src=root/'dev';dst=root/'beta';dst.mkdir(exist_ok=True)
for f in ['index.html','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']:shutil.copy(src/f,dst/f)
m=json.loads((src/'manifest.webmanifest').read_text());m.update(name='Spotter',short_name='Spotter',id='./beta/')
(dst/'manifest.webmanifest').write_text(json.dumps(m))
sw=(src/'sw.js').read_text().replace("'spotter-dev-v3'",f"'spotter-beta-{int(time.time())}'").replace("startsWith('spotter-dev')","startsWith('spotter-beta')")
assert 'spotter-beta-' in sw;(dst/'sw.js').write_text(sw)
print('released dev/ to beta/')
