# -*- coding: utf-8 -*-
"""Make the 40 pages behind the tags on the home page (七大业务 · 专项推进分类), in Chinese and English.
Content lives in i18n/business/*.txt, one file per business. Both languages sit on the same line:  中文 || English
Lines in a page:  @key …      settings (title, h1, kind, img, tag, lead, action, topic, fact, link)
                  ## …        section          - a :: b     bullet
                  1. a :: b   numbered step    | a :: b     table row (first row is the header)
                  = big :: x  key figure       ^ name || name || url   source
Anything else is a paragraph.  Lines between @area and the first page are added to the end of every page in that business.  build.py runs this and links the tags."""
import glob,os,re,sys
from html import escape as E
HERE=os.path.dirname(os.path.abspath(__file__))
B='https://aispacehub.ai/'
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
    o=[];i=0;L=pg['body']+pg['area']['body'];n=len(L);opened=False
    while i<n:
        k=L[i][0];j=i
        while j<n and L[j][0]==k: j+=1
        rows=[[E(c) for c in x[1][g]] for x in L[i:j]]
        if k=='#':
            if opened: o.append('</section>')
            o.append(f'<section><h2>{rows[0][0]}</h2>');opened=True;i+=1;continue
        if k=='p': o+=[f'<p>{r[0]}</p>' for r in rows]
        elif k=='-': o.append('<ul class="li">'+''.join('<li>'+(f'<b>{r[0]}</b><span>{r[1]}</span>' if len(r)>1 else r[0])+'</li>' for r in rows)+'</ul>')
        elif k=='1': o.append('<ol class="st">'+''.join(f'<li><h3>{r[0]}</h3><p>{r[1]}</p></li>' for r in rows)+'</ol>')
        elif k=='=': o.append('<dl class="nu">'+''.join(f'<div><dt>{r[1]}</dt><dd>{r[0]}</dd></div>' for r in rows)+'</dl>')
        elif k=='|':
            h=rows[0];o.append(f'<table class="c{len(h)}"><thead><tr>'+''.join(f'<th scope="col">{c}</th>' for c in h)+'</tr></thead><tbody>'
                +''.join(f'<tr><th scope="row">{r[0]}</th>'+''.join(f'<td data-h="{h[m]}">{c}</td>' for m,c in enumerate(r) if m)+'</tr>' for r in rows[1:])+'</tbody></table>')
        i=j
    if opened: o.append('</section>')
    if pg['src']:
        o.append(f'<section class="src"><h2>{("数据来源","Sources")[g]}</h2><ul>'+''.join(f'<li><a href="{E(u)}" target="_blank" rel="noopener">{E(t[g])}</a></li>' for u,t in pg['src'])
            +f'</ul><p>{("数据按来源发布时的口径引用，做决定前请查看原文。","Figures follow each source’s own definitions. Read the original before you decide.")[g]}</p></section>')
    return '\n'.join(o)
def page(pg,g):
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
    return f'''<!DOCTYPE html>
<html lang="{('zh-CN','en')[g]}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(H)} · AI SPACEHUB</title><meta name="description" content="{d}"><link rel="canonical" href="{me}">{alt}<meta property="og:title" content="{E(H)}"><meta property="og:description" content="{d}"><meta property="og:url" content="{me}"><meta property="og:image" content="{B}{pg['img']}">
<link rel="stylesheet" href="{root}business/style.css"><link rel="icon" href="{root}favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="{root}a/logo.svg"></head><body>
<header><a href="{home}"><img src="{root}a/logo.svg" alt="">AI SPACEHUB</a><a href="{home}#business-{a['no']}">{('全部业务','All services')[g]}</a><a class="lang" href="{sw}" lang="{('en','zh-CN')[g]}" hreflang="{('en','zh-CN')[g]}">{('EN','中文')[g]}</a></header>
<div class="hero"><div><p class="tagl">{E(a['name'][g])}{('　','&ensp;')[g]}{E(pg['kind'][g])}</p><h1>{E(H).replace('数据中心与','<wbr>数据中心与')}</h1><p>{d}</p><a class="btn" href="#join">{E(act[g])}</a></div><img src="{root}{pg['img']}" alt=""></div>
<main><div>
{body(pg,g)}
{f'<p class="more">{more}</p>' if more else ''}
</div>
<aside id="join"><div class="f">{f'<dl>{dl}</dl>' if dl else ''}<h2>{E(act[g])}</h2><div data-signup="{E(topic)}" data-event="{a['slug']}-{pg['slug']}" data-kind="{kind}"></div></div></aside></main>
<nav class="sib" aria-label="{E(a['name'][g])}"><h2>{E(a['name'][g])}</h2><ul>{sib}</ul></nav>
<footer><a href="{home}">{('返回 AI SPACEHUB 官网','Back to AI SPACEHUB')[g]}</a></footer><script src="{root}signup.js"></script></body></html>
'''
def make():
    """write all pages; return {tag text on the home page: page address}"""
    links=[]
    for a in load():
        for pg in a['pages']:
            path=f'business/{a["slug"]}/{pg["slug"]}/'
            for g in(0,1):
                p=('','en/')[g]+path;os.makedirs(p,exist_ok=True)
                open(p+'index.html','w',encoding='utf-8').write(page(pg,g))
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
