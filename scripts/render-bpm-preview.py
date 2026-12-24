# Screens come from the design canvas "BPMTrainer app design", page A.
# Turns saved canvas artboards (static markup) into one composition page per theme.
import re, sys, pathlib
src = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
def board(name):
    t = (src / name).read_text(encoding='utf-8')
    inner = re.search(r'<x-dc>(.*)</x-dc>', t, re.S).group(1)
    inner = re.sub(r'<script\b.*?</script>', '', inner, flags=re.S | re.I)   # no script runs
    helmet = re.search(r'<helmet>(.*?)</helmet>', inner, re.S)
    style = ''.join(re.findall(r'<style>(.*?)</style>', helmet.group(1), re.S)) if helmet else ''
    body = re.sub(r'<helmet>.*?</helmet>', '', inner, flags=re.S).replace('%%', '%')
    holes = re.findall(r'\{\{.*?\}\}', body)
    return style, body, holes
def page(names, ground, w, h, zoom):
    styles, bodies = [], []
    for n in names:
        s, b, holes = board(n)
        if holes: print('HOLES in', n, holes[:3])
        styles.append(s); bodies.append(f'<div class="phone"><div class="z">{b}</div></div>')
    return f'''<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data:">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Barlow+Condensed:wght@500;600;700&display=swap" rel="stylesheet">
<style>{styles[0]}
html,body{{margin:0;width:{w}px;height:{h}px;background:{ground};overflow:hidden}}
.row{{width:{w}px;height:{h}px;display:flex;align-items:center;justify-content:center;gap:{int(44*zoom)}px}}
.phone{{width:{390*zoom}px;height:{844*zoom}px;border-radius:{44*zoom}px;overflow:hidden;flex:none;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 30px 80px rgba(0,0,0,.45)}}
.z{{zoom:{zoom};width:390px;height:844px}}
</style></head><body><div class="row">{''.join(bodies)}</div></body></html>'''
out.mkdir(exist_ok=True)
(out / 'hell.html').write_text(page(['Main.dc.html', 'Runs.dc.html', 'RunDetail.dc.html'], '#0D0F14', 1600, 1200, 1.14), encoding='utf-8')
(out / 'dunkel.html').write_text(page(['CoachDark.dc.html', 'RunsDark.dc.html'], '#1a0810', 1600, 1200, 1.14), encoding='utf-8')
print('written')
