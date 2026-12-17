import numpy as np, wave
from scipy.signal import butter, lfilter
SR=44100; BPM=128; BEAT=60/BPM; BAR=4*BEAT; BARS=24; DUR=BAR*BARS; N=int(SR*DUR)
rng=np.random.default_rng(11)
def mk(): return np.zeros(N)
drums=[mk(),mk()]; bass=[mk(),mk()]; music=[mk(),mk()]; fx=[mk(),mk()]
def put(stem,sig,t,pan=0.0,g=1.0):
    s=int(t*SR)
    if s>=N or s<0: return
    e=min(N,s+len(sig)); x=sig[:e-s]*g
    stem[0][s:e]+=x*(1-max(0,pan)); stem[1][s:e]+=x*(1+min(0,pan))
def lp(x,f,o=2): b,a=butter(o,min(f,SR*0.45)/(SR/2),'low'); return lfilter(b,a,x)
def hp(x,f,o=2): b,a=butter(o,f/(SR/2),'high'); return lfilter(b,a,x)
def bp(x,f1,f2,o=2): b,a=butter(o,[f1/(SR/2),min(f2,SR*0.45)/(SR/2)],'band'); return lfilter(b,a,x)
def T(d): return np.arange(int(d*SR))/SR
def midi(m): return 440*2**((m-69)/12)
def kick(vel=1.0):
    t=T(0.42); f=45+130*np.exp(-t*38); ph=2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)*np.exp(-t*8.5)+0.5*np.tanh(3*np.sin(ph))*np.exp(-t*14))*vel
def clap(vel=1.0):
    t=T(0.22); n=bp(rng.standard_normal(len(t)),1200,6500)
    e=np.exp(-t*26)+0.6*np.exp(-((t-0.012)*90)**2)+0.5*np.exp(-((t-0.024)*90)**2)
    return n*e*vel*0.9
def snare(vel=1.0):
    t=T(0.2); n=hp(rng.standard_normal(len(t)),1500)*np.exp(-t*20); tone=np.sin(2*np.pi*190*t)*np.exp(-t*30)
    return (n*0.7+tone*0.5)*vel
def hat(vel=1.0,op=False):
    d=0.22 if op else 0.05; t=T(d); return hp(rng.standard_normal(len(t)),7000,3)*np.exp(-t*(14 if op else 85))*vel
def saw(f,d): t=T(d); return 2*((f*t)%1)-1
def supersaw(f,d):
    out=0
    for dt in (-0.013,-0.006,0,0.006,0.013): out=out+saw(f*(1+dt),d)
    return out/5
def adsr(n,a,r):
    e=np.ones(n); na=int(a*SR); nr=int(r*SR)
    if na: e[:na]=np.linspace(0,1,na)
    if nr<n: e[-nr:]*=np.linspace(1,0,nr)
    return e
prog=[(45,[57,60,64]),(41,[53,57,60]),(48,[55,60,64]),(43,[55,59,62])]
B=lambda b: b*BEAT
bar_t=lambda k: k*BAR
d=supersaw(midi(33),BAR*2+0.1); d=lp(d,700,2)*np.linspace(0.2,1,len(d)); put(music,d,0,g=0.35)
for i in range(8): put(drums,kick(0.55+0.05*i),B(i),g=0.8)
for i in range(16): put(drums,hat(0.35+0.02*i),B(i/2),pan=0.2,g=0.7)
for i in range(16,32): put(drums,hat(0.5+0.015*(i-16)),B(i/2),pan=-0.2,g=0.8)
for i in range(8):
    t=T(0.06); put(fx,np.sin(2*np.pi*(1800+i*120)*t)*np.exp(-t*80),B(i),g=0.5)
tt=B(4); step=B(0.5)
while tt<B(8)-0.001:
    v=0.3+0.7*(tt-B(4))/B(4); put(drums,snare(v),tt,g=0.6); step=max(B(0.125),step*0.82); tt+=step
rl=int(BAR*2*SR); r=bp(rng.standard_normal(rl),300,9000,1)*np.linspace(0,1,rl)**2
f=200*(10**(np.linspace(0,1,rl))); ps=np.sin(2*np.pi*np.cumsum(f)/SR)*np.linspace(0,1,rl)**2
put(fx,r*0.6+ps*0.25,0,g=0.8)
t0=bar_t(2)
imp=T(2.2); boom=np.sin(2*np.pi*np.cumsum(38+60*np.exp(-imp*9))/SR)*np.exp(-imp*2.1)+lp(rng.standard_normal(len(imp)),2500,1)*np.exp(-imp*3.2)*0.6
put(fx,boom,t0,g=1.0)
put(fx,hp(rng.standard_normal(int(2.5*SR)),5000)*np.exp(-T(2.5)*2.2),t0,g=0.25)
sc_env=np.ones(N)
def sidechain(a,b):
    for k in range(int(a*4),int(b*4)):
        s=int(B(k)*SR); e=min(N,s+int(BEAT*SR)); n=e-s
        if n<=0: break
        sc_env[s:e]=1-0.78*np.exp(-np.arange(n)/SR*9)
sidechain(2,22); sidechain(22,24)
def groove(b0,b1):
    for bar in range(b0,b1):
        for beat in range(4):
            tb=bar_t(bar)+B(beat)
            put(drums,kick(1.0),tb,g=0.95)
            put(drums,hat(0.8,op=True),tb+B(0.5),pan=0.15,g=0.55)
            for s16 in range(4):
                if (beat*4+s16)%2==1 and bar>=4: put(drums,hat(0.35),tb+B(s16/4),pan=-0.15,g=0.5)
            if beat in (1,3): put(drums,clap(1.0),tb,g=0.7)
groove(2,20); groove(22,24)
for bar in range(2,20):
    root,notes=prog[bar%4]
    for beat in range(4):
        n=T(B(0.45)); s=lp(saw(midi(root),len(n)/SR),380+200*np.sin(bar),2)*adsr(len(n),0.004,0.08); put(bass,s,bar_t(bar)+B(beat+0.5),g=0.55)
        n=T(B(0.5)); put(bass,np.sin(2*np.pi*midi(root)*n)*adsr(len(n),0.005,0.1),bar_t(bar)+B(beat),g=0.5)
for bar in range(2,20):
    root,notes=prog[bar%4]
    for pos in (0.5,1.5,2.5,3.0,3.5):
        n=T(B(0.4)); s=sum(supersaw(midi(x),len(n)/SR) for x in notes)/3; s=lp(s,3200,2)*adsr(len(n),0.003,0.1)
        put(music,s,bar_t(bar)+B(pos),pan=0.1,g=0.30*(0.6 if bar<4 else 1))
pat=[0,1,2,1,2,1,2,0]
for bar in range(4,20):
    root,notes=prog[bar%4]
    for i in range(16):
        nt=notes[pat[i%8]%3]+12*(1+(i//8)%2); n=T(B(0.26)); f0=midi(nt)
        s=(np.sin(2*np.pi*f0*n)+0.5*np.sin(4*np.pi*f0*n)+0.3*saw(f0,len(n)/SR))*np.exp(-n*14)
        put(music,s,bar_t(bar)+B(i/4),pan=(0.5 if i%2 else -0.5),g=0.16)
lead=[(0,69,1),(1,72,0.5),(1.5,71,0.5),(2,69,1),(3,67,1)]
for bar in range(8,20):
    shift=[0,-4,3,-2][bar%4]
    for beat,nt,dur in lead:
        n=T(B(dur)*0.95); s=lp(supersaw(midi(nt+shift),len(n)/SR),4500,2)*adsr(len(n),0.01,0.12); put(music,s,bar_t(bar)+B(beat),g=0.20)
for bar in range(2,22):
    root,notes=prog[bar%4]
    for x in notes:
        n=T(BAR+0.2); s=lp(supersaw(midi(x),len(n)/SR),1800,2)*adsr(len(n),0.25,0.4); put(music,s,bar_t(bar),g=0.10)
for bar in range(16,20):
    for beat in (0,1,2,3):
        n=T(0.5); f0=midi(93); s=(np.sin(2*np.pi*f0*n)+0.4*np.sin(2*np.pi*f0*2.76*n))*np.exp(-n*9); put(fx,s,bar_t(bar)+B(beat),pan=0.3,g=0.10)
for beat in (0,2,4,6):
    tb=bar_t(20)+B(beat); put(drums,kick(1.0),tb,g=1.0); n=T(0.5); put(fx,lp(rng.standard_normal(len(n)),900,1)*np.exp(-n*10),tb,g=0.6)
rl=int(BAR*2*SR); r=bp(rng.standard_normal(rl),400,10000,1)*np.linspace(0,1,rl)**2.2
f=300*(10**(np.linspace(0,1.1,rl))); ps=np.sin(2*np.pi*np.cumsum(f)/SR)*np.linspace(0,1,rl)**2.2
put(fx,r*0.5+ps*0.2,bar_t(20),g=0.8)
t1=bar_t(22); imp=T(3.0)
put(fx,np.sin(2*np.pi*np.cumsum(36+70*np.exp(-imp*8))/SR)*np.exp(-imp*1.6)+lp(rng.standard_normal(len(imp)),3000,1)*np.exp(-imp*2.6)*0.7,t1,g=1.0)
put(fx,hp(rng.standard_normal(int(3*SR)),4500)*np.exp(-T(3)*1.6),t1,g=0.3)
for bar in (22,23):
    n=T(BAR+1.2 if bar==23 else BAR)
    for x in [57,60,64,69]: put(music,lp(supersaw(midi(x),len(n)/SR),3500,2)*adsr(len(n),0.005,1.0),bar_t(bar),g=0.12)
    put(bass,np.sin(2*np.pi*midi(45)*n)*adsr(len(n),0.005,0.5),bar_t(bar),g=0.6)
mix=[np.zeros(N),np.zeros(N)]
for st,g,sc in ((drums,1.0,False),(bass,0.9,True),(music,0.8,True),(fx,0.85,False)):
    for i in (0,1): mix[i]+=st[i]*g*(sc_env if sc else 1)
g0=int((bar_t(2)-0.12)*SR); g1=int(bar_t(2)*SR)
for ch in mix: ch[g0:g1]*=np.linspace(0.25,0.05,g1-g0)
out=np.stack([np.tanh(mix[0]*0.9),np.tanh(mix[1]*0.9)],1)
fo=int(0.9*SR); out[-fo:]*=np.linspace(1,0,fo)[:,None]
out=out/np.abs(out).max()*0.93
with wave.open('music2.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32767).astype('<i2').tobytes())
print('dur',DUR)
