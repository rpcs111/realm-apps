
import json,os,re,subprocess,hashlib,io,sys,html as H
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
D='/home/box/agent-data/agents/c703aef3-5ab2-4e9c-bcf6-3f5357dc3751/downloads/'
W='/workspace/tf50/v2/work/'
os.makedirs(W,exist_ok=True)
sel=json.load(open('/workspace/tf50/v2/data/sel.json'))
def one(a):
    n,p=a
    src=D+p['name']
    if not os.path.exists(src): return None
    d=W+'j%03d/'%n; os.makedirs(d,exist_ok=True)
    try:
        subprocess.run(['pdftohtml','-c','-s','-noframes','-zoom','1.5','-fmt','png','-q',src,d+'h'],timeout=90,check=False)
        subprocess.run(['pdftohtml','-xml','-i','-zoom','1.5','-q',src,d+'x'],timeout=90,check=False)
        h=open(d+'h.html',encoding='utf-8',errors='ignore').read()
        x=open(d+'x.xml',encoding='utf-8',errors='ignore').read()
    except Exception as e: return None
    fonts={m.group(1):(float(m.group(2)),m.group(3),m.group(4)) for m in re.finditer(r'<fontspec id="(\d+)" size="([\d.]+)" family="([^"]*)" color="([^"]*)"',x)}
    pages=[]
    for pm in re.finditer(r'<page number="(\d+)"[^>]*height="(\d+)" width="(\d+)">(.*?)</page>',x,re.S):
        num,ph,pw,body=int(pm.group(1)),int(pm.group(2)),int(pm.group(3)),pm.group(4)
        bgf=d+'h%03d.png'%num
        if not os.path.exists(bgf): continue
        im=Image.open(bgf).convert('RGB')
        land=pw>ph
        tw=1100 if land else 760
        if im.width>tw: im=im.resize((tw,round(im.height*tw/im.width)),Image.LANCZOS)
        b=io.BytesIO(); im.save(b,'JPEG',quality=70 if land else 62,optimize=True)
        jb=b.getvalue(); hsh=hashlib.md5(jb).hexdigest()[:16]
        open('/workspace/tf50/v2/work/img_'+hsh+'.jpg','wb').write(jb)
        ts=[]
        for t in re.finditer(r'<text top="(-?\d+)" left="(-?\d+)" width="(\d+)" height="(\d+)" font="(\d+)">(.*?)</text>',body,re.S):
            fs=fonts.get(t.group(5),(12,'',"#000"))
            if fs[0]<5: continue
            raw=t.group(6); bold='<b>' in raw; ital='<i>' in raw
            txt=H.unescape(re.sub(r'<[^>]+>','',raw))
            if not txt.strip(): continue
            ts.append([int(t.group(1)),int(t.group(2)),int(t.group(3)),int(t.group(4)),fs[0],fs[2],1 if bold else 0,txt])
        pages.append(dict(n=num,w=pw,h=ph,img=hsh,t=ts,land=land))
    if not pages: return None
    plan=[q for q in pages if q['land']]
    if not plan:
        # plan = page with least text among pages with large image? use last page
        plan=[pages[-1]] if len(pages[-1]['t'])<40 else []
    rest=[q for q in pages if q not in plan]
    return dict(n=n,pages=plan+rest,planCount=len(plan))
if __name__=='__main__':
    with ProcessPoolExecutor(8) as ex: out=list(ex.map(one,list(enumerate(sel))))
    jobs=[]
    for p,o in zip(sel,out):
        if not o: continue
        nm=re.sub(r'\.pdf$','',p['name'])
        m=re.search(r'(\d{1,2})[.\-](\d{1,2})[.\-](\d{4})',nm)
        date='%02d.%02d.%s'%(int(m.group(1)),int(m.group(2)),m.group(3)) if m else ''
        addr=re.sub(r'\s*\d{1,2}[.\-]\d{1,2}[.\-]\d{4}.*$','',nm)
        jobs.append(dict(co=p['co'],title=addr,date=date,file=p['name'],fileId=p['id'],pages=o['pages'],planCount=o['planCount']))
    json.dump(jobs,open('/workspace/tf50/v2/data/jobs_full.json','w'))
    imgs=set(q['img'] for j in jobs for q in j['pages'])
    sz=sum(os.path.getsize('/workspace/tf50/v2/work/img_'+i+'.jpg') for i in imgs)
    print(len(jobs),'jobs',len(imgs),'unique imgs',round(sz/1e6,1),'MB', 'noplan',sum(1 for j in jobs if j['planCount']==0))
