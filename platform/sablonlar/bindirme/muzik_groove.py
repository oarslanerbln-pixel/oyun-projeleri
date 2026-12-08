# Energischer Code-Groove (lizenzfrei) unter eine Stimme: python3 muzik_groove.py stimme.wav <pop|funk> aus.wav <unter_db>
# pop = 124 BPM Four-on-the-floor (Milano Vice, Atilla 2026-12-08 gewählt), funk = 108 BPM. Stimme bleibt Sample für Sample gleich.
import sys, numpy as np, soundfile as sf
from pathlib import Path; K=Path(__file__).resolve().parents[2]; sys.path[:0]=[str(K/"sablonlar/altstadt"),str(K/"ortak")]
import muzik, sfx
SR=44100
def put(m,s,t,g=1.0,pan=0.0):
    i=int(t*SR); s=s[:max(0,len(m)-i)]
    if s.ndim==1: s=np.stack([s*(1-pan)*0.5*2**0.5*0.71,s*(1+pan)*0.5*2**0.5*0.71],1) if False else np.stack([s*(1-pan),s*(1+pan)],1)*0.7
    m[i:i+len(s)]+=s*g
def bass(midi,d,saw=0.35):
    n=int(d*SR);t=np.arange(n)/SR;f=muzik.hz(midi)
    x=np.sin(2*np.pi*f*t)+saw*np.sin(4*np.pi*f*t)+0.12*np.sin(6*np.pi*f*t)
    return x*np.minimum(1,t/0.004)*np.exp(-t*3.2)*np.minimum(1,(d-t)/0.02).clip(0,1)
def stab(notes,d,vel):
    return sum(muzik.klavierton(n,d,vel) for n in notes)
def thema(name,sek,tohum=7):
    rng=np.random.default_rng(tohum); n=int(sek*SR)+SR; m=np.zeros((n,2))
    bpm=108 if name=="funk" else 124; b=60/bpm
    prog=[(57,[64,67,72]),(53,[65,69,72]),(48,[64,67,72]),(55,[62,67,71])]  # Am F C G
    k=sfx.kick(1); c=sfx.clap(2); h=sfx.hat(3,parlak=0.8); ho=sfx.hat(4,acik=True)
    t=0.0;bar=0
    while t<sek:
        root,ch=prog[bar%4]
        for q in range(4):
            tq=t+q*b
            if name=="funk":
                if q in (0,2): put(m,k,tq,0.9)
                if q==2: put(m,k,tq+b*0.75,0.55)
                if q in (1,3): put(m,c,tq,0.45)
                for s in range(4): put(m,h,tq+s*b/4+rng.uniform(0,.006),0.16 if s%2 else 0.24,0.3)
                put(m,bass(root-12,b*0.45),tq,0.5); 
                if q%2: put(m,bass(root,b*0.2),tq+b*0.5,0.35)
                if q in (1,3): put(m,stab(ch,b*0.35,0.18),tq+b*0.5,1.0,-0.25)
            else:
                put(m,k,tq,0.95)
                if q in (1,3): put(m,c,tq,0.5)
                put(m,ho,tq+b/2,0.14,0.3); put(m,h,tq+b/4,0.12,0.3); put(m,h,tq+3*b/4,0.12,0.3)
                for e in range(2): put(m,bass(root-12,b*0.42,0.5),tq+e*b/2,0.45)
                put(m,stab([x+12 for x in ch],b*0.3,0.12),tq+b/2,1.0,-0.2)
                if q==0: put(m,stab(ch,b*3.5,0.16),tq,0.8,0.1)
        t+=4*b;bar+=1
    m[:int(0.25*SR)]*=np.linspace(0,1,int(0.25*SR))[:,None]
    fo=int(1.2*SR); e=int(sek*SR); m[e-fo:e]*=np.linspace(1,0,fo)[:,None]
    return m/np.max(np.abs(m))*0.8
muzik.thema=thema
print(muzik.miks(sys.argv[1],sys.argv[2],sys.argv[3],unter=float(sys.argv[4]),pause=4))
