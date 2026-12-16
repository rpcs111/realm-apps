
CL=chr(60)+'/script>'
import json,base64,io,os,re,subprocess
from PIL import Image
V='/workspace/tf50/v2/'
t=open(V+'cs-redo.template.html').read().replace('<\\/script>',CL)
open(V+'cs-redo.template.html','w').write(t)
lib=open(V+'lib/jspdf.umd.min.js').read().replace(CL[:-1],chr(60)+chr(92)+'/script')
jobs=json.load(open(V+'data/jobs_full.json'))
# fonts subset
fonts={}
for k,f in (('r','NotoSans-Regular'),('b','NotoSans-Bold')):
    out='/tmp/%s.sub.ttf'%f
    subprocess.run(['pyftsubset','/workspace/certs_redo_1210_five/fonts/%s.ttf'%f,'--unicodes=U+0020-007E,U+00A0-00FF,U+2013-2026,U+2122,U+2022,U+FB01,U+FB02','--output-file='+out],check=True)
    fonts[k]=base64.b64encode(open(out,'rb').read()).decode()
imgs={}
plan_ids=set(p['img'] for j in jobs for p in j['pages'][:j['planCount']])
for j in jobs:
    for p in j['pages']:
        h=p['img']
        if h in imgs: continue
        im=Image.open(V+'work/img_'+h+'.jpg')
        if h not in plan_ids and im.width>600: im=im.resize((600,round(im.height*600/im.width)),Image.LANCZOS)
        b=io.BytesIO(); im.save(b,'JPEG',quality=62 if h in plan_ids else 45,optimize=True,progressive=True)
        imgs[h]=base64.b64encode(b.getvalue()).decode()
def build(sel,path):
    used=set(p['img'] for j in sel for p in j['pages'])
    src=dict(jobs=sel,imgs={k:imgs[k] for k in used},font=fonts)
    s=json.dumps(src,separators=(',',':')).replace(chr(60)+'/',chr(60)+chr(92)+'/')
    out=t.replace('<script>/*__JSPDF__*/'+CL+'','<script>'+lib+''+CL+'<script>window.CS_REDO_SOURCE='+s+';'+CL+'')
    open(path,'w').write(out); return os.path.getsize(path)
os.makedirs(V+'build_single',exist_ok=True)
print('all',round(build(jobs,V+'Cert Studio Redo - all jobs.html')/1e6,1),'MB')
print('jobs',len(jobs))
