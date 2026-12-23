"""48-second original score. 120 bpm, 24 bars. No sampled recordings."""
import os
import wave
from pathlib import Path
import numpy as np

out = Path(os.environ.get("SHOWREEL_CACHE", ".tools/showreel"))
out.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(775)
sr = 48000
audio = np.zeros((48*sr, 2))
send = np.zeros_like(audio)
tau = np.pi*2


def time(dur):
    return np.arange(round(sr * dur)) / sr


def add(start, x, gain, pan=0, room=.25):
    k = round(sr*start)
    n = min(len(x), len(audio)-k)
    if n <= 0:
        return
    signal = (gain*x[:n])[:, None] * np.sqrt([1-pan, 1+pan])
    audio[k:k+n] += signal
    send[k:k+n] += room * signal


def note(start, key, amp, length, pan=0, pad=False):
    t = time(length)
    hz = 440 * (2 ** ((key - 69)/12))
    phase = tau * hz * t
    env = (1-np.exp(-t/(.32 if pad else .006))) * np.exp(-t/(length * (.96 if pad else .26)))
    env *= np.minimum(1, (length-t)/(.52 if pad else .07))
    y = np.sin(phase) + .4*np.sin(1.0028*phase)
    if pad:
        y += .3*np.sin(2.001*phase+.6*np.sin(4*t))
    else:
        y += np.exp(-3*t)*(.38*np.sin(2.003*phase) + .12*np.sin(3.018*phase) + .06*np.cos(5.02*phase))
    add(start, y*env, amp, pan, .08 if key < 46 else .44)


def noise(dur, hz, width):
    t = time(dur)
    freq = np.fft.rfftfreq(len(t), 1 / sr)
    band = np.exp(-((freq-hz)/width)**2)
    x = np.fft.irfft(band * np.exp(1j*tau*rng.random(len(freq))))
    return x/np.std(x)


def pulse(start, scale):
    t = time(.43)
    thump = np.sin(tau*(47*t+3*(1-np.exp(-44*t))))*np.exp(-12*t)
    add(start, thump, .29*scale, room=.04)


def tick(start, strength, pan):
    t = time(.115)
    x = (noise(.115, 7600, 4800)+.6*np.sin(2130*tau*t))*np.exp(-73*t)
    add(start, x, strength, pan)


def sweep(end, length, volume):
    t = time(length)
    for pan in (-.7,.7):
        add(end-length, noise(length, 840, 1580)*np.sin((t/length)**3 * np.pi)**2, volume, pan)


# The room tone at the beginning returns under the end titles. Keep the
# mechanical sounds close and dry against the sustained bowed voices.
def swell(start, duration, midi, amp, pan):
    t = time(duration)
    pitch = 440 * 2**((midi-69)/12)
    env = np.sin(t/duration*np.pi)**1.65
    bend = .11*np.sin(t*tau*4.6)
    signal = np.zeros_like(t)
    for partial in range(1, 8):
        phase = tau*pitch*t*partial + partial*bend
        signal += np.sin(phase + partial*.39)/(partial**1.55)
        signal += .67*np.sin(phase*1.003 - partial*.68)/(partial**1.55)
    add(start, signal*env, amp, pan, .54)


def wind(start, duration, hz, width, volume, pan):
    t=time(duration)
    add(start, noise(duration,hz,width)*np.sin(t/duration*np.pi)**2, volume, pan)


for at in (0, 8, 16, 24, 32, 40):
    for k, pitch in enumerate((45, 52, 61)):
        swell(at+k*.28, 6.1-k*.67, pitch, [.05,.027,.018][k], [.12,-.45,.56][k])
for at, key in [(6,42),(13.8,49),(20,42),(29,45),(37.5,49),(41,45)]:
    swell(at,4.6,key,.041,-.18)
for pan in (-.65,.65):
    wind(0,4.4,278,395,.028,pan)
    wind(42.25,5.65,322,495,.024,pan)
wind(3.37,2.3,130,94,.041,-.4)
wind(5.15,1.03,465,584,.053,.6)
tick(4.5,.086,.16)
tick(5.0,.062,.02)
# A quiet pen stroke, a shutter, the clink of glasses and the can tab.
for at,length in [(8.76,.38),(9.21,.22),(9.46,.32)]:
    wind(at,length,2450,1450,.015,-.35)
for at in [17.75,22]:
    tick(at,.092,-.25)
    tick(at+.08,.055,.15)
    wind(at,.13,260,170,.05,-.1)
for at in [23.15,24.0,25.5,27.25,28]:
    note(at,85 if at<26 else 88,.028,1.28,.56*np.cos(at))
wind(30.05,2.49,101,80,.046,0)
for k in range(16):
    tick(32+k*.25,.029+.013*(k%2),.37*np.sin(k))
tick(36.54,.11,.02)
wind(36.54,.82,4300,2680,.036,.14)
wind(40.2,.38,3150,2860,.021,-.3)

# Sea air, followed by a four-note motif that passes through the five edits.
for at in (0, 42):
    t = time(6)
    for pan in (-.87,.87):
        add(at,noise(6,540,1280)*np.sin(t*np.pi/6)**2,.016,pan)
chords = [
    (38,57,61,64,69), (33,57,59,64,68),
    (37,56,61,64,71), (30,57,61,64,68),
    (38,57,61,64,69), (40,56,59,64,71)
]
sequence = [0,1,2,3,0,1,2,3,0,5,3,1,0,1,3,5,0,1,2,3,0,5,1,1]
for bar, index in enumerate(sequence):
    at = bar*2
    bass,*chord = chords[index]
    if bar == 23:
        break
    for j, key in enumerate(chord):
        note(at+j*.025,key,.023,3.05,j*.29-.48,True)
    note(at,bass,.102,2.3)
    phrase = [0,2,3,1] if bar%4<2 else [2,1,3,0]
    for k, degree in enumerate(phrase):
        if k == 3 and (bar%2 or bar<4):
            continue
        pitch = chord[degree] + (12 if k==2 else 0)
        note(at+[0,.75,1,1.5][k],pitch,[.089,.038,.058,.043][k]*(.56 if 4<=bar<8 or 12<=bar<16 else 1),2.15,.32*(-1)**k)
    if 2 <= bar < 21 and not (4 <= bar < 8 or 12 <= bar < 15):
        pulse(at,1)
        pulse(at+1,.74)
        for i in (1,3,5,7):
            tick(at+i*.25,.022+.009*(i==3), .4*(-1)**(i//2))
        if bar>=8:
            tick(at+.5,.046,0)
            tick(at+1.5,.047,0)
            note(at+1.25,bass+12,.058,.6)
        if 16<=bar<21:
            pulse(at+1.75,.5)
            note(at+1.75,chord[1]+12,.039,.6,.36)

for beat in (3.5,5.5,8,12,16,19.25,24,32,36,39.125,42.5,44):
    sweep(beat,.73,.033 if beat%8==0 else .018)
for delay in (.041,.068,.107,.159,.267,.375,.51,.72,1.05,1.16):
    step=round(sr*delay)
    audio[step:] += send[:-step,::-1] * .39*np.exp(-delay*2)
audio[-sr*2:] *= np.linspace(1,0,sr*2)[:,None]
audio = np.tanh(1.36 * audio)
audio *= .86/np.max(np.abs(audio))
with wave.open(str(out/"music.wav"), "wb") as dest:
    dest.setparams((2,2,sr,0,"NONE","NONE"))
    dest.writeframes((audio*32767).astype("<i2").tobytes())
