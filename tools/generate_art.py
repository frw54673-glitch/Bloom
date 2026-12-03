import math,random,os,io
from PIL import Image
import cairosvg
from xml.sax.saxutils import escape
P=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets');os.makedirs(P,exist_ok=True)
# Original procedural botanical illustrations; designed as layered cut-paper / oil-painted vectors.
colors=[('#4b0719','#a81f43','#f16b83'),('#8d3651','#e68da7','#ffdee6'),('#8d4b0c','#e3a519','#fff18a'),('#39235d','#8b6bb2','#d9c5f4'),('#848b68','#e7e3cf','#fffdf3'),('#913433','#e36661','#ffc0a0')]
def mix(a,b,t):
 a=a.lstrip('#');b=b.lstrip('#');return '#'+''.join(f'{round(int(a[i:i+2],16)*(1-t)+int(b[i:i+2],16)*t):02x}' for i in (0,2,4))
def make(kind,bouquet):
 r=random.Random(170+kind*13+int(bouquet)); dark,mid,light=colors[kind]; defs=[]; body=[]; n=0
 def gradient(a,b,c):
  nonlocal n;n+=1; gid='g'+str(n);defs.append(f'<radialGradient id="{gid}" cx="34%" cy="19%" r="85%"><stop stop-color="{c}"/><stop offset=".43" stop-color="{b}"/><stop offset="1" stop-color="{a}"/></radialGradient>');return 'url(#'+gid+')'
 def petal(x,y,ang,L,W,a,b,c,shape=0):
  g=gradient(a,b,c); d=f'M 0,6 C {-W*.78},{-L*.12} {-W*.9},{-L*.70} {-W*.48},{-L*.91} Q 0,{-L*1.15} {W*.48},{-L*.91} C {W*.9},{-L*.70} {W*.78},{-L*.12} 0,6 Z'
  if shape==1:d=f'M 0,5 C {-W},{-L*.25} {-W*.58},{-L*.93} 0,{-L} C {W*.58},{-L*.93} {W},{-L*.25} 0,5 Z'
  if shape==2:d=f'M 0,3 C {-W*.65},{-L*.30} {-W*.8},{-L*.82} {-W*.25},{-L*.91} Q 0,{-L*1.12} {W*.34},{-L*.9} C {W*.85},{-L*.65} {W*.7},{-L*.25} 0,3 Z'
  return f'<g transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f})"><path d="{d}" fill="{g}" stroke="{mix(b,c,.4)}" stroke-width=".55" stroke-opacity=".55"/><path d="M0,0 Q {-W*.12},{-L*.48} 0,{-L*.86}" fill="none" stroke="{c}" stroke-width=".7" opacity=".22"/></g>'
 def leaf(x,y,ang,L,W):
  return petal(x,y,ang,L,W,'#172e20','#426044','#9ca579',1)
 def bloom(x,y,s,rot):
  out=[f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">']
  if kind in (0,1):
   rings=[(11,66,52),(10,50,44),(9,36,35),(7,25,25),(5,16,15)] if kind==0 else [(14,73,49),(13,59,44),(12,48,38),(11,34,30),(8,20,22)]
   for j,(count,L,W) in enumerate(rings):
    for i in range(count):
     angle=i*360/count+j*19+r.uniform(-8,8); radius=max(0, (len(rings)-j-1)*2.4); xx=math.sin(math.radians(angle))*radius; yy=-math.cos(math.radians(angle))*radius
     out.append(petal(xx,yy,angle,L*r.uniform(.89,1.08),W*r.uniform(.85,1.05),dark,mix(mid,light,j*.05),mix(mid,light,.55+r.random()*.43)))
   out.append(petal(0,0,40,12,10,dark,mid,light))
  elif kind==2:
   for j in range(2):
    for i in range(25):out.append(petal(0,0,i*360/25+j*8,77-j*12+r.uniform(-6,8),16,dark,mid,light,1))
   g=gradient('#321b12','#795026','#c89b50');out.append(f'<circle r="35" fill="{g}"/>')
   for i in range(160):
    a=i*2.39996; rad=2.55*math.sqrt(i);out.append(f'<ellipse cx="{rad*math.cos(a):.2f}" cy="{rad*math.sin(a):.2f}" rx="2.2" ry="1.5" transform="rotate({i*41%360} {rad*math.cos(a):.2f} {rad*math.sin(a):.2f})" fill="{r.choice(["#b48649","#704424","#452b1a","#d9ae62"])}"/>')
  elif kind==3:
   out.append('<path d="M0 60 Q -7 -20 0 -110" fill="none" stroke="#71895d" stroke-width="5"/>')
   for j in range(12):
    yy=-100+j*12; w=7+min(j,10-j)*1.7
    for side in (-1,1):
     for k in range(2):out.append(petal(side*(5+k*4),yy+k*4,side*(38+k*20),16+r.uniform(0,6),w,dark,mid,light,2))
   out.append(petal(0,-99,0,22,10,dark,mid,light,2))
  elif kind==4:
   for i in range(6):out.append(petal(0,0,i*60+15,91+r.uniform(-6,5),39,dark,mid,light,1))
   for i in range(6):
    a=math.radians(i*60);xx=22*math.sin(a);yy=-22*math.cos(a);out.append(f'<path d="M0 0 Q {xx/2+5} {yy/2-5} {xx} {yy}" fill="none" stroke="#b5a575" stroke-width="2.8"/><ellipse cx="{xx}" cy="{yy}" rx="6" ry="2.9" fill="#a76235" transform="rotate({i*60} {xx} {yy})"/>')
   for i in range(25):
    a=r.random()*6.28;d=r.uniform(10,31);out.append(f'<circle cx="{d*math.sin(a):.1f}" cy="{d*math.cos(a):.1f}" r="1.2" fill="#9f784c" opacity=".6"/>')
  else:
   for i,ang in enumerate([-48,48,-25,25,0]):out.append(petal(0,13,ang,89-i*5,39-i*2,dark,mid,light,2))
  out.append('</g>');return ''.join(out)
 if bouquet:
  W,H=820,900; cx,cy=410,810
  # bloom positions, behind to front
  if kind==3: positions=[(410,170,1.2,-8),(320,210,1.18,-24),(500,210,1.2,23),(230,280,1.15,-29),(590,280,1.12,31),(360,320,1.25,-10),(470,330,1.2,10),(290,385,1.13,-27),(540,390,1.1,24),(410,420,1.25,0)]
  else:positions=[(403,170,1.12,-12),(282,220,.94,-22),(530,226,1.0,19),(191,320,.92,-20),(630,325,.94,17),(320,349,1.12,-9),(492,348,1.15,12),(240,458,.92,-22),(579,456,1.01,12),(405,485,1.15,0)]
  for i in range(24):
   x=r.uniform(175,645);y=r.uniform(220,600);endx=cx+r.uniform(-35,35);body.append(f'<path d="M{endx:.1f} 855 Q {x:.1f} 510 {x:.1f} {y:.1f}" fill="none" stroke="{r.choice(["#284331","#526c48","#728260"])}" stroke-width="{r.uniform(3,7):.1f}" stroke-linecap="round"/>');body.append(leaf(x,y,r.uniform(-100,100),r.uniform(67,145),r.uniform(20,37)))
  for x,y,s,rot in positions:
   ex=cx+r.uniform(-39,39);body.append(f'<path d="M{ex:.1f} 861 Q {x:.1f} 630 {x:.1f} {y:.1f}" fill="none" stroke="#405f42" stroke-width="8" stroke-linecap="round"/>')
  for i in range(12):
   side=(-1)**i;x=cx+side*r.uniform(65,210);y=r.uniform(420,655);body.append(leaf(x,y,side*r.uniform(32,100),r.uniform(75,150),r.uniform(23,39)))
  for x,y,s,rot in positions:body.append(bloom(x,y,s,rot))
  # narrow silk ribbon at binding
  g=gradient(dark,mid,light);body.append(f'<g transform="translate(409 744)"><path d="M-3 3 C-95 -60 -114 -2 -55 17 L0 9 C79 50 110 -16 51 -26 Z" fill="{g}"/><path d="M-4 7 Q-48 45 -68 127 L-31 111 L-12 139 Q0 57 8 6 M5 8 Q44 32 65 119 L83 93 L64 105 Q53 30 14 0" fill="{g}"/><ellipse rx="17" ry="11" fill="{mid}"/></g>')
 else:
  W,H=320,550;body.append('<path d="M160 500 Q 135 326 160 180" stroke="#526e46" stroke-width="8" fill="none" stroke-linecap="round"/>');body.append(leaf(150,365,-57,105,29));body.append(leaf(151,407,57,105,25));body.append(bloom(160,157,1.29,0))
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>{"".join(defs)}</defs>{"".join(body)}</svg>'
 name=f'{"bouquet" if bouquet else "flower"}-{kind}'
 png=cairosvg.svg2png(bytestring=svg.encode());im=Image.open(io.BytesIO(png)).convert('RGBA');im.save(f'{P}/{name}.webp',quality=90,method=2)
for k in range(6):
 for b in [True,False]:make(k,b)
