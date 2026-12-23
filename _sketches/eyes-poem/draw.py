# Draws the girl from zero, no source image. Units: x 0 = middle of the face, y down.
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import random, math, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
K=2; X0=-364; UW,UH=728,660; W,H=UW*K,UH*K; SS=2; N=(W*SS,H*SS); Q=K*SS
def spl(p,closed=False,n=14):
    L=len(p); out=[]
    for i in range(L if closed else L-1):
        g=lambda j:p[j%L] if closed else p[max(0,min(L-1,j))]
        a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
        for z in range(n):
            u=z/n; out.append(tuple(.5*((2*b[k])+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u**3) for k in (0,1)))
    if not closed: out.append(p[-1])
    return out
sx=lambda p:[((-x),y) for x,y in p]
sym=lambda p:p+[(-x,y) for x,y in reversed(p) if abs(x)>.01]
def mask(p,blur=0,smooth=True):
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).polygon([((x-X0)*K,y*K) for x,y in (spl(p,True) if smooth else p)],fill=255)
    return m.filter(ImageFilter.GaussianBlur(blur*K)) if blur else m.filter(ImageFilter.GaussianBlur(.6))
def dab(im,p,c,a=1,blur=4,clip=None,smooth=True):     # airbrush
    m=mask(p,blur,smooth).point(lambda v:int(v*a)); m=ImageChops.multiply(m,clip) if clip else m; im.paste(c,(0,0),m)
class Lay:
    def __init__(s): s.im=Image.new('RGBA',N,(0,0,0,0)); s.d=ImageDraw.Draw(s.im)
    px=lambda s,p:[((x-X0)*Q,y*Q) for x,y in p]
    def fill(s,p,c,smooth=True): s.d.polygon(s.px(spl(p,True) if smooth else p),fill=c+(255,))
    def pen(s,p,w,c,taper=False,smooth=True):
        pts=s.px(spl(p) if smooth else p); D=[]
        for (x,y),(X,Y) in zip(pts,pts[1:]):
            m=max(1,int(math.hypot(X-x,Y-y)/2)); D+=[(x+(X-x)*z/m,y+(Y-y)*z/m) for z in range(m)]
        for i,(x,y) in enumerate(D):
            u=i/max(1,len(D)-1); r=max(.8,w*Q/2*((math.sin(math.pi*min(1,.1+u*.9)) if taper is True else (1-u)**.6 if taper else 1))); s.d.ellipse([x-r,y-r,x+r,y+r],fill=c+(255,))
    def out(s): return s.im.resize((W,H),Image.LANCZOS)
R=random.Random(7); INK=(6,9,17); CY=(92,206,240); PK=(236,56,130)
# ── skin: one airbrushed head, cyan key light from her right, a cold fill, a pink edge
LITE=(62,212,244); HI=(176,244,255); MID=(30,132,200); DK=(18,66,140); DEEP=(8,20,52); LOW=(12,40,92)
skin=Image.new('RGB',(W,H),(30,98,182))
# seen from a little below: a wide flat jaw with corners, the chin lifted
FACE=[(-86,120),(-88,200),(-87,226),(-84,246),(-78,264),(-64,281),(-44,297),(-25,307),(-12,310),(10,310.5),(24,307),(44,297),(64,281),(78,264),(84,246),(87,226),(88,190),(86,120),(78,84),(60,58),(34,44),(0,40),(-34,44),(-60,58),(-78,84)]
fm=mask(FACE)
P=lambda p,c,a=1,b=1.3: dab(skin,p,c,a,b,fm,False)      # a plane: hard edge
P([(-130,20),(14,20),(16,92),(4,150),(4,206),(1,214),(4,226),(0,243),(5,262),(-3,274),(6,288),(1,318),(-130,318)],LITE)
P([(-130,20),(-52,20),(-70,92),(-130,92)],MID,.8,4); P([(-44,56),(-6,54),(-4,92),(-50,92)],HI,.6,6); P([(52,20),(120,20),(120,95),(66,95)],LOW,.9,3)
# cheekbones, the hollows under them, the edge of the jaw
P([(-90,210),(-44,214),(-28,226),(-34,235),(-60,239),(-90,234)],HI,.8,2.6)
P([(-90,238),(-64,243),(-47,254),(-44,270),(-52,287),(-66,281),(-80,262)],(26,124,194),1,1.7); P([(-86,244),(-70,250),(-58,262),(-58,280),(-68,278),(-80,262)],(20,90,158),.9,2.4)
P([(90,210),(44,214),(28,226),(34,235),(60,239),(90,234)],(62,156,228),.95,2.2)
P([(90,239),(64,243),(47,254),(42,272),(48,296),(68,284),(84,258)],LOW,1,1.7)
P([(-90,240),(-84,246),(-78,264),(-64,281),(-44,297),(-25,307),(-26,303),(-45,292),(-62,276),(-74,260),(-81,244)],HI,.95,.9)
P([(-23,283),(-8,279),(3,284),(5,298),(-4,305),(-18,303)],HI,.85,2.4); P([(8,284),(22,284),(30,296),(20,304),(6,304)],(58,142,218),.8,2.4)
P([(-92,196),(92,196),(92,210),(40,217),(20,210),(-20,210),(-40,216),(-92,209)],DEEP,.85,2.6)   # shade of the visor
# nose from below: tip, wings, the dark underside
dab(skin,[(-13,164),(9,164),(16,186),(20,198),(10,204),(-10,204),(-20,198),(-16,186)],(34,120,196),1,1.5); dab(skin,[(-13,164),(1,164),(2,190),(-8,194),(-18,196),(-15,184)],LITE,1,1.2); dab(skin,[(-7,176),(0,175),(1,187),(-7,188)],HI,.9,1.6)
dab(skin,[(-19,197),(-10,193.5),(0,195.5),(10,193.5),(19,197),(12,204),(4,206),(0,210),(-4,206),(-12,204)],LOW,1,.8)
for s in (-1,1): dab(skin,[(s*4,199.5),(s*9,196),(s*15,197.5),(s*13,203),(s*6,204)],(3,5,14),1,.6); dab(skin,[(s*17,188),(s*21.5,197),(s*18,205),(s*12,207),(s*16.5,199)],(6,14,40),1,.8)
dab(skin,[(-3.5,211),(3,211),(5,222),(0,225),(-5,222)],MID,.9,1.2); dab(skin,[(3,211),(7,211),(8,221),(5,223)],LOW,.9,1)
# mouth: a clear bow, a firm line, a shadow below; closed, at rest
lip=lambda im,p,*k: dab(im,[(x*.95,243+(y-243)*.84) for x,y in p],*k)
UP=[(-37,244.5),(-26,236),(-16,228.5),(-8,223),(-4.4,223.4),(0,227.2),(4.4,223.4),(8,223),(16,228.5),(26,236),(37,244.5),(22,243),(9,241),(0,243.4),(-9,241),(-22,243)]
LO=[(-34,245),(-20,244),(-8,243),(0,245),(8,243),(20,244),(34,245),(27,254),(17,261.5),(6,265),(-6,265),(-17,261.5),(-27,254)]
lip(skin,[(-40,245),(-27,234),(-9,220.4),(0,224.4),(9,220.4),(27,234),(40,245),(29,257),(8,268),(-8,268),(-29,257)],(10,30,84),.8,1.3)
lip(skin,UP,(150,38,116),1,.5); lip(skin,[(2,228),(8,223.6),(16,229),(35,243.6),(10,241.4),(1,243)],(92,20,86),1,.7); lip(skin,[(-29,239.4),(-9,224.6),(-6,226),(-14,233),(-26,240.6)],(232,104,178),.9,.8)
lip(skin,LO,(206,72,150),1,.5); lip(skin,[(2,246),(33,246),(26,254),(16,261),(3,264)],(146,38,116),1,1.3); lip(skin,[(-22,250),(-12,247.6),(-3,249.4),(-5,255),(-17,255.6)],(248,160,206),.85,1.3)
lip(skin,[(-41,245.4),(-24,242.4),(-9,240),(0,242.4),(9,240),(24,242),(41,245.4),(24,246.8),(9,245.4),(0,247.8),(-9,245.4),(-24,246.8)],(2,3,12),1,.45)
lip(skin,[(-19,267),(0,269),(20,267),(14,275),(0,277.5),(-13,275)],DEEP,.95,1.3,fm)
dab(skin,[(80,190),(92,190),(92,240),(80,268),(62,286),(42,300),(40,297),(60,280),(75,262),(82,240)],PK,1,1,fm)
dab(skin,[(-92,196),(-86,196),(-85,226),(-88,240)],HI,.8,1.2,fm)
face=skin.convert('RGBA'); face.putalpha(fm)
# ── neck: long, two cords down to the notch, and the dark plane under the jaw
NECK=[(-62,262),(-57,310),(-54,350),(-56,388),(-66,416),(-40,444),(0,450),(40,444),(66,416),(56,388),(54,350),(57,310),(62,262)]; nm=mask(NECK)
nk=Image.new('RGB',(W,H),(26,96,172)); N1=lambda p,c,a=1,b=1.6: dab(nk,p,c,a,b,None,False)
N1([(-80,250),(-16,250),(-10,380),(-3,450),(-80,450)],(48,184,226)); N1([(26,250),(90,250),(90,450),(10,450),(16,390)],DK)
N1([(-55,318),(-44,322),(-9,416),(-14,426),(-24,408)],HI,.8,2); N1([(-40,322),(-29,330),(-3,414),(-9,416)],(18,82,150),1,1.7); N1([(30,332),(41,322),(9,420),(3,414)],LOW,1,1.7); N1([(44,322),(54,318),(23,414),(14,422)],(48,132,206),.8,2)
N1([(-9,414),(0,408),(9,414),(6,430),(-6,430)],DEEP,1,2); N1([(-62,404),(-10,438),(-10,450),(-70,450)],MID,.8,3)
N1([(-90,240),(-64,282),(-55,318),(-34,326),(-12,344),(0,349),(12,344),(34,326),(55,318),(64,282),(90,240)],(4,8,22),1,1.1); N1([(-54,300),(-25,311),(0,314),(25,311),(54,300),(30,322),(0,334),(-30,322)],(10,28,66),1,3)
N1([(52,300),(64,300),(66,420),(55,392)],PK,.95,1)
neck=nk.convert('RGBA'); neck.putalpha(nm)
# ── coat: a wrapped collar, seams, shoulders down past the frame of a phone
B=Lay(); _px=B.px; B.px=lambda p:_px([(x,y+20) for x,y in p]); COAT=[(-70,372),(-82,362),(-94,372),(-104,388),(-150,404),(-205,424),(-240,462),(-262,540),(-268,650),(-268,664),(268,664),(268,650),(262,540),(240,462),(205,424),(150,404),(104,388),(94,372),(82,362),(70,372),(54,400),(26,416),(0,420),(-26,416),(-54,400)]
B.fill(spl(COAT[:10])+spl(COAT[10:]),(9,13,26),False); B.fill([(-94,372),(-82,362),(-70,372),(-54,400),(-20,417),(14,436),(-10,456),(-60,436),(-92,404)],(17,30,58)); B.fill([(94,372),(82,362),(70,372),(54,400),(26,416),(-14,440),(-2,470),(50,444),(92,404)],(26,20,50))
B.pen([(-104,388),(-94,372),(-82,362),(-70,372),(-54,400),(-20,417),(14,436)],2.6,CY); B.pen([(104,388),(94,372),(82,362),(70,372),(54,400),(26,416),(-14,440)],2.8,PK)
B.pen([(-104,388),(-150,404),(-205,424),(-240,462),(-262,540),(-268,650)],2.6,CY); B.pen([(104,388),(150,404),(205,424),(240,462),(262,540),(268,650)],2.8,PK)
for i in range(7): B.pen([(-86+i*4,380+i*6),(-58+i*7,410+i*5),(-14+i*4,432+i*4)],1.1,(40,104,150),True); B.pen([(86-i*4,380+i*6),(58-i*6,412+i*5),(4-i*2,444+i*4)],1.1,(130,40,92),True)
B.pen([(0,452),(6,520),(2,600),(4,660)],2.0,(60,70,120)); 
for s,c in ((-1,(40,120,168)),(1,(156,44,104))):
    B.pen([(s*62,440),(s*96,500),(s*104,580),(s*100,660)],1.6,c); B.pen([(s*150,408),(s*168,452),(s*176,540),(s*172,660)],1.6,c); B.pen([(s*100,470),(s*170,470)],1.3,c)
    for i in range(26): x=R.uniform(118,226); B.pen([(s*x,430+(x-118)*.35+R.random()*20),(s*(x+8),520),(s*(x+9),600+R.random()*60)],R.uniform(.7,1.3),c,True)
    for i in range(9): B.pen([(s*(14+i*7),470+R.random()*40),(s*(18+i*8),560),(s*(16+i*8),660)],R.uniform(.7,1.2),c,True)
# ── crown: low hairline, parted off centre, in uneven locks
CB=[(80,190,230),(44,140,190),(150,232,250),(26,82,128)]; CP=[(236,70,142),(170,38,104),(255,140,190),(92,24,70)]
def lock(L,p,w,c,sh=None,edge=1.5):       # an ink edge, the lock, a line of light
    L.pen(p,w+edge*2,(4,6,14),'end'); L.pen(p,w,c,'end')
    if sh: L.pen([(x-w*.16,y) for x,y in p],max(1,w*.24),sh,True)
C=Lay(); C.fill([(-120,170),(-119,130),(-110,96),(-93,66),(-68,42),(-36,28),(0,24),(36,28),(68,41),(94,64),(111,96),(120,130),(121,170),(60,190),(-60,190)],INK)
hl=Lay(); hl.fill([(-10,49),(-34,56),(-56,72),(-70,98),(-78,140),(78,140),(72,98),(58,72),(36,56),(4,49)],(255,255,255)); fore=ImageChops.multiply(hl.out().split()[3],fm)
crown=C.out(); fa=face.copy(); ct=Image.new('L',(W,H),255); ct.paste(0,(0,0,W,150*K)); fa.putalpha(ImageChops.lighter(ImageChops.multiply(fm,ct),fore))
S=Lay()
for s,pal in ((-1,CB),(1,CP)):
    n=19; order=list(range(n)); R.shuffle(order)
    for i in order:
        k=(i+R.uniform(-.2,.2))/(n-1); o=R.uniform(-3,3); lift=R.uniform(-3,2)
        lock(S,[(-8+s*1.5,46-18*k),(s*(36+20*k)+o,56-30*k+lift),(s*(68+25*k)+o,94-31*k),(s*(80+36*k)+o,146-6*k)],R.uniform(4,8.5),pal[R.choice((0,1,1,3,3))],pal[R.choice((0,2))] if R.random()<.7 else None)
    for i in range(6):      # locks that stand off the skull
        k=R.random(); lock(S,[(s*(6+30*k),32+4*k),(s*(50+30*k),18+16*k),(s*(94+16*k),46+30*k),(s*(118+R.uniform(-2,20)),92+R.uniform(-8,34))],R.uniform(1.6,3.2),pal[R.choice((0,1,2))],None,.8)
for p,w,c in [([(-12,46),(-24,58),(-42,72),(-50,88)],4,CB[1]),([(-8,46),(-12,60),(-23,74),(-26,84)],3,CB[0]),([(-6,46),(4,58),(12,68),(13,80)],3.2,CP[1]),([(0,46),(22,56),(38,72),(43,90)],4,CP[0]),([(8,46),(38,58),(58,78),(62,92)],3.4,CP[3])]: lock(S,p,w,c,None,1)
body=Image.new('RGBA',(W,H),(0,0,0,0))
for i in (neck,B.out(),crown,fa,S.out()): body=Image.alpha_composite(body,i)
# ── hair behind and beside: a choppy cut, no two ends alike (its own layer, it moves)
A=Lay()
for s,pal in ((-1,CB),(1,CP)):
    A.fill([(s*66,150),(s*118,150),(s*134,210),(s*132,262),(s*118,296),(s*92,312),(s*66,306),(s*60,280)],(6,9,18))
    for i in range(62):
        a=R.random(); L=R.choice((286,304,322,344,366))+R.gauss(0,9)-26*a; o=R.gauss(4,11)*(.5+a); x=68+58*a
        lock(A,[(s*x*.96,150),(s*(x+9+8*a),205),(s*(x+12+10*a),205+(L-233)*.5),(s*(x+4+6*a+o*.5),L-28),(s*(x-6+5*a+o*1.7),L)],R.uniform(3.5,9.5),pal[R.choice((0,1,1,3,3,3))],pal[R.choice((0,2))] if R.random()<.5 else None)
    for i in range(16):     # flicks
        a=R.random(); y=R.uniform(190,285); o=R.uniform(16,58); lock(A,[(s*(116+10*a),y-34),(s*(132+10*a),y),(s*(136+o*.6),y+30+16*a),(s*(134+o*1.2),y+44+46*a)],R.uniform(2,5),pal[R.choice((0,1,2))],None,1)
hair=A.out()
# ── visor: one blade of glass, no eye cups; round ear pieces with a ring of light
G=Lay()
def ear(s,c,l):
    f=lambda p:[(s*x,y) for x,y in p]
    G.fill(f([(100,112),(124,122),(131,150),(118,158),(98,146)]),(24,66,108) if s<0 else (52,36,92)); G.pen(f([(101,112),(124,122),(131,150)]),1.6,c)
    x0,y0,rx,ry=119,205,27,55
    el=lambda k,dx=0:[(s*(x0+dx+rx*k*math.cos(z/24*6.2832)),y0+ry*k*math.sin(z/24*6.2832)) for z in range(24)]
    G.fill(el(1),INK); G.fill(el(.86,2),(20,58,98) if s<0 else (44,28,78)); G.fill(el(.62,3),INK); G.fill(el(.44,3),(30,92,140) if s<0 else (96,34,92)); G.fill(el(.2,3),INK)
    G.pen(el(1)+[el(1)[0]],2.1,c); G.pen(el(.62,3)+[el(.62,3)[0]],1.5,l); G.pen(el(.44,3)[:9],1.2,(210,240,255))
    for z in range(10): a=z/10*6.2832; G.pen([(s*(x0+2+rx*.68*math.cos(a)),y0+ry*.68*math.sin(a)),(s*(x0+2+rx*.8*math.cos(a)),y0+ry*.8*math.sin(a))],1.1,l,smooth=False)
ear(-1,CY,(120,214,242)); ear(1,PK,(170,120,210))
VIS=sym([(0,92),(-40,94),(-78,102),(-106,116),(-121,136),(-124,160),(-116,184),(-98,204),(-74,214),(-50,213),(-34,204),(-24,190),(-14,176),(0,170)])
G.fill(VIS,INK); GL=sym([(0,107),(-40,109),(-76,116),(-100,128),(-111,144),(-112,162),(-104,180),(-88,192),(-66,197),(-46,192),(-34,180),(-22,166),(0,158)])
G.pen([(-114,132),(-80,109),(-40,101),(0,99),(40,101),(80,109),(114,132)],3.2,(26,84,132)); G.pen([(-100,197),(-74,206),(-50,204),(-34,193),(-20,174),(0,165),(20,174),(34,193),(50,204),(74,206),(100,197)],1.7,(46,120,166))
for i in range(12): G.pen([(-104+i*5,192+.9*i),(-100+i*5,205+.5*i)],1,(34,92,134),True); G.pen([(104-i*5,192+.9*i),(100-i*5,205+.5*i)],1,(120,38,90),True)
T=Lay(); T.fill([(-130,80),(130,80),(130,220),(-130,220)],(255,120,14),False)
sky=Image.new('RGB',(W,H),(255,120,14)); dab(sky,[(-140,80),(140,80),(140,118),(-140,122)],(150,26,20),1,9); dab(sky,[(-140,150),(140,150),(140,220),(-140,220)],(255,186,40),.9,12)
dab(sky,[(30+34*math.cos(z/20*6.2832),142+34*math.sin(z/20*6.2832)) for z in range(20)],(255,236,130),1,1.2); dab(sky,[(30+58*math.cos(z/20*6.2832),142+50*math.sin(z/20*6.2832)) for z in range(20)],(255,214,70),.55,9)
dd=ImageDraw.Draw(sky); x=-126
while x<126:      # a skyline of server halls against the sun
    w=R.uniform(7,17); top=R.uniform(136,172) if not -14<x<66 else R.uniform(152,176); dd.rectangle([(x-X0)*K,top*K,(x+w-X0)*K,215*K],fill=(12,16,34)); 
    if R.random()<.45: dd.rectangle([(x+w*.45-X0)*K,(top-9)*K,(x+w*.45+1.2-X0)*K,top*K],fill=(12,16,34))
    yy=top+4
    while yy<206:
        xx=x+1.8
        while xx<x+w-2.4:
            if R.random()<.5: dd.rectangle([(xx-X0)*K,yy*K,(xx+1.7-X0)*K,(yy+2.2)*K],fill=R.choice([(255,190,60),(255,110,30),(226,50,30),(70,180,220)]))
            xx+=3.4
        yy+=5
    x+=w+R.choice((0,1.4,3))
gl=Lay(); gl.fill(GL,(255,255,255)); lens=sky.convert('RGBA'); lens.putalpha(gl.out().split()[3])
E=Lay(); E.pen(GL+GL[:1],1.8,INK); E.pen([(-34,204),(-50,213),(-74,214),(-98,204),(-116,184),(-124,160),(-121,136),(-106,116),(-78,102),(-40,94),(0,92)],2.3,CY); E.pen([(0,92),(40,94),(78,102),(106,116),(121,136),(124,160),(116,184),(98,204),(74,214),(50,213),(34,204)],2.5,PK); E.pen([(-34,204),(-24,190),(-14,176),(0,170)],1.6,CY); E.pen([(0,170),(14,176),(24,190),(34,204)],1.6,PK)
E.pen([(-22,100),(22,100)],1.8,(255,236,160),smooth=False)
sk=Image.new('RGBA',(W,H),(0,0,0,255))      # where the skin is: the verses are set there
for i,v in ((neck,255),(B.out(),0),(crown,0),(fa,255)): sk.paste((v,v,v,255),(0,0),i.split()[3])
sk.convert('L').resize((UW,UH),Image.LANCZOS).save('skin.png')
for n,i in (('hair',hair),('body',body),('gog',G.out()),('lens',lens),('hold',E.out())): i.save(f'{n}.png')
f=Image.new('RGBA',(W,H),(0,0,0,255))
for i in (hair,body,G.out(),lens,E.out()): f=Image.alpha_composite(f,i)
f.convert('RGB').save('flat.png')
