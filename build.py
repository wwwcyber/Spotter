#!/usr/bin/env python3
"""Builds dev/index.html (my version) from src/shell.html and the ordered files in src/js/.
The JS files are joined inside one { } block, so they share one scope exactly as before.
Run: python3 build.py   (checks syntax and duplicate top-level names, then writes dev/index.html)"""
import pathlib,re,subprocess,sys,collections
root=pathlib.Path(__file__).parent
js=sorted((root/'src/js').glob('*.js'))
code='\n'.join(f.read_text().rstrip('\n') for f in js)
# duplicate top-level declarations (the mistake that broke builds before)
names=collections.Counter(re.findall(r'^(?:const|let|function|async function)\s+([A-Za-z_$][\w$]*)',code,re.M))
dups=[n for n,c in names.items() if c>1]
if dups: sys.exit('Duplicate top-level names: '+', '.join(dups))
shell=(root/'src/shell.html').read_text()
out=shell.replace('<!--APP-->','<script>\n{\n'+code+'\n}\n</script>')
tmp=root/'.check.js';tmp.write_text('{\n'+code+'\n}\n')
r=subprocess.run(['node','--check',str(tmp)],capture_output=True,text=True);tmp.unlink()
if r.returncode: sys.exit(r.stderr)
(root/'dev/index.html').write_text(out)
print(f'built dev/index.html: {len(out)//1024} KB from {len(js)} files')
