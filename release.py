#!/usr/bin/env python3
"""Publishes the current alpha build to dev/ and/or beta/.
The built file is the same everywhere; it reads its mode from the page path, so dev-only features stay in dev.
dev/ and beta/ only change when this is run, so work in alpha doesn't reach them by accident.
  python3 build.py && python3 release.py both   (dev and beta)
  python3 release.py dev | beta"""
import pathlib,shutil,json,time,re,sys
root=pathlib.Path(__file__).parent;src=root/'alpha'
what=sys.argv[1] if len(sys.argv)>1 else ''
if what not in('dev','beta','both'):sys.exit('usage: release.py dev|beta|both')
NAMES={'dev':('Spotter Dev','./dev/'),'beta':('Spotter','./beta/')}
for tgt in(['dev','beta'] if what=='both' else [what]):
    dst=root/tgt;dst.mkdir(exist_ok=True)
    for f in ['index.html','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']:shutil.copy(src/f,dst/f)
    nm,id_=NAMES[tgt];m=json.loads((src/'manifest.webmanifest').read_text());m.update(name=nm,short_name=nm,id=id_)
    (dst/'manifest.webmanifest').write_text(json.dumps(m))
    sw=re.sub(r"'spotter-alpha[^']*'",f"'spotter-{tgt}-{int(time.time())}'",(src/'sw.js').read_text(),count=1).replace("startsWith('spotter-alpha')",f"startsWith('spotter-{tgt}')")
    assert f'spotter-{tgt}-' in sw;(dst/'sw.js').write_text(sw)
    print(f'released alpha build to {tgt}/')
