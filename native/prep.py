#!/usr/bin/env python3
"""Copies one built channel (alpha, dev or beta) into native/www for the Android app.
  python3 prep.py alpha     (then: npx cap sync android)
The page normally learns its channel from its URL path; inside the app the path is just /, so this writes
window.SPOTTER_CH into the page (01-core.js reads it). It also drops viewport-fit=cover, so Capacitor keeps the
page clear of the status bar and gesture bar instead of drawing under them."""
import pathlib,shutil,sys,re
here=pathlib.Path(__file__).parent;root=here.parent
ch=sys.argv[1] if len(sys.argv)>1 else ''
if ch not in('alpha','dev','beta'):sys.exit('usage: prep.py alpha|dev|beta')
src=root/ch;www=here/'www'
if www.exists():shutil.rmtree(www)
www.mkdir()
h=(src/'index.html').read_text()
assert '<head>' in h and 'viewport-fit=cover' in h
h=h.replace('<head>',f"<head><script>window.SPOTTER_CH='{ch}'</script>",1).replace(', viewport-fit=cover','',1)
h=re.sub(r'<link rel="manifest"[^>]*>','',h,count=1)  # no web-app manifest inside the app
(www/'index.html').write_text(h)
for f in['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png']:shutil.copy(src/f,www/f)
shutil.copy(here/'privacypolicy.html',www/'privacypolicy.html')  # shown by Health Connect's "Privacy policy" link
print(f'native/www ready from {ch}/ ({len(h)//1024} KB)')
