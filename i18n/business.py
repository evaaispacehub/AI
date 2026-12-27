# -*- coding: utf-8 -*-
"""Make the 40 pages behind the tags on the home page (七大业务 · 专项推进分类), in Chinese and English.
Content lives in i18n/business/*.txt, one file per business. Both languages sit on the same line:  中文 || English
Lines in a page:  @key …      settings (title, h1, kind, img, tag, lead, action, topic, fact, link)
                  ## …        section          - a :: b     bullet
                  1. a :: b   numbered step    | a :: b     table row (first row is the header)
                  = big :: x  key figure       ^ name || name || url   source
The questions in each page's form are in i18n/business/forms.cfg.
Anything else is a paragraph.  Lines between @area and the first page are added to the end of every page in that business.  build.py runs this and links the tags."""
import glob,json,os,re,sys
from html import escape as E
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import business_look as look
B='https://aispacehub.ai/'
FONT='https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@300;400;500;700;900&family=Noto+Serif+SC:wght@500;700;900&family=Source+Serif+4:opsz,wght@8..60,500;8..60,600;8..60,700&family=Inter:wght@400;500;600;800&display=swap'
def forms():
    """{page: (label of the who box, questions, label of the message box)}, each as (中文, English)"""
    o={};cur=[]
    for n,l in enumerate(open(HERE+'/business/forms.cfg',encoding='utf-8'),1):
        l=l.strip();w=f'forms.cfg:{n}'
        if not l or l[0]=='#': continue
        if l[0]=='[':
            cur=[x.strip() for x in l[1:-1].split(',')]
            for x in cur: o[x]=dict(who=None,q=[],long=None)
            continue
        t,v=l.split(' ',1);z,e=bi(v,w);must=t.endswith('*');t=t.rstrip('*')
        if t in('who','long'):
            for x in cur: o[x][t]=(z,e)
            continue
        q=[]
        for y in(z,e):
            a,_,b=y.partition(' :: ');q.append(dict(t=t,l=a,**({'o':b.split(' / ')} if b else {}),**({'r':1} if must else {})))
        if len(q[0].get('o',[]))!=len(q[1].get('o',[])): sys.exit(f'business: the two languages have different options: {w}')
        for x in cur: o[x]['q'].append(q)
    return o
def captions():
    """{photo: (date and role, event)} from the event list on the home page"""
    s=open('index.html',encoding='utf-8').read();o={}
    t=lambda x:' '.join(re.sub('<[^>]+>',' ',x).split())
    for row in s.split('<li class="past"')[1:]:
        ph=re.search(r'data-photos="([^"]+)"',row);d=re.search(r'<time datetime="(\d+)-([\d-]+)">.*?</time><span>(.*?)</span>',row);m=re.search(r'<h4>(.*?)</h4>',row,re.S)
        for x in ph[1].split(): o[x]=(d[2].replace('-','.'),f'{d[1]} · {t(d[3])}',t(m[1]))
    return o
def bi(s,where):
    p=[x.strip() for x in s.split(' || ')]
    if len(p)!=2: sys.exit(f'business: need 中文 || English: {where}: {s[:80]}')
    return p
def load():
    areas=[]
    for f in sorted(glob.glob(HERE+'/business/*.txt')):
        area=None;pg=None
        for n,l in enumerate(open(f,encoding='utf-8'),1):
            l=l.strip();w=f'{os.path.basename(f)}:{n}'
            if not l: continue
            if l.startswith('@area '):
                a,z,e=l[6:].split(' || ');area=dict(slug=a,name=(z,e),pages=[],no=len(areas),body=[]);areas.append(area);pg=None;continue
            if l.startswith('=== '):
                pg=dict(slug=l[4:],facts=[],links=[],src=[],body=[],area=area);area['pages'].append(pg);continue
            if l[0]=='@':
                k,v=l[1:].split(' ',1)
                if k in('img','tag'): pg[k]=v
                elif k=='fact': a,b,c,d=v.split(' || ');pg['facts'].append(((a,b),(c,d)))
                elif k=='link': u,z,e=v.split(' || ');pg['links'].append((u,(z,e)))
                else: pg[k]=bi(v,w)
            elif l[0]=='^': z,e,u=l[2:].split(' || ');pg['src'].append((u,(z,e)))
            else:
                m=re.match(r'(##|-|\||=|\d+\.) (.*)',l)
                to=(pg or area)['body'];to.append((m[1][:1] if m and not m[1][0].isdigit() else '1' if m else 'p',[x.split(' :: ') for x in bi(m[2] if m else l,w)]))
                z,e=to[-1][1]
                if len(z)!=len(e): sys.exit(f'business: the two languages have different columns: {w}')
    return areas
def page(pg,g,F,C,EN):
    a=pg['area'];path=f'business/{a["slug"]}/{pg["slug"]}/';root='../../../'+('../' if g else '');home='../../../'      # home = the same language's home page
    T=pg['title'][g];H=pg.get('h1',pg['title'])[g];act=pg.get('action',('咨询','Enquire'))
    kind={'预登记':'预登记','我要报名':'报名'}.get(act[0],'咨询')
    full=f'{pg["title"][0]}（{a["name"][0]}）',f'{pg["title"][1]} ({a["name"][1]})'
    topic=pg['topic'][g] if 'topic' in pg else (('预登记：','Pre-registration: ') if kind=='预登记' else ('咨询：','Enquiry: '))[g]+full[g]
    zh,en=B+path,B+'en/'+path;me=(zh,en)[g]
    alt=''.join(f'<link rel="alternate" hreflang="{l}" href="{u}">' for l,u in(('zh-CN',zh),('en',en),('x-default',zh)))
    sw=('../../../en/'+path,'../../../../'+path)[g]
    ln=lambda u:(home+u if not u.startswith('tokyo/') else root+u+('#zh','#en')[g])
    more=''.join(f'<a href="{ln(u)}">{E(t[g])}</a>' for u,t in pg['links'])
    sib=''.join(f'<li><a href="../{q["slug"]}/">{E(q["title"][g])}</a></li>' for q in a['pages'] if q is not pg)
    tr=lambda t:t if g==0 or not re.search('[\u4e00-\u9fff]',t) else EN[t]
    cap=lambda f,_:f'{tr(C[f][2]).split("｜")[0]}{("，",", ")[g]}{C[f][1][:4]}.{C[f][0]}'
    th=look.PAGE_THEME.get(pg['slug'],look.THEME[a['slug']]);p=look.Page(pg,g,root,cap,th);O=dict(look.LAY[pg['slug']][0])
    if th=='net':O.update(network(C,tr))
    d=E(pg['lead'][g]);n=len(H);size=('' if n<=8 else 'm' if n<=13 else 'l') if g==0 else ('' if n<=14 else 'm' if n<=26 else 'l')
    f=F[pg['slug']];q=E(json.dumps([x[g] for x in f['q']],ensure_ascii=False,separators=(',',':')))
    h1=E(H)
    for x in('的 AI 方案','数据中心','算力市场','智能算力市场','进化营','全球渠道网络','全球出海中枢','视频大师课','挑战大赛','100 人计划','零售行业白皮书','AI 慈善白皮书','投资逻辑大赛','生态大会','生态对接','合规落地','量化试验室','伙伴网络','资源库','创造营'):h1=h1.replace(x,f'<b>{x}</b>',1) if h1.count('<b>')==0 else h1
    if g==0 and h1.find('<b>')>0:h1='<span>'+h1.replace(' · <b>','<b>').replace(' <b>','&nbsp;<b>').replace('<b>','</span><b>',1)
    src=pg['src'] and f'<section class="src"><div class="w"><h2>{("数据来源","Sources")[g]}</h2><div><ul>'+''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(t[g])}</a></li>' for u,t in pg['src'])+f'</ul><p>{("数据按来源发布时的口径引用，做决定前请查看原文。","Figures follow each source’s own definitions. Read the original before you decide.")[g]}</p></div></div></section>' or ''
    wa=('提交以后，可以直接加入 WhatsApp 群，第一时间收到消息。','After you send it, you can join our WhatsApp group for the latest news.')[g]
    return f'''<!DOCTYPE html>
<html lang="{('zh-CN','en')[g]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(H)} · AI SPACEHUB</title><meta name="description" content="{d}"><link rel="canonical" href="{me}">{alt}<meta property="og:title" content="{E(H)}"><meta property="og:description" content="{d}"><meta property="og:url" content="{me}"><meta property="og:image" content="{B}{pg['img']}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="{E(FONT)}"><link rel="stylesheet" href="{root}business/style.css"><link rel="icon" href="{root}favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="{root}a/logo.svg"></head><body class="{th} {a['slug']} {pg['slug']}">
<header class="top"><a class="logo" href="{home}"><img src="{root}a/logo.svg" alt="">AI SPACEHUB</a><a class="all" href="{home}#business-{a['no']}">{E(a['name'][g])}</a><a class="lang" href="{sw}" lang="{('en','zh-CN')[g]}" hreflang="{('en','zh-CN')[g]}">{('EN','中文')[g]}</a><a class="cta" href="#join">{E(act[g])}</a></header>
<main>
{look.opening(p,h1,size,d,act[g],O)}
{look.body(p)}
{src}
</main>
<section class="join" id="join"><div class="w"><div><h2>{E(act[g])}</h2><p class="for">{E(T)}</p><p class="wa">{wa}</p></div><div data-signup="{E(topic)}" data-event="{a['slug']}-{pg['slug']}" data-kind="{kind}" data-who="{E(f['who'][g])}" data-long="{E(f['long'][g])}" data-fields="{q}"></div></div></section>
<nav class="next" aria-label="{E(a['name'][g])}"><div class="w"><h2>{E(a['name'][g])}</h2>{f'<p>{more}</p>' if more else ''}<ul>{sib}</ul></div></nav>
<footer><div class="w"><a href="{home}">{('返回 AI SPACEHUB 官网','Back to AI SPACEHUB')[g]}</a><a href="mailto:service@aispacehub.ai">service@aispacehub.ai</a></div></footer><script src="{root}signup.js"></script>{f'<script src="{root}business/network.js"></script>' if th=='net' else ''}</body></html>
'''
def network(C,tr):
    """events for the network pages: role, date and name of every photo in network.cfg, and events by role"""
    G=lambda r:0 if re.search('^主办|社群聚会',r) else 1 if '联合' in r else 2 if re.search('伙伴|支持|战略|福利',r) else 3 if re.search('嘉宾|主持|分享',r) else 4
    last=lambda f:C[f][1].split(' · ')[-1].strip()
    ids=[l for l in open(HERE+'/business/network.cfg',encoding='utf-8') if l[0]!='#'][0].split();cnt=[0]*5
    for f in {f.split('-')[0]:f for f in C}.values():cnt[G(last(f))]+=1
    return dict(cnt=cnt,ev=[[G(last(f)),C[f][0],tr(C[f][2]).split('｜')[0]] for f in ids])
def make():
    """write all pages; return {tag text on the home page: page address}"""
    links=[];F=forms();C=captions();EN=json.load(open(HERE+'/en.json',encoding='utf-8'))['text']
    look.ANCH.update(json.load(open('business/img/anchors.json')))
    for a in load():
        for pg in a['pages']:
            path=f'business/{a["slug"]}/{pg["slug"]}/'
            for g in(0,1):
                p=('','en/')[g]+path;os.makedirs(p,exist_ok=True)
                open(p+'index.html','w',encoding='utf-8').write(page(pg,g,F,C,EN))
            links.append((a['name'][0],pg.get('tag',pg['title'][0]),path))
    return links
def link(s,links):
    """turn the tags of the seven businesses on the home page into links"""
    n=0
    for name,tag,path in links:
        i=s.index(f'<h3>{name}</h3>');j=s.index('<ul class="work-topics">',i);k=s.index('</ul>',j);seg=s[j:k]
        new,c=re.subn(r'<li>(?:<a href="[^"]*">)?'+re.escape(tag)+r'(?:</a>)?</li>',lambda m:f'<li><a href="{path}">{tag}</a></li>',seg)
        if c!=1: sys.exit(f'business: tag not found on the home page: {name} / {tag}')
        s=s[:j]+new+s[k:];n+=1
    return s
