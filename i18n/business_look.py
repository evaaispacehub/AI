# -*- coding: utf-8 -*-
"""How the 40 business pages look.  business.py reads the texts, this file decides which picture tells each section.
LAY at the bottom lists, for every page, its opening and its sections in order:  (section number, block, options).
Seven businesses, eight looks (theme names in THEME); blocks share one HTML, business/style.css gives each theme its own drawing."""
import json,re
from html import escape as E
THEME=dict(enterprise='navy',**{'global':'glass'},compute='conc',education='gold',capital='red',content='col',platform='flow')
PAGE_THEME={'partnerships':'net','ecosystem-conference':'net'}
PIC=dict(navy='navy',glass='red',conc='conc',gold='gold',red='red',col='red',net='red',flow='multi')   # palette of the small scenes
class Sec:
    def __init__(s,title,rows,g):s.t=E(title[g]);s.rows=[(k,[E(x) for x in c[g]]) for k,c in rows]
    def of(s,k):return [r for q,r in s.rows if q==k]
    def intro(s):
        o=[]
        for k,r in s.rows:
            if k!='p':break
            o.append(r[0])
        return o
    def note(s):
        ks=[k for k,_ in s.rows];i=next((i for i,k in enumerate(ks) if k!='p'),None)
        return [] if i is None else [r[0] for k,r in s.rows[i:] if k=='p']
class Page:
    def __init__(s,pg,g,root,cap,theme):s.pg,s.g,s.root,s.cap,s.th=pg,g,root,cap,theme
    def pic(s,n,alt='',cls=''):return f'<img src="{s.root}business/img/{PIC[s.th]}-{n}.webp" width="540" height="540" alt="{alt}" loading="lazy"{f" class={chr(34)}{cls}{chr(34)}" if cls else ""}>'
    def photo(s,f):return f'<figure class="shot"><img src="{s.root}p/{f}.jpg" alt="" loading="lazy"><figcaption>{E(s.cap(f,s.g))}</figcaption></figure>'
    def L(s,zh,en):return (zh,en)[s.g]
def P(l,c=''):return ''.join(f'<p{f" class={chr(34)}{c}{chr(34)}" if c else ""}>{x}</p>' for x in l)
def wrap(cls,sec,inner,note=True):
    return f'<section class="{cls}"><div class="w"><div class="hh"><h2>{sec.t}</h2>{P(sec.intro(),"in")}</div>{inner}{P(sec.note(),"nt") if note else ""}</div></section>'
def items(sec):
    """bullets, steps or table rows as (name, [(label, text)…])"""
    t=sec.of('|')
    if t:h=t[0];return [(r[0],list(zip(h[1:],r[1:]))) for r in t[1:]]
    return [(r[0],[('',x) for x in r[1:]]) for r in sec.of('1') or sec.of('-')]
def cells(v,lab=True):return ''.join(f'<p>{f"<small>{a}</small>" if a and lab else ""}{b}</p>' for a,b in v)
# ---- blocks
def relay(p,s,pics,cls='',**k):
    li=''.join(f'<li>{p.pic(q)}<div class="rt"><h3>{n}</h3><div class="rl">{cells(v)}</div></div></li>' for q,(n,v) in zip(pics,items(s)))
    return wrap('relay '+cls,s,f'<ol>{li}</ol>')
def cards(p,s,pics=(),cls='',lab=True,**k):
    it=items(s);li=''
    for i,(n,v) in enumerate(it):
        m=re.match(r'\d+\. (.*)',n);li+=f'<li>{p.pic(pics[i]) if i<len(pics) else ""}<div><h3>{m[1] if m else n}</h3>{cells(v,lab)}</div></li>'
    return wrap(f'cards n{len(it)} {cls}',s,f'<ul>{li}</ul>')
def plates(p,s,pics,hot=0,cls='',**k):
    it=items(s);li=''.join(f'<li{" class=hot" if i==hot else ""}>{p.pic(pics[i])}<h3>{n}</h3>{cells(v[:1],len(v)>1 and k.get("lab",False))}{"".join(f"<p class=so>{b}</p>" for a,b in v[1:])}</li>' for i,(n,v) in enumerate(it))
    return wrap(f'plates n{len(it)} {cls}',s,f'<ul>{li}</ul>')
def checks(p,s,cls='',pic=None,photo=None,**k):
    li=''.join(f'<li><b>{n}</b>{"".join(f"<span>{b}</span>" for a,b in v)}</li>' for n,v in items(s))
    side=p.pic(pic) if pic else p.photo(photo) if photo else ''
    return wrap(f'checks {"sd" if side else ""} {cls}',s,f'<div class="cb">{side}<ul>{li}</ul></div>')
def steps(p,s,pics=(),cls='',**k):
    it=items(s);n=len(it);li=''
    for i,(a,v) in enumerate(it):
        art=stair(i,n) if p.th=='navy' else p.pic(pics[i]) if pics else '<i></i>'
        li+=f'<li><div><h3>{a}</h3>{cells(v)}</div>{art}</li>' if p.th=='navy' else f'<li>{art}<div><h3>{a}</h3>{cells(v)}</div></li>'
    extra=silk(n) if p.th=='glass' else ''
    return wrap(f'steps n{n} {cls}',s,f'<div class="sb">{extra}<ol>{li}</ol></div>')
def stair(i,n):
    h=64+i*(190//n)
    return f'<svg class="stair" viewBox="0 0 280 {h+34}" preserveAspectRatio="none" style="height:{h+34}px" aria-hidden="true"><path d="M0 34L34 0H280V34z" fill="{"#ecd19a" if i==n-1 else "#f6f3ea"}"/><path d="M0 34H280V{h+34}H0z" fill="url(#stf)"/><path d="M0 39H280" stroke="#d8b778" stroke-width="5"/></svg>'
def silk(n):
    W=1200;o=[];u=[]
    from math import sin,pi
    for i in range(121):
        x=i*W/120;y=110+46*sin(x/W*pi*n+pi/2);w=17+9*sin(x/W*pi*n*1.5+1);o.append((x,y-w));u.append((x,y+w))
    d='M'+'L'.join(f'{x:.0f} {y:.1f}' for x,y in o)+'L'+'L'.join(f'{x:.0f} {y:.1f}' for x,y in reversed(u))+'z'
    hi='M'+'L'.join(f'{x:.0f} {(y+(b-y)*(.3+.3*sin(x/90))):.1f}' for (x,y),(_,b) in zip(o,u))
    st=''.join(f'<stop offset="{i/12:.3f}" stop-color="{("#c1121b","#e5434a","#8f0c13","#d21d26")[i%4]}"/>' for i in range(13))
    return f'<svg class="silk" viewBox="0 0 {W} 220" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="slk{n}">{st}</linearGradient></defs><path d="{d}" fill="url(#slk{n})"/><path d="{hi}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3"/></svg>'
def prose(p,s,photo=None,pic=None,cls='',**k):
    fig=p.photo(photo) if photo else p.pic(pic) if pic else '';b=''.join(f'<li><b>{n}</b>{"".join(f"<span>{x}</span>" for a,x in v)}</li>' for n,v in items(s))
    return f'<section class="prose {"wf" if fig else ""} {cls}"><div class="w">{fig}<div><h2>{s.t}</h2>{P(s.intro())}{f"<ul>{b}</ul>" if b else ""}{P(s.note())}</div></div></section>'
def ledger(p,s,cls='',**k):
    t=s.of('|');h=t[0]
    return wrap(f'ledger {cls}',s,f'<table class="c{len(h)}"><thead><tr>'+''.join(f'<th scope="col">{c}</th>' for c in h)+'</tr></thead><tbody>'+''.join(f'<tr><th scope="row">{r[0]}</th>'+''.join(f'<td data-h="{h[m]}">{c}</td>' for m,c in enumerate(r) if m)+'</tr>' for r in t[1:])+'</tbody></table>')
def two(p,a,b,cls='',pics=(),**k):
    def one(s,i):return f'<div>{p.pic(pics[i]) if pics else ""}<h2>{s.t}</h2>{P(s.intro())}<ol>'+''.join(f'<li><b>{n}</b>{"".join(f"<span>{x}</span>" for _,x in v)}</li>' for n,v in items(s))+f'</ol>{P(s.note(),"nt")}</div>'
    return f'<section class="two {cls}"><div class="w tw">{one(a,0)}{one(b,1)}</div></section>'
def ring(v,d=''):
    c=2*3.14159*52;return f'<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" stroke-dasharray="{c*v:.1f} {c:.1f}" transform="rotate(-90 60 60)"/>{d}</svg>'
def fig(f):
    if not f:return ''
    k=f[0]
    if k=='ring':return ring(f[1])
    if k=='bar':return f'<div class="br"><i style="width:{max(f[1]*100,.7):.1f}%"></i></div>'
    if k=='plan':return f'<div class="br pl"><i style="width:{f[1]*100:.1f}%"></i><u style="width:{f[2]*100:.1f}%"></u></div>'
    if k=='sq':return '<div class="sq">'+'<i></i>'*f[1]+'</div>'
    if k=='cmp':return f'<div class="cm"><span>{f[2]}</span><div class="br"><u style="width:{f[1]*100:.1f}%"></u></div><span>{f[3]}</span><div class="br"><i style="width:100%"></i></div></div>'
    if k=='range':return f'<div class="br rg"><u style="left:{f[1]*100/.2:.1f}%;width:{(f[3]-f[1])*100/.2:.1f}%"></u><i style="left:{f[2]*100/.2:.1f}%"></i></div>'
def big(t):
    """split a figure into number and unit"""
    m=re.match(r'^(.*?)([\d,.]+)\s*(.*)$',t)
    return f'{f"<small>{m[1]}</small>" if m[1] else ""}{m[2]}<small>{m[3]}</small>' if m else t
def nums(p,s,figs=(),cls='',**k):
    r=s.of('=');li=''.join(f'<div><dt>{x[1]}</dt><dd{" class=lgn" if len(x[0])>(6 if p.th=="col" else 11) else ""}>{big(x[0])}</dd>{fig(figs[i]) if i<len(figs) else ""}</div>' for i,x in enumerate(r))
    b=items(s);ul='<ul class="ck2">'+''.join(f'<li><b>{n}</b></li>' for n,v in b)+'</ul>' if b else '';nt=s.note();a,z=(nt,[]) if not b else ([x[0] for k_,x in s.rows if k_=='p' and x[0] in nt],[])
    return wrap(f'nums n{len(r)} {cls}',s,f'<dl>{li}</dl>{P(a,"nt")}{ul}',False)
def price(p,s,rng,cls='pan',**k):
    from math import log10
    lo,hi=2,4.4;x=lambda v:(log10(v)-lo)/(hi-lo)*100;o=''
    for (n,v),(a,b) in zip(items(s),rng):o+=f'<li><div><h3>{n}</h3><p>{v[0][1]}</p></div><div class="pr"><b>{v[1][1]}</b><div class="ax"><i style="left:{x(a):.1f}%;width:{x(b)-x(a):.1f}%"></i></div></div></li>'
    tk=''.join(f'<span style="left:{x(v):.1f}%">{t}</span>' for v,t in((100,'S$100'),(1000,'1,000'),(10000,'10,000')))
    return wrap('price '+cls,s,f'<ol>{o}</ol><div class="tk" aria-hidden="true">{tk}</div>')
def span(p,s,a,b,cls='pan',**k):
    """a rule that takes effect after a lead time, twelve months to scale"""
    ul=''.join(f'<li><b>{n}</b></li>' for n,v in items(s))
    return wrap('span '+cls,s,f'<div class="yr"><div><b>{a[p.g][0]}</b>{a[p.g][1]}</div><ol>{"<li></li>"*12}</ol><div><b>{b[p.g][0]}</b>{b[p.g][1]}</div></div><ul class="ck2">{ul}</ul>')
def petals(p,s,cls='pan',**k):
    c=[(200,130),(330,130),(330,260),(200,260)];it=items(s)
    sv=''.join(f'<circle cx="{x}" cy="{y}" r="118" fill="{f}" fill-opacity=".82"/>' for (x,y),f in zip(c,('#33485f','#c4a062','#6d8096','#e0c48c')))+''.join(f'<text x="{x+dx}" y="{y+dy}" fill="{f}">{it[i][0]}</text>' for i,((x,y),(dx,dy),f) in enumerate(zip(c,((-42,-34),(42,-34),(42,40),(-42,40)),('#fff','#1d3144','#fff','#1d3144'))))
    return wrap('petals '+cls,s,f'<div class="pt"><svg viewBox="70 0 390 390" role="img" aria-label="{" / ".join(n for n,_ in it)}">{sv}</svg><dl>'+''.join(f'<div><dt>{n}</dt><dd>{v[0][1]}</dd></div>' for n,v in it)+'</dl></div>')
def bound(p,s,cls='pan',**k):
    a=p.L(['预约与提醒','病历记录','随访','保险与账务'],['Bookings','Clinical notes','Follow-up','Insurance']);b=p.L(['诊断','治疗建议'],['Diagnosis','Treatment advice'])
    f=f'<div class="bd"><div><h3>{p.L("辅助工作，可以做","Support work: yes")}</h3><ul>{"".join(f"<li>{x}</li>" for x in a)}</ul></div><div><h3>{p.L("影响诊疗，不做","Clinical decisions: no")}</h3><ul>{"".join(f"<li>{x}</li>" for x in b)}</ul></div></div>'
    return wrap('bound '+cls,s,f+'<ul class="ck2">'+''.join(f'<li><b>{n}</b></li>' for n,v in items(s))+'</ul>')
def radar(p,s,cls='',**k):
    from math import sin,cos,pi
    t=s.of('|');o=''
    for c in(0,1):
        R=130;h=lambda q:' '.join(f'{260+q*R*sin(i*pi/3):.1f},{190-q*R*cos(i*pi/3):.1f}' for i in range(6))
        g=''.join(f'<polygon points="{h(q)}"/>' for q in(.25,.5,.75,1))+''.join(f'<path d="M260 190L{260+R*sin(i*pi/3):.1f} {190-R*cos(i*pi/3):.1f}"/>' for i in range(6))
        v=((.7,.5,.62,.4,.8,.55),(.5,.75,.35,.6,.52,.85))[c];sh=' '.join(f'{260+q*R*sin(i*pi/3):.1f},{190-q*R*cos(i*pi/3):.1f}' for i,q in enumerate(v))
        o+=f'<div><h3>{t[0][c]}</h3><div class="rd"><svg viewBox="90 40 340 300" aria-hidden="true"><g>{g}</g><polygon class="v" points="{sh}"/></svg><ol>'+''.join(f'<li>{r[c]}</li>' for r in t[1:])+'</ol></div></div>'
    return wrap('radar '+cls,s,f'<div class="tw">{o}</div>')
def clock(p,s,ends,cls='',**k):
    """a schedule drawn to scale"""
    m=lambda x:int(x[:2])*60+int(x[3:]);r=s.of('|')[1:];st=[m(x[0]) for x in r]+[ends]
    li=''.join(f'<li style="flex:{st[i+1]-st[i]} 1 0"><time>{x[0]}</time><b>{x[1]}</b></li>' for i,x in enumerate(r))
    return wrap(f'clock {cls}',s,f'<ol>{li}<li class="end"><time>{ends//60:02d}:{ends%60:02d}</time></li></ol>')
def days(p,s,cls='',**k):
    """several days, each drawn to scale on the same line; the last row of a day is when it ends"""
    m=lambda x:int(x[:2])*60+int(x[3:]);D={}
    for d,t,c in s.of('|')[1:]:D.setdefault(d,[]).append((t,c))
    o=''
    for d,r in D.items():
        li=''.join(f'<li style="flex:{m(r[i+1][0])-m(t)} 1 0"{" class=off" if m(t)==780 else ""}><time>{t}</time><b>{c}</b></li>' for i,(t,c) in enumerate(r[:-1]))
        o+=f'<h3>{d}</h3><ol>{li}<li class="end"><time>{r[-1][0]}</time></li></ol>'
    return wrap(f'clock days {cls}',s,o)
def mw(p,s,data,cls='',**k):
    li=''.join(f'<li><h3>{n}</h3><div class="br pl"><i style="width:{a/1.4:.1f}%"></i><u style="width:{b/1.4:.1f}%"></u></div><p><b>{v[0][1]}</b>{v[1][1]}</p></li>' for (n,v),(a,b) in zip(items(s),data))
    return wrap('mw '+cls,s,f'<ul>{li}</ul>')
def axis(p,s,cls='',**k):
    t=s.of('|');return wrap('axis '+cls,s,f'<div class="ah"><b>{t[0][1]}</b><b>{t[0][2]}</b></div><ol>'+''.join(f'<li><p>{r[1]}</p><h3>{r[0]}</h3><p>{r[2]}</p></li>' if r[1]!=r[2] else f'<li class="bo"><h3>{r[0]}</h3><p>{r[1]}</p></li>' for r in t[1:])+'</ol>')
def bignum(p,s,heads,cls='',**k):
    return wrap(f'bignum {cls}',s,'<ul>'+''.join(f'<li><b>{h[p.g]}</b><p>{n}</p></li>' for h,(n,v) in zip(heads,items(s)))+'</ul>')
def reel(p,s,pics,cls='',**k):
    li='';t=items(s)
    for q,(n,v) in zip(pics,t):li+=f'<li><div class="fm">{p.pic(q)}</div><h3>{re.sub(r"^\d+\. ","",n)}</h3><p>{v[0][1]}</p><p class="so"><small>{v[1][0]}</small>{v[1][1]}</p></li>'
    return wrap('reel '+cls,s,f'<ol>{li}</ol>')
def gates(p,s,cls='',**k):
    return wrap('gates '+cls,s,'<ol>'+''.join(f'<li><div class="ga"><b>{n}</b></div><p>{v[0][1]}</p></li>' for n,v in items(s))+'</ol>')
def wall(p,s,pics,cls='',**k):
    """questions on red and black tiles"""
    li=''.join(f'<li>{p.pic(q)}<div><h3>{n}</h3><p class="qq">{v[0][1]}</p>{"".join(f"<p class=ev><small>{a}</small>{b}</p>" for a,b in v[1:])}</div></li>' for q,(n,v) in zip(pics,items(s)))
    return wrap(f'wall n{len(items(s))} {cls}',s,f'<ol>{li}</ol>')
def topics(p,s,cls='',**k):return wrap('topics '+cls,s,'<ul>'+''.join(f'<li>{n}</li>' for n,v in items(s))+'</ul>')
def choose(p,s,cls='',**k):
    t=s.of('|');return wrap('choose '+cls,s,'<ul>'+''.join(f'<li><p>{r[0]}</p><b>{r[1]}</b></li>' for r in t[1:])+'</ul>')
def detour(p,s,cls='',**k):
    d=('M10 80C60 80 60 20 110 20S150 95 100 95 60 40 130 45 190 80 230 80','M10 80H70C120 80 60 15 120 15S150 80 100 80 150 105 170 80H230','M10 80H150C190 80 190 20 160 20S130 60 160 80 200 80 230 80')
    return wrap('detour '+cls,s,'<ul>'+''.join(f'<li><svg viewBox="0 0 240 110" aria-hidden="true"><path class="s" d="M10 80H230"/><path d="{d[i]}"/><circle cx="10" cy="80" r="7"/><circle cx="230" cy="80" r="7"/></svg><p>{n}</p></li>' for i,(n,v) in enumerate(items(s)))+'</ul>')
def campus(p,a,b,pics,cls='',**k):
    """the two sections every compute page ends with, on the picture of the site"""
    q=''.join(f'<li>{p.pic(x)}<h3>{n}</h3><p>{v[0][1]}</p></li>' for x,(n,v) in zip(pics,items(a)))
    r=''.join(f'<div><dt>{n}</dt><dd>{v[0][1]}</dd></div>' for n,v in items(b))
    return wrap('cando',a,f'<ul>{q}</ul>')+f'<section class="campus"><img src="{p.root}business/img/conc-campus.webp" alt="" loading="lazy"><div class="w"><div class="slip"><h2>{b.t}</h2>{P(b.intro())}<dl>{r}</dl>{P(b.note(),"nt")}</div></div></section>'
def essay(p,s,relief=None,photo=None,cls='',**k):
    b=''.join(f'<li><b>{n}</b>{"".join(f"<span>{x}</span>" for a,x in v)}</li>' for n,v in items(s))
    f=f'<figure class="rlf"><img src="{p.root}business/img/map-{relief}.webp" alt="" loading="lazy">{labels(p,relief)}</figure>' if relief else p.photo(photo) if photo else ''
    return f'<section class="essay {"wf" if f else ""} {cls}"><div class="w"><h2>{s.t}</h2><div>{P(s.intro())}{f"<ul>{b}</ul>" if b else ""}{P(s.note())}</div>{f}</div></section>'
# ---- openings
ANCH={}
HUBS={'jurong':('裕廊岛','Jurong Island'),'johor':('柔佛','Johor'),'batam':('巴淡','Batam'),'jakarta':('雅加达','Jakarta'),'eec':('泰国东部走廊','Eastern corridor'),'sydney':('新南威尔士','New South Wales'),'melbourne':('维多利亚','Victoria'),'hesse':('黑森州','Hesse'),'brandenburg':('勃兰登堡','Brandenburg'),'tokyo':('东京','Tokyo'),'osaka':('大阪','Osaka'),'hokkaido':('北海道','Hokkaido'),'kyushu':('九州','Kyushu'),'ulsan':('蔚山','Ulsan'),'southwest':('西南地区','Southwest'),'hcmc':('胡志明市','Ho Chi Minh City'),
'zjk':('张家口','Zhangjiakou'),'wuhu':('芜湖','Wuhu'),'sg':('韶关','Shaoguan'),'tf':('天府、重庆','Tianfu, Chongqing'),'hl':('和林格尔','Horinger'),'ga':('贵安','Gui’an'),'qy':('庆阳','Qingyang'),'zw':('中卫','Zhongwei')}
def labels(p,m):
    return ''.join(f'<span class="lb" style="left:{x}%;top:{y}%">{HUBS[k][p.g]}</span>' for k,(x,y) in ANCH.get('map-'+m,{}).items() if k in HUBS)
def go(p,act):return f'<a class="go1" href="#join">{E(act)}</a>'
def facts(p):
    f=p.pg['facts'];return f'<dl class="f3">'+''.join(f'<div><dt>{E(x[p.g][0])}</dt><dd>{E(x[p.g][1])}</dd></div>' for x in f)+'</dl>' if f else ''
def opening(p,h1,size,lead,act,O):
    r=p.root+'business/img/';th=p.th;H=f'<h1{f" class={chr(34)}{size}{chr(34)}" if size else ""}>{h1}</h1>';ld=f'<p class="lead">{lead}</p>'
    if th=='navy':return f'<header class="hero"><div class="hd">{H}{ld}{go(p,act)}</div><img src="{r}hero-{O["pic"]}.webp" alt=""></header>'
    if th=='gold':
        mid=mountain(p) if O['pic']=='mountain' else f'<img class="sc" src="{r}hero-{O["pic"]}.webp" alt="">'
        return f'<header class="hero"><p class="pill"><span>{E(p.pg["kind"][p.g])}</span></p>{H}<p class="rule" aria-hidden="true"></p>{ld}{go(p,act)}{mid}</header>{facts(p)}'
    if th=='conc':
        im=f'<div class="mp"><img src="{r}{"conc-campus" if O.get("campus") else "map-"+O["pic"]}.webp" alt="">{"" if O.get("campus") else labels(p,O["pic"])}</div>'
        return f'<header class="hero{" cp" if O.get("campus") else ""}">{im}<div class="w"><p class="run"><span>{E(p.pg["area"]["name"][p.g])}</span><span>{E(p.pg["kind"][p.g])}</span></p>{H}{ld}{go(p,act)}</div></header>'
    if th=='glass':return f'<header class="hero"><div class="ht">{H}{ld}{go(p,act)}</div><img src="{r}glass-{O["pic"]}-{("zh","en")[p.g]}.webp" alt=""></header>'
    if th=='red':return f'<header class="hero"><img src="{r}fold-{O["pic"]}.webp" alt=""><div class="w">{H}<i class="dash"></i>{ld}{go(p,act)}</div></header>{facts(p)}'
    if th=='col':
        q=''
        for i,x in enumerate(O['pics']):
            tx=O['say'][i] if i<len(O.get('say',[])) else None;tx=lead if i==0 else E(tx[p.g]) if tx else ''
            if x[0]=='e':q+=f'<figure style="background-image:url({p.root}p/{x}.jpg)"><p>{tx}</p><figcaption>{E(p.cap(x,p.g))}</figcaption></figure>'
            else:q+=f'<figure class="sc c{i}">{p.pic(x)}<p>{tx}</p></figure>'
        return f'<header class="hero">{q}{H}</header><div class="w hg">{facts(p)}{go(p,act)}</div>'
    if th=='net':
        cnt=O['cnt'];nm=p.L(['我们主办','联合主办','伙伴与支持','分享与主持','参与和到访'],['Hosted','Co-hosted','Partner or support','Speaking, moderating','Attended'])
        bt=''.join(f'<button type="button" aria-pressed="false"><i></i>{n}<small>{c}</small></button>' for n,c in zip(nm,cnt))
        nt=p.L('每个圆是一张活动现场照片，颜色代表我们的角色。点按钮可以只看一类。','Each circle is a photo from an event. The colour shows our role. Use the buttons to see one role.')
        return f'<header class="hero"><div class="w">{H}{ld}{go(p,act)}</div><figure class="net" data-net="{E(json.dumps(O["ev"],ensure_ascii=False,separators=(",",":")))}" data-img="{r}ev.webp"><canvas role="img" aria-label="{nt}"></canvas><div class="lg">{bt}</div><p class="tip" aria-live="polite"></p></figure><p class="w nn">{nt}</p></header>{facts(p)}'
    if th=='flow':return f'<header class="hero">{H}{ld}{go(p,act)}<figure class="fl">{bands(O["flow"],p.g,1200,O.get("h",760))}{bands(O["flow"],p.g,380,O.get("hm",760))}</figure></header>{facts(p)}'
def mountain(p):
    A=ANCH['mountain'];g=p.g
    N=(['判断什么时候该用 AI','和 AI 协作到可以交付','核查 AI 的错误','搭建自动化流程','保护数据，承担责任','算清投入产出'],['Know when to use AI','Work with AI to a finished result','Check AI for mistakes','Build automations','Protect data, take responsibility','Weigh cost and return'])[g]
    T=((('一份 AI 作品',''),('做出来','第二天'),('看懂','第一天'),('入营检测','')),(('Your AI project',''),('Build it','Day 2'),('Understand it','Day 1'),('Entry assessment','')))[g]
    tp=[1-.045*(i+.5)-.012*(i+.5)**2 for i in range(6)]
    tg=''.join(f'<span class="tag" style="left:{A[s][0]}%;top:{A[s][1]}%" data-p="{d}">{f"<i>{b}</i>" if b else ""}{a}</span>' for s,d,(a,b) in zip(('s3','s2','s1','s0'),('r1','l1','r2','l2'),T))
    return f'<figure class="mt"><img src="{p.root}business/img/mountain.webp" alt="">{tg}'+''.join(f'<span class="ly" style="top:{A[f"l{i}"][1]+9.6*tp[i]-.6:.1f}%">{n}</span>' for i,n in enumerate(N))+'</figure>'
def bands(F,g,W,H):
    """flowing colour bands: rows of (key, width); a band that is missing from a row closes where it stood"""
    K=F['k'];rows=F['rows'];m=W<700;order=F['order'];n=len(rows);h=H/n;pos=[]
    for r in rows:
        d=dict(r);s=sum(d.values());x=0;o={}
        for k in order:w=d.get(k,0)/s*W;o[k]=(x,x+w);x+=w
        pos.append(o)
    y=lambda i:(i+.5)*h;s='';f=lambda v:f'{v:.1f}'
    for k in order:
        L=f'M{f(pos[0][k][0])} 0V{f(h/2)}'
        for i in range(1,n):L+=f'C{f(pos[i-1][k][0])} {f(y(i-.5))} {f(pos[i][k][0])} {f(y(i-.5))} {f(pos[i][k][0])} {f(y(i))}'
        L+=f'V{H}H{f(pos[-1][k][1])}V{f(y(n-1))}'
        for i in range(n-1,0,-1):L+=f'C{f(pos[i][k][1])} {f(y(i-.5))} {f(pos[i-1][k][1])} {f(y(i-.5))} {f(pos[i-1][k][1])} {f(y(i-1))}'
        s+=f'<path d="{L}V0Z" fill="{K[k][0]}" stroke="{K[k][0]}" stroke-width=".6"/>'
    wd=lambda t,z:sum(1 if ord(c)>255 else .52 for c in t)*z+8
    best={}  # on the short pages each name is written once, where its band is widest
    for i,r in enumerate(rows):
        for k,_ in r:
            w=pos[i][k][1]-pos[i][k][0]
            if w>best.get(k,(0,))[0]:best[k]=(w,i)
    for i,r in enumerate(rows):
        for k,_ in r:
            if n<8 and best[k][1]!=i:continue
            a,b=pos[i][k];w=b-a;t=K[k][2+g];z=(13 if m else 18)
            if w>W*.42 and i>=n-2:z=20 if m else 36
            tries=[[t]]
            if g==0 and ' ' in t:q=t.replace('与 ','与|').split('|') if '与 ' in t else t.split(' ');tries+=[q]
            elif g==0 and len(t)>2:q=-(-len(t)//2);tries+=[[t[:q],t[q:]]]+([[t[j:j+2] for j in range(0,len(t),2)]] if len(t)>4 else [])+([list(t)] if len(t)<5 and h>90 else [])
            elif g==0 and len(t)==2 and h>50:tries+=[list(t)]
            elif ' ' in t:q=t.split(' ');tries+=[[' '.join(q[:-(-len(q)//2)]),' '.join(q[-(-len(q)//2):])],q]
            for ls in tries:
                if max(wd(x,z) for x in ls)<=w and len(ls)*z*1.25<=h*1.02:
                    for j,x in enumerate(ls):s+=f'<text x="{f((a+b)/2)}" y="{f(y(i)+(j-(len(ls)-1)/2)*z*1.25)}" font-size="{z}" fill="{K[k][1]}"{" font-weight=700" if z>18 else ""}>{E(x)}</text>'
                    break
    return f'<svg class="{"mb" if m else "dk"}" viewBox="0 0 {W} {H}" aria-hidden="true">{s}</svg>'
# ---- the bands on the platform pages: key -> (colour, ink, 中文, English)
def _hub():
    k=dict(q1=('#a2452f','#fff','写报价','Quotes'),q2=('#c9a63f','#1f1703','回客户','Replies'),use=('#121316','#fff','每天都在用的做法','A method you use every day'),app=('#40518f','#fff','应用与 Agent','Apps and agents'),tr=('#dd7a55','#260c02','用示例数据先试一遍','Try it on sample data'),q3=('#857b5c','#fff','记会议','Minutes'),wf=('#8fb0d9','#10182b','工作流','Workflows'),q4=('#4f7f83','#fff','做视频','Video'),q5=('#93a7b5','#111a22','查合同','Contracts'),le=('#b3a6d6','#1b1430','学习','Learning'),q6=('#d3ad52','#1f1703','教同事','Training'),pa=('#6f9b98','#0b1e1d','服务伙伴','Partners'),q7=('#7355a6','#fff','看数据','Data'))
    r=[dict(q1=12,q2=17,q3=11,q4=15,q5=12,q6=14,q7=19),dict(q1=17,q2=10,app=9,q3=13,q4=19,q5=9,q6=10,q7=13),dict(q1=10,q2=6,app=21,q3=7,wf=13,q4=9,q5=6,le=10,q6=8,q7=10),dict(q1=5,app=30,wf=23,q4=4,le=14,q6=4,pa=13,q7=7),dict(app=25,tr=12,wf=27,le=14,pa=22),dict(app=13,tr=41,wf=18,le=8,pa=20),dict(use=28,tr=46,wf=8,pa=18),dict(use=72,tr=16,pa=12),dict(use=100)]
    return dict(k=k,rows=[list(x.items()) for x in r],order=list(k))
def _merge(groups,last,mid=None):
    """groups: [(key,(colour,ink,zh,en),[(zh,en,shade)…])…] join into their group, then into the last band"""
    k={};r0={};r1={};r2={};r3={};n=len(groups)
    for gi,(key,c,ch) in enumerate(groups):
        half=len(ch)//2
        for i,(zh,en,sh) in enumerate(ch):
            if i==half:k[key]=c
            q=f'{key}{i}';k[q]=(*sh,zh,en);r0[q]=10+(i*7+gi*5)%6;r1[q]=6+(i*5)%4
        r1[key]=11;r2[key]=18+(gi*7)%9;r3[key]=7+(gi*3)%5
        if mid is None and gi==n//2:k['last']=last
    r3['last']=48;order=list(k)
    return dict(k=k,rows=[list(x.items()) for x in(r0,r1,r2,{**r2,'last':14},r3,{'last':1})],order=order)
C1=[('#a2452f','#fff'),('#c06a4e','#fff'),('#dd9a78','#2a0d02')];C2=[('#40518f','#fff'),('#5f72b0','#fff'),('#8fb0d9','#10182b')];C3=[('#b98d2c','#1f1703'),('#d3ad52','#1f1703'),('#e6cd8f','#2a2003')];C4=[('#3f6f73','#fff'),('#6f9b98','#0b1e1d'),('#a3c4bf','#0b1e1d')];C5=[('#7355a6','#fff'),('#9a83c4','#150a2a'),('#b3a6d6','#1b1430'),('#cfc6e8','#1b1430')]
def _c(names,sh):return [(z,e,sh[i%len(sh)]) for i,(z,e) in enumerate(names)]
FLOW=dict(hub=_hub(),
apps=_merge([('a',('#a2452f','#fff','客户与销售','Customers'),_c([('客服','Support'),('跟进','Follow-up'),('报价','Quotes')],C1)),('b',('#40518f','#fff','财务与行政','Finance'),_c([('发票','Invoices'),('对账','Ledger'),('会议纪要','Minutes')],C2)),('c',('#d3ad52','#1f1703','内容与营销','Content'),_c([('图文','Posts'),('视频','Video'),('多语言','Languages')],C3)),('d',('#3f6f73','#fff','数据与研究','Research'),_c([('分析','Analysis'),('检索','Search'),('报告','Reports')],C4)),('e',('#7355a6','#fff','行业应用','Industry'),_c([('教育','Education'),('物流','Logistics'),('零售','Retail')],C5))],('#121316','#fff','用真实任务测试，再进目录','Tested on real tasks, then listed')),
wf=_merge([('a',('#a2452f','#fff','报价草稿','Draft quote'),_c([('客户邮件','Emails'),('价格表','Price list')],C1)),('b',('#40518f','#fff','待办和负责人','Tasks, owners'),_c([('录音','Audio'),('记录','Notes')],C2)),('c',('#d3ad52','#1f1703','差异清单','Differences'),_c([('发票','Invoices'),('订单','Orders')],C3)),('d',('#3f6f73','#fff','提醒与签到','Reminders'),_c([('报名表','Sign-ups')],C4)),('e',('#7355a6','#fff','各平台版本','All versions'),_c([('一篇文章','One article')],C5))],('#121316','#fff','等人确认，再发出去','A person confirms, then it goes out')),
net=_merge([('a',('#a2452f','#fff','教育','Education'),_c([('讲师','Trainers'),('学校','Schools'),('培训机构','Providers')],C1)),('b',('#d3ad52','#1f1703','服务','Services'),_c([('顾问','Advisers'),('律师','Lawyers'),('会计','Accountants'),('行业专家','Experts')],C3)),('c',('#40518f','#fff','实施','Build'),_c([('工程师','Engineers'),('集成商','Integrators'),('AI 工作室','AI studios')],C2))],('#121316','#fff','一起把事做成','One team that gets it done')))
# ---- every page: opening, then (section, block, options).  A pair of numbers puts two sections side by side.
MAS=((('2026 年 10 月 7 日','指引发布'),('7 October 2026','Guidelines issued')),(('2027 年 10 月 7 日','指引生效'),('7 October 2027','In effect')))
PR=[(150,300),(1500,3000),(8000,20000),(800,2500)]
def ent(pic,pics,mid):return [dict(pic=pic),(0,relay,dict(pics=pics))]+mid+[('a0',price,dict(rng=PR))]
def comp(pic,secs,**k):return [dict(pic=pic,**k)]+secs+[(('a0','a1'),campus,dict(pics=['docs','pin','talk']))]
Y=lambda a,b:(a,b)
LAY={
'finance':ent('finance',['talk','docs','shield','library'],[(1,span,dict(a=MAS[0],b=MAS[1])),(2,steps,{}),(3,prose,dict(photo='e47-1'))]),
'education':ent('education',['lesson','grade','chat','calendar'],[(1,petals,{}),(2,steps,{})]),
'healthcare':ent('healthcare',['calendar','clip','survey','folder'],[(1,bound,{}),(2,steps,{})]),
'logistics':ent('logistics',['mail','scan','stamp','pin'],[(1,nums,dict(figs=[('ring',.83),('ring',.15),('ring',.075)],cls='pan')),(2,steps,{})]),
'data-centres':ent('datacentre',['bell','fan','bolt','chart'],[(1,checks,dict(cls='pan',pic='chart')),(2,steps,{})]),
'government':ent('government',['chat','docs','folder','city'],[(1,nums,dict(figs=[('plan',.5,.12),('sq',28)],cls='pan')),(2,steps,{})]),
'easy-global':[dict(pic='easy'),(1,steps,{}),(0,checks,dict(cls='pan')),(2,cards,dict(pics=['target','talk','rules','people'],lab=False)),(3,detour,{})],
'ai-gtm':[dict(pic='gtm'),(0,ledger,{}),(1,steps,{}),(2,checks,dict(cls='pan',pic='talk')),(3,prose,dict(photo='e25-2'))],
'singapore-dual-hq':[dict(pic='hq'),(0,axis,{}),(1,bignum,dict(cls='pan',heads=[('1 名','1'),('6 个月','6 months'),('3 个月','3 months'),('PDPA','PDPA')])),(3,steps,{}),(2,prose,dict(pic='coin'))],
'asia-channels':[dict(pic='asia'),(0,ledger,{}),(1,steps,{}),(2,prose,dict(photo='e40-1'))],
'singapore':comp('singapore',[(0,nums,dict(figs=[('sq',4),('bar',.5),('bar',.049)])),(1,essay,dict(photo='e41-1')),(2,plates,dict(pics=['racks','bolt','pin','coin'],hot=1))]),
'malaysia':comp('malaysia',[(0,nums,dict(figs=[('bar',.13),('bar',1),('bar',.007)])),(1,essay,dict(relief='malaysia')),(2,plates,dict(pics=['pin','pylon','tank','coin'],hot=1)),(3,prose,dict(pic='target'))],campus=1),
'indonesia-thailand':comp('indonesia-thailand',[(0,nums,dict(figs=[('plan',340/1840,1500/1840),('plan',0,400/1840),('sq',36)])),((1,2),two,{}),(3,choose,{}),(4,prose,dict(photo='e14-1'))]),
'australia':comp('australia',[(0,nums,dict(figs=[('bar',5/34),('bar',1),('sq',225)])),(1,essay,{}),(3,plates,dict(pics=['solar','pylon','shield'],hot=0)),(2,checks,dict(pic='docs'))]),
'germany':comp('germany',[(0,nums,dict(figs=[('cmp',2980/3300,'2025','2026'),('bar',.2),('cmp',1/1.57,'2025','2026')])),(1,essay,{}),(2,plates,dict(pics=['pylon','fan','shield','city'],hot=0))]),
'china':comp('china',[(0,nums,dict(figs=[('cmp',1/2.77,'2025.6','2026.6'),None,('bar',.714)])),(1,ledger,dict(cls='hubs')),(2,prose,dict(pic='stamp'))]),
'japan':comp('japan',[(0,nums,dict(figs=[('cmp',.47/6.16,'2025','2034'),('bar',.9),('sq',10)])),(1,essay,{}),(2,plates,dict(pics=['pin','pylon','people'],hot=1)),(3,prose,dict(photo='e06-1'))]),
'south-korea':comp('south-korea',[(0,nums,dict(figs=[('bar',1),('bar',8.4/18.4)])),(1,checks,dict(pic='stamp')),(2,plates,dict(pics=['city','pylon','calendar'],hot=1))]),
'vietnam':comp('vietnam',[(0,nums,dict(figs=[('sq',41),('bar',1),('sq',10)])),(1,mw,dict(data=[(0,140),(30,90),(0,60)])),(2,ledger,{}),(3,checks,dict(pic='people'))]),
'united-states':comp('united-states',[(0,nums,dict(figs=[('bar',.044/.2),('range',.095,.118,.153),('cmp',176/649,'2023','2030')])),(1,essay,{}),(2,plates,dict(pics=['chart','racks','fan'],hot=0)),(3,checks,dict(pic='stamp'))]),
'ai-talent-camp':[dict(pic='mountain'),(0,cards,dict(pics=['people','chart','seed'])),(1,radar,dict(cls='pan')),((2,3),two,dict(pics=['lesson','app'])),(4,cards,dict(pics=['docs','app','talk','grade'],cls='pan')),(5,prose,dict(pic='target'))],
'ai-creation-camp':[dict(pic='creation'),(0,ledger,{}),(1,steps,dict(pics=['script','flow','app','talk','shield','stage'],cls='pan')),(2,cards,dict(pics=['cut','chart','flow'])),(3,checks,dict(pic='grade')),(4,prose,dict(photo='e44-2'))],
'incubator':[dict(pic='incubator'),(0,checks,dict(pic='people')),(1,steps,dict(pics=['target','app','stage','calendar'],cls='pan')),(2,ledger,dict(cls='days')),(3,gates,dict(cls='pan')),(4,checks,dict(photo='e33-2'))],
'aigc-masterclass':[dict(pic='video'),(0,cards,dict(pics=['chart','camera','lesson'])),(1,reel,dict(pics=['script','board','camera','sound','cut','shield'])),(2,days,{}),(3,checks,dict(cls='pan',pic='grade')),(4,prose,dict(pic='stage'))],
'schools':[dict(pic='schools'),(0,relay,dict(pics=['lesson','flow','people','seed'])),(1,steps,dict(pics=['target','docs','talk','calendar','chart'],cls='pan')),(2,cards,{})],
'company-workshops':[dict(pic='workshops'),(0,cards,dict(pics=['chart','folder','app'])),(1,steps,dict(pics=['folder','talk','flow','grade','shield','calendar'],cls='pan mins')),((2,3),two,dict(pics=['target','app'])),(4,checks,dict(pic='docs')),(5,prose,{})],
'project-review':[dict(pic='review'),(0,wall,dict(pics=['target','chart','app','flow','seed','coin','people','calendar'])),(1,steps,{}),(2,checks,dict(cls='pan',pic='docs'))],
'introductions':[dict(pic='intro'),((0,1),two,{}),(2,steps,{}),(3,checks,dict(cls='pan',photo='e33-2'))],
'quant-lab':[dict(pic='quant'),(0,steps,{}),(1,topics,dict(cls='pan')),(2,clock,dict(ends=1050)),((3,4),two,dict(cls='pl'))],
'investment-challenge':[dict(pic='contest'),(0,wall,dict(pics=['target','docs','calendar','rules','shield'])),(1,checks,dict(pic='chart')),(2,steps,{}),(3,prose,dict(cls='pan'))],
'founder-interviews':[dict(pics=['e47-1','e25-2','e33-2','e44-2'],say=[None,('第一位用户是谁，他为什么留下来？','Who was the first user, and why did they stay?'),('哪个决定现在会做得不一样？','Which decision would you make differently now?'),('哪些事交给 AI，哪些还是自己做？','What do you give to AI, and what do you still do yourself?')]),(0,cards,dict(pics=['app','coin','library','people'])),(1,steps,dict(cls='say')),(2,steps,dict(pics=['script','talk','camera','rules','stage'],cls='pan'))],
'gpss-aigc':[dict(pics=['e25-3','car','e25-2','e48-1'],say=[None,('车、人物和赛道，前后是否一致？','Do the car, people and track stay consistent?'),('观众前三秒会看到什么？','What does the viewer see in the first three seconds?'),('镜头和声音，有没有让人感到快？','Do the shots and the sound feel fast?')]),(0,prose,dict(photo='e25-1')),(2,wall,dict(pics=['board','car','cut','shield'])),(1,checks,dict(pic='camera')),((3,4),two,{})],
'ecosystem-conference':[{},(0,cards,dict(pics=['chart','app','coin','pin'],lab=False)),(1,clock,dict(ends=1080)),(2,cards,dict(pics=['people','stage','app','talk']))],
'ai-for-good':[dict(pics=['e27-2','e28-1','e27-3','e20-3'],say=[None,('老人、残障人士和不会说英语的人，能不能用上 AI 服务？','Can older people, disabled people and people who do not speak English use AI services?'),('怎样使用受助者数据，又保护他们的隐私和尊严？','How can charities use data about the people they help and still protect privacy and dignity?'),('没有技术人员的机构，从哪件事开始？','Where does an organisation with no technical staff begin?')]),(0,nums,dict(figs=[('bar',.79),('bar',.44),('cmp',15/35,'2025','2026')])),(1,cards,dict(pics=['shield','people','seed'])),(2,steps,dict(cls='toc')),((3,4),two,dict(cls='pl'))],
'retail-white-paper':[dict(pics=['shop','stamp','chat','people'],say=[None,('需求预测能不能减少缺货和积压？','Can demand forecasts cut shortages and overstock?'),('AI 内容省下的时间，有没有变成销售？','Did the time saved by AI content turn into sales?'),('店员的工作怎样改变，谁来培训？','How do shop staff’s jobs change, and who trains them?')]),(0,nums,dict(figs=[None,None,('cmp',14.5/23.4,'2023','2024')])),(1,wall,dict(pics=['shop','stamp','chat','people','coin'])),(2,steps,dict(cls='toc')),(3,prose,dict(pic='talk'))],
'partnerships':[{},(0,cards,dict(pics=['stage','board','camera','pin','app'],lab=False)),(1,steps,{}),(2,checks,dict(photo='e35-2'))],
'hub':[dict(flow=FLOW['hub'],h=920,hm=820),(0,prose,{}),(1,cards,dict(pics=['app','flow','lesson','people'],lab=False,cls='pan')),(2,steps,{}),(3,prose,dict(pic='mail',cls='pan'))],
'apps-agents':[dict(flow=FLOW['apps']),(0,cards,dict(pics=['chat','folder','camera','chart','city'],lab=False)),(1,checks,dict(cls='pan',pic='rules')),(2,steps,{})],
'workflows':[dict(flow=FLOW['wf']),(0,cards,dict(pics=['mail','chat','calendar','scan','docs','people','board','chart'],cls='kit')),(1,steps,dict(cls='pan')),(2,choose,{}),(3,checks,dict(cls='pan',pic='flow')),(4,prose,dict(pic='folder'))],
'partner-network':[dict(flow=FLOW['net']),(0,relay,dict(pics=['lesson','shield','flow'])),(1,checks,dict(cls='pan',pic='target')),(2,steps,{}),(3,prose,dict(pic='talk'))],
}
def body(p):
    """all sections of a page, each exactly once"""
    pg,g=p.pg,p.g
    def split(rows,tag):
        o=[]
        for k,c in rows:
            if k=='#':o.append((c,[]))
            else:o[-1][1].append((k,c))
        return {f'{tag}{i}' if tag else i:Sec((c[0][0],c[1][0]),r,g) for i,(c,r) in enumerate(o)}
    S={**split(pg['body'],''),**split(pg['area']['body'],'a')};used=[];o=[]
    for i,fn,k in LAY[pg['slug']][1:]:
        ix=i if isinstance(i,tuple) else (i,);used+=ix;o.append(fn(p,*[S[j] for j in ix],**k))
    if sorted(map(str,used))!=sorted(map(str,S)):raise SystemExit(f'business: sections shown and written differ: {pg["slug"]} {used} {list(S)}')
    if 'url(#stf)' in ''.join(o):o.insert(0,'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="stf" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7d92a9"/><stop offset="1" stop-color="#2b4158"/></linearGradient></defs></svg>')
    return '\n'.join(o)
