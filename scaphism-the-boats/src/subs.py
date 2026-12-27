"""timeline.json -> English .srt (sentence-level cues, max two lines)"""
import json,re,os,textwrap
h=os.path.dirname(os.path.abspath(__file__)); f=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s//60%60,s%60,round(s%1*1000)%1000); n=1; out=[]
for l in json.load(open(h+'/timeline.json'))['lines']:
    parts=[]
    for s in re.split(r'(?<=[.])\s+',l['text']):
        if parts and len(parts[-1]+s)<75: parts[-1]+=' '+s
        elif len(s)>84: i=min((m.start()+1 for m in re.finditer(r'[,:]',s)),key=lambda i:abs(i-len(s)/2)); parts+=[s[:i],s[i:].strip()]
        else: parts.append(s)
    tot=sum(map(len,parts)); t=l['start']
    for p in parts: d=(l['end']-l['start'])*len(p)/tot; out.append(f"{n}\n{f(t)} --> {f(t+d-.04)}\n"+'\n'.join(textwrap.wrap(p,44))+'\n'); t+=d; n+=1
open(h+'/../the-boats.en.srt','w').write('\n'.join(out))
