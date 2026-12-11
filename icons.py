#!/usr/bin/env python3
"""Draws each channel's app icons in its own color, so alpha, dev and beta can be told apart on a home screen.
  python3 icons.py alpha [dev beta]   writes <channel>/icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png
The shapes are the logo in src/shell.html (96-unit viewBox). build.py runs it for alpha; release.py doesn't touch
icons, so run it for dev or beta when their icons should change. Needs Pillow."""
import sys,pathlib
from PIL import Image,ImageDraw
root=pathlib.Path(__file__).parent
# tile, barbell, chevron
COLORS={'alpha':('#2a2d33','#f3f5f1','#f08a68'),   # charcoal (Seth's pick)
        'dev':('#556b2f','#f3f5f1','#f08a4b'),      # moss with a copper chevron (dev web; Spotter App Dev keeps the green in native main/res)
        'beta':('#24539e','#f3f5f1','#f08a68')}    # blue (Seth's pick; not in beta/ until he says yes)
FILES=[('icon-512.png',512,1),('icon-192.png',192,1),('apple-touch-icon.png',180,1),('icon-maskable-512.png',512,.777)]
SS=8  # supersampling
def draw(size,zoom,tile,bar,chev):
    W=size*SS;u=W/96*zoom;o=W/2-48*u
    im=Image.new('RGB',(W,W),tile);d=ImageDraw.Draw(im)
    P=lambda v:o+v*u
    for x,y,w,h,r in[(14,32,68,5,2),(18,20,9,29,3),(69,20,9,29,3),(10,25,6,19,2),(80,25,6,19,2)]:
        d.rounded_rectangle((P(x),P(y),P(x+w),P(y+h)),radius=r*u,fill=bar)
    pts=[(P(28),P(76)),(P(48),P(56)),(P(68),P(76))];sw=8*u
    d.line(pts,fill=chev,width=round(sw),joint='curve')
    for x,y in(pts[0],pts[2]):d.ellipse((x-sw/2,y-sw/2,x+sw/2,y+sw/2),fill=chev)
    return im.resize((size,size),Image.LANCZOS)
def make(ch,out=None):
    out=pathlib.Path(out or root/ch)
    for name,size,zoom in FILES:draw(size,zoom,*COLORS[ch]).save(out/name,optimize=True)
if __name__=='__main__':
    chs=sys.argv[1:] or sys.exit('usage: icons.py alpha|dev|beta …')
    for ch in chs:
        if ch not in COLORS:sys.exit(f'unknown channel {ch}')
        make(ch);print(f'{ch}/ icons drawn')
