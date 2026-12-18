# A pillow bag of crisps for the intro, built with Forma (forma-3d). This makes the front shell;
# the page mirrors it for the back. Run from a folder where `npx forma-3d` works.
import math, subprocess, sys
def fmt(v): return ('%.4f'%v).rstrip('0').rstrip('.') or '0'
W, H, SEAL = 1.0, 1.4, 0.15           # half width, half height, height of the crimped seal
NX, NY = 45, 63
def shell(x, y):
    yb = H - SEAL
    if abs(y) >= yb:                   # the flat crimped strip at the top and bottom
        return x, 0.012*math.sin(x*52)
    ty = y/yb
    bx = max(0.0, 1-abs(x)**2.6); by = max(0.0, 1-abs(ty)**2.3)
    z = 0.40*(bx**0.7)*(by**0.62)
    z += 0.05*math.sin(x*6.5+1.0)*bx*(abs(ty)**4)*4*(1-abs(ty))      # gathers running into the seals
    z -= 0.035*math.exp(-((x*0.7+ty*0.55-0.25)**2)/0.012)*bx*by        # one soft crease across the foil
    z += 0.012*math.sin(x*3.1+ty*4.3)*bx*by
    return x*(1-0.05*by), z + 0.012*math.sin(x*52)*(1-by)**6
rows=[]
for j in range(NY):
    y = -H + 2*H*j/(NY-1); row=[]
    for i in range(NX):
        x = -W + 2*W*i/(NX-1)
        X, z = shell(x, y)
        row.append('(%s,%s,%s)'%(fmt(X),fmt(y),fmt(z)))
    rows.append('['+','.join(row)+']')
open('bag.forma','w').write('m = sheet([%s], t=0.02)\n'%','.join(rows))
r=subprocess.run(['npx','forma-3d','eval','--out','bag.glb','bag.forma'],capture_output=True,text=True)
print((r.stdout+r.stderr).strip()[:300])
