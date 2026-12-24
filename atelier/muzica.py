# Muzica din Scara B: compoziții originale, cu iz de manea (darbucă, clape orientale, acordeon), sintetizate integral aici (fără mostre externe).
# Totul se mixează circular, deci bucla se închide singură, cu tot cu reverberație.
import numpy as np,subprocess,sys,os
from scipy.signal import lfilter,butter,sosfilt
SR=44100;rng=np.random.default_rng(13);OUT=sys.argv[1] if len(sys.argv)>1 else '../sunet';os.makedirs(OUT,exist_ok=True)
hz=lambda m:440*2**((m-69)/12)
def lp(x,f,o=2):return sosfilt(butter(o,min(f,20000),fs=SR,output='sos'),x)
def hp(x,f,o=2):return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def env(n,a,r):e=np.ones(n);A=max(1,int(a*SR));R=max(1,min(n,int(r*SR)));e[:min(A,n)]=np.linspace(0,1,A)[:n];e[-R:]*=np.linspace(1,0,R)**1.4;return e
K={}
def coarda(m,d,lum=6000,sus=.996):
    k=('c',m,round(d,2),lum,sus)
    if k in K:return K[k]
    n=int(d*SR);p=SR/hz(m)-.5;N=int(p);f=p-N;x=np.zeros(n);x[:N]=lp(rng.uniform(-1,1,N),lum);a=np.zeros(N+3);a[0]=1;a[N]-=sus*.5*(1-f);a[N+1]-=sus*.5;a[N+2]-=sus*.5*f
    y=lfilter([1],a,x);y=hp(y,50);y/=np.abs(y).max()+1e-9;K[k]=y*env(n,.001,.08);return K[k]
def tambal(m,d=1.4):
    k=('t',m,round(d,2))
    if k not in K:
        y=coarda(m,d,9000,.9975)+.8*coarda(m+.07,d,7000,.997)+.35*coarda(m+12.03,d,9000,.994);n=int(.012*SR);y[:n]+=rng.uniform(-1,1,n)*np.linspace(.5,0,n);K[k]=y/np.abs(y).max()
    return K[k]
def bas(m,d):
    k=('b',m,round(d,2))
    if k not in K:
        n=int(d*SR);t=np.arange(n)/SR;y=coarda(m,d,1500,.995)*.7+np.sin(2*np.pi*hz(m)*t)*np.exp(-t*2.6)*.8;K[k]=y*env(n,.004,.07)
    return K[k]
def arm(m,d,w,a,r,vib=0,vf=5.2,det=(0,)):
    n=int(d*SR);t=np.arange(n)/SR;y=np.zeros(n)
    for q in det:
        ph=2*np.pi*np.cumsum(hz(m+q)*(1+vib*np.sin(2*np.pi*vf*t+q*9)*np.clip(t*3,0,1)))/SR
        for h,g in enumerate(w,1):
            if g and hz(m)*h<15000:y+=g*np.sin(h*ph)
    return y/len(det)/sum(w)*2*env(n,a,r)
acord=lambda m,d:arm(m,d,[1,.7,.55,.42,.3,.24,.18,.14,.1,.07],.035,.07,0,5,(-.09,0,.1))*(1+.05*np.sin(np.arange(int(d*SR))/SR*2*np.pi*5.5))
clar=lambda m,d:arm(m,d,[1,.05,.55,.06,.3,.04,.14,.02,.06],.05,.09,.0045)
tuba=lambda m,d:lp(arm(m,d,[1,.8,.6,.35,.2,.1,.05],.025,.08),1100)
cor=lambda m,d:lp(arm(m,d,[1,.45,.35,.12,.1,.05],.5,.6,.004,4.4,(-.13,0,.12,.05)),1700)
def toba(tip):
    if tip in K:return K[tip]
    if tip=='k':t=np.arange(int(.3*SR))/SR;y=np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*30))/1.0))*np.exp(-t*12)
    if tip=='tom':t=np.arange(int(.5*SR))/SR;y=np.sin(2*np.pi*(74*t+4*(1-np.exp(-t*22))))*np.exp(-t*7)+.12*lp(rng.normal(0,1,len(t)),900)*np.exp(-t*30)
    if tip=='s':t=np.arange(int(.2*SR))/SR;y=hp(rng.normal(0,.45,len(t)),1300)*np.exp(-t*20)+.4*np.sin(2*np.pi*188*t)*np.exp(-t*28)
    if tip=='m':t=np.arange(int(.16*SR))/SR;y=hp(rng.normal(0,.3,len(t)),3000)*np.sin(np.pi*np.clip(t/.16,0,1))**2
    if tip=='h':t=np.arange(int(.06*SR))/SR;y=hp(rng.normal(0,.35,len(t)),7000)*np.exp(-t*70)
    if tip=='l':t=np.arange(int(.1*SR))/SR;y=(np.sin(2*np.pi*905*t)+.6*np.sin(2*np.pi*1480*t))*np.exp(-t*60)
    if tip=='z':t=np.arange(int(1.6*SR))/SR;y=sum(g*np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,g,q in((1244,1,3),(2490,.5,4),(3350,.35,6),(5120,.2,9)))*.6
    if tip=='j':t=np.arange(int(.12*SR))/SR;y=sum(np.sin(2*np.pi*f*t) for f in(5200,6400,7900,9300))*.18*np.exp(-t*34)+hp(rng.normal(0,.1,len(t)),6000)*np.exp(-t*40)
    K[tip]=y;return y
class Piesa:
    def __init__(s,sec):s.n=int(sec*SR);s.d=np.zeros((2,s.n));s.w=np.zeros((2,s.n))
    def pune(s,y,t,v=1,pan=0,rev=.25):
        i=(int(t*SR)+np.arange(len(y)))%s.n;l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)
        for c,g in((0,l),(1,r)):np.add.at(s.d[c],i,y*v*g);np.add.at(s.w[c],i,y*v*g*rev)
    def gata(s,nume,rt=1.7,vol=-18):
        m=int(rt*1.3*SR);o=s.d.copy()
        for c in(0,1):
            ir=rng.normal(0,1,m)*np.exp(-np.arange(m)/SR*6.9/rt);ir=lp(hp(ir,220),4200);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());z=np.zeros(s.n);z[:m]=ir[:s.n];o[c]+=np.fft.irfft(np.fft.rfft(s.w[c])*np.fft.rfft(z),s.n)
        f=np.fft.rfft(o,axis=1);q=np.fft.rfftfreq(s.n,1/SR);f*=(q/(q+28))**2;o=np.fft.irfft(f,s.n,axis=1)
        o*=10**(vol/20)/np.sqrt((o**2).mean());o=np.tanh(o*1.15)/1.15;pk=np.abs(o).max();o*=min(1,.89/pk)
        # 0,25 s din final înainte și 0,5 s din început după: bucla se ia de la 0,25 s, oricare ar fi golul din mp3
        a=int(.25*SR);x=np.concatenate([o[:,-a:],o,o[:,:SR//2]],1).T.astype(np.float32)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','96k',f'{OUT}/{nume}.mp3'],input=x.tobytes(),check=True)
        print(nume,'%.4f s'%(s.n/SR),'rms %.1f'%(20*np.log10(np.sqrt((o**2).mean()))),'vârf %.2f'%np.abs(o).max(),'cusătură %.4f'%np.abs(o[:,0]-o[:,-1]).max(),'salt tipic %.4f'%np.percentile(np.abs(np.diff(o)),99));np.save(f'/tmp/{nume}.npy',o)
def linie(P,instr,note,t0,b,v,pan=0,rev=.3,leg=.95,uman=.008):
    t=t0
    for d,m in note:
        for q in(m if isinstance(m,tuple) else (m,) if m else ()):P.pune(instr(q,d*b*leg),t+rng.uniform(0,uman),v*rng.uniform(.88,1.05),pan,rev)
        t+=d*b
def tremolo(P,m,t,d,v,pan,pas=.075):
    k=int(d/pas)
    for i in range(k):P.pune(tambal(m,.5),t+i*pas+rng.uniform(0,.006),v*(.55+.45*np.sin(np.pi*(i+1)/(k+1)))*(1 if i%2 else .82),pan,.35)

def darb(q):
    """Darbucă: D = dum (mijlocul pielii), T = tek (marginea), K = ka (mâna slabă)."""
    k='darb'+q
    if k in K:return K[k]
    if q=='D':t=np.arange(int(.42*SR))/SR;y=np.sin(2*np.pi*(82*t+2.6*(1-np.exp(-t*38))))*np.exp(-t*9)+.25*np.sin(2*np.pi*171*t)*np.exp(-t*22)+.12*lp(rng.normal(0,1,len(t)),2500)*np.exp(-t*90)
    else:
        t=np.arange(int(.16*SR))/SR;f=1 if q=='T' else 1.13;y=sum(g*np.sin(2*np.pi*h*f*t)*np.exp(-t*r) for h,g,r in((412,.5,34),(655,.45,40),(960,.35,48),(1510,.22,60)))+lp(hp(rng.normal(0,.5,len(t)),1800),7500)*np.exp(-t*75)
        y*=1 if q=='T' else .7
    K[k]=y;return y
def clapa(note,b,scara,moale=0):
    """Clapă orientală: o singură voce legată, cu alunecări, apogiaturi din gamă și vibrato care vine târziu."""
    n=int(sum(d for d,_ in note)*b*SR)+SR//4;f=np.zeros(n);a=np.zeros(n);vib=np.zeros(n);t=0;ult=None
    def vecin(m,s):
        m+=s
        while m%12 not in scara:m+=s
        return m
    for d,m in note:
        i,j=int(t*SR),int((t+d*b)*SR);t+=d*b
        if not m:
            if ult:f[i:j]=ult
            continue
        f[i:j]=m;L=j-i;g=int(.05*SR)
        if d>=1:
            f[i:i+g]=vecin(m,1)
            if d>=1.5:q=i+int(L*.52);f[q:q+g]=vecin(m,1);f[q+g:q+2*g]=m;f[q+2*g:q+3*g]=vecin(m,-1)
        elif d==.5 and rng.random()<.3:f[i:i+int(.035*SR)]=vecin(m,1)
        x=np.arange(L)/SR;vib[i:j]=np.clip((x-.16)*3.5,0,1)*(.24 if d>=1 else .1);e=np.ones(L)*(.88+.12*np.exp(-x*7));h=int(.012*SR);e[:h]*=np.linspace(.35,1,h);h=min(L//3,int(.045*SR));e[-h:]*=np.linspace(1,.3,h);a[i:j]=e;ult=m
    prim=next(m for _,m in note if m);f[f==0]=prim;al=np.exp(-1/(.011*SR));z=[prim*al];f,_=lfilter([1-al],[1,-al],f,zi=z);a=lp(np.concatenate([a,np.zeros(200)]),60,1)[:n]
    ph=2*np.pi*np.cumsum(hz(f+vib*np.sin(2*np.pi*5.7*np.arange(n)/SR)))/SR;w=[1,.62,.7,.34,.36,.2,.16,.1,.08] if not moale else [1,.12,.42,.08,.18,.05,.07]
    y=sum(g*np.sin(h*ph+.25*(h>1)*np.sin(ph)) for h,g in enumerate(w,1))/sum(w)*2;y+=.35*sum(g*np.sin(h*ph*1.004) for h,g in enumerate(w[:5],1))/sum(w);return lp(y*a,6500 if not moale else 4200)
viori=lambda m,d:lp(arm(m,d,[1,.7,.5,.38,.28,.2,.15,.1],.04,.12,.004,5.6,(-.1,0,.11)),5200)
AC={'m':(0,3,7),'M':(0,4,7)}
def ac_(r,f,jos=60):return sorted((r+k-jos)%12+jos for k in AC[f])
def manea(nume,bpm,scara,acA,acB,A,B,ordine,vol,rt=1.2,forta=1.0,lead=.2,moale=0,greu=0):
    for M in(A,B):
        for i in range(8):assert abs(sum(d for d,_ in M[i])-4)<1e-6,(nume,i)
    b=60/bpm;s16=b/4;P=Piesa(len(ordine)*32*b)
    for S,(tema,cine,plin) in enumerate(ordine):
        ac=acA if tema=='A' else acB;T=A if tema=='A' else B;o=S*32*b;linii=[x for M in T for x in M]
        for i,(r,f) in enumerate(ac):
            t=o+i*4*b;c=ac_(r,f);jos=(r-28)%12+28;ult=i in(3,7)
            # darbuca: dum - tek tek - dum - tek, cu mâna slabă printre ele
            pat=[(0,'D',.8),(3,'T',.42),(6,'T',.46),(8,'D',.68),(12,'T',.5)]
            if plin:pat+=[(2,'K',.2),(5,'K',.16),(7,'K',.2),(10,'T',.26),(11,'K',.18),(14,'K',.26),(15,'K',.2)]
            if plin and i%2:pat+=[(9,'K',.16),(13,'T',.24)]
            if ult and plin:pat=[q for q in pat if q[0]<10]+[(j,'T' if j%2==0 else 'K',.24+.05*(j-10)) for j in range(10,16)]+[(12.67,'T',.25)]
            for j,q,v in pat:P.pune(darb(q),t+j*s16+(rng.uniform(0,.006) if j else 0),v*.62*forta,-.18,.16)
            if greu or plin:
                for j in(0,8):P.pune(toba('k'),t+j*s16,.42*forta*(1.25 if greu else 1),0,.03)
            if plin:
                for j in(4,12):P.pune(toba('s'),t+j*s16,(.17 if not greu else .26)*forta,.1,.25)
                for j in range(2,16,4):P.pune(toba('j'),t+j*s16,.15*forta,.45,.2)
            # bas săltat 3-3-2
            for j,k,d in((0,0,2.6),(3,0,2),(6,7,1.7),(8,0,2.6),(11,12 if i%2 else 7,2),(14,ac[(i+1)%8][0]-r if abs(ac[(i+1)%8][0]-r)<8 else 0,1.6)):
                if plin or j in(0,6,8):P.pune(bas(jos+k,d*s16),t+j*s16,(.46 if j in(0,8) else .33)*(1 if plin else .85),0,.05)
            # acordeon pe contratimp, viori lungi dedesubt
            for j in(2,6,10,14):
                for k in c:P.pune(acord(k,1.5*s16),t+j*s16,.062 if plin else .045,.38,.2)
            for k in c:P.pune(viori(k,3.95*b),t,.034 if plin else .042,-.3,.5)
            # răspunsul țambalului, unde melodia ține nota lungă
            if T[i][-1][1] is None or T[i][-1][0]>=2:
                u=[x+12 for x in c]+[c[0]+24]
                for j in range(4 if T[i][-1][1] else 5):P.pune(tambal(u[(j*2+i)%4],.6),t+(12+j-(0 if T[i][-1][1] else 1))*s16,.15,-.5,.35)
        if cine=='viori':linie(P,viori,linii,o,b,.2,-.12,.35,.92,.004);linie(P,acord,[(d,m and m-12) for d,m in linii],o,b,.1,.3,.25,.9,.004)
        elif cine=='acordeon':linie(P,acord,linii,o,b,.21,.12,.32,.93,.004)
        else:
            P.pune(clapa(linii,b,scara,moale),o,lead,.06,.34)
            if cine=='clapa+':linie(P,viori,[(d,m and m-12) for d,m in linii],o,b,.1,-.35,.4,.95,.004)
    P.gata(nume,rt,vol)
_=None
def bloc():  # noapte pe scări: manea de inimă albastră, auzită prin perete (la minor)
    A=[[(1.5,69),(.5,71),(1,72),(1,71)],[(3,69),(1,_)],[(1,74),(.5,77),(.5,76),(2,74)],[(.5,72),(.5,71),(3,69)],[(1,72),(1,77),(1.5,76),(.5,74)],[(2,74),(1,72),(1,71)],[(.5,71),(.5,72),(.5,71),(.5,68),(2,71)],[(3,68),(1,_)]]
    B=[[(1,77),(.5,76),(.5,74),(2,77)],[(1,76),(.5,74),(.5,72),(2,76)],[(.5,74),(.5,72),(.5,71),(.5,68),(1,71),(1,74)],[(3,72),(1,_)],[(.5,74),(.5,77),(1,81),(2,77)],[(1,79),(.5,77),(.5,74),(2,71)],[(1,72),(1,76),(2,79)],[(.5,76),(.5,74),(.5,72),(.5,71),(2,68)]]
    manea('bloc',86,{9,11,0,2,4,5,8},[(45,'m'),(45,'m'),(50,'m'),(45,'m'),(41,'M'),(50,'m'),(40,'M'),(40,'M')],[(50,'m'),(45,'m'),(40,'M'),(45,'m'),(50,'m'),(43,'M'),(48,'M'),(40,'M')],A,B,[('A','clapa',0),('B','clapa',0)],-21,2.0,.6,.19,1)
def lupta1():  # luptă pe palier (re minor armonic)
    A=[[(.5,74),(.25,76),(.25,77),(.5,76),(.5,74),(1,69),(.5,74),(.5,77)],[(.75,79),(.25,77),(.5,79),(.5,82),(1,79),(.5,77),(.5,76)],[(.5,73),(.25,74),(.25,76),(.5,77),(.5,76),(.5,74),(.5,73),(1,76)],[(1.5,74),(.5,73),(.5,74),(.5,69),(1,_)],[(.5,77),(.25,79),(.25,77),(.5,74),(.5,77),(1,82),(1,81)],[(.5,79),(.25,81),(.25,79),(.5,77),(.5,74),(1,79),(.5,77),(.5,74)],[(.5,76),(.5,73),(.5,69),(.5,73),(.5,76),(.5,77),(.5,76),(.5,74)],[(2,73),(.5,76),(.5,73),(1,69)]]
    B=[[(1,70),(.5,74),(.5,79),(1.5,79),(.5,77)],[(.5,77),(.5,76),(.5,74),(.5,76),(2,74)],[(.5,73),(.5,76),(.5,79),(.5,77),(1,76),(1,73)],[(3,74),(1,_)],[(.5,74),(.5,79),(.5,82),(.5,81),(1,79),(1,74)],[(.5,72),(.5,76),(.5,79),(.5,77),(1,76),(1,72)],[(1,77),(.5,76),(.5,77),(1,81),(1,77)],[(.5,76),(.5,77),(.5,76),(.5,74),(2,73)]]
    manea('lupta1',104,{2,4,5,7,9,10,1},[(38,'m'),(43,'m'),(45,'M'),(38,'m'),(46,'M'),(43,'m'),(45,'M'),(45,'M')],[(43,'m'),(38,'m'),(45,'M'),(38,'m'),(43,'m'),(48,'M'),(41,'M'),(45,'M')],A,B,[('A','viori',1),('A','clapa',1),('B','clapa+',1)],-18)
def cartier():  # plimbare prin cartier, geamul mașinii lăsat (sol minor)
    A=[[(.5,67),(.5,70),(.5,74),(.5,72),(1,70),(1,74)],[(.5,72),(.5,69),(.5,72),(.5,77),(2,72)],[(.5,70),(.5,67),(.5,70),(.5,75),(1,74),(1,70)],[(.5,69),(.25,70),(.25,69),(.5,66),(.5,69),(2,74)],[(.5,79),(.5,78),(.5,79),(.5,74),(2,70)],[(.5,72),(.5,75),(.5,79),(.5,77),(1,75),(1,72)],[(.5,74),(.5,75),(.5,74),(.5,72),(.5,70),(.5,69),(1,66)],[(3,67),(1,_)]]
    B=[[(1,74),(.5,77),(.5,74),(2,70)],[(1,72),(.5,77),(.5,72),(2,69)],[(1,70),(.5,74),(.5,79),(1,79),(1,74)],[(.5,77),(.5,74),(.5,69),(.5,74),(2,77)],[(1,75),(.5,79),(.5,77),(2,75)],[(1,72),(.5,75),(.5,74),(2,72)],[(.5,74),(.5,72),(.5,70),(.5,69),(1,66),(1,69)],[(3,74),(1,_)]]
    manea('cartier',94,{7,9,10,0,2,3,6},[(43,'m'),(41,'M'),(39,'M'),(38,'M'),(43,'m'),(48,'m'),(38,'M'),(43,'m')],[(46,'M'),(41,'M'),(43,'m'),(38,'m'),(39,'M'),(48,'m'),(38,'M'),(38,'M')],A,B,[('A','acordeon',0),('B','clapa',1),('A','clapa',1)],-20,1.5,.8,.18,1)
def lupta2():  # bătaie în piață (mi, gamă hijaz)
    A=[[(.25,76),(.25,77),(.5,76),(.5,80),(.5,77),(1,76),(1,71)],[(.5,77),(.25,81),(.25,77),(.5,76),(.5,77),(1,81),(1,77)],[(.5,80),(.5,83),(.5,81),(.5,80),(.5,77),(.5,80),(1,76)],[(.5,74),(.5,77),(.5,76),(.5,74),(2,69)],[(.5,72),(.25,74),(.25,76),(.5,81),(.5,76),(1,72),(1,76)],[(.5,77),(.5,76),(.5,77),(.5,81),(2,84)],[(.5,83),(.5,81),(.5,80),(.5,77),(.5,76),(.5,77),(.5,80),(.5,77)],[(3,76),(1,_)]]
    B=[[(1.5,81),(.5,80),(1,81),(1,84)],[(3,83),(1,80)],[(.5,81),(.5,80),(.5,77),(.5,80),(2,81)],[(3,80),(1,_)],[(.5,77),(.5,81),(.5,86),(.5,84),(1,81),(1,77)],[(.5,76),(.5,81),(.5,84),(.5,83),(2,81)],[(.5,77),(.5,81),(.5,80),(.5,77),(1,84),(1,81)],[(.5,80),(.5,77),(.5,76),(.5,74),(2,76)]]
    manea('lupta2',112,{4,5,8,9,11,0,2},[(40,'M'),(41,'M'),(40,'M'),(38,'m'),(45,'m'),(41,'M'),(40,'M'),(40,'M')],[(45,'m'),(40,'M'),(41,'M'),(40,'M'),(38,'m'),(45,'m'),(41,'M'),(40,'M')],A,B,[('A','acordeon',1),('A','clapa+',1),('B','clapa',1)],-18)
def boss():  # manea cu dușmani: apăsat, tobe grele (do minor)
    A=[[(1,72),(.5,75),(.5,74),(2,72)],[(.5,79),(.25,80),(.25,79),(.5,78),(.5,79),(2,75)],[(1,77),(.5,80),(.5,77),(2,73)],[(.5,75),(.5,74),(.5,72),(.5,71),(2,72)],[(1,80),(.5,79),(.5,77),(2,75)],[(.5,77),(.5,80),(.5,84),(.5,82),(2,80)],[(.5,79),(.5,77),(.5,75),(.5,74),(1,71),(1,74)],[(3,79),(1,_)]]
    B=[[(1.5,84),(.5,80),(2,77)],[(1.5,79),(.5,75),(2,72)],[(.5,74),(.5,77),(.5,75),(.5,74),(1,71),(1,67)],[(3,72),(1,_)],[(.5,72),(.5,75),(.5,80),(.5,79),(2,84)],[(.5,80),(.5,77),(.5,73),(.5,77),(2,80)],[(.5,79),(.25,80),(.25,79),(.5,77),(.5,74),(1,77),(1,74)],[(4,71)]]
    manea('boss',98,{0,2,3,5,7,8,11},[(36,'m'),(36,'m'),(37,'M'),(36,'m'),(44,'M'),(41,'m'),(43,'M'),(43,'M')],[(41,'m'),(36,'m'),(43,'M'),(36,'m'),(44,'M'),(37,'M'),(43,'M'),(43,'M')],A,B,[('A','viori',1),('A','clapa+',1),('B','clapa+',1)],-17,1.5,1.2,.21,0,1)
for f in(bloc,lupta1,cartier,lupta2,boss):f()
