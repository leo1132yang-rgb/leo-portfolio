"""Three original short scores and foley, rendered at 48 kHz with NumPy.
Run from the site root with Python 3, no sample libraries required.
"""
from pathlib import Path
import os
import wave
import numpy as np

SR = 48000
N = SR * 16
TAU = 2 * np.pi
out = Path(os.environ.get("CINEMA_CACHE", ".tools/cinema"))
out.mkdir(parents=True,exist_ok=True)
rng = np.random.default_rng(7018)

def time(d):
    return np.arange(round(SR * d)) / SR

def env(t, attack, decay, release=.018):
    return (1 - np.exp(-t/attack)) * np.exp(-t/decay) * np.clip((t[-1]-t)/release,0,1)

def hz(key):
    return 440 * 2**((key - 69) / 12)

def add(start, signal, volume, pan=0, wet=.15):
    begin = round(start*SR)
    if begin >= N:
        return
    n = min(len(signal), N-begin)
    pair = np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])
    audio = signal[:n,None]*pair[None,:]*volume
    mix[begin:begin+n] += audio
    send[begin:begin+n] += audio*wet

def noise(t, lo, hi):
    f = np.fft.rfftfreq(len(t),1/SR)
    x = np.fft.rfft(rng.normal(size=len(t)))
    y = np.fft.irfft(x/(1+(lo/(f+.1))**4)/(1+(f/hi)**6),n=len(t))
    return y / (np.std(y)+1e-10)

def bed(start, notes, length, volume, rise=.26):
    t=time(length)
    envelope = np.sin(.5*np.pi*np.clip(t/rise,0,1))*np.sin(.5*np.pi*np.clip((length-t)/(.37*length),0,1))
    for j,n in enumerate(notes):
        f = hz(n)
        for k in [-1,1]:
            x = TAU*f*(1+.0018*k)*t+rng.uniform(-np.pi,np.pi)+.13*np.sin(t*11.)
            audio=np.sin(x)+.35*np.sin(2*x)+.14*np.sin(3*x+.2*np.cos(t*7))+.036*np.sin(x*5)
            add(start,audio*envelope,volume/(len(notes)**.5),k*.64,.53)

def key(start,note,volume=.34,pan=0,style="felt",d=1.8):
    t=time(d)
    x=TAU*hz(note)*t
    if style=="glass":
        y=np.sin(x+.71*np.exp(-11*t)*np.sin(2.008*x))+.35*np.sin(x*2.006)*np.exp(-3*t)
        y+=.28*np.sin(x*3.962)*np.exp(-6*t)+.11*np.sin(6.42*x)*np.exp(-9*t)
        add(start,y*env(t,.004,d*.22),volume,pan,.72)
    elif style=="pluck":
        y=np.sin(x+.95*np.exp(-28*t)*np.sin(x*2.001))+.35*np.sin(x*2.01)*np.exp(-12*t)
        add(start,y*env(t,.0017,d*.23),volume,pan,.33)
    elif style=="bass":
        y=np.sin(x+.22*np.sin(x))+.24*np.sin(x*2)*np.exp(-3*t)+.09*np.sin(x*3)*np.exp(-9*t)
        add(start,y*env(t,.008,d*.61,.065),volume,pan,.02)
    else:
        x+=.008*np.sin(6*t)
        y=np.sin(x)+.44*np.sin(x*2.001)*np.exp(-1.65*t)+.176*np.sin(x*3.006)*np.exp(-2.65*t)
        y+=.074*np.sin(x*4.019)*np.exp(-2.9*t)+.11*np.sin(x*.998)
        y+=.083*noise(t,560,2600)*np.exp(-59*t)
        add(start,y*env(t,.003,d*.26),volume,pan,.51)

def air(start,duration,amp,pan=0,low=350,high=4100):
    t=time(duration)
    x=noise(t,low,high)*np.sin(np.pi*t/duration)**2
    add(start,x,amp,pan,.41)

def thump(start,magnitude=.6):
    t=time(.48)
    bass=np.sin(TAU*(48*t+2.4*(1.-np.exp(-t*44))))
    y=bass*env(t,.0008,.118)+noise(t,1050,5000)*env(t,.0002,.004)*.16
    add(start,y,magnitude,0,.03)

def tick(start,freq,gain,pan):
    t=time(.151)
    x=noise(t,1900,9400)*env(t,.0001,.0028)
    for i,(ratio,k) in enumerate([(1,.07),(1.435,.2),(2.016,.12),(3.112,.09),(4.86,.02)]):
        x+=np.sin(TAU*freq*ratio*t)*k*env(t,.00023,.031/(1+i*.53))
    add(start,x,gain,pan,.32)

def fizz(start,length,amp):
    t=time(length)
    add(start,noise(t,3400,12600)*env(t,.008,length*.35),amp,0,.2)
    for i in range(round(length*72)):
        offset=rng.uniform(0,length)
        p=rng.uniform(.014,.083)
        u=time(p)
        pitch=rng.uniform(420,3200)
        add(start+offset,np.sin(TAU*pitch*u*(1+u/p*.36))*env(u,.00035,p*.18),amp*rng.uniform(.19,1)*np.exp(-offset/length),rng.uniform(-.84,.84),.26)

def sector():
    # 120 bpm. Close, alternating escapement, then an acceleration on the dial cut.
    for i in range(31):
        a=.033+.5*i
        tick(a,1080 if i%2 else 1360,.27 if i%2 else .34,.24*(-1)**i)
        tick(a+.043,1790,.086,-.24*(-1)**i)
        if 6<=a<12.5:
            tick(a+.25,2214,.12,.23)
        if i%2==0 and i<26:
            thump(a,.51)
    for start,notes in [(0,[38,45,53,60]),(3,[34,41,50,57]),(6,[31,38,50,58]),(9.5,[33,45,52,60]),(12.5,[38,45,53,64])]:
        bed(start,notes,4.3,.217)
        key(start,notes[0] if notes[0]<37 else 26,.56,0,"bass",2.85)
        key(start,notes[3]+12,.2,-.38,"glass",2.6)
    for i,n in enumerate([62,69,65,72,69,74,58,65,62,69,65,72,55,62,65,67,70,74,77,57,64,67,72,76,79]):
        key(i*.5+.249,n,.124,.38*(-1)**i,"pluck",.83)
    for a in [3,6,9.5,12.5]:
        air(a-.74,.895,.06,.3,124,1960)
        tick(a,672,.33,-.1)
    for i in range(23):
        tick(9.84+2.43*(1-(1-i/23)**1.57),852+i*38,.154,np.sin(i*.39)*.52)
    # The escapement comes forward in the exposed train insert, then locks home.
    for j in range(14):
        tick(7.493+j*.098,725+(j%3)*83,.091+.064*(j%2),-.42+j*.065)
    air(8.88,.58,.066,-.16,250,2850)
    thump(9.46,.37)
    tick(9.461,574,.34,.21)
    thump(12.5,.82)
    for j,n in enumerate([62,69,76,77]):
        key(12.51+j*.092,n,.255,-.3+.2*j,"glass",3.5)

def ambre():
    # Felt keys and softly beating strings, bell harmonics, a brass lid and glass contact.
    for a,notes in [(0,[41,48,57,64,67]),(3.5,[38,45,53,60,64]),(6.7,[34,41,53,57,62]),(10,[36,43,52,58,62]),(12.75,[41,48,57,60,67])]:
        bed(a,notes,4.7,.147,.64)
        key(a+.05,notes[0],.41,0,"felt",4.2)
        for i,n in enumerate(notes[1:]):
            key(a+.108*i+.1,n,.226,-.52+i*.32,"felt",3.96)
    for i,(a,n) in enumerate([(1.42,76),(1.99,79),(3.53,77),(4.48,72),(6.77,69),(7.88,72),(8.52,74),(10.08,70),(11.01,67),(11.54,72),(12.76,69),(13.19,72),(13.79,79)]):
        key(a,n,.15,(-1)**i*.37,"glass",3.15)
    for a in [0.,2.72,6.09,9.06,11.91]:
        air(a,1.37,.034,-.29,235,2480)
    air(4.94,1.13,.037,.26,2390,7390)
    tick(5.831,716,.53,.12)
    tick(5.913,1230,.24,.16)
    thump(5.83,.26)
    # Surface resonance of the shallow pool, first the foot and then the cap.
    for a,pan in [(.55,-.39),(5.891,.29),(10.1,-.42)]:
        u=time(.41)
        drop=np.sin(TAU*(513*u+7.65*(1.-np.exp(-u*63.))))*env(u,.003,.049)
        add(a,drop,.076,pan,.66)
        air(a,.58,.011,pan,980,4800)
    key(5.831,86,.128,.22,"glass",1.46)
    key(5.841,93,.09,-.22,"glass",1.28)
    thump(12.75,.29)
    air(12.7,2.55,.021,.2,1300,4700)

def zippa():
    # 120 bpm, syncopated bass, bright marimba and carbonated percussion.
    air(.012,1.39,.065,0,130,1540)
    tick(1.176,923,.38,-.25)
    tick(1.28,1710,.28,.32)
    fizz(1.323,1.74,.161)
    thump(1.32,.58)
    for i in range(28):
        start=2+i*.5
        if i<25:
            thump(start,.94 if i%4==0 else .75)
        if i%2 and i<24:
            for j in range(3):
                u=time(.16)
                add(start+j*.010,noise(u,940,5900)*env(u,.0004,.022+.008*j),.16,j*.32-.35,.31)
        if i<24:
            u=time(.15)
            add(start+.25,noise(u,7890,14340)*env(u,.0006,.027),.117,.44*(-1)**i,.14)
            if i%4==3:
                tick(start+.375,1783,.23,.1)
    for i,root in enumerate([38,41,36,43,38,41,36]):
        start=2+i*2
        for d,n in [(0,0),(.389,12),(.75,7),(1.254,12),(1.63,7)]:
            key(start+d,root+n,.59,0,"bass",.29)
        for n in [root+24,root+31,root+(27 if i in [0,4] else 28)]:
            key(start+.25,n,.19,-.27,"pluck",.67)
            key(start+1.5,n,.157,.3,"pluck",.61)
    tune=[74,77,81,84,81,77,79,76,72,74,79,81,84,81,77,74]
    for i,n in enumerate(tune*2):
        a=2+6*(i//16)+(i%16//4)*1.5+[0,.375,.74,1.25][i%4]
        key(a,n,.247,.34*np.sin(i),"pluck",.62)
    for a in [3.8,6.25,8.75,11.78]:
        air(a,.32,.091,-.26)
        fizz(a+.21,.86,.045)
    for i,n in enumerate([74,81,86]):
        key(14+i*.137,n,.255,.26*i-.3,"glass",1.98)
    for a in [1.82,6.5,9.03]:
        air(a-.13,.41,.036,-.33,130,1230)
        fizz(a,.63,.042)
    fizz(14.24,1.31,.067)

def render(name, fn, seconds=16):
    global N, mix, send
    N = SR * seconds
    mix=np.zeros((N,2))
    send=np.zeros_like(mix)
    fn()
    # Decorrelated room tails and alternating short reflections, with margin for AAC.
    for channel in [0,1]:
        t=time({"ambre":1.83, "runtian":3.4}.get(name, 1.08))
        ir=noise(t,310,5300)*env(t,.021,{"ambre":.41, "runtian":.752}.get(name, .23))
        ir/=np.linalg.norm(ir)
        n=1<<(N+len(ir)-1).bit_length()
        wet=np.fft.irfft(np.fft.rfft(send[:,channel],n)*np.fft.rfft(ir,n),n)[:N]
        mix[:,channel]+=.51*wet
        for offset,gain in [(.072,.18),(.184,.155),(.37,.087)]:
            d=round(offset*SR)
            mix[d:,channel]+=send[:-d,1-channel]*gain
    mix=np.tanh(mix*.79)
    mix/=np.max(np.abs(mix))/.816
    mix*=np.clip((seconds-time(seconds))/.449,0,1)[:,None]
    with wave.open(str(out/(name+".wav")),"wb") as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((mix*32767).astype("<i2").tobytes())
    print(name,20*np.log10(np.mean(mix**2)**.5))


if __name__ == "__main__":
    for name, fn in [("sector", sector), ("ambre", ambre), ("zippa", zippa)]:
        render(name, fn)
