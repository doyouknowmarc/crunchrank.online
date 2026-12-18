import sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import BasePen
class Flat(BasePen):
    def __init__(s, gs, n=6): super().__init__(gs); s.n=n; s.contours=[]; s.cur=None
    def _moveTo(s,p): s.cur=[p]
    def _lineTo(s,p): s.cur.append(p)
    def _curveToOne(s,a,b,c):
        p0=s.cur[-1]
        for i in range(1,s.n+1):
            t=i/s.n; u=1-t
            s.cur.append((u**3*p0[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0], u**3*p0[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1]))
    def _qCurveToOne(s,a,c):
        p0=s.cur[-1]
        for i in range(1,s.n+1):
            t=i/s.n; u=1-t
            s.cur.append((u*u*p0[0]+2*u*t*a[0]+t*t*c[0], u*u*p0[1]+2*u*t*a[1]+t*t*c[1]))
    def _closePath(s):
        c=s.cur
        if len(c)>1 and abs(c[0][0]-c[-1][0])<1e-6 and abs(c[0][1]-c[-1][1])<1e-6: c=c[:-1]
        s.contours.append(c); s.cur=None
def area(c): return sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c)))/2
def inside(p,c):
    x,y=p; r=False
    for i in range(len(c)):
        a=c[i]; b=c[(i+1)%len(c)]
        if (a[1]>y)!=(b[1]>y) and x < (b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]: r=not r
    return r
def word(text, font, n=6):
    gs=font.getGlyphSet(); cmap=font.getBestCmap(); hmtx=font['hmtx']
    x=0; shapes=[]
    for ch in text:
        g=cmap[ord(ch)]; pen=Flat(gs,n); gs[g].draw(pen)
        cs=[[(px+x,py) for px,py in c] for c in pen.contours]
        # classify: outer = not inside any other contour
        outers=[c for c in cs if not any(o is not c and inside(c[0],o) for o in cs)]
        for o in outers:
            holes=[c for c in cs if c is not o and inside(c[0],o)]
            shapes.append((o,holes))
        x+=hmtx[g][0]
    return shapes, x
if __name__=='__main__':
    f=TTFont('Bagel.ttf'); sh,w=word('cr',f); print(len(sh),w,[ (len(o),len(h)) for o,h in sh], f['head'].unitsPerEm, [area(o) for o,h in sh])
