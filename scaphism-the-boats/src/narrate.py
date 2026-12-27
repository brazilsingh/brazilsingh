"""Synthesise the narration line by line; write voice.wav + timeline.json (single source of truth for timing)."""
import json,sys,os,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
M,OUT=sys.argv[1],sys.argv[2]; here=os.path.dirname(os.path.abspath(__file__))
k=Kokoro(f'{M}/kokoro-v1.0.onnx',f'{M}/voices-v1.0.bin')
voice=.62*k.get_voice_style('bm_lewis')+.38*k.get_voice_style('bm_george')
L=json.load(open(f'{here}/script.json')); t=0; pre={3:0,}; parts=[]
for l in L:
    a,sr=k.create(l['text'],voice=voice,speed=.80,lang='en-gb')
    nz=np.where(abs(a)>.008)[0]; a=a[max(nz[0]-600,0):nz[-1]+2400]
    l['start']=round(t+l['gap'],3); l['end']=round(l['start']+len(a)/sr,3); t=l['end']; parts.append((l['start'],a))
total=round(t+7.5,2)
sc={}
for l in L: sc.setdefault(l['scene'],[l['start']-l['gap']*.6,0])
s=[0]+[round(sc[i][0],3) for i in range(2,7)]+[total]
mix=np.zeros(int(total*sr))
for st,a in parts: i=int(st*sr); mix[i:i+len(a)]+=a
sf.write(f'{OUT}/voice_raw.wav',mix,sr)
json.dump({'total':total,'scenes':s,'lines':L},open(f'{here}/timeline.json','w'),indent=1)
for l in L: print(l['id'],l['start'],l['end'])
print(s,total)
