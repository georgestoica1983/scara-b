# Muzica din Scara B: compoziții originale, sintetizate integral aici (fără mostre externe).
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

def bloc():  # noapte pe scări: re minor, rar, cu becul care ticăie
    b=60/76;P=Piesa(64*b);ac=[(38,(62,65,69)),(38,(60,65,69)),(43,(62,67,70)),(38,(62,65,69)),(46,(62,65,70)),(45,(61,64,69)),(38,(62,65,69)),(36,(60,64,67)),(43,(58,62,67)),(39,(58,63,67)),(38,(57,62,65)),(41,(60,65,69)),(39,(58,63,67)),(45,(61,64,67)),(38,(62,65,69)),(45,(57,61,64))]
    for i,(r,c) in enumerate(ac):
        t=i*4*b;P.pune(bas(r,1.9*b),t,.5,0,.12);P.pune(bas(r+7 if i%2 else r+12,1.2*b),t+2.5*b,.3,0,.12)
        for j,k in enumerate((0,1,2,1,2,1) if i%4!=3 else (2,1,0)):P.pune(tambal(c[k]+(12 if j==4 else 0),1.5),t+(j*.5+.5)*b+rng.uniform(0,.014),.15-.012*j,-.4+.13*j,.5)
        for k in c:P.pune(cor(k-12,4.3*b),t,.055,.3,.6)
        for j in range(4):P.pune(toba('l'),t+j*b,.028 if j%2 else .045,.55,.5)
        if i%2:P.pune(toba('m'),t+3*b,.12,-.2,.3)
    linie(P,clar,[(1,None),(1.5,69),(.5,70),(1,65),(3,64),(1,None),(.5,62),(.5,65),(1.5,70),(.5,69),(1,67),(2.5,65),(1.5,None),(1.5,74),(.5,72),(1,70),(1,69),(2,73),(1,70),(1,69),(3,65),(1,62),(2,64),(2,None)],0,b,.19,.12,.45)
    linie(P,clar,[(.5,None),(.5,67),(1,70),(1.5,74),(.5,75),(2,70),(1,67),(1,63),(1.5,65),(.5,69),(1,74),(1,72),(3,69),(1,None),(1,75),(.5,74),(.5,70),(1,67),(1,70),(1.5,69),(.5,67),(1,64),(1,61),(3,62),(1,None),(1,64),(.5,65),(.5,64),(2,61)],32*b,b,.19,.12,.45)
    P.gata('bloc',2.3,-21)
def lupta1():  # luptă pe palier: contrabas în fugă, țambal, acordeon pe contratimp
    b=60/138;P=Piesa(96*b);ac=[38,38,43,38,46,45,38,45]*3
    tr={38:(62,65,69),43:(62,67,70),46:(62,65,70),45:(61,64,67)}
    for i,r in enumerate(ac):
        t=i*4*b;B=i//8
        for j,k in enumerate((0,12,7,12,0,10,7,3) if r!=45 else (0,12,7,10,0,4,7,10)):P.pune(bas(r+k-(12 if k>9 and B==1 else 0),.52*b),t+j*.5*b,.42 if j%4==0 else .3,0,.06)
        for j in(1,3):
            for k in tr[r]:P.pune(acord(k,.3*b),t+j*b,.085,.35,.2)
            P.pune(toba('s'),t+j*b,.3,.05,.22)
        for j in((0,2.5) if i%2 else (0,1.5,2)):P.pune(toba('k'),t+j*b,.62,0,.05)
        for j in range(8):P.pune(toba('j' if j%2 else 'h'),t+j*.5*b,.16 if j%2 else .2,-.35,.15)
        if i%8==7:
            for j in range(8):P.pune(toba('tom' if j%3 else 's'),t+(2+j*.25)*b,.16+.03*j,-.3+.08*j,.2)
    A=[(.5,74),(.5,77),(.5,76),(.5,74),(1,69),(.5,72),(.5,70),(.5,69),(.5,70),(.5,69),(.5,65),(2,62),(.5,67),(.5,70),(.5,74),(.5,75),(1,74),(1,70),(.5,69),(.5,65),(.5,69),(.5,74),(2,69),(.5,70),(.5,74),(.5,77),(.5,79),(1,77),(1,74),(.5,76),(.5,73),(.5,69),(.5,70),(1,69),(1,64),(.5,65),(.5,69),(.5,74),(.5,69),(.5,65),(.5,64),(1,62),(.5,61),(.5,64),(.5,69),(.5,73),(2,76)]
    linie(P,lambda m,d:tambal(m,max(.4,d*1.5)),A,0,b,.33,-.25,.28);linie(P,lambda m,d:tambal(m,max(.4,d*1.5)),A,64*b,b,.31,-.25,.28);linie(P,clar,[(d,m) for d,m in A],64*b,b,.13,.3,.3)
    linie(P,clar,[(1.5,69),(.5,70),(1,74),(1,72),(3,69),(1,None),(1.5,70),(.5,67),(1,62),(1,67),(3,65),(1,None),(1,77),(1,74),(1,70),(1,77),(1.5,76),(.5,73),(2,69),(1,65),(1,69),(1,74),(1,77),(4,73)],32*b,b,.25,.15,.35)
    for i,m in((9,74),(11,69),(13,76),(15,73)):tremolo(P,m,i*4*b+2*b,2*b,.16,-.5)
    P.gata('lupta1',1.0,-18)
def cartier():  # vals de stație: sol minor, acordeon și clopoțel de tramvai
    b=60/104;P=Piesa(96*b);ac=[(43,(58,62,67)),(43,(58,62,65)),(48,(60,63,67)),(43,(58,62,67)),(51,(58,63,67)),(50,(57,60,66)),(43,(58,62,67)),(50,(57,60,66)),(46,(58,62,65)),(41,(57,60,65)),(48,(60,63,67)),(43,(58,62,67)),(48,(60,63,68)),(43,(58,62,67)),(50,(57,60,66)),(43,(58,62,67))]*2
    for i,(r,c) in enumerate(ac):
        t=i*3*b;P.pune(bas(r-(0 if r<46 else 12),1.5*b),t,.46,0,.12)
        for j in(1,2):
            for k in c:P.pune(coarda(k,.45,4200,.99),t+j*b+rng.uniform(0,.012),.085,-.35,.3)
            P.pune(toba('m'),t+j*b,.16 if j==1 else .1,.3,.25)
        if i%2==0:P.pune(toba('k'),t,.22,0,.1)
    A=[(1.5,74),(.5,75),(1,74),(2,70),(1,67),(1,72),(1,75),(1,79),(3,74),(1.5,70),(.5,72),(1,75),(1,74),(1,72),(1,69),(3,70),(2,66),(1,None),(1.5,77),(.5,74),(1,70),(2,72),(1,69),(1.5,67),(.5,70),(1,75),(3,74),(1,80),(1,79),(1,75),(1.5,74),(.5,70),(1,67),(1,66),(1,69),(1,72),(2,67),(1,None)]
    linie(P,acord,A,0,b,.2,.12,.38);linie(P,clar,A,48*b,b,.2,-.1,.42)
    linie(P,lambda m,d:acord(m,d),[(3,62),(3,65),(3,63),(3,62),(3,67),(3,66),(3,62),(3,66),(3,65),(3,65),(3,63),(3,62),(3,68),(3,67),(3,66),(3,62)],48*b,b,.085,.45,.4)
    for i in(7,15,23,31):
        P.pune(toba('z'),(i*3+1)*b,.05,.65,.7);P.pune(toba('z'),(i*3+1.5)*b,.035,.65,.7)
    P.gata('cartier',1.9,-20)
def lupta2():  # 7/8 (2+2+3) prin piață: mi, cu treapta a doua coborâtă
    e=.158;P=Piesa(7*40*e);R=([40,40,41,40,45,40,41,40]*5);C={40:(64,68,71),41:(65,69,72),45:(64,69,72),38:(62,65,69)}
    for i,r in enumerate(R):
        t=i*7*e;B=i//8
        for j,k in((0,0),(2,7),(4,12),(6,7)):P.pune(tuba(r-(0 if B in(0,3) else 0)+k-(12 if k==12 else 0),1.6*e),t+j*e,.3 if j else .4,0,.1);P.pune(bas(r+(k if k<12 else 0),1.4*e),t+j*e,.26,0,.06)
        for j in(1,3,5):
            for k in C[r]:P.pune(acord(k,.8*e),t+j*e,.075,.4,.18)
        for j,v in((0,.62),(4,.45)):P.pune(toba('k'),t+j*e,v,0,.05)
        for j,v in((2,.26),(5,.3) if i%2 else (6,.2)):P.pune(toba('s'),t+j*e,v,.1,.2)
        for j in range(7):P.pune(toba('j'),t+j*e,.21 if j in(0,2,4) else .1,-.4,.15)
        if i%8==7:
            for j in range(6):P.pune(toba('tom'),t+(4+j*.5)*e,.2+.03*j,-.4+.15*j,.2)
    A=[(1,76),(1,77),(2,80),(1,81),(1,80),(1,77),(2,76),(2,71),(3,None),(1,77),(1,81),(2,84),(1,83),(1,81),(1,80),(4,81),(3,80),(1,81),(1,83),(1,84),(1,81),(1,80),(1,77),(1,76),(2,80),(2,77),(3,76),(1,77),(1,80),(1,77),(1,76),(1,74),(1,72),(1,74),(4,76),(3,None)]
    A2=[(2,71),(1,72),(1,76),(3,75),(4,76),(3,71),(2,72),(2,77),(1,76),(1,74),(1,72),(4,71),(3,68),(1,69),(1,71),(1,72),(1,74),(1,76),(1,77),(1,81),(2,80),(2,77),(3,76),(1,74),(1,72),(2,77),(1,76),(1,74),(1,72),(4,71),(3,64)]
    for A_ in(A,A2):assert sum(d for d,_ in A_)==56,sum(d for d,_ in A_)
    cl=lambda m,d:clar(m,d);tb=lambda m,d:tambal(m,max(.35,d*1.4))
    linie(P,cl,A,0,e,.24,.1,.28,.85,.004);linie(P,tb,A2,56*e,e,.36,-.3,.3,1,.004);linie(P,cl,A,112*e,e,.2,.1,.28,.85,.004);linie(P,tb,A,112*e,e,.24,-.35,.28,1,.004);linie(P,acord,A2,168*e,e,.22,.15,.3,.9,.004);linie(P,tb,[(d,m and m+12) for d,m in A2],168*e,e,.12,-.4,.3,1,.004);linie(P,cl,[(d,m and m-12) for d,m in A],224*e,e,.17,.35,.28,.85,.004);linie(P,tb,A,224*e,e,.33,-.25,.28,1,.004)
    P.gata('lupta2',1.0,-18)
def boss():  # apăsat: do minor, tobe grele, cor sintetic, țambal nervos
    b=60/116;P=Piesa(96*b);R=[36,36,37,36,44,43,36,43]*3;C={36:(60,63,67),37:(61,65,68),44:(60,63,68),43:(59,62,67)}
    for i,r in enumerate(R):
        t=i*4*b;B=i//8
        for j,k in((0,0),(.75,0),(1.5,0),(2,7),(2.75,0),(3.5,1 if i%2 else -1)):P.pune(tuba(r+k,.55*b),t+j*b,.42 if j in(0,2) else .3,0,.14);P.pune(bas(r+k,.6*b),t+j*b,.3,0,.08)
        for j,v in((0,.7),(1.5,.5),(2,.62),(3.5,.45)):P.pune(toba('tom'),t+j*b,v*.62,-.15,.25);P.pune(toba('k'),t+j*b,v*.62,0,.06)
        for j in(1,3):P.pune(toba('s'),t+j*b,.36,.08,.3)
        for j in range(8 if B else 4):P.pune(toba('h'),t+j*(.5 if B else 1)*b,.18,.4,.15)
        for k in C[r]:P.pune(cor(k,4.25*b),t,.1,.25,.55);P.pune(cor(k-12,4.25*b),t,.07,-.25,.55)
        if B!=1:
            q=C[r];s=(q[0]+12,q[1]+12,q[2]+12,q[1]+12)
            for j in range(16):P.pune(tambal(s[(j*3+i)%4]+(12 if j%8==5 else 0),.45),t+j*.25*b,.2 if j%4==0 else .11,-.45+.05*(j%4),.25)
        if i%8==7:
            for j in range(12):P.pune(toba('tom'),t+(1+j*.25)*b,.12+.025*j,-.5+.09*j,.25)
            P.pune(toba('z'),t,.08,.5,.6)
    M=[(3,72),(1,75),(2,79),(2,78),(3,80),(1,77),(4,75),(2,84),(1,82),(1,80),(2,79),(2,74),(3,75),(.5,74),(.5,72),(4,71)]
    linie(P,clar,M,32*b,b,.27,.1,.4);linie(P,acord,[(d,m-12) for d,m in M],32*b,b,.15,-.2,.35);linie(P,clar,[(d,m) for d,m in M],64*b,b,.2,.2,.4);linie(P,acord,M,64*b,b,.13,-.1,.35)
    for i,m in((9,75),(11,72),(13,74),(15,71)):tremolo(P,m,i*4*b,4*b,.17,-.5)
    P.gata('boss',1.5,-17)
for f in(bloc,lupta1,cartier,lupta2,boss):f()
