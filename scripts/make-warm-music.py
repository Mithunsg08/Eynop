"""Original warm lo-fi track for the Eynop 'Day in your pocket' film. Plain synthesised tones, no samples, no third-party music.
Usage: python3 scripts/make-warm-music.py out.wav   (then encode with ffmpeg)"""
import sys, numpy as np, wave
from scipy.signal import butter, lfilter
SR=44100; BPM=96; BEAT=60/BPM; BAR=4*BEAT; BARS=17; DUR=BAR*BARS+2.0; N=int(SR*DUR)
rng=np.random.default_rng(5)
L=np.zeros(N); R=np.zeros(N)
def put(sig,t,pan=0.0,g=1.0):
    s=int(t*SR)
    if s<0 or s>=N: return
    e=min(N,s+len(sig)); x=sig[:e-s]*g
    L[s:e]+=x*(1-max(0,pan)); R[s:e]+=x*(1+min(0,pan))
def T(d): return np.arange(int(d*SR))/SR
def midi(m): return 440*2**((m-69)/12)
def lp(x,f,o=2): b,a=butter(o,min(f,SR*0.45)/(SR/2),'low'); return lfilter(b,a,x)
def hp(x,f,o=2): b,a=butter(o,f/(SR/2),'high'); return lfilter(b,a,x)
def epiano(m,d,vel=1.0):
    t=T(d+0.6); f=midi(m); mod=np.sin(2*np.pi*f*t)*np.exp(-t*5)*1.6
    x=np.sin(2*np.pi*f*t+mod)*np.exp(-t*1.6)+0.25*np.sin(2*np.pi*f*2*t)*np.exp(-t*4)
    a=np.minimum(1,t/0.006); r=np.minimum(1,np.maximum(0,(d+0.6-t)/0.5)); return x*a*r*vel*0.5
def bass(m,d):
    t=T(d); f=midi(m); x=np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t); e=np.minimum(1,t/0.01)*np.minimum(1,(d-t)/0.08)
    return lp(x,400)*e*0.9
def pluck(m,d=0.9):
    t=T(d); f=midi(m); x=np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*3*f*t)*np.exp(-t*12)
    return x*np.exp(-t*4.5)*np.minimum(1,t/0.004)*0.45
def kick():
    t=T(0.4); f=48+90*np.exp(-t*30); ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph)*np.exp(-t*9)
def snare():
    t=T(0.25); n=hp(rng.standard_normal(len(t)),1800)*np.exp(-t*18); return (n*0.6+np.sin(2*np.pi*185*t)*np.exp(-t*28)*0.4)
def shaker(): t=T(0.07); return hp(rng.standard_normal(len(t)),6500)*np.exp(-t*60)
chords=[([53,57,60,64],41),([50,53,57,60,64],38),([46,50,53,57],34),([48,52,55,59],36)]  # Fmaj7 Dm9 Bbmaj7 Cmaj7
lead=[[69,72,76,72],[74,72,69,67],[65,69,72,69],[67,71,74,71]]
sw=0.04
for bar in range(BARS):
    t0=bar*BAR; ch,bn=chords[bar%4]
    for i,n in enumerate(ch): put(epiano(n,BAR*0.95,0.8),t0+i*0.012,pan=(-0.25 if i%2 else 0.25))
    put(bass(bn,BEAT*1.8),t0); put(bass(bn,BEAT*1.2),t0+BEAT*2.5)
    if bar>=2:
        put(kick(),t0,g=0.9); put(kick(),t0+BEAT*2.5,g=0.7); put(snare(),t0+BEAT,g=0.55); put(snare(),t0+BEAT*3,g=0.55)
        for k in range(8): put(shaker(),t0+k*BEAT/2+(sw if k%2 else 0),pan=0.3,g=0.35+0.15*(k%2==0))
    if bar>=4:
        for k,n in enumerate(lead[bar%4]): put(pluck(n),t0+k*BEAT+(0.5*BEAT if bar%8>=4 and k%2 else 0),pan=-0.2,g=0.8)
# vinyl-like air
air=lp(hp(rng.standard_normal(N),3000),9000)*0.004; L+=air; R+=air
# gentle reverb: a few feedback taps
for dly,g in [(0.19,0.25),(0.31,0.18),(0.47,0.12)]:
    k=int(dly*SR); L[k:]+=R[:-k]*g; R[k:]+=L[:-k]*g
y=np.stack([lp(L,7500),lp(R,7500)],1)
fi=np.minimum(1,np.arange(N)/(SR*1.5)); fo=np.minimum(1,(N-np.arange(N))/(SR*2.0)); y*= (fi*fo)[:,None]
y=np.tanh(y*1.2)/np.max(np.abs(np.tanh(y*1.2)))*0.85
w=wave.open(sys.argv[1] if len(sys.argv)>1 else 'warm.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
print('seconds',round(DUR,1))
