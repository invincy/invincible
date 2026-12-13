#!/usr/bin/env python3
"""Reproducible sound design for native Comets exports, no external recordings."""
from pathlib import Path
import json,sys,subprocess,numpy as np
from scipy import signal,ndimage
from scipy.io import wavfile
ROOT=Path(__file__).resolve().parents[1];GEM=ROOT/'learn/geography/comets'
rows=json.loads((GEM/'recordings.js').read_text().split('=',1)[1].strip().removesuffix(';'))
variant=sys.argv[1];ids=['hook','nucleus','approach','ion','dust','return'] if variant=='short' else ['bridge','nucleus','approach','ion','dust','return','link']
rows=[next(r for r in rows if r['id']==i) for i in ids];D=sum(r['durationSeconds']-r['trimStart']-r['trimEnd'] for r in rows)
SR=48000;N=round(D*SR);t=np.arange(N)/SR;TAU=2*np.pi;voice=np.zeros(N,dtype=np.float32);beats={};clock=0.;rng=np.random.default_rng(3926)
def filt(x,kind,cut):return signal.sosfilt(signal.butter(2,cut,fs=SR,btype=kind,output='sos'),x)
for r in rows:
 dur=r['durationSeconds']-r['trimStart']-r['trimEnd'];beats[r['id']]=(clock,dur)
 start,end=round(clock*SR),round((clock+dur)*SR)
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(GEM/'audio'/r['file']),'-f','f32le','-ac','1','-ar',str(SR),'-']),np.float32)
 j=round(r['trimStart']*SR);x=x[j:j+end-start]
 if len(x)<end-start:x=np.pad(x,(0,end-start-len(x)))
 x=filt(x,'highpass',75);x+=.14*(x-filt(x,'lowpass',1900))
 n=1200;blocks=x[:len(x)//n*n].reshape(-1,n);rms=np.sqrt(np.mean(blocks**2,axis=1));active=rms[rms>max(.006,np.percentile(rms,85)*.13)]
 level=float(np.sqrt(np.mean(active**2))) if len(active) else .08
 x=np.tanh((x*min(4,.13/max(.015,level)))*1.10)/1.10
 ramp=round(.005*SR);x[:ramp]*=np.linspace(0,1,ramp);x[-ramp:]*=np.linspace(1,0,ramp);voice[start:end]=x;clock+=dur
# Periodic cinematic atmosphere: soft, curious minor tonal bed, pulse and air.
def tone(f,phase=0):return np.sin(TAU*round(f*D)*t/D+phase)
slow=.5+.5*np.sin(TAU*2*t/D);pulse=(.5+.5*np.cos(TAU*round(D/.68)*t/D))**7
base=(.63+.30*slow)*(.45*tone(82.41)+.12*tone(164.81,.8))+(1-.32*slow)*(.20*tone(123.47,1.2)+.09*tone(185,2.1)+.07*tone(329.63))
air=.08*tone(493.88,.5)*(.4+.6*slow)+pulse*(.16*tone(110)+.07*tone(220))
bed=np.stack([base+air+.035*tone(247.3,1.5),base+air-.035*tone(246.2,2)],axis=1);bed*=.032/np.sqrt(np.mean(bed**2))
env=np.sqrt(ndimage.uniform_filter1d(voice**2,size=int(.10*SR),mode='wrap'));bed*=(.74+.26*(1-np.clip(env/.12,0,1)))[:,None]
fx=np.zeros((N,2),np.float32)
def sweep(at,d,amp,pan=0,rise=True):
 m=round(d*SR);q=np.arange(m)/max(m-1,1);x=np.arange(m)/SR;noise=rng.normal(0,1,m)
 lo=filt(noise,'bandpass',(160,850));hi=filt(noise,'bandpass',(800,3800));blend=q if rise else 1-q;y=(1-blend)*lo+blend*hi;y/=max(.01,np.max(np.abs(y)))
 y=(y+.12*np.sin(TAU*(180*x+(370 if rise else -90)*x*x/(2*d))))*(np.sin(np.pi*q)**1.8)*amp
 idx=(np.arange(m)+round(at*SR))%N
 fx[idx,0]+=y*np.sqrt((1-pan)/2);fx[idx,1]+=y*np.sqrt((1+pan)/2)
def when(id,f):a,d=beats[id];return a+d*f
for id,frac,d,amp,pan,rise in [('nucleus',.03,.5,.052,-.1,False),('approach',.34,.9,.066,.2,True),('approach',.77,.6,.046,-.2,True),('ion',.43,.85,.065,.2,True),('dust',.27,.95,.060,-.25,True),('return',.05,.64,.05,.2,False)]:
 sweep(when(id,frac),d,amp,pan,rise)
if variant=='short':sweep(D-.30,.60,.05,-.2,True)
else:
 sweep(when('bridge',.48),.8,.055,0,True);sweep(when('link',.40),.72,.052,.25,False)
 end=round(.65*SR);bed[-end:]*=np.linspace(1,0,end)[:,None];fx[-end:]*=np.linspace(1,0,end)[:,None]
mix=np.stack([voice,voice],axis=1)+bed+fx;gain=min(1.28,.89/max(.001,np.max(np.abs(mix))));mix*=gain
out=Path(sys.argv[2]);out.parent.mkdir(parents=True,exist_ok=True);wavfile.write(out,SR,np.int16(np.clip(mix,-1,1)*32767))
def db(x):return float(20*np.log10(np.sqrt(np.mean(x*x))+1e-12))
print(json.dumps({'variant':variant,'duration':D,'voiceRMS':db(voice*gain),'bedRMS':db(bed*gain),'peak':float(20*np.log10(np.max(np.abs(mix))))}))
