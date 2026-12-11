#!/usr/bin/env python3
"""Publishes alpha work to dev/ and/or beta/. It writes files only; it never commits or pushes.

One change (only that change; everything else in dev or beta stays as it is):
  python3 release.py dev --change e8fedc2              one alpha commit
  python3 release.py both --change efe63e8 e8fedc2     several, applied oldest first
  python3 release.py dev --change ac33840..HEAD        a range (its commits that touched src/)
  Add --dry-run to check without writing anything.
  Each commit's edit to src/ is rebuilt the way build.py builds and merged into dev/index.html
  (or beta's) with a three-way merge, so dev's own differences survive. If the change touches lines
  the target doesn't have yet, or uses a top-level name the target lacks, nothing is written and the
  alpha commits it needs are listed. The target's sw.js gets a new cache name so phones update.

What alpha has that dev or beta lacks, by commit:
  python3 release.py dev --pending

Whole build (copies all of alpha over the target, as before; dev's own differences are lost):
  python3 build.py && python3 release.py both          (or dev | beta)
  python3 release.py dev --dry-run                     lists what would come along, writes nothing

A change made straight in dev/index.html (dev only, when Seth asks for it there; no alpha commit):
  python3 release.py dev --direct [--dry-run]         checks dev/index.html for syntax errors and duplicate
                                                       names, then gives dev/sw.js a new cache name"""
import argparse,pathlib,shutil,json,time,re,sys,subprocess,tempfile,difflib,collections
root=pathlib.Path(__file__).resolve().parent;src=root/'alpha'
sys.path.insert(0,str(root));sys.dont_write_bytecode=True
from build import MARK,assemble,top_names,syntax_error
NAMES={'dev':('Spotter Dev','./dev/'),'beta':('Spotter','./beta/')}
FILES=['index.html','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']
DEF=r'^(?:const|let|function|async function)\s+{}\b'

def run(*a):
    r=subprocess.run(['git','-C',str(root),*a],capture_output=True,text=True,encoding='utf-8')
    return r.returncode,r.stdout,r.stderr
def git(*a):
    rc,out,err=run(*a)
    if rc:sys.exit(f'git {" ".join(a)} failed: {err.strip()}')
    return out
def short(c):return git('log','-1','--format=%h  %ad  %s','--date=short',c).strip()

# ---------- the alpha build at any commit, with a map back to src/ ----------
_snap={}
def snapshot(rev):
    """Returns (lines, origin, code): the alpha build at rev, rebuilt from src/ like build.py does.
    origin[i] is (path, line number) of the src line behind built line i, or None for the wrapper."""
    if rev in _snap:return _snap[rev]
    rc,shell,_=run('show',f'{rev}:src/shell.html')
    if rc or MARK not in shell:sys.exit(f'{rev[:7]} has no src/shell.html with {MARK}, so it can\'t be rebuilt and shipped from here.')
    paths=sorted(p for p in git('ls-tree','--name-only',rev,'src/js/').split() if p.endswith('.js'))
    texts=[git('show',f'{rev}:{p}') for p in paths]
    html,code=assemble(shell,texts)
    pre,post=shell.split(MARK,1);k=pre.count('\n')
    origin=[('src/shell.html',i+1) for i in range(k+1)]+[None]
    for p,t in zip(paths,texts):origin+=[(p,i+1) for i in range(t.rstrip('\n').count('\n')+1)]
    origin+=[None]+[('src/shell.html',k+1+d) for d in range(post.count('\n')+1)]
    lines=html.split('\n');assert len(lines)==len(origin),'line map out of step with build.py'
    _snap[rev]=(lines,origin,code);return _snap[rev]

def blame(rev,locs):
    """Maps each (path, line) at rev to the commit that last changed it."""
    by=collections.defaultdict(set)
    for p,n in locs:by[p].add(n)
    out={}
    for p,ns in by.items():
        runs=[]  # consecutive line numbers become one -L range
        for n in sorted(ns):
            if runs and n==runs[-1][1]+1:runs[-1][1]=n
            else:runs.append([n,n])
        args=[x for a,b in runs for x in('-L',f'{a},{b}')]
        for m in re.finditer(r'^([0-9a-f]{40}) \d+ (\d+)',git('blame','--porcelain',*args,rev,'--',p),re.M):
            out[(p,int(m.group(2)))]=m.group(1)
    return out

def by_commit(shas):
    """Counts lines per commit, oldest first, as text lines."""
    order={c:i for i,c in enumerate(git('rev-list','--reverse','--topo-order','HEAD').split())}
    n=collections.Counter(shas)
    return [f'  {short(c)}   ({k} line{"s"*(k!=1)})' for c,k in sorted(n.items(),key=lambda x:order.get(x[0],-1))]

def script_of(html):
    a=html.find('<script>\n{\n');b=html.rfind('\n}\n</script>')
    return html[a+11:b] if a>=0 and b>a else ''

# ---------- one change ----------
def merge3(mine,base,theirs,tgt):
    with tempfile.TemporaryDirectory() as d:
        d=pathlib.Path(d)
        for nm,t in (('m',mine),('b',base),('t',theirs)):(d/nm).write_text(t,encoding='utf-8')
        r=subprocess.run(['git','merge-file','-p','--diff3','-L',tgt,'-L','alpha before','-L','alpha after',
                          str(d/'m'),str(d/'b'),str(d/'t')],capture_output=True,text=True,encoding='utf-8')
    if r.returncode>127:sys.exit('git merge-file failed: '+r.stderr.strip())
    return r.stdout,r.returncode

def conflicts(merged,most=3):
    """A short look at the first few conflicts: what the target has against what alpha had."""
    out=[];cut=lambda s:s if len(s)<=110 else s[:107]+'...'
    for m in re.finditer(r'^<<<<<<< [^\n]*\n(.*?)^\|\|\|\|\|\|\| [^\n]*\n(.*?)^=======\n',merged,re.M|re.S):
        mine,base=m.group(1).splitlines(),m.group(2).splitlines()
        out.append('  target has: '+(' / '.join(cut(l) for l in mine[:2]) or '(nothing)')+(f' (+{len(mine)-2} more)' if len(mine)>2 else ''))
        out.append('  alpha had:  '+(' / '.join(cut(l) for l in base[:2]) or '(nothing)')+(f' (+{len(base)-2} more)' if len(base)>2 else ''))
        if len(out)>=2*most:break
    return out

def present(tlines,bl,nl):
    """How much of a change the target already has: 1 when it holds every line the change adds and none
    it removes, or every added line that alpha still has; else the share of added lines it holds."""
    add=set();rem=set()
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,bl,nl,autojunk=False).get_opcodes():
        if op in('insert','replace'):add.update(range(j1,j2))
        if op in('delete','replace'):rem.update(range(i1,i2))
    eq=lambda a:{i for x,y,n in difflib.SequenceMatcher(None,a,tlines,autojunk=False).get_matching_blocks() for i in range(x,x+n)}
    got=add&eq(nl)
    if got==add and not rem&eq(bl):return 1
    # shipped before and partly changed since: every added line alpha still has, the target has too
    head,tset=set(snapshot('HEAD')[0]),set(tlines);keep=[j for j in add if nl[j] in head]
    if keep and all(nl[j] in tset for j in keep):return 1
    return len(got)/len(add) if add else 0

def why_blocked(tlines,c,tgt):
    """Base lines the change touches (plus one line either side) that the target lacks, blamed in alpha."""
    bl,bo,_=snapshot(c+'^');nl,_,_=snapshot(c)
    lacks=set()
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,bl,tlines,autojunk=False).get_opcodes():
        if op!='equal':lacks.update(range(i1,i2))
    touched=set()
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,bl,nl,autojunk=False).get_opcodes():
        if op!='equal':touched.update(range(max(0,i1-1),min(len(bl),i2+1)))
    idx=sorted(i for i in touched&lacks if bo[i])
    b=blame(c+'^',[bo[i] for i in idx])
    gone,never=[],[]  # lines the target once had and has changed since, and lines it never had
    for i in idx:
        if bo[i] not in b:continue
        line=bl[i].strip()
        had=len(line)>3 and run('log','-1','--format=%h',f'-S{line}','--',f'{tgt}/index.html')[1].strip()
        (gone if had else never).append(b[bo[i]])
    return never,gone

def ship(tgt,commits):
    """Applies the commits to the target's build in memory. Returns the new html, True if nothing changes, or False if blocked."""
    start=(root/tgt/'index.html').read_text(encoding='utf-8');cur=start
    print(f'--- {tgt}')
    for c in commits:
        if not git('diff','--name-only',c+'^',c,'--','src').strip():print(f'skip  {short(c)}: changes nothing in src/');continue
        base,new=snapshot(c+'^'),snapshot(c)
        merged,nconf=merge3(cur,'\n'.join(base[0]),'\n'.join(new[0]),tgt)
        if nconf:
            have=present(cur.split('\n'),base[0],new[0])
            if have==1:print(f'have  {short(c)}: already in {tgt}');continue
            never,gone=why_blocked(cur.split('\n'),c,tgt)
            print(f'STOP  {short(c)}\n  {nconf} spot{"s"*(nconf!=1)} where {tgt} doesn\'t have the lines this change edits.')
            if never:print(f'  It builds on these alpha commits, which {tgt} doesn\'t have (oldest first):');print('\n'.join(by_commit(never)))
            if gone:print(f'  {tgt} once had lines from these alpha commits and has changed them since (its own edits, or later work):');print('\n'.join(by_commit(gone)))
            if not never and not gone:print(f'  {tgt} has its own edits there (not from alpha), so this needs merging by hand.')
            if have>0:print(f'  About {round(have*100)}% of what this change adds is already in {tgt}, so later alpha work may have reached {tgt} already.')
            print('\n'.join(conflicts(merged)));return False
        if merged==cur:print(f'have  {short(c)}: already in {tgt}');continue
        # top-level names the added lines use that the alpha commit defines but the target lacks
        added=[l for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,base[0],new[0],autojunk=False).get_opcodes() if op in('insert','replace') for l in new[0][j1:j2]]
        defs,got=top_names(new[2]),top_names(script_of(merged))
        miss=sorted(n for n in set(re.findall(r'[A-Za-z_$][\w$]*','\n'.join(added))) if n in defs and n not in got)
        if miss:
            locs=[new[1][i] for n in miss for i,l in enumerate(new[0]) if re.match(DEF.format(re.escape(n)),l) and new[1][i]]
            b=blame(c,locs)
            print(f'STOP  {short(c)}\n  It uses {", ".join(miss)}, which {tgt} doesn\'t have. Defined in:')
            print('\n'.join(by_commit([b[x] for x in locs if x in b])));return False
        cur=merged;print(f'ok    {short(c)}')
    if cur==start:print(f'{tgt} already has all of it; nothing to write.');return True
    code=script_of(cur);dups=[n for n,k in top_names(code).items() if k>1]
    if dups:print(f'STOP  the merged {tgt} build would declare {", ".join(dups)} twice.');return False
    err=syntax_error(code)
    if err:print(f'STOP  the merged {tgt} build has a syntax error.\n{err}');return False
    d=difflib.SequenceMatcher(None,start.split('\n'),cur.split('\n'),autojunk=False)
    ch=sum(max(i2-i1,j2-j1) for op,i1,i2,j1,j2 in d.get_opcodes() if op!='equal')
    print(f'{tgt}/index.html would change in {ch} lines; syntax and top-level names check out.')
    return cur

def write(tgt,html):
    (root/tgt/'index.html').write_text(html,encoding='utf-8')
    sw=root/tgt/'sw.js';s,n=re.subn(rf"'spotter-{tgt}-[^']*'",f"'spotter-{tgt}-{int(time.time())}'",sw.read_text(),count=1)
    assert n==1,f'no cache name in {tgt}/sw.js';sw.write_text(s)
    print(f'wrote {tgt}/index.html and a new {tgt}/sw.js cache name. Not committed or pushed.')

def pick(specs):
    shas=[]
    for s in specs:
        if '..' in s:shas+=git('rev-list','--reverse','--topo-order',s,'--','src').split()
        else:
            rc,o,_=run('rev-parse','--verify','--quiet',s+'^{commit}')
            if rc:sys.exit(f'no commit called {s}')
            shas.append(o.strip())
    order={c:i for i,c in enumerate(git('rev-list','--reverse','--topo-order','HEAD').split())}
    for c in shas:
        if c not in order:sys.exit(f'{c[:7]} is not in alpha\'s history (the current branch).')
    if not shas:sys.exit('that range has no commits that touch src/.')
    return sorted(set(shas),key=order.get)

# ---------- what's pending ----------
def pending(tgt):
    lines,origin,_=snapshot('HEAD');tl=(root/tgt/'index.html').read_text(encoding='utf-8').split('\n')
    lacks=[];own=0
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,lines,tl,autojunk=False).get_opcodes():
        if op in('replace','delete'):lacks+=range(i1,i2)
        if op in('replace','insert'):own+=j2-j1
    locs=[origin[i] for i in lacks if origin[i]];b=blame('HEAD',locs)
    print(f'--- {tgt}')
    if not locs:print(f'{tgt} has every line of the committed alpha build.')
    else:print(f'Alpha commits with lines {tgt} doesn\'t have (by the commit that last changed each line, oldest first):');print('\n'.join(by_commit([b[x] for x in locs if x in b])))
    if own:print(f'{tgt} has {own} line{"s"*(own!=1)} alpha doesn\'t: its own edits, or old lines alpha has since changed or removed.')
    if run('status','--porcelain','src')[1].strip():print('Uncommitted src/ edits are not counted.')

# ---------- a change made straight in dev/ ----------
def direct(tgt,dry):
    """Checks an index.html edited by hand (dev only) and gives its sw.js a new cache name."""
    html=(root/tgt/'index.html').read_text(encoding='utf-8')
    m=re.search(r'<script>\n\{\n(.*)\n\}\n</script>',html,re.S)
    if not m:sys.exit(f'could not find the app script in {tgt}/index.html')
    code=m.group(1);dups=[n for n,c in top_names(code).items() if c>1]
    if dups:sys.exit(f'{tgt}/index.html has duplicate top-level names: '+', '.join(dups))
    err=syntax_error(code)
    if err:sys.exit(err)
    if dry:print(f'{tgt}/index.html checks out. dry run: nothing written.');return
    sw=root/tgt/'sw.js';s,n=re.subn(rf"'spotter-{tgt}-[^']*'",f"'spotter-{tgt}-{int(time.time())}'",sw.read_text(),count=1)
    assert n==1,f'no cache name in {tgt}/sw.js';sw.write_text(s)
    print(f'{tgt}/index.html checks out; wrote a new {tgt}/sw.js cache name. Not committed or pushed.')

# ---------- whole build ----------
def full(tgt):
    dst=root/tgt;dst.mkdir(exist_ok=True)
    for f in FILES:shutil.copy(src/f,dst/f)
    nm,id_=NAMES[tgt];m=json.loads((src/'manifest.webmanifest').read_text());m.update(name=nm,short_name=nm,id=id_)
    (dst/'manifest.webmanifest').write_text(json.dumps(m))
    sw=re.sub(r"'spotter-alpha[^']*'",f"'spotter-{tgt}-{int(time.time())}'",(src/'sw.js').read_text(),count=1).replace("startsWith('spotter-alpha')",f"startsWith('spotter-{tgt}')")
    assert f'spotter-{tgt}-' in sw;(dst/'sw.js').write_text(sw)
    print(f'released alpha build to {tgt}/')

if __name__=='__main__':
    ap=argparse.ArgumentParser(description='Publish alpha work to dev/ and/or beta/.',epilog='See the top of release.py for examples.')
    ap.add_argument('target',choices=['dev','beta','both'])
    g=ap.add_mutually_exclusive_group()
    g.add_argument('--change',nargs='+',metavar='COMMIT',help='ship only these alpha commits or ranges (A..B)')
    g.add_argument('--pending',action='store_true',help='list alpha commits the target lacks')
    g.add_argument('--direct',action='store_true',help='dev only: check a hand edit to dev/index.html and bump dev/sw.js')
    ap.add_argument('--dry-run',action='store_true',help='check and report, write nothing')
    a=ap.parse_args()
    tgts=['dev','beta'] if a.target=='both' else [a.target]
    if a.direct:
        if a.target!='dev':sys.exit('--direct is for dev only. Beta changes start in alpha.')
        direct('dev',a.dry_run)
    elif a.pending:[pending(t) for t in tgts]
    elif a.change:
        cs=pick(a.change);res={t:ship(t,cs) for t in tgts}  # check every target before writing any
        if any(r is False for r in res.values()):sys.exit('Stopped: nothing was written to '+' or '.join(f'{t}/' for t in tgts)+'.')
        if a.dry_run:print('dry run: nothing written.')
        else:[write(t,h) for t,h in res.items() if isinstance(h,str)]
    elif a.dry_run:[pending(t) for t in tgts];print('dry run: a whole-build release would bring all of that and drop the target\'s own lines. Nothing written.')
    else:[full(t) for t in tgts]
