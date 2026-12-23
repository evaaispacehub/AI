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
HERE=os.path.dirname(os.path.abspath(__file__))
B='https://aispacehub.ai/'
FONT='https://fonts.googleapis.com/css2?family=Barlow:wght@300;400;500;600&family=Inter:wght@400;500;600&family=Noto+Sans+SC:wght@300;400;500;600&display=swap'
# photos of our own events shown on every page of a business; captions come from the home page
PICS=dict(enterprise='e62-2 e49-1 e44-2',**{'global':'e40-1 e45-2 e06-2'},compute='e35-2 e51-2 e40-1',education='e02-5 e44-2 e03-2',capital='e33-2 e03-2 e05-2',content='e10-3 e48-1 e47-1',platform='e19-3 e44-2 e35-2')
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
    for row in re.split(r'<div class="yr">',s)[1:]:
        t=lambda x:' '.join(re.sub('<[^>]+>',' ',x).split())
        m=re.search(r'<h3>(.*?)</h3>',row,re.S);ph=re.search(r'data-ph="([^"]+)"',row);d=re.match(r'(.*?)<small>(.*?)</small>',row,re.S)
        if m and ph and d:
            for x in ph[1].split(): o[x]=(t(d[1]),t(d[2]),t(m[1]))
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
def body(pg,g):
    """g = 0 Chinese, 1 English"""
    o=[];L=pg['body']+pg['area']['body'];secs=[]
    for k,c in L:
        if k=='#': secs.append((E(c[g][0]),[]))
        else: secs[-1][1].append((k,[E(x) for x in c[g]]))
    for title,items in secs:
        kinds={k for k,_ in items};cls='fig' if '=' in kinds else 'tint side' if '1' in kinds else 'side'
        o.append(f'<section class="{cls}"><h2>{title}</h2><div>');i=0
        while i<len(items):
            k=items[i][0];j=i
            while j<len(items) and items[j][0]==k: j+=1
            rows=[r for _,r in items[i:j]];i=j
            if k=='p': o+=[f'<p>{r[0]}</p>' for r in rows]
            elif k=='-': o.append('<ul class="li">'+''.join('<li>'+(f'<b>{r[0]}</b><span>{r[1]}</span>' if len(r)>1 else r[0])+'</li>' for r in rows)+'</ul>')
            elif k=='1': o.append('<ol class="st">'+''.join(f'<li><h3>{r[0]}</h3><p>{r[1]}</p></li>' for r in rows)+'</ol>')
            elif k=='=':
                w=' class="w"' if max(len(r[0]) for r in rows)>(7,9)[g] else ''
                o.append('<dl class="nu">'+''.join(f'<div><dt>{r[1]}</dt><dd{w}>{r[0]}</dd></div>' for r in rows)+'</dl>')
            elif k=='|':
                h=rows[0];o.append(f'<table class="c{len(h)}"><thead><tr>'+''.join(f'<th scope="col">{c}</th>' for c in h)+'</tr></thead><tbody>'
                    +''.join(f'<tr><th scope="row">{r[0]}</th>'+''.join(f'<td data-h="{h[m]}">{c}</td>' for m,c in enumerate(r) if m)+'</tr>' for r in rows[1:])+'</tbody></table>')
        o.append('</div></section>')
    if pg['src']:
        o.append(f'<section class="src"><h2>{("数据来源","Sources")[g]}</h2><div><ul>'+''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(t[g])}</a></li>' for u,t in pg['src'])
            +f'</ul><p>{("数据按来源发布时的口径引用，做决定前请查看原文。","Figures follow each source’s own definitions. Read the original before you decide.")[g]}</p></div></section>')
    return '\n'.join(o)
def page(pg,g,F,C,EN):
    a=pg['area'];path=f'business/{a["slug"]}/{pg["slug"]}/';root='../../../'+('../' if g else '');home='../../../'      # home = the same language's home page
    T=pg['title'][g];H=pg.get('h1',pg['title'])[g]
    if H==T and pg.get('tag') and g==0: H=T
    act=pg.get('action',('咨询','Enquire'))
    kind={'预登记':'预登记','我要报名':'报名'}.get(act[0],'咨询')
    full=f'{pg["title"][0]}（{a["name"][0]}）',f'{pg["title"][1]} ({a["name"][1]})'
    topic=pg['topic'][g] if 'topic' in pg else (('预登记：','Pre-registration: ') if kind=='预登记' else ('咨询：','Enquiry: '))[g]+full[g]
    zh,en=B+path,B+'en/'+path;me=(zh,en)[g]
    alt=''.join(f'<link rel="alternate" hreflang="{l}" href="{u}">' for l,u in(('zh-CN',zh),('en',en),('x-default',zh)))
    sw=('../../../en/'+path,'../../../../'+path)[g]
    has=lambda u: not u.startswith('tokyo/')
    ln=lambda u:(home+u if has(u) else root+u+('#zh','#en')[g])
    more=''.join(f'<a href="{ln(u)}">{E(t[g])} <i aria-hidden="true">→</i></a>' for u,t in pg['links'])
    sib=''.join(f'<li><a href="../{q["slug"]}/"'+(' aria-current="page"' if q is pg else '')+f'>{E(q["title"][g])}</a></li>' for q in a['pages'])
    dl=''.join(f'<div><dt>{E(f[g][0])}</dt><dd>{E(f[g][1])}</dd></div>' for f in pg['facts'])
    d=E(pg['lead'][g])
    n=len(H);size=('' if n<=9 else 'm' if n<=13 else 'l') if g==0 else ('' if n<=17 else 'm' if n<=26 else 'l')
    f=F[pg['slug']];q=E(json.dumps([x[g] for x in f['q']],ensure_ascii=False,separators=(',',':')))
    tr=lambda t:t if g==0 or not re.search('[\u4e00-\u9fff]',t) else EN[t]
    role=lambda t:(t if g==0 else EN[t] if t in EN else EN['2026 · '+t.split(' · ')[-1]]).split(' · ')[-1]
    pics=[x for x in PICS[a['slug']].split() if f'p/{x}.jpg'!=pg['img']][:2]
    figs=''.join(f'<figure><img src="{root}p/{x}.jpg" alt="" loading="lazy"><figcaption>{E(tr(C[x][2]))}<br>{C[x][1][:4]}.{C[x][0]} · {E(role(C[x][1]))}</figcaption></figure>' for x in pics)
    h1=E(H).replace('数据中心与','<wbr>数据中心与').replace('的 AI 方案','<wbr>的 AI 方案').replace('原生能力进化营','原生能力<wbr>进化营')
    return f'''<!DOCTYPE html>
<html lang="{('zh-CN','en')[g]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(H)} · AI SPACEHUB</title><meta name="description" content="{d}"><link rel="canonical" href="{me}">{alt}<meta property="og:title" content="{E(H)}"><meta property="og:description" content="{d}"><meta property="og:url" content="{me}"><meta property="og:image" content="{B}{pg['img']}">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="{E(FONT)}"><link rel="stylesheet" href="{root}business/style.css"><link rel="icon" href="{root}favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="{root}a/logo.svg"></head><body class="{a['slug']}">
<header class="top"><a class="logo" href="{home}"><img src="{root}a/logo.svg" alt="">AI SPACEHUB</a><a class="all" href="{home}#business-{a['no']}">{('全部业务','All services')[g]}</a><a class="lang" href="{sw}" lang="{('en','zh-CN')[g]}" hreflang="{('en','zh-CN')[g]}">{('EN','中文')[g]}</a><a class="cta" href="#join">{E(act[g])}</a></header>
<div class="hero{' full' if not dl and any(k=='=' for k,_ in pg['body'][:2]) else ''}"><p class="meta"><span>{E(a['name'][g])}</span><span>{E(pg['kind'][g])}</span></p><h1{f' class="{size}"' if size else ''}>{h1}</h1>
<div class="sp"><div><p>{d}</p><a class="go1" href="#join">{E(act[g])}</a></div><figure><img src="{root}{pg['img']}" alt=""></figure></div></div>
{f'<dl class="facts">{dl}</dl>' if dl else ''}
<main>
{body(pg,g)}
</main>
{f'<p class="links">{more}</p>' if more else ''}
<div class="pics">{figs}</div>
<section class="join" id="join"><div><h2>{E(act[g])}</h2><p class="for">{E(T)}</p></div><div><div data-signup="{E(topic)}" data-event="{a['slug']}-{pg['slug']}" data-kind="{kind}" data-who="{E(f['who'][g])}" data-long="{E(f['long'][g])}" data-fields="{q}"></div></div></section>
<nav class="next" aria-label="{E(a['name'][g])}"><h2>{E(a['name'][g])}</h2><ul>{sib}</ul></nav>
<footer><a href="{home}">{('返回 AI SPACEHUB 官网','Back to AI SPACEHUB')[g]}</a><a href="mailto:service@aispacehub.ai">service@aispacehub.ai</a></footer><script src="{root}signup.js"></script></body></html>
'''
def make():
    """write all pages; return {tag text on the home page: page address}"""
    links=[];F=forms();C=captions();EN=json.load(open(HERE+'/en.json',encoding='utf-8'))['text']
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
        i=s.index(f'<h3>{name}</h3>');j=s.index('<div class="subs">',i);k=s.index('</div>',j);seg=s[j:k]
        new,c=re.subn(r'<(span|a) class="tg"(?: href="[^"]*")?>'+re.escape(tag)+r'</\1>',lambda m:f'<a class="tg" href="{path}">{tag}</a>',seg)
        if c!=1: sys.exit(f'business: tag not found on the home page: {name} / {tag}')
        s=s[:j]+new+s[k:];n+=1
    return s
