"""润田纯净水，滴滴润心田. 水映青山. Piano, cello and water.
Samples from VCSL, VSCO 2 Community Edition and Freesound (CC0), pinned below.
Only this offline rendering step fetches samples. The web build uses the encoded film.
"""
from functools import lru_cache
import wave
import numpy as np
from score import SR, noise, time, env
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import quote
import subprocess as sp
import os

ROOT = Path(os.environ.get("CINEMA_CACHE", ".tools/cinema")) / "notes"
ROOT.mkdir(exist_ok=True, parents=True)

def download(address, path):
    if not path.exists():
        tmp = path.with_suffix(path.suffix + ".part")
        sp.run(["curl", "-fsSL", "--retry", "3", "-o", str(tmp), address], check=True)
        tmp.replace(path)
    return path


def fetch(note):
    if note[0] == "p":
        source = ("VCSL/c1ea7bcc3c7309650ab0da9d15c9cd1fbc4a4c7e/"
                  "Chordophones/Zithers/Grand Piano, Kawai - Legacy/Sustains/"
                  f"GrandPno_Main_Sus_{note[1:]}_v1_rr1.wav")
    else:
        source = ("VSCO-2-CE/440300901dfe9275fd84e0b7763af1f8443ae62e/"
                  f"Strings/Cello Section/susvib/susvib_{note[1:]}_v1_1.wav")
    return download("https://raw.githubusercontent.com/sgossner/" + quote(source), ROOT / (note + ".wav"))



duration = 30
n = SR * duration
master = np.zeros((n, 2))
room = np.zeros_like(master)
clock = time(duration)


def ease(x):
    return np.sin(np.clip(x, 0, 1) * np.pi * .5)**2


def read(path, filters="anull"):
    args = [os.environ.get("FFMPEG", "ffmpeg"), "-v", "error", "-i", str(path), "-af", filters,
            "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(sp.check_output(args), "<f4").reshape(-1, 2).astype(float)


def place(at, pcm, gain, pan=0., send=.24):
    start = round(at*SR)
    samples = pcm[:n-start]
    if samples.ndim == 1:
        samples = samples[:, None]
    level = np.sqrt([1-pan, 1+pan])
    pair = samples * level[None,:] * gain
    master[start:start+len(pair)] += pair
    room[start:start+len(pair)] += pair*send


# The two libraries call middle C "C3". The recorded fundamentals are MIDI 60.
bank = {"p": {36:"C1",53:"F2",57:"A2",60:"C3",64:"E3",67:"G3",71:"B3",74:"D4",77:"F4",81:"A4",84:"C5"},
        "c": {36:"C1",43:"G1",50:"D2",57:"A2",60:"C3",64:"E3"}}


@lru_cache(maxsize=20)
def instrument(name):
    cut = 2980 if name.startswith("p") else 2050
    data = read(fetch(name), f"highpass=f=42,lowpass=f={cut},lowpass=f={cut}")
    # Match natural sustain loudness, preserving the attacks of the keys.
    return data / np.mean(data[:int(.88*SR)]**2)**.5


def note(kind, at, midi, length, volume, side):
    base = min(bank[kind], key=lambda k: abs(k-midi))
    src = instrument(kind+bank[kind][base])
    t = time(length)
    index = t*SR*2**((midi-base)/12)
    x = np.stack([np.interp(index, np.arange(len(src)), ch, right=0) for ch in src.T], axis=1)
    if kind == "p":
        a = ease(t/.005) * ease((length-t)/min(.94, length*.48))
        x = x*.48 + x.mean(axis=1, keepdims=True)*.52
    else:
        a = .53*ease(t/(length*.38))*ease((length-t)/(length*.48))
    place(at, x*a[:,None], volume, side, .53 if kind=="p" else .32)


def score():
    # A, E, D: the opening phrase reappears a fifth higher over the lake.
    for at, pitch, length, gain in [
        (.41,57,4.3,.022),(1.51,64,3.45,.024),(2.96,62,3.3,.029),
        (4.39,69,2.38,.019),(6.58,76,1.81,.016),(7.72,74,2.37,.018),
        (8.46,47,4.56,.024),(8.58,54,4.25,.018),(9.42,66,3.64,.028),
        (10.21,69,2.48,.018),(10.88,71,2.35,.024),(12.36,74,1.95,.022),
        (14.58,64,4.36,.029),(16.12,71,3.35,.023),(18.14,69,3.66,.034),
        (19.17,74,2.33,.015),(20.34,78,2.49,.018),(21.62,76,2.28,.022),
        (22.72,62,1.83,.018),(22.81,69,1.97,.022),
        (24.32,50,5.45,.024),(24.39,57,5.21,.019),(24.97,66,4.84,.022),
        (25.72,76,3.91,.019),(26.65,74,3.35,.027)]:
        note("p",at,pitch,length,gain,np.clip((pitch-65)*.018,-.32,.32))
    for at, pitch, length, gain, side in [
        (.02,38,6.14,.017,-.19),(.77,57,5.14,.014,.24),
        (2.46,54,4.98,.015,-.26),(4.11,59,4.31,.011,.36),
        (6.55,47,6.22,.021,-.21),(7.21,54,6.45,.016,.22),
        (8.03,62,5.37,.019,.28),(10.55,45,4.12,.019,-.14),
        (13.69,43,5.73,.02,-.27),(14.34,50,5.78,.018,.21),
        (14.64,59,4.97,.015,.31),(17.65,62,4.26,.017,-.23),
        (18.43,45,5.74,.023,-.18),(18.77,52,5.34,.017,.26),
        (20.48,57,3.64,.012,.37),(23.91,38,5.86,.019,-.15),
        (24.02,57,5.76,.011,.24),(24.54,62,4.73,.01,-.29)]:
        note("c",at,pitch,length,gain,side)


def field_recording(sound, author, filters):
    path = download(f"https://cdn.freesound.org/previews/{sound//1000}/{sound}_{author}-hq.mp3",
                    ROOT.parent / f"{sound}.mp3")
    return read(path, filters)


def level(x):
    return x / max(np.mean(x*x)**.5, np.max(abs(x))/9, 1e-8)


def foley():
    # Keep shore air continuous. Let the inlet be heard before the image clears.
    shore = field_recording(568819,97550,"atrim=start=51.5:duration=30,highpass=f=120,lowpass=f=7600")
    wave = .004+.0054*ease((clock-13.61)/1.25)*ease((23.2-clock)/2.4)
    place(0,level(shore)*(wave*ease(clock/.72))[:,None],1.,send=.2)
    for at, length, volume, side in [(.0,5.96,.005,.24),(1.33,5.08,.005,-.3),
                                    (13.13,3.48,.005,-.25),(22.57,3.79,.006,.23)]:
        t = time(length)
        place(at,noise(t,93,495)*np.sin(np.pi*t/length)**2,volume,side,.31)
    for at,rate,volume,side in [(6.46,43100,.116,-.19),(7.74,53100,.063,.27),(20.57,38200,.089,.18)]:
        drop = field_recording(792932,71257,f"aresample=48000,asetrate={rate},aresample=48000,lowpass=f=6100")
        place(at,drop/np.max(abs(drop)),volume,side,.59)
    # The falls start behind the leaf, build through two cuts, then linger
    # over the wide shot. The finer spray recedes before the bass does.
    t = time(8.69)
    water = ease(t/2.44)*(.4+.25*ease((t-2.82)/1.22)+.35*ease((t-4.69)/.51))
    for side in [-.79,.79]:
        rush = noise(t,84,1020)*.8*ease((8.36-t)/2.52)
        spray = noise(t,540,7400)*.42*ease((7.46-t)/1.31)
        place(7.17,(rush+spray)*water,.021,side,.18)
    t = time(3.67)
    for src, side in [(.64,-.38), (1.94,.47)]:
        x = field_recording(710550,15407943,
            f"atrim=start={src}:duration=3.75,highpass=f=510,lowpass=f=7400")
        fade = ease(t/1.49)*ease((3.67-t)/1.48)
        place(10.93,level(x[:len(t)])*fade[:,None],.0063,side,.19)
    t = time(2.81)
    place(12.04,noise(t,61,203)*ease(t/.39)*ease((2.81-t)/2.27),.011,send=.09)


def mixdown():
    for ch in range(2):
        t = time(2.96)
        ir = noise(t,240,4900)*env(t,.051,.62,.18)
        ir /= np.linalg.norm(ir)
        size = 1 << (len(ir)+n-1).bit_length()
        reverberation = np.fft.irfft(np.fft.rfft(ir,size)*np.fft.rfft(room[:,ch],size),size)
        master[:,ch] += .69*reverberation[:n]
        for ms, level in [(39,.19),(63,.145),(127,.11)]:
            i = round(ms*SR*.001)
            master[i:,ch] += level*room[:-i,1-ch]
    y = np.tanh(master*1.42)*ease((duration-clock)/.86)[:,None]
    y *= .819 / np.max(abs(y))
    with wave.open(str(ROOT.parent/"runtian.wav"), "wb") as out:
        out.setparams((2,2,SR,0,"NONE",""))
        out.writeframes((32767*y).astype("<i2").tobytes())


if __name__ == "__main__":
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(fetch,[k+v for k in bank for v in bank[k].values()]))
    foley()
    score()
    mixdown()
