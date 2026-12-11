#!/usr/bin/env python3
"""Builds alpha/index.html (the working build) from src/shell.html and the ordered files in src/js/.
The same file runs as alpha, dev or beta depending on the page path, so release.py just copies it.
The JS files are joined inside one { } block, so they share one scope exactly as before.
Run: python3 build.py   (checks syntax and duplicate top-level names, then writes alpha/index.html)
release.py imports assemble(), top_names() and syntax_error() to rebuild older commits the same way."""
import pathlib,re,subprocess,sys,collections,json,shutil,time
root=pathlib.Path(__file__).parent
MARK='<!--APP-->'
def assemble(shell,js_texts):
    """Joins the JS texts (already in filename order) into shell. Returns (html, code)."""
    code='\n'.join(t.rstrip('\n') for t in js_texts)
    return shell.replace(MARK,'<script>\n{\n'+code+'\n}\n</script>'),code
def top_names(code):
    return collections.Counter(re.findall(r'^(?:const|let|function|async function)\s+([A-Za-z_$][\w$]*)',code,re.M))
def syntax_error(code):
    """node --check on the joined script; returns the error text, or '' when it parses."""
    tmp=root/'.check.js';tmp.write_text('{\n'+code+'\n}\n')
    try:r=subprocess.run(['node','--check',str(tmp)],capture_output=True,text=True)
    finally:tmp.unlink()
    return r.stderr if r.returncode else ''

if __name__=='__main__':
    js=sorted((root/'src/js').glob('*.js'))
    out,code=assemble((root/'src/shell.html').read_text(),[f.read_text() for f in js])
    # duplicate top-level declarations (the mistake that broke builds before)
    dups=[n for n,c in top_names(code).items() if c>1]
    if dups: sys.exit('Duplicate top-level names: '+', '.join(dups))
    err=syntax_error(code)
    if err: sys.exit(err)
    a=root/'alpha';a.mkdir(exist_ok=True)
    (a/'index.html').write_text(out)
    for f in ['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']:
        if not (a/f).exists():shutil.copy(root/'dev'/f,a/f)
    m=json.loads((root/'dev/manifest.webmanifest').read_text());m.update(name='Spotter Alpha',short_name='Spotter Alpha',id='./alpha/')
    (a/'manifest.webmanifest').write_text(json.dumps(m))
    sw=(root/'dev/sw.js').read_text()
    sw=re.sub(r"'spotter-dev[^']*'",f"'spotter-alpha-{int(time.time())}'",sw,count=1).replace("startsWith('spotter-dev')","startsWith('spotter-alpha')")
    assert 'spotter-alpha-' in sw;(a/'sw.js').write_text(sw)
    print(f'built alpha/index.html: {len(out)//1024} KB from {len(js)} files')
