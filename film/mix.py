"""Original score, metal transients, starter and stereo reflections, in seconds."""
import numpy as np,sys
from scipy import signal
from scipy.io.wavfile import write
from pathlib import Path
w=Path(sys.argv[1]);fs=48000;N=75*fs
audio=np.zeros((N,2));rand=np.random.default_rng(1988)
def clock(d):return np.arange(int(d*fs))/fs
def noise(n,lo,hi):
 v=signal.sosfilt(signal.butter(2,[lo,hi],fs=fs,btype='bandpass',output='sos'),rand.normal(size=n))
 return v/np.std(v)
def voice(at,b,p=0):
 i=round(at*fs);n=min(len(b),N-i)
 if n<1:return
 audio[i:i+n,0]+=b[:n]*np.sqrt((1-p)/2)
 audio[i:i+n,1]+=b[:n]*np.sqrt((1+p)/2)
def osc(t,f):return np.sin(t*f*2*np.pi)
def note(at,f,d,g,p=0,attack=.4):
 t=clock(d)
 env=(1-np.exp(-t/attack))*np.exp(-2*t/d)*np.minimum(1,(d-t)*3)
 a=osc(t,f)+.311*osc(t,f*2.002)+.117*osc(t,f*3.007)+.033*osc(t,f*4.2)
 voice(at,g*a*env,p)
def felt(at,f,g,p):
 t=clock(3.2)
 y=(osc(t,f)*np.exp(-1.75*t)+.47*osc(t,f*2.01)*np.exp(-3.14*t)+.13*osc(t,f*4.17)*np.exp(-6*t))*(1-np.exp(-t*166))
 voice(at,g*y,p)
def latch(at,g=.12,p=0,scale=1):
 t=clock(.27);x=noise(len(t),1500,8100)
 y=x*.44*np.exp(-t*216)+.59*osc(t,488*scale)*np.exp(-64*t)+.21*osc(t,2919*scale)*np.exp(-t*37)+osc(t,119*scale)*np.exp(-t*41)
 voice(at,g*y,p)
 voice(at+.024,y*.46,-p*.3)
def air(at,d,g,p=0):
 t=clock(d);env=np.sin(t/d*np.pi)**2.1
 voice(at,g*env*(.81*noise(len(t),65,390)+.32*noise(len(t),600,2480)*t/d),p)
 voice(at+.014,g*env*noise(len(t),118,1500)*.39,-p)
def hit(at,g):
 t=clock(1.7)
 voice(at,g*np.exp(-t*4)*osc(t,48+26*np.exp(-t*11))*(1-np.exp(-t*106)))
for at,chord,d in [(0,[36.71,73.42,110,164.81],7.9),(6.53,[43.65,87.31,130.81,164.81],7.6),(13.8,[32.7,65.41,98,146.83],7.95),(21.72,[36.71,73.42,110,138.59],6.9),(28,[43.65,87.31,146.83,220],7.2),(34.5,[32.7,65.41,98,146.83],6.9),(40,[36.71,73.42,110,164.81],6.24),(64.8,[43.65,87.31,130.81,164.81],5.75),(69.77,[36.71,73.42,110,146.83,220],5.23)]:
 for j,f in enumerate(chord):note(at+.064*j,f,d-.068*j,[.12,.09,.04,.027,.02][j],.48*(-1)**j,.68)
for i,(at,f) in enumerate([(1.1,293.66),(2.81,440),(4.33,659.26),(6.5,349.23),(9.5,523.25),(11.94,329.63),(14.04,261.63),(19.08,196),(21.86,293.66),(23.34,440),(26.3,277.18),(29.02,349.23),(31.4,440),(33.01,659.26),(36,392),(39.84,293.66),(42.51,220),(64.89,174.61),(67.72,261.63),(69.79,293.66),(71.01,440),(72.43,587.33)]):
 felt(at,f,.079 if i<17 else .088,.39*(-1)**i)
for at,d,g,p in [(0,3.8,.014,-.58),(5.9,1.14,.017,.32),(9.23,.54,.021,-.51),(11.5,.88,.028,.44),(13.32,1.05,.034,.28),(15.03,1.94,.035,-.48),(17.16,4.27,.031,.45),(25.7,2.4,.022,-.34),(30.43,1.8,.025,.51),(32.4,1.4,.025,.46),(33.78,2.2,.042,-.6),(40.33,.75,.023,.34),(43.48,1.3,.047,0),(44.52,1.57,.026,-.51),(49.74,.56,.021,.5),(65.08,3.16,.033,.51),(68.44,2.33,.028,-.42),(70.07,2.97,.016,-.28)]:
 air(at,d,g,p)
for a in [2.78,14.01,18.43,21.82,26.06,31.28,36,44.86,45.83,47.73,54.1,64.04,68.12,70.57,72.43]:hit(a,.098 if a!=47.73 else .21)
for a in [9.56,12,14.8,14.98,15.14,16.75,18.11,21.72,26.14,26.22,26.38,29.3,31.68,32.96,34.87,35.63,43.72,44.02,44.246,44.4,44.74,44.92,45.62,46,46.94,49.97,52.603,54,59.48,60.44,61.69,64.01,66.24,68.86,69.43,70.22,70.42,72.41]:
 latch(a,.086 if a<45 else .139,float(rand.uniform(-.6,.6)),rand.uniform(.69,1.4))
for j in range(24):latch(36+j*.305,.036+(.02 if j%4==0 else 0),.38*(-1)**j,1.9-j*.023)
# A short asymmetric room response preserves the centre image.
for ch in range(2):
 src=audio[:,ch].copy()
 for delay,vol in [(.071,.17),(.137,.11),(.27,.09),(.405,.05),(.71,.03)]:
  k=round(fs*(delay+.013*ch));audio[k:,ch]+=vol*src[:-k]
sig=np.fromfile(w/'voice.f32',dtype='<f4').astype(float)
assert len(sig)==N
sig=signal.sosfilt(signal.butter(2,34,btype='high',fs=fs,output='sos'),sig)
for ch in range(2):
 audio[:,ch]+=.93*sig
 for d,g in [(.008,.113),(.026,.107),(.042,.065),(.095,.03),(.167,.028)]:
  n=round(fs*(d+ch*.0053));audio[n:,ch]+=sig[:-n]*g
# One smooth saturation stage, no hard clipping.
audio=np.tanh(1.45*audio)
audio[-fs:]*=np.linspace(1,0,fs)[:,None]
audio[:2400]*=np.linspace(0,1,2400)[:,None]
write(w/'mix.wav',fs,(audio*30800).astype('<i2'))
print('Sample peaks',abs(audio).max(axis=0))

