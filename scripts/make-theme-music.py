import numpy as np, wave
SR=44100; BPM=120; BEAT=60/BPM; BAR=4*BEAT; BARS=25; N=int(SR*BAR*BARS)
rng=np.random.default_rng(7)
def midi(m): return 440*2**((m-69)/12)
t_all=np.arange(N)/SR
L=np.zeros(N);R=np.zeros(N)
def add(sig,start,pan=0.0,gain=1.0):
    s=int(start*SR); e=min(N,s+len(sig))
    if s>=N: return
    seg=sig[:e-s]*gain
    L[s:e]+=seg*(1-max(0,pan)); R[s:e]+=seg*(1+min(0,pan))
def env(n,a,r,sus=1.0):
    e=np.ones(n)*sus; na=int(a*SR); nr=int(r*SR)
    if na>0: e[:na]=np.linspace(0,sus,na)
    if nr>0 and nr<n: e[-nr:]*=np.linspace(1,0,nr)
    return e
def tone(f,dur,kind='sine'):
    n=int(dur*SR); t=np.arange(n)/SR
    if kind=='sine': return np.sin(2*np.pi*f*t)
    if kind=='tri': return 2/np.pi*np.arcsin(np.sin(2*np.pi*f*t))
    if kind=='saw': return 2*((f*t)%1)-1
chords=[(57,[57,60,64]),(53,[53,57,60]),(48,[48,52,55]),(55,[55,59,62])]  # Am F C G
arp_pat=[0,1,2,1,2,1,2,1]
for bar in range(BARS):
    t0=bar*BAR; root,notes=chords[bar%4]
    last=bar==BARS-1
    if last: notes=[48,52,55,60]; root=48
    # pad
    for nt in notes:
        for det in (-0.004,0.004):
            f=midi(nt+12)*(1+det); d=BAR*(2.2 if last else 1.0)+0.4
            s=0.5*tone(f,d,'saw')*0.5+0.5*tone(f,d,'tri'); s=s*env(len(s),0.5,0.8)
            add(s,t0,pan=det*60,gain=0.05*(0.55+0.45*min(1,bar/6)))
    # bass from bar 2
    if bar>=2:
        d=BAR*(2.0 if last else 0.98); b=tone(midi(root-12),d,'sine')*env(int(d*SR),0.01,0.2)
        add(b,t0,gain=0.30)
    # arp from bar 4
    if bar>=4 and not last:
        for i,k in enumerate(arp_pat):
            nt=notes[k%3]+12*(1 if k>0 else 0)+12
            d=BEAT/2*0.9; n=int(d*SR); tt=np.arange(n)/SR
            p=np.sin(2*np.pi*midi(nt)*tt)*np.exp(-tt*9)+0.25*np.sin(2*np.pi*midi(nt)*2*tt)*np.exp(-tt*14)
            add(p,t0+i*BEAT/2,pan=(0.4 if i%2 else -0.4),gain=0.16*min(1,(bar-3)/4))
    # kick from bar 8, hats/clap from 12
    for beat in range(4):
        tb=t0+beat*BEAT
        if bar>=8 and not last:
            n=int(0.35*SR); tt=np.arange(n)/SR; f=50+90*np.exp(-tt*30)
            k=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*9); add(k,tb,gain=0.55)
        if bar>=12 and not last:
            n=int(0.06*SR); h=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*70); h=np.diff(h,prepend=0)
            add(h,tb+BEAT/2,pan=0.2,gain=0.10)
            if beat in (1,3):
                n=int(0.18*SR); c=rng.standard_normal(n)*np.exp(-np.arange(n)/SR*28); c=np.convolve(c,np.ones(3)/3,'same')
                add(c,tb,gain=0.18)
# sidechain pump for pad/bass feel
# simple stereo echo reverb
def echo(x,delays,gains):
    y=x.copy()
    for d,g in zip(delays,gains):
        k=int(d*SR); y[k:]+=x[:-k]*g
    return y
L=echo(L,[0.23,0.41,0.67],[0.28,0.2,0.12]); R=echo(R,[0.29,0.47,0.71],[0.28,0.2,0.12])
# master fades
fi=int(1.5*SR); fo=int(3.0*SR)
for ch in (L,R):
    ch[:fi]*=np.linspace(0,1,fi); ch[-fo:]*=np.linspace(1,0,fo)
m=max(np.abs(L).max(),np.abs(R).max()); L=L/m*0.89; R=R/m*0.89
out=np.stack([L,R],1); pcm=(out*32767).astype('<i2')
with wave.open('music.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('dur',N/SR)
