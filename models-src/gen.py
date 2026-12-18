import math, random, subprocess, json, base64, sys
from fontTools.ttLib import TTFont
from glyph import word, area
random.seed(7)
def fmt(v): return ('%.4f'%v).rstrip('0').rstrip('.') or '0'
def disc(u,v):  # square [-1,1]^2 -> unit disc (concentric map)
    if u==0 and v==0: return 0.0,0.0
    if abs(u)>abs(v): r=u; th=(math.pi/4)*(v/u)
    else: r=v; th=math.pi/2-(math.pi/4)*(u/v)
    return r*math.cos(th), r*math.sin(th)
def crisp(name, N, t, f, sx=1.0, sy=0.86, wob=0.035):
    p1,p2=random.random()*6.28,random.random()*6.28
    rows=[]
    for j in range(N):
        row=[]
        for i in range(N):
            x,y=disc(-1+2*i/(N-1), -1+2*j/(N-1))
            a=math.atan2(y,x); rr=math.hypot(x,y)
            out=1+wob*math.sin(3*a+p1)*rr+wob*0.7*math.sin(5*a+p2)*rr
            X=x*out*sx; Y=y*out*sy
            row.append('(%s,%s,%s)'%(fmt(X),fmt(Y),fmt(f(X,Y,rr))))
        rows.append('['+','.join(row)+']')
    return '%s = sheet([%s], t=%s)\n'%(name,','.join(rows),fmt(t))
bl=[(random.uniform(-.7,.7),random.uniform(-.6,.6),random.uniform(.12,.22),random.uniform(.05,.1)) for _ in range(9)]
defs={
 'classic': crisp('m',19,0.09,lambda x,y,r: 0.30*x*x-0.34*y*y+0.04*math.sin(4.2*x+1)*math.cos(3.6*y)),
 'ridged':  crisp('m',41,0.095, lambda x,y,r: 0.24*x*x-0.2*y*y+0.05*math.sin(x*15.0), wob=0.02),
 'kettle':  crisp('m',23,0.115, lambda x,y,r: 0.55*x*x*(1+0.3*y)-0.25*y*y+0.12*math.sin(2.6*y+x)*r, sy=0.8, wob=0.06),
 'stack':   crisp('m',19,0.085, lambda x,y,r: 0.42*x*x-0.42*y*y, sx=1.0, sy=0.72, wob=0.0),
 'blister': crisp('m',33,0.09,lambda x,y,r: 0.2*x*x-0.26*y*y+sum(h*math.exp(-((x-bx)**2+(y-by)**2)/(w*w)) for bx,by,w,h in bl)),
}
font=TTFont('Bagel.ttf')
full,W=word('crunchrank',font,5)
S=10.0/W
def wordscript(text, x0):
    shapes,w=word(text,font,5)
    parts=[]
    for k,(o,holes) in enumerate(shapes):
        def pts(c, ccw):
            if (area(c)>0)!=ccw: c=c[::-1]
            return '['+','.join('(%s,%s)'%(fmt((x+x0)*S),fmt(y*S)) for x,y in c)+']'
        h=''
        if holes: h=', holes=['+','.join(pts(c,True) for c in holes)+']'
        parts.append('extrude2d(%s, 0, DEPTH%s)'%(pts(o,True),h))
    s='m = '+parts[0]+'\n'
    for p in parts[1:]: s+='m = m | add(%s)\n'%p
    return s, w
cw_s,cw=wordscript('crunch',0)
rk_s,rk=wordscript('rank',cw)
defs['w_crunch']=cw_s.replace('DEPTH','1.1'); defs['w_rank']=rk_s.replace('DEPTH','1.1')
meta={'split':cw/W}
for n,s in defs.items():
    open(n+'.forma','w').write(s)
    r=subprocess.run(['npx','forma-3d','eval','--out',n+'.glb',n+'.forma'],capture_output=True,text=True)
    print(n, (r.stdout+r.stderr).strip().split('\n')[:3])
json.dump(meta,open('meta.json','w'))
