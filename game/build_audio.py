"""Render original, audible game audio locally. No external music or samples."""
from pathlib import Path
import numpy as np
import wave, subprocess, shutil
root=Path(__file__).resolve().parents[1]
out=root/'assets'/'audio';out.mkdir(parents=True,exist_ok=True)
sr=44100
def to_wav(path, data, peak=.66):
    d=np.asarray(data, dtype=np.float64)
    if d.ndim==1:d=d[:,None]
    d=d/max(1e-9,float(np.max(np.abs(d))))*peak
    pcm=(np.clip(d,-1,1)*32767).astype('<i2')
    with wave.open(str(path),'wb') as f:
        f.setnchannels(d.shape[1]);f.setsampwidth(2);f.setframerate(sr);f.writeframes(pcm.tobytes())
    print(path.name, round(duration(pcm),2),'seconds', 'peak',round(20*np.log10(peak),2),'dBFS', 'RMS',round(20*np.log10(np.sqrt(np.mean(d*d))),2),'dBFS')
def duration(v):return len(v)/sr
# Original ambient composition: sustained harmonic texture with audible midrange notes, 
# cyclic four-part progression and a gentle repeating bell motif, seamless PCM endpoints.
T=32
t=np.arange(sr*T)/sr
twopi=2*np.pi
stereo=np.zeros((len(t),2))
# Frequencies quantized to integer cycles per loop to avoid oscillator discontinuities.
def wave_at(f,phase=0):
    f=round(f*T)/T
    return np.sin(twopi*f*t+phase)
# Smooth circular window for chord layers; neighbors crossfade around boundaries.
chords=[(110,220,261.626,329.628,440),(130.813,261.626,329.628,391.995,523.251),(146.832,293.665,349.228,440,587.33),(98,196,246.94,293.665,391.995)]
for i,notes in enumerate(chords):
    cyc=((t-(4+i*8)+T/2)%T)-T/2
    env=np.exp(-.5*(cyc/4.6)**4)
    for j,f in enumerate(notes):
        # Audible upper harmonics are intentionally present for small laptop speakers.
        amp=[.08,.11,.092,.074,.04][j]
        s=wave_at(f,.35*i+.71*j)+.19*wave_at(2*f,1.9)+.07*wave_at(3*f,.4)
        trem=.87+.13*np.cos(twopi*t*(1/T)*(2+j)+i)
        pan=(j-2)*.11
        stereo[:,0]+=env*s*amp*trem*(1-pan)
        stereo[:,1]+=env*s*amp*trem*(1+pan)
motif=[(0,440),(2,523.251),(4,659.255),(6,523.251),(8,523.251),(10,659.255),(12,783.991),(14,659.255),(16,587.33),(18,698.456),(20,880),(22,698.456),(24,391.995),(26,493.883),(28,587.33),(30,493.883)]
for j,(on,f) in enumerate(motif):
    tt=(t-on)%T
    e=(1-np.exp(-tt/.036))*np.exp(-tt/1.14)
    tone=np.sin(twopi*f*tt)+.21*np.sin(twopi*2*f*tt)+.075*np.sin(twopi*3*f*tt)
    a=.087*e*tone
    p=.30*np.sin(j*1.35)
    stereo[:,0]+=a*(1-p);stereo[:,1]+=a*(1+p)
# Gentle stereo soft limiting, never a sudden burst.
stereo=np.tanh(stereo*1.45)
to_wav(out/'orbit-ambience.wav',stereo,.71)
# Clearly audible melodic confirmation and world-entry feedback; no ultrasonic content.
def chime(path, tones, seconds, peak=.60):
    tt=np.arange(int(sr*seconds))/sr
    d=np.zeros((len(tt),2))
    for i,(start,f,a) in enumerate(tones):
        u=np.maximum(0,tt-start)
        env=(1-np.exp(-u/.012))*np.exp(-u/.20)*(tt>=start)
        sig=(np.sin(twopi*f*u)+.18*np.sin(twopi*2*f*u))*env*a
        p=(-1 if i%2 else 1)*.08
        d[:,0]+=sig*(1-p);d[:,1]+=sig*(1+p)
    d*=np.minimum(1,np.maximum(0,(seconds-tt)/.05))[:,None]
    to_wav(out/path,d,peak)
chime('sound-test.wav',[(0,440,1),(.16,659.255,.9),(.32,880,.75)],1.32,.69)
chime('world-enter.wav',[(0,392,1),(.11,523.251,.75)],.86,.55)
chime('challenge-correct.wav',[(0,523.251,1),(.11,659.255,.9),(.22,783.991,.82)],1.08,.63)
if shutil.which('ffmpeg'):
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(out/'orbit-ambience.wav'),'-c:a','libmp3lame','-b:a','192k',str(out/'orbit-ambience.mp3')],check=True)
