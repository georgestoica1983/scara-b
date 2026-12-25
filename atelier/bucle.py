# Taie bucle din melodiile generate cu Gemini: caută două clipe care sună la fel, le lipește și le salvează pentru joc.
import librosa,numpy as np,subprocess,sys,json,os
SRC=sys.argv[1];OUT=sys.argv[2]
P={'bloc':('02c5cb5e-midnight_in_the_old_block.mp3',-19),'lupta1':('639ae2fb-clash_at_the_bazaar.mp3',-16),'cartier':('ef26fef2-diminea_n_pia.mp3',-18),'lupta2':('e32708d1-bazaar_brawl.mp3',-16),'boss':('d79e9585-gilded_rage.mp3',-15.5),
 'institutie':('1a0d5087-after_hours_maneuver.mp3',-19),'lupta3':('1cfcfe6e-the_overdue_assessment.mp3',-16),
 'tren':('fdb509cf-the_last_carriage.mp3',-19),'lupta4':('03c963ca-iron_rail_pursuit.mp3',-16)}
if len(sys.argv)>3:P={k:v for k,v in P.items() if k in sys.argv[3:]}
SR=44100;H=512;s2=22050
nz=lambda X:(X-X.mean(1,keepdims=True))/(X.std(1,keepdims=True)+1e-6)
for k,(f,tinta) in P.items():
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'{SRC}/{f}','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout
    x=np.frombuffer(raw,np.float32).reshape(-1,2);y=librosa.resample(x.mean(1),orig_sr=SR,target_sr=s2)
    M=librosa.power_to_db(librosa.feature.melspectrogram(y=y,sr=s2,hop_length=H,n_mels=48));C=librosa.feature.chroma_cqt(y=y,sr=s2,hop_length=H);o=librosa.onset.onset_strength(y=y,sr=s2,hop_length=H)
    n=min(M.shape[1],C.shape[1],len(o));F=np.vstack([nz(M[:,:n])*.7,nz(C[:,:n])*1.6,nz(o[None,:n])*3]);F/=np.linalg.norm(F,axis=0)
    fr=s2/H;_,b=librosa.beat.beat_track(onset_envelope=o[:n],sr=s2,hop_length=H,tightness=300);W=int(3*fr);dur=len(y)/s2;R=[]
    for L in range(int(48*fr),int(min(105,dur-14)*fr)):
        d=(F[:,:n-L]*F[:,L:]).sum(0);c=np.cumsum(np.r_[0,d]);g=(c[2*W:]-c[:-2*W])/(2*W) # asemănare pe ±3 s
        ce=b[(b>=int(4*fr)+0)&(b-W<len(g))&(b+L<int((dur-8)*fr))&(b>=W)]
        if len(ce):
            q=g[ce-W];i=q.argmax();R.append((q[i]+.0004*(L/fr)-.0006*(ce[i]/fr),q[i],ce[i],L))
    R.sort(reverse=True);print(k,[(round(float(a),3),round(c/fr,1),round(l/fr,1)) for _,a,c,l in R[:200:40]])
    # reglaj la eșantion: corelație pe undă în jurul cusăturii, dintre cele mai bune variante
    best=None;m=x.mean(1)
    for _,a,c,l in R[:60]:
        A=int(c/fr*SR);B=A+int(l/fr*SR);w=int(.35*SR);r=int(.03*SR);u=m[A-w:A+w];z=m[B-w-r:B+w+r]
        cc=np.correlate(z,u,'valid') if 0 else np.fft.irfft(np.fft.rfft(z,1<<17)*np.conj(np.fft.rfft(u,1<<17)))[:2*r+1]
        e=np.sqrt((np.convolve(z**2,np.ones(1),'same').cumsum()));en=np.array([np.sqrt((z[j:j+len(u)]**2).sum()) for j in range(0,2*r+1,64)]);j=cc.argmax();v=cc[j]/(np.linalg.norm(u)*en[min(j//64,len(en)-1)]+1e-9)
        sc=a+.35*v
        if best is None or sc>best[0]:best=(sc,a,v,A,B-r+j)
    _,a,v,A,B=best
    # cusătura stă chiar înaintea bătăii; topire scurtă, mai lungă dacă undele nu se potrivesc
    env=np.abs(m[A-int(.06*SR):A+int(.06*SR)]);env=np.convolve(env,np.ones(200)/200,'same');q=int(np.argmax(np.diff(env[::50])))*50-int(.06*SR)-int(.012*SR);A+=q;B+=q
    fd=int((.05 if v>.6 else .11)*SR);t=np.linspace(0,1,fd)[:,None];o=x[A:B].astype(np.float64).copy()
    ga,gb=(t,1-t) if v>.6 else (np.sin(t*np.pi/2),np.cos(t*np.pi/2));o[-fd:]=o[-fd:]*gb+x[A-fd:A]*ga
    open('/tmp/l.f32','wb').write(o.astype(np.float32).tobytes());e=subprocess.run('ffmpeg -hide_banner -nostats -f f32le -ar 44100 -ac 2 -i /tmp/l.f32 -af ebur128 -f null -',shell=True,capture_output=True,text=True).stderr;I=float(e.split('I:')[-1].split('LUFS')[0])
    o*=10**((tinta-I)/20);p=int(.25*SR);z=np.concatenate([o[-p:],o,o[:SR//2]]).astype(np.float32)
    subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-map_metadata','-1','-c:a','libmp3lame','-b:a','112k',f'{OUT}/{k}.mp3'],input=z.tobytes(),check=True)
    np.save(f'/tmp/{k}.npy',o.T);print('  ALES asemănare %.3f undă %.2f de la %.2f s, buclă %.4f s, vârf %.2f, era %.1f LUFS, %d KB'%(a,v,A/SR,len(o)/SR,abs(o).max(),I,os.path.getsize(f'{OUT}/{k}.mp3')//1024))
