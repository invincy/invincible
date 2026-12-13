import numpy as np, math
from PIL import Image, ImageFilter
from pathlib import Path
out=Path('learn/geography/geminids/assets')
rng=np.random.default_rng(171)
def noise(n, scales):
    a=np.zeros((n,n),np.float32)
    for grid,weight in scales:
        tex=Image.fromarray(rng.integers(0,256,(grid,grid),dtype=np.uint8)).resize((n,n),Image.Resampling.BICUBIC)
        a+=weight*(np.asarray(tex,dtype=np.float32)/255-.5)
    return a
def sphere(n):
    y,x=np.mgrid[-1:1:complex(n),-1:1:complex(n)]
    r2=x*x+y*y
    return x,y,np.sqrt(np.maximum(0,1-r2)),r2
def save(arr,alpha,name):
    rgba=np.dstack((np.clip(arr,0,255),np.clip(alpha*255,0,255))).astype(np.uint8)
    Image.fromarray(rgba).save(out/name,quality=90,method=6)
n=620
x,y,z,r2=sphere(n)
tex=np.array(Image.open('learn/geography/images/earth-blue-marble.webp').convert('RGB'),dtype=np.float32)
lat=np.arcsin(np.clip(-y,-1,1));lon=np.arctan2(x,z)+1.35
u=((lon/(2*np.pi)+.5)%1*(tex.shape[1]-1)).astype(int);v=((.5-lat/np.pi)*(tex.shape[0]-1)).astype(int)
color=tex[v,u]
light=np.maximum(0,-.55*x-.38*y+.74*z); light=.19+.92*light
rgb=color*light[...,None];rim=(1-z)**5*(.15+.7*np.maximum(0,-x+.3))
rgb+=rim[...,None]*np.array([38,105,190])
save(rgb,np.clip((1-r2)*n,0,1),'earth.webp')
n=520
x,y,z,r2=sphere(n)
f=noise(n,[(9,.6),(23,.38),(70,.26),(170,.12),(350,.08)])
core=np.clip(.78+f*1.4-.29*(1-z),0,1.3)
rgb=np.stack([245+f*28,128+core*105,37+core*115],-1)
save(rgb,np.clip((1-r2)*n,0,1),'sun.webp')
# A turntable of a rocky, irregular ILLUSTRATIVE asteroid. A 3D noise field
# is sampled in object coordinates so texture remains attached as it rotates.
n=360
yy,xx=np.mgrid[-1:1:complex(n),-1:1:complex(n)]
atlas=Image.new('RGBA',(n*8,n*2))
for frame in range(16):
    a=frame*2*np.pi/16
    x=xx*.99;y=yy*1.12
    rho=np.sqrt(x*x+y*y);theta=np.arctan2(y,x)
    edge=.86+.075*np.sin(theta*3+a)+.05*np.cos(theta*7-a*2)+.035*np.cos(theta*11+a)
    rr=(rho/edge)**2; z=np.sqrt(np.maximum(0,1-rr))
    ox=(x*np.cos(a)+z*np.sin(a));oz=(-x*np.sin(a)+z*np.cos(a))
    # Smooth hashed lattice noise, no repetitive bands or texture swimming.
    def field(freq,seed):
        v=np.stack((ox,y,oz),-1)*freq+21.7
        base=np.floor(v).astype(np.int64);f=v-base;f=f*f*(3-2*f)
        val=np.zeros_like(ox)
        for dx in (0,1):
            for dy in (0,1):
                for dz in (0,1):
                    ix=base[...,0]+dx;iy=base[...,1]+dy;iz=base[...,2]+dz
                    hh=(ix*374761393+iy*668265263+iz*362437+seed*2654435761)&0xffffffff
                    hh=((hh^(hh>>13))*1274126177)&0xffffffff;nn=((hh^(hh>>16))/4294967295.-.5)*2
                    weight=(f[...,0] if dx else 1-f[...,0])*(f[...,1] if dy else 1-f[...,1])*(f[...,2] if dz else 1-f[...,2])
                    val+=nn*weight
        return val
    surf=field(3,1)*.62+field(7,3)*.36+field(13,5)*.25+field(29,9)*.17+field(66,1)*.10
        # approximate local relief normals
    dy,dx=np.gradient(surf);nx=x+dx*10;ny=y+dy*10;nz=z+.12
    l=np.maximum(0,(-.67*nx-.49*ny+.64*nz)/np.maximum(.001,np.sqrt(nx*nx+ny*ny+nz*nz)))
    rock=(.22+.85*l)*(.73+surf*.55)
    rgb=np.stack([rock*200,rock*178,rock*151],-1)+np.array([12,13,17])
    alpha=np.clip((1-rr)*n*1.4,0,1)
    img=Image.fromarray(np.dstack((np.clip(rgb,0,255),alpha*255)).astype('uint8'))
    atlas.paste(img,(frame%8*n,frame//8*n))
atlas.save(out/'asteroid-turntable.webp',quality=86,method=5)
# Cover: original illustrative, not an observed photograph. Deterministic stars,
# subtle galactic haze and meteor trails; text is handled by the topic library.
W,H=1000,650
yy,xx=np.mgrid[0:H,0:W]
g=np.exp(-((yy-.55*xx-20)/150)**2)*.8+np.exp(-((yy-.3*xx-370)/190)**2)*.25
bg=np.dstack((6+g*17+yy/H*8,12+g*25+yy/H*15,27+g*45+yy/H*24))
im=Image.fromarray(np.uint8(bg)).convert('RGB')
from PIL import ImageDraw
draw=ImageDraw.Draw(im)
for i in range(1550):
    x=int(rng.uniform(0,W));y=int(rng.uniform(0,H));v=int(rng.uniform(75,225));r=1 if i%8 else 2
    draw.ellipse((x-r/2,y-r/2,x+r/2,y+r/2),fill=(v,min(255,v+7),min(255,v+26)))
for x,y,dx,dy,col in [(700,250,290,190,(150,214,255)),(365,310,230,155,(182,228,255)),(835,390,185,145,(237,196,139)),(460,130,155,90,(184,245,231))]:
    layer=Image.new('RGBA',(W,H));d=ImageDraw.Draw(layer)
    for j in range(70):
        t=j/70;d.line((x-dx*(1-t),y-dy*(1-t),x-dx*(1-(t+1/70)),y-dy*(1-(t+1/70))),fill=(*col,int(220*t*t)),width=max(1,int(4*t)))
    im=Image.alpha_composite(im.convert('RGBA'),layer.filter(ImageFilter.GaussianBlur(5)))
    im=Image.alpha_composite(im,layer).convert('RGB')
d=ImageDraw.Draw(im);d.polygon([(0,H),(0,540)]+[(x,545+22*math.sin(x*.013)+12*math.sin(x*.034)+18*math.sin(x*.006)) for x in range(0,W+1,10)]+[(W,H)],fill=(6,13,24))
im.save(out/'cover.webp',quality=90,method=6)
