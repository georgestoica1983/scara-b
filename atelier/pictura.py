import re
# Transformă desenele plate în pictură: volum, lumină laterală, tuș, pensulă, granulație
import cv2,numpy as np,json,os,sys
OUT='../img';os.makedirs(OUT,exist_ok=True);M=json.load(open('meta.json'));rng=np.random.default_rng(4)
def zg(h,w,s,ax=1):
    a=rng.standard_normal((max(3,int(h/s)+3),max(3,int(w/(s*ax))+3))).astype(np.float32);a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC);return a/(a.std()+1e-6)
def rot(h,w,s,ax,ang):
    d=int((h*h+w*w)**.5)+4;a=zg(d,d,s,ax);m=cv2.getRotationMatrix2D((d/2,d/2),ang,1);a=cv2.warpAffine(a,m,(d,d));y=(d-h)//2;x=(d-w)//2;return a[y:y+h,x:x+w]
def tremur(im,amp,s):
    h,w=im.shape[:2];gy,gx=np.mgrid[0:h,0:w].astype(np.float32);return cv2.remap(im,gx+zg(h,w,s)*amp,gy+zg(h,w,s)*amp,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def kuw(im,r):
    im=im.astype(np.float32);k=r+1;best=None;bv=None
    g=im[...,:3].mean(2)
    for ax in(0,r):
        for ay in(0,r):
            f=lambda a:cv2.blur(a,(k,k),anchor=(ax,ay));m=f(im);v=f(g*g)-f(g)**2
            if best is None:best,bv=m,v
            else:
                q=v<bv;best=np.where(q[...,None],m,best);bv=np.where(q,v,bv)
    return best
def picteaza(im,raza,tus,ldir=(-.55,-.62,.56),rim=True,k=5,sat=.86,calm=0):
    # im: BGRA uint8
    im=tremur(im,1.3*tus,34);a=im[...,3].astype(np.float32)/255;c=im[...,:3].astype(np.float32)
    h,w=a.shape;c=np.where(a[...,None]>.02,c,0)
    lab=cv2.cvtColor(cv2.GaussianBlur(c,(0,0),1).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
    e=np.zeros((h,w),np.float32)
    for ch in range(3):
        e=np.maximum(e,np.hypot(cv2.Sobel(lab[...,ch],cv2.CV_32F,1,0),cv2.Sobel(lab[...,ch],cv2.CV_32F,0,1)))
    mu=((e>70)|(a<.5)).astype(np.uint8)
    d1=cv2.distanceTransform(1-mu,cv2.DIST_L2,5);d2=cv2.distanceTransform((a>.5).astype(np.uint8),cv2.DIST_L2,5)
    H=np.sqrt(1-(1-np.clip(d1/raza,0,1))**2)*raza*.55+np.sqrt(1-(1-np.clip(d2/(raza*3.2),0,1))**2)*raza*1.5
    H=cv2.GaussianBlur(H,(0,0),raza*.16)+rot(h,w,3.2*tus,7,35)*.22*tus
    nx=-cv2.Sobel(H,cv2.CV_32F,1,0)/8;ny=-cv2.Sobel(H,cv2.CV_32F,0,1)/8;nz=np.full_like(nx,.62);L=np.sqrt(nx*nx+ny*ny+nz*nz);nx/=L;ny/=L;nz/=L
    dif=np.clip(nx*ldir[0]+ny*ldir[1]+nz*ldir[2],0,1);dif=np.clip(dif*1.25,0,1.2)
    amb=np.array([.40,.33,.27],np.float32);lum=np.array([.72,.98,1.16],np.float32)
    g=c.mean(2,keepdims=True);c=g+(c-g)*sat
    o=c*(amb+dif[...,None]*lum)
    spec=np.clip(nx*-.4+ny*-.6+nz*.69,0,1)**26;o+=spec[...,None]*np.array([90,140,170],np.float32)*.55
    if rim:
        rm=np.clip(nx*.92-ny*.1,0,1)**2.2*np.clip(1-d2/(raza*1.6),0,1);o+=rm[...,None]*np.array([205,170,70],np.float32)*1.15
    o*=(1+rot(h,w,2.6*tus,9,28)*.045+zg(h,w,60)*.07)[...,None]
    o=np.clip(o,0,255);o=kuw(o,k)
    ed=cv2.GaussianBlur(np.clip(e/190,0,1),(0,0),1.0*tus);ed=np.clip(ed*1.7*(1+zg(h,w,16)*.35),0,1)*(a>.3)
    ink=np.array([26,20,24],np.float32);o=o*(1-ed[...,None]*.8)+ink*ed[...,None]*.8
    r=int(3*tus)|1;big=cv2.dilate((a*255).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)));big=cv2.GaussianBlur(big,(0,0),.9).astype(np.float32)/255
    col=o*a[...,None]+ink*(1-a[...,None]);col+=rng.normal(0,3.2,(h,w,1)).astype(np.float32)
    return np.dstack([np.clip(col,0,255),big*255]).astype(np.uint8)
def cel(im,gros=5,umbra=.30,jos=.22):
    """Finisaj curat: culori plate, o umbră desenată pe marginea opusă luminii, tuș neted. Fără zgârieturi sau relief."""
    a=im[...,3].astype(np.float32)/255;c=im[...,:3].astype(np.float32);h,w=a.shape;sh=np.zeros((h,w),np.float32);hi=np.zeros((h,w),np.float32)
    q=(im[...,0].astype(np.int32)<<16)|(im[...,1].astype(np.int32)<<8)|im[...,2];q[a<.98]=-1
    val,cnt=np.unique(q,return_counts=True)
    for v,n in zip(val,cnt):
        if v<0 or n<500:continue
        if max(v>>16,(v>>8)&255,v&255)<46:continue # tușul și negrul rămân plate
        k,lab,st,_=cv2.connectedComponentsWithStats((q==v).astype(np.uint8),connectivity=8)
        for j in range(1,k):
            x,y,ww,hh,ar=st[j]
            if ar<500:continue
            P=26;x0,y0,x1,y1=max(0,x-P),max(0,y-P),min(w,x+ww+P),min(h,y+hh+P);m=(lab[y0:y1,x0:x1]==j).astype(np.uint8);r=m
            m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))
            t=cv2.distanceTransform(m,cv2.DIST_L2,3).max();d=float(np.clip(t*.62,4,46))
            T=lambda dx,dy:cv2.warpAffine(m,np.float32([[1,0,dx],[0,1,dy]]),(m.shape[1],m.shape[0]))
            u=(m>0)&(T(-d,-d*.62)==0);l=(m>0)&(T(d*.42,d*.5)==0)&(~u)
            if t<7:l[:]=False
            sh[y0:y1,x0:x1]=np.maximum(sh[y0:y1,x0:x1],u*1.0);hi[y0:y1,x0:x1]=np.maximum(hi[y0:y1,x0:x1],l*1.0)
    sh=cv2.GaussianBlur(sh,(0,0),1.5)[...,None];hi=cv2.GaussianBlur(hi,(0,0),2.2)[...,None]
    o=c*(1-sh*np.array([umbra*.72,umbra*1.02,umbra],np.float32));o=o+(255-o)*hi*np.array([.05,.10,.13],np.float32)
    ys=np.where(a.max(1)>.1)[0];g=np.clip((np.arange(h)-ys[0])/(ys[-1]-ys[0]+1),0,1).astype(np.float32)[:,None,None]
    o=o*(1.04-jos*np.clip((g-.35)/.65,0,1)**1.3)
    # contra-lumină rece, subțire, pe marginea din dreapta
    A=(a>.5).astype(np.uint8);r=cv2.warpAffine(A,np.float32([[1,0,-7],[0,1,3]]),(w,h));rim=cv2.GaussianBlur(((A>0)&(r==0)).astype(np.float32),(0,0),1.2)[...,None]*np.clip(c.max(2,keepdims=True)-40,0,60)/60;o=o*(1-rim*.45)+np.array([196,176,120],np.float32)*rim*.45
    ink=np.array([18,18,26],np.float32);D=cv2.dilate((a*255).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*gros+1,2*gros+1)));D=cv2.GaussianBlur(D,(0,0),1.1).astype(np.float32)/255
    o=o*a[...,None]+ink*(1-a[...,None]);return np.dstack([np.clip(o,0,255),D*255]).astype(np.uint8)
TUS=(0x12<<16)|(0x14<<8)|0x1c # tușul din desen (BGR): aici devine adâncitura dintre bucățile de plastilină
def lut(im,R=24,mic=1.0,jos=.14,contur=4,sd=3):
    """Plastilină: fiecare bucată de culoare e o formă moale, lipită peste celelalte."""
    r=np.random.default_rng(sd);a=im[...,3].astype(np.float32)/255;h,w=a.shape
    q=(im[...,0].astype(np.int32)<<16)|(im[...,1].astype(np.int32)<<8)|im[...,2];q[a<.98]=-1
    v,inv,n=np.unique(q,return_inverse=True,return_counts=True);bun=(n>90*mic)&(v>=0)&(v!=TUS);ok=bun[inv.reshape(q.shape)]
    # bucăți = componente conexe de aceeași culoare
    E=np.zeros((h,w),bool);E[:,1:]|=q[:,1:]!=q[:,:-1];E[1:]|=q[1:]!=q[:-1]
    _,lab=cv2.connectedComponents((ok&~E).astype(np.uint8),connectivity=4);lab=lab.astype(np.int32)
    gol=(lab==0).astype(np.uint8);d,vec=cv2.distanceTransformWithLabels(gol,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    yy,xx=np.where(gol==0);ix=np.zeros(vec.max()+1,np.int32);ix[vec[yy,xx]]=np.arange(len(yy));k=ix[vec];lab=lab[yy[k],xx[k]];c=im[...,:3][yy[k],xx[k]].astype(np.float32)
    inauntru=a>.5;G=np.zeros((h,w),bool);G[:,1:]|=lab[:,1:]!=lab[:,:-1];G[1:]|=lab[1:]!=lab[:-1];G|=~inauntru
    d1=cv2.distanceTransform((~G).astype(np.uint8),cv2.DIST_L2,5);d2=cv2.distanceTransform(inauntru.astype(np.uint8),cv2.DIST_L2,5)
    dom=lambda x,R:np.sqrt(np.maximum(0,1-(1-np.clip(x/R,0,1))**2))*R
    H=dom(d1,R)*.62+dom(d1,R*.38)*.35+dom(d2,R*2.8)*.42;H=cv2.GaussianBlur(H,(0,0),2.6*mic)
    H+=zg(h,w,40)*.55*mic+zg(h,w,15)*.13*mic # urme moi de degete
    gx=cv2.Sobel(H,cv2.CV_32F,1,0)/8;gy=cv2.Sobel(H,cv2.CV_32F,0,1)/8;nz=1/np.sqrt(gx*gx+gy*gy+.55);nx,ny,nz=-gx*nz,-gy*nz,.7416*nz
    dif=np.clip((nx*-.50+ny*-.62+nz*.60+.28)/1.28,0,1.1);umpl=np.clip(nx*.75+ny*.15+nz*.25,0,1)
    o=c*(np.array([.47,.42,.41],np.float32)+dif[...,None]*np.array([.68,.77,.82],np.float32));o+=c*umpl[...,None]*np.array([.20,.11,.05],np.float32)
    sp=np.clip(nx*-.36+ny*-.52+nz*.775,0,1);o+=((sp**14)*20+(sp**60)*34)[...,None]*np.array([.86,.96,1],np.float32)*(.35+.65*c.max(2,keepdims=True)/255)
    ao=1-.42*np.exp(-d1/(2.4*mic))-.13*np.exp(-d1/(10*mic));o*=ao[...,None]
    ys=np.where(inauntru.any(1))[0];g=np.clip((np.arange(h)-ys[0])/(ys[-1]-ys[0]+1),0,1).astype(np.float32)[:,None,None];o*=1.06-jos*np.clip((g-.35)/.65,0,1)**1.3
    rim=np.clip(nx*.95-ny*.1,0,1)**3*np.exp(-d2/(9*mic));o+=rim[...,None]*np.array([120,92,46],np.float32)*.8
    o=cv2.GaussianBlur(o,(0,0),.8);ink=np.array([16,15,22],np.float32);D=cv2.dilate((a*255).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*contur+1,2*contur+1)));D=cv2.GaussianBlur(D,(0,0),1.2).astype(np.float32)/255
    o=np.clip(o,0,255)*a[...,None]+ink*(1-a[...,None]);return np.dstack([np.clip(o+r.normal(0,1.2,(h,w,1)),0,255),D*255]).astype(np.uint8)
def pad(im,p):return cv2.copyMakeBorder(im,p,p,p,p,cv2.BORDER_CONSTANT,value=(0,0,0,0))
def citeste(k):
    im=cv2.imread(f'raw/{k}.png',cv2.IMREAD_UNCHANGED);return im if im.shape[2]==4 else cv2.cvtColor(im,cv2.COLOR_BGR2BGRA)
def scrie(n,im,q=84):cv2.imwrite(f'{OUT}/{n}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
def peste(bg,fg):a=fg[...,3:].astype(np.float32)/255;return (bg*(1-a)+fg[...,:3]*a)
what=sys.argv[1:] or['s','c','o','d','t']
if 's' in what:
    for f in sorted(os.listdir('raw')):
        if f[:2]!='s_' or (len(sys.argv)>2 and not re.search(sys.argv[2],f)):continue
        k=f[2:-4];o=lut(pad(citeste('s_'+k),36))
        if k.endswith('_c') and k!='smecher_c': # clipit: rămâne doar petecul de la ochi, așezat peste poziția de bază
            df=pad((np.abs(citeste('s_'+k).astype(np.int16)-citeste('s_'+k[:-2]).astype(np.int16)).max(2)>10).astype(np.uint8)[...,None].repeat(4,2)*255,36)[...,0]
            m=cv2.GaussianBlur(cv2.dilate(df,np.ones((15,15),np.uint8)),(0,0),3).astype(np.float32)/255;o[...,3]=(o[...,3]*m).astype(np.uint8)
        o=o[:36+int(373*3.2)];scrie(k,cv2.resize(o,None,fx=.46,fy=.46,interpolation=cv2.INTER_AREA),90)
if 'c' in what:
    W,H=480,256;cols=7;ids=M['carti'];rows=-(-len(ids)//cols);A=np.zeros((rows*H,cols*W,3),np.float32)
    # fundal: miez luminos și raze în culoarea tipului (BGR: margine, miez)
    T={'atac':((20,22,96),(60,120,240)),'abilitate':((88,48,14),(214,176,70)),'putere':((14,58,104),(80,205,255)),'pacoste':((78,26,62),(196,104,164))}
    gy,gx=np.mgrid[0:H,0:W].astype(np.float32)
    for i,k in enumerate(ids):
        tip=M['tip'][k];d,l=[np.array(x,np.float32) for x in T[tip]];r=np.hypot((gx-W/2)/W*1.35,(gy-H*.52)/H*1.0);t=np.clip(1-r*1.45,0,1);t=(t*t*(3-2*t))[...,None]
        un=np.arctan2(gy-H*.55,gx-W/2);raze=np.tanh(np.sin(un*11+.4)*3)*np.clip(r*2.2,0,1)*(.15 if tip in('atac','putere') else .06)
        bg=(d*(1-t)+l*t*.92)*(1+raze[...,None])*(1+zg(H,W,60)[...,None]*.05)
        if os.path.exists(f'raw/b_{k}.png'):
            b=citeste('b_'+k).astype(np.float32);b=cv2.GaussianBlur(b,(0,0),2.4);bg=bg*(1-b[...,3:]/255)
        bg=np.clip(bg,0,255);im=citeste('c_'+k);nou=k in M['scn'];p0=40 if nou else 0
        if nou:im=cv2.copyMakeBorder(im,p0,p0,p0,p0,cv2.BORDER_REPLICATE)
        fg=lut(im,R=17 if nou else 20,jos=.06,mic=.8 if nou else 1.0,contur=3 if nou else 4)
        if nou:fg=fg[p0:-p0,p0:-p0]
        sh=cv2.GaussianBlur(np.roll(fg[...,3],(9,9),(0,1)),(0,0),7).astype(np.float32)[...,None]/255;bg=bg*(1-.5*sh);A[i//cols*H:(i//cols+1)*H,i%cols*W:(i%cols+1)*W]=peste(bg,fg)
    scrie('carti',cv2.resize(np.clip(A,0,255).astype(np.uint8),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA),82)
if 'o' in what:
    S=216;cols=10;ids=M['ob'];rows=-(-len(ids)//cols);A=np.zeros((rows*S,cols*S,4),np.uint8)
    for i,k in enumerate(ids):
        im=citeste(k);im=pad(im,12) if im.shape[0]==192 else im;im=cv2.resize(im,(192,192),interpolation=cv2.INTER_AREA);mic=k[0]=='i';fg=lut(pad(im,12),R=11,mic=.55,jos=.05,contur=4 if mic else 3);A[i//cols*S:(i//cols+1)*S,i%cols*S:(i%cols+1)*S]=fg
    scrie('obiecte',cv2.resize(A,None,fx=.7,fy=.7,interpolation=cv2.INTER_AREA),88)
if 'z' in what:
    S=136;ids=M['zb'];cols=6;rows=-(-len(ids)//cols);A=np.zeros((rows*S,cols*S,4),np.uint8)
    for i,k in enumerate(ids):
        im=lut(pad(citeste('z_'+k),16),R=15,mic=.8,jos=.05,contur=4);A[i//cols*S:(i//cols+1)*S,i%cols*S:(i%cols+1)*S]=cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA)
    scrie('zbor',A,86)
if 'd' in what:
    for k,(amb,lu) in M['LUMINI'].items():
        im=citeste('d_'+k)[...,:3];h,w=im.shape[:2];im=np.dstack([im,np.full((h,w),255,np.uint8)]);im=tremur(im,.35,60);c=im[...,:3].astype(np.float32)
        lum0=c.max(2);g=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2LAB).astype(np.float32);e=np.zeros((h,w),np.float32)
        for ch in range(3):e=np.maximum(e,np.hypot(cv2.Sobel(g[...,ch],cv2.CV_32F,1,0),cv2.Sobel(g[...,ch],cv2.CV_32F,0,1)))
        d1=cv2.distanceTransform((e<60).astype(np.uint8),cv2.DIST_L2,5);H=cv2.GaussianBlur(np.sqrt(1-(1-np.clip(d1/12,0,1))**2)*9,(0,0),1.8)+zg(h,w,16)*.12
        nx=-cv2.Sobel(H,cv2.CV_32F,1,0)/8;ny=-cv2.Sobel(H,cv2.CV_32F,0,1)/8;rel=np.clip(.72+(-nx*.6-ny*.75)*.9,.25,1.5)
        gy,gx=np.mgrid[0:h,0:w].astype(np.float32);Lm=np.zeros((h,w,3),np.float32)+np.array(amb[::-1],np.float32)
        for x,y,r,co,p in lu:
            f=np.clip(1-np.hypot(gx-x,(gy-y)*1.08)/r,0,1)**1.55*p*1.5;Lm+=f[...,None]*np.array(co[::-1],np.float32)/255
        vig=1-.55*np.clip(np.hypot((gx-w/2)/w*1.25,(gy-h*.55)/h*1.15)-.35,0,1)*1.5
        gr=1+zg(h,w,110)*.10+zg(h,w,26)*.035
        o=c*Lm*(rel*gr*vig)[...,None];em=((lum0>225)&(c[...,2]>220)&(c[...,0]<205)).astype(np.float32)[...,None]
        o=o*(1-em*.6)+c*em*.75;o=kuw(np.clip(o,0,255),3);ed=np.clip(cv2.GaussianBlur(np.clip(e/200,0,1),(0,0),1.1)*1.35,0,1)[...,None]*.7;o=o*(1-ed)+np.array([20,16,14],np.float32)*ed
        gl=cv2.GaussianBlur(c*em,(0,0),9)*.55+cv2.GaussianBlur(c*em,(0,0),38)*.75;o=255-(255-np.clip(o,0,255))*(255-np.clip(gl,0,255))/255;o+=rng.normal(0,3,(h,w,1)).astype(np.float32);scrie('d_'+k,np.clip(o,0,255).astype(np.uint8),80)
if 't' in what:
    def tex(n,h,w,col,a,b,pata=.0,ang=0):
        c=np.zeros((h,w,3),np.float32)+np.array(col[::-1],np.float32);t=1+zg(h,w,70)*a+zg(h,w,14)*a*.6+rot(h,w,2.2,14,ang)*b+rng.normal(0,.02,(h,w)).astype(np.float32);c*=t[...,None]
        if pata:m=np.clip((zg(h,w,40)+zg(h,w,12)*.5-1.35)*2.4,0,1)[...,None];c=c*(1-m*pata)
        return kuw(np.clip(c,0,255),3)
    be=tex('beton',512,512,(92,100,96),.07,.03,.35);be=cv2.copyMakeBorder(be.astype(np.uint8),0,0,0,0,cv2.BORDER_WRAP).astype(np.float32)
    f=np.clip(np.minimum(np.arange(512),511-np.arange(512))/64,0,1).astype(np.float32);sw=np.roll(be,(256,256),(0,1));m=(f[:,None]*f[None,:])[...,None];scrie('beton',(be*m+sw*(1-m)).astype(np.uint8),78)
    be=tex('asfalt',512,512,(62,66,70),.08,.03,.3);sw=np.roll(be,(256,256),(0,1));scrie('asfalt',(be*m+sw*(1-m)).astype(np.uint8),78)
    # rame de cărți: tablă emailată cu nituri, fereastră pentru ilustrație, hârtie veche
    W,H=576,816
    for n,co in{'atac':(134,34,24),'abilitate':(28,78,104),'putere':(170,112,26),'pacoste':(72,66,76)}.items():
        m=np.zeros((H,W,4),np.uint8);cc=tuple(int(x) for x in co[::-1])
        def rr_(x0,y0,x1,y1,r,col):
            cv2.rectangle(m,(x0+r,y0),(x1-r,y1),col,-1);cv2.rectangle(m,(x0,y0+r),(x1,y1-r),col,-1)
            for x,y in((x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)):cv2.circle(m,(x,y),r,col,-1,cv2.LINE_AA)
        rr_(12,12,W-13,H-13,40,(52,50,48,255));rr_(28,28,W-29,H-29,28,cc+(255,));rr_(40,40,W-41,340,16,(24,22,20,255));rr_(22,350,W-23,440,14,tuple(int(x*.62) for x in cc)+(255,))
        for x in(34,W-35):
            for y in(34,395,H-35):cv2.circle(m,(x,y),9,(120,150,160,255),-1,cv2.LINE_AA)
        o=lut(m,R=15,mic=.7,jos=.05,contur=2);
        pp=tex('p',330,W-84,(214,193,146),.05,.025,.22);mk=np.zeros((330,W-84),np.uint8);cv2.rectangle(mk,(6,6),(W-91,323),255,-1);mk=tremur(np.dstack([mk]*4),4,16)[...,0].astype(np.float32)/255;y0=450;x0=42;z=o[y0:y0+330,x0:x0+W-84,:3].astype(np.float32);sh=cv2.GaussianBlur(mk,(0,0),7)[...,None];z=z*(1-.6*sh);o[y0:y0+330,x0:x0+W-84,:3]=(z*(1-mk[...,None])+pp*mk[...,None]).astype(np.uint8)
        scrie('r_'+n,cv2.resize(o,None,fx=.7,fy=.7,interpolation=cv2.INTER_AREA),84)
    hp=tex('h',420,700,(206,184,136),.05,.02,.2);scrie('hartie',hp.astype(np.uint8),76);le=tex('l',300,900,(58,40,30),.08,.12,.2);scrie('lemn',np.hstack([le,le[:,::-1]]).astype(np.uint8),76)  # oglindit, ca să nu se vadă îmbinarea

# ---------- decoruri noi: plastilină moale, fără tuș, estompate spre fund ----------
def moale(k,L):
    im=citeste('d_'+k)[...,:3];h,w=im.shape[:2];im=np.dstack([im,np.full((h,w),255,np.uint8)]);c=im[...,:3].astype(np.float32)
    lab=cv2.cvtColor(cv2.GaussianBlur(im[...,:3],(0,0),.7),cv2.COLOR_BGR2LAB).astype(np.float32);e=np.zeros((h,w),np.float32)
    for ch in range(3):e=np.maximum(e,np.hypot(cv2.Sobel(lab[...,ch],cv2.CV_32F,1,0),cv2.Sobel(lab[...,ch],cv2.CV_32F,0,1)))
    d1=cv2.distanceTransform((e<34).astype(np.uint8),cv2.DIST_L2,5);dom=lambda x,R:np.sqrt(np.maximum(0,1-(1-np.clip(x/R,0,1))**2))*R
    H=cv2.GaussianBlur(dom(d1,15)*.55+dom(d1,5)*.25,(0,0),1.7)+zg(h,w,48)*.5+zg(h,w,17)*.12
    gx=cv2.Sobel(H,cv2.CV_32F,1,0)/8;gy=cv2.Sobel(H,cv2.CV_32F,0,1)/8;nz=1/np.sqrt(gx*gx+gy*gy+.8);nx,ny=-gx*nz,-gy*nz
    rel=1+np.clip(-nx*.62-ny*.72,-.42,.42)*.62;sp=np.clip(-nx*.5-ny*.62+.55*nz,0,1)**10*20
    ao=1-.26*np.exp(-d1/2.6);Y,X=np.mgrid[0:h,0:w].astype(np.float32);Lm=np.zeros((h,w,3),np.float32)+np.array(L['amb'][::-1],np.float32)
    for x,y,r,co,p in L['l']:
        f=np.clip(1-np.hypot(X-x,(Y-y)*1.05)/r,0,1);f=f*f*(3-2*f)*p;Lm+=f[...,None]*np.array(co[::-1],np.float32)/255
    vig=1-.34*np.clip(np.hypot((X-w/2)/w*1.15,(Y-h*.58)/h)-.34,0,1)*1.6
    if L.get('plat'):vig=1
    lum=(c.max(2)>236)&(c[...,2]>236)&(c[...,1]>176)&(c[...,0]<206)&(c[...,0]>70);em=cv2.GaussianBlur(lum.astype(np.float32),(0,0),1.2)[...,None]
    o=c*Lm*(rel*ao*vig*(1+zg(h,w,120)*.035))[...,None]+sp[...,None]*np.array([.8,.95,1],np.float32);o=o*(1-em)+c*em*1.02
    t=citeste('t_'+k).astype(np.float32);ta=t[...,3:]/255;o=o*(1-ta)+t[...,:3]*np.clip(Lm,.8,1.06)*ta
    # profunzime: zidul moale, podeaua din față clară
    s=np.clip((Y-660)/110,0,1)[...,None];o=cv2.GaussianBlur(o,(0,0),1.9)*(1-s)+cv2.GaussianBlur(o,(0,0),.7)*s
    gl=cv2.GaussianBlur(c*em,(0,0),12)*.30+cv2.GaussianBlur(c*em,(0,0),46)*.42;o=255-(255-np.clip(o,0,255))*(255-np.clip(gl,0,255))/255
    o+=rng.normal(0,1.4,(h,w,1)).astype(np.float32);o=np.clip(o,0,255).astype(np.uint8);scrie('d_'+k,o[330:650] if k=='peisaj' else o,84)
if 'n' in what and not (len(sys.argv)<3 and 0):
    for k,L in M['LUM2'].items():
        if len(sys.argv)<3 or ',' not in sys.argv[-1] or k in sys.argv[-1].split(','):moale(k,L)
if 'h' in what: # harta: camerele umplu tot tabloul, restul sunt decupaje cu tuș
    for f in sorted(os.listdir('raw')):
        if not f.startswith('h_'):continue
        k=f[:-4];im=citeste(k)
        if k in('h_camere','h_strada','h_birouri','h_vagon','h_camp'):
            im=cv2.copyMakeBorder(im,40,40,40,40,cv2.BORDER_REPLICATE);o=lut(im,13,.7,.0,1)[40:-40,40:-40,:3];scrie(k,cv2.resize(o,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA) if o.shape[1]>2400 else cv2.resize(o,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA),82)
        else:o=lut(pad(im,8),13,.75,.05,3);scrie(k,o if o.shape[1]>1000 else cv2.resize(o,None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA),86)
if 'm' in what:
    for f in sorted(os.listdir('raw')):
        if f.startswith('m_'):
            im=pad(cv2.imread('raw/'+f,-1),8);mare='placuta' in f;scrie(f[:-4],lut(im,14 if mare else 11,.8,.06,1 if not mare else 3),88)
