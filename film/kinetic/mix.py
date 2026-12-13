"""Beat edit, individual switch samples and stereo Foley for the 45 second cut."""
import subprocess, json, numpy as np
from scipy import signal
from scipy.io.wavfile import write
sr=48000
T=45
N=sr*T
rng=np.random.default_rng(7441)
def read(name):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','audio/'+name+'.mp3','-ac','2','-ar',str(sr),'-f','f32le','-']),np.float32).reshape(-1,2).astype(float)
def sec(x):return round(x*sr)
def flt(x,hz,kind='lowpass',order=2):
 return signal.sosfilt(signal.butter(order,hz,fs=sr,btype=kind,output='sos'),x,axis=0)
def fade(x,start=.004,end=.008):
 i,j=sec(start),sec(end);x=x.copy()
 x[:i]*=np.sin(np.linspace(0,np.pi/2,i))[:,None]**2
 x[-j:]*=np.cos(np.linspace(0,np.pi/2,j))[:,None]**2
 return x
def segment(x,l,r):return x[sec(l):sec(r)]
def norm(x):return x/max(1e-8,np.max(abs(x)))
def add(out,start,x,gain=1,pan=0):
 i=sec(start)
 if i<0:x=x[-i:];i=0
 x=x[:N-i]
 out[i:i+len(x)]+=x*(gain*np.sqrt([1-pan,1+pan]))
def curve(nodes):
 t=np.arange(N)/sr
 return np.interp(t,[p[0] for p in nodes],[p[1] for p in nodes])[:,None]
def rate(x,r):
 n=np.arange(0,len(x)-1,r)
 return np.stack([np.interp(n,np.arange(len(x)),k) for k in x.T],axis=1)
track=read('track')
music=np.zeros((N,2))
foley=music.copy()
duck=np.ones(N)
# The recording is in 4/4. The first 16 bars hold the groove and the stop chord.
# Leave a beat of quiet at the question, then introduce the reprise with a filtered pickup.
add(music,0,fade(segment(track,0,15.01),.003,.026))
add(music,15,fade(segment(track,30,32.62),.004,.69),.99)
add(music,14.999,fade(flt(segment(track,13.125,14.98),1700),.005,.9),.43)
add(music,17.26,fade(flt(segment(track,11.25,12.74)[::-1],5400),.45,.035),.29)
add(music,18.75,fade(segment(track,7.5,28.125),.003,.015))
add(music,39.375,fade(segment(track,26.25,31.875),.005,.25))
# Subtle bandwidth changes with the camera. The lows return under the number reveal.
openAir=curve([(0,1),(13.1,1),(15.6,.1),(18.74,.22),(19.36,.42),(22.7,.32),(23.46,.92),(26.2,.95),(26.27,1),(30,1),(31.85,.22),(32.42,1),(37.9,1),(39.44,.55),(42.8,.57),(43.06,1)])
music=flt(music,1650)*(1-openAir)+openAir*music
music*=curve([(0,.64),(7.5,.67),(14.6,.66),(15.2,.59),(16,.21),(18.75,.48),(19.81,.415),(23.5,.51),(26.22,.55),(26.33,.40),(30,.43),(31.7,.33),(32.5,.55),(37.7,.53),(39.5,.38),(42.8,.40),(43.11,.65),(45,.64)])
fx={k:read(k) for k in ['keycaps','mouse','pass','lock','fan']}
def sample(bank,peak,left,right,speed=1.,low=16800,hp=95):
 raw=segment(fx[bank],max(0,peak-left),peak+right)
 x=rate(raw,speed)
 x=flt(flt(x,hp,'highpass'),low)
 return norm(fade(x,.0015,min(.026,right*.29)))
def dip(when,amount=.27,pre=.016,post=.122):
 i,j=sec(when-pre),sec(when+post)
 a=np.arange(i,j)/sr-when
 start=max(0,i);end=min(N,j)
 duck[start:end]=np.minimum(duck[start:end],(1-amount*np.exp(-np.where(a<0,(a/(pre*.61))**2,(a/(post*.47))**2)))[start-i:end-i])
def hit(when,bank,peak,left,right,gain,pan=0,speed=1.,low=16500,hp=95):
 x=sample(bank,peak,left,right,speed,low,hp)
 add(foley,when-min(peak,left)/speed,x,gain,pan)
def lock(t,g=.32):
 hit(t,'lock',1.015,.042,.32,g,0,.92,9500,58)
 dip(t,.19)
def whoosh(t,lr=1,vol=.14,speed=1,idx=0):
 x=sample('pass',[.43,1.42][idx],.35,.41,speed,12400,100)
 a=np.linspace(-1,1,len(x))*lr
 x*=np.sqrt(np.stack([1-.78*a,1+.78*a],1))
 add(foley,t-.35/speed,x,vol)
def flick(t,vol=.17,speed=1):
 hit(t,'fan',.855,.42,.46,vol,-.12,speed,12400,155)
def snap(t,vol=.2,pan=.06):
 hit(t,'fan',2.53,.125,.22,vol,pan,rng.uniform(1,1.27),12500,98)
def tap(t,n,pan):
 # Distinct keycaps, alternating hands, with a shorter release on quick clusters.
 centers=[.05,.64,1.015,1.565,.34,1.975,2.225,2.82,3.32,3.595,3.745,3.965,4.10,.79,2.39]
 peak=centers[n%len(centers)]
 hit(t,'keycaps',peak,.030,.089,.29*rng.uniform(.81,1.13),pan+rng.uniform(-.135,.135),rng.uniform(.91,1.065),12400,105)
 dip(t,.29,.012,.09)
def click(t,i,pan,hold=.068):
 down=[.175,.725,1.505,2.46,2.685,2.94][i%6]
 release=[.275,1.745,2.575,2.815,3.135][i%5]
 v=rng.uniform(.92,1.11)
 hit(t,'mouse',down,.028,.062,.27,pan,v,12900,145)
 hit(t+hold,'mouse',release,.024,.060,.155,pan,v*1.07,14200,175)
 dip(t,.31,.025,.13)
def pull(t,when,pan):
 x=segment(fx['fan'],.095,.57)
 x=norm(flt(flt(x,650,'highpass'),4200))
 add(foley,t,fade(rate(x,len(x)/sec(when-t)),.06,.062),.065,pan)
def weight(t,g=.13):
 z=np.arange(sec(.43))/sr
 x=np.sin(2*np.pi*(44*z+1.86*(1-np.exp(-39*z))))*np.exp(-11*z)*(1-np.exp(-210*z))
 add(foley,t,x[:,None],g)
flick(.34,.18,1.17);lock(.12,.22)
for i,t in enumerate([1.51,2.81,3.74,4.65,5.84,7.48,8.44,9.375,10.3125,11.25,12.1875,13.17,15.93,18.75,19.65,22.64,24.82,25.77,27,29.24,30,31.84,34.2,35.65,37.46,39.42,41.02,43.13]):
 whoosh(t,(-1)**i,.23 if i in (5,11,12,13,22,23,24,27) else .111,rng.uniform(.85,1.32),i%2)
for t in [1.874,2.91,3.78,4.87,6.11,7.59,8.6,9.52,10.45,11.393,12.36,23.78,28.47]:snap(t,.147)
for t in [7.54,13.28,15.99,17.08,18.74,31.9,34.18,37.43,43.1]:
 flick(t,.159,1.26)
for t in [13.71,13.81,13.91]:lock(t,.195)
for t in [7.58,16.05,17.27,18.84,26.25,32.48,35.72,37.89,43.29]:
 lock(t,.28);weight(t)
for i,n in enumerate([78,83,87,94,100,103,109,114,255,260,264,271,274,279,284]):tap(18.75+n/60,i,.24 if i<8 else -.18)
for i,line in enumerate(json.load(open('work/actions.json'))):
 if len(line)>3:continue
 n,x,y=line
 if n==704:continue
 when=18.75+n/60 if n<788 else (34.2+(n-788)/60 if n<900 else 40.795+(n-865)/60)
 click(when,i,(x/1280-.5)*.51,{432:.745,670:1.415}.get(n,rng.uniform(.049,.093)))
pull(25.95,26.70,.06);pull(29.92,31.31,.1)
for t in [27.87,27.97,28.07]:snap(t,.10)
# Short, quiet early reflections give the Foley a consistent listening distance.
for d,amp in [(.019,.063),(.032,.039),(.051,.025)]:
 k=sec(d);foley[k:]+=foley[:-k,::-1]*amp
music*=duck[:,None]
def save(p,a):
 a=fade(a,.003,.19)
 a=np.tanh(a*1.31)*.92
 print(p,'peak',round(20*np.log10(abs(a).max()),2),'rms',round(10*np.log10(np.mean(a*a)),2))
 write('work/'+p+'.wav',sr,a.astype(np.float32))
save('mix',music+foley);save('foley',foley)
