#!/usr/bin/env python3
"""Makes the Android launcher icons and splash images from the web icons. Run once after an icon change:
  python3 -I native/icons.py . native/android/app/src/main/res   (from the repo root; needs Pillow)"""
import sys,pathlib
from PIL import Image,ImageDraw
root=pathlib.Path(sys.argv[1]);res=pathlib.Path(sys.argv[2])
mask=Image.open(root/'icon-maskable-512.png').convert('RGBA');plain=Image.open(root/'icon-512.png').convert('RGBA')
D={'mdpi':1,'hdpi':1.5,'xhdpi':2,'xxhdpi':3,'xxxhdpi':4}
for d,k in D.items():
    fg=int(108*k);mask.resize((fg,fg),Image.LANCZOS).save(res/f'mipmap-{d}/ic_launcher_foreground.png')
    L=int(48*k);ic=plain.resize((L,L),Image.LANCZOS);ic.save(res/f'mipmap-{d}/ic_launcher.png')
    m=Image.new('L',(L*4,L*4),0);ImageDraw.Draw(m).ellipse((0,0,L*4-1,L*4-1),fill=255);m=m.resize((L,L),Image.LANCZOS)
    r=Image.new('RGBA',(L,L),(0,0,0,0));r.paste(ic,(0,0),m);r.save(res/f'mipmap-{d}/ic_launcher_round.png')
bg=(0x0e,0x14,0x11,255)
for f in res.glob('drawable*/splash.png'):
    w,h=Image.open(f).size;s=Image.new('RGBA',(w,h),bg);n=int(min(w,h)*0.28);ic=plain.resize((n,n),Image.LANCZOS)
    mm=Image.new('L',(n*4,n*4),0);ImageDraw.Draw(mm).rounded_rectangle((0,0,n*4-1,n*4-1),radius=n*4//5,fill=255);mm=mm.resize((n,n),Image.LANCZOS)
    s.paste(ic,((w-n)//2,(h-n)//2),mm);s.convert('RGB').save(f)
print('icons done')
