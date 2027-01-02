"""Build the English site from the Chinese pages.  Run from the repo root:  python3 i18n/build.py
Chinese text is the source. English lives in i18n/en.json (Chinese -> English).
The home, about, gateway, events, interviews and partners pages are not built here: they hold both languages, with English in site/words.js.
New Chinese text without English is listed at the end and stays Chinese until it is added."""
import json,os,re,sys
from urllib.parse import quote
sys.path.insert(0,os.path.dirname(__file__))
from common import *
import events,business
SLUGS=events.make()          # event detail pages come from the list in i18n/events.html
links=business.make()         # detail pages behind the seven businesses, both languages (i18n/business/*.txt)
J=json.load(open('i18n/en.json'));D,M=J['text'],J['mail'];miss=[]
B='https://aispacehub.ai/'
OUT={'go-summit/index.html':('en/go-summit/index.html','../../go-summit/','go-summit/','../en/go-summit/'),'eva/index.html':('eva/en/index.html','../','eva/','en/')}
for x in SLUGS: OUT[f'events/{x}/index.html']=(f'en/events/{x}/index.html',f'../../../events/{x}/',f'events/{x}/',f'../../en/events/{x}/')
def tr(z):
    k=z.strip()
    if not ZH.search(k): return re.sub('[；、，] ?(?=\\S)',lambda m:'; ' if m[0][0]=='；' else ', ',z).replace('。','.')
    if k not in D: miss.append(k);return z
    return z.replace(k,D[k])
def mail(z):
    if not ZH.search(z): return z
    if z in M: return M[z]
    if z in D: return D[z].replace('&amp;','&')
    if z.startswith('加入') and(z[2:] in D or not ZH.search(z[2:])): return 'Join: '+D.get(z[2:],z[2:])
    m=re.match('(.*) 节点对接$',z)
    if m and m[1] in D: return 'Location enquiry: '+D[m[1]]
    miss.append('[mail] '+z);return z
def url(v,up,page):
    v=v.replace('tokyo/#zh','tokyo/#en')            # one page, three languages
    if v.startswith('mailto:') and '?subject=' in v:
        a,b=v.split('?subject=',1);return a+'?subject='+quote(mail(unquote(b)))
    if v.startswith('https://eva.aispacehub.ai/'): return 'https://eva.aispacehub.ai/en/' if v.endswith('.ai/') else v
    if v.startswith(B) and '?lang=zh' in v: return v.replace('?lang=zh','?lang=en')   # pages that hold both languages
    m=re.match(re.escape(B)+r'((?:business|go-summit)/.*)$',v)
    if m: return B+'en/'+m[1]
    m=re.match(re.escape(B)+r'(?!eva/|tokyo/)((?:[\w-]+/)?(?:#.*)?)$',v)
    if m: return B+'en/'+m[1]
    if not v or re.match(r'(https?:|mailto:|tel:|data:|#|/)',v): return v
    if re.match(r'(\.\./){0,2}((interviews|go-summit|events/[\w-]+|business/[\w-]+/[\w-]+)/)?(#.*)?$',v): return v      # page links stay on the English side
    return os.path.normpath(up+v)
def tag(t,up,page):
    if t.startswith('<!--'): return t
    if re.match('<style',t): return re.sub(r"url\((['\"]?)(?!data:|https?:|#|/)([^)'\"]+)",lambda m:'url('+m[1]+up+m[2],t)
    if re.match(r'<script\b[^>]*>(?!</script)',t) :
        if ZH.search(t): miss.append('[script] '+t[:80])
        return t
    def f(m):
        a,v=m[1],m[2]
        if a in SHOW: v=tr(v)
        elif a=='data-signup': v=mail(v)
        elif a in('href','src','poster'): v=url(v,up,page)
        elif a=='style': v=re.sub(r"url\((['\"]?|&quot;)(?!data:|https?:|#|/|&)([^)'\"]+)",lambda k:'url('+k[1]+up+k[2],v)
        return a+'="'+v+'"'
    return ATTR.sub(f,t)
INL=re.compile(r'</?(b|span|strong|em|i|a|small)\b')
def english(s,up,page):
    o=[];last=''                      # last = visible character before this point, '' after a block break
    for k,t in pieces(s):
        if k=='tag':
            o.append(tag(t,up,page))
            if not INL.match(t): last=''
            continue
        n=tr(t)
        if n!=t and last and re.match(r'[\w,]',last) and re.match(r'\w',n):      # English needs a space where Chinese had none
            j=len(o)
            while j and re.match(r'<(?!/)',o[j-1]): j-=1
            o.insert(j,' ')
        o.append(n)
        if n: last=n[-1]
    return ''.join(o)
def once(s,a,b,n=1):
    if s.count(a)<1: sys.exit('build stopped: text to change not found: '+a[:70])
    return s.replace(a,b) if n==0 else s.replace(a,b,n)
# ---- what every page gets: links between the two languages
def head(s,p,en):
    zh=B+OUT[p][2]; e=B+('en/'+OUT[p][2] if p!='eva/index.html' else '')
    if p=='eva/index.html': e='https://eva.aispacehub.ai/en/'
    if p=='eva/index.html': zh='https://eva.aispacehub.ai/'
    s=re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?','',s)
    alt=''.join(f'<link rel="alternate" hreflang="{l}" href="{u}">' for l,u in(('zh-CN',zh),('en',e),('x-default',e)))
    c=re.search(r'<link rel="canonical" href="[^"]*">',s)
    if c: s=s.replace(c[0],(f'<link rel="canonical" href="{e}">' if en else c[0])+alt,1)
    else: s=once(s,'<title>',(f'<link rel="canonical" href="{e}">' if en else '')+alt+'<title>')
    if en: s=re.sub(r'(<meta property="og:url" content=")[^"]*',lambda m:m[1]+e,s)
    return s
BOTH=('<span>EN</span><span aria-current="true">中</span>','<span aria-current="true">EN</span><span>中</span>')  # by language: Chinese, English
def switch(s,p,en):
    s=re.sub(r'<a class="lang"[^>]*>.*?</a>','',s)
    to=(OUT[p][3],'../../../'+OUT[p][2])[en] if p.startswith('events/') else {'go-summit/index.html':('../en/go-summit/','../../go-summit/'),'eva/index.html':('en/','../')}[p][en]
    a=f'<a class="lang" href="{to}" lang="{"zh-CN" if en else "en"}" hreflang="{"zh-CN" if en else "en"}" translate="no" aria-label="{"切换到中文" if en else "Switch to English"}">{BOTH[en]}</a>'
    if p=='eva/index.html': return once(s,'</nav></header>',a+'</nav></header>')
    return once(s,'</a></header>','</a>'+a+'</header>')
# ---- pages
for p,(dst,up,_,_) in OUT.items():
    s=open(p,encoding='utf-8').read()
    z=switch(head(s,p,0),p,0)
    if z!=s: open(p,'w',encoding='utf-8').write(z)
    s=re.sub(r'<a class="lang"[^>]*>.*?</a>','',s)
    e=english(s,up,p)
    e=once(e,'lang="zh-CN"','lang="en"')
    same=lambda m:m[1] if re.sub(r'\W','',m[2].lower())==re.sub(r'\W','',m[3].lower()) else m[0]      # drop an English label that repeats the line above
    e=re.sub(r'(<article class="door"><h3>[^<]*)<small>[^<]*</small>',r'\1',e)      # one label is enough in English
    e=re.sub(r'(<b>([^<]*)</b>)<small>([^<]*)</small>',same,e)
    e=switch(head(e,p,1),p,1)
    os.makedirs(os.path.dirname(dst),exist_ok=True);open(dst,'w',encoding='utf-8').write(e)
# ---- links back to the pages that hold both languages, and the language of a first visit
HOME={'business-%d'%i:'gate.html#'+g for i,g in enumerate(('manage','find','use','learn','invest','talk','find'))}|{'events':'events.html','past':'events.html#past','contact':'#contact'}
def doors(p):
    s=open(p,encoding='utf-8').read();up='../'*p.count('/');back={up,up[3:]} if p.startswith('en/') else {up}
    s=re.sub(r'href="((?:\.\./)+)(?:#([\w-]+))?"',lambda m:'href="'+up+(HOME[m[2]] if m[2] else '')+'"' if m[1] in back else m[0],s)
    s=re.sub(r'href="(?:\.\./)+interviews/((?:#[\w-]+)?)"',lambda m:'href="'+up+'interviews.html'+m[1]+'"',s)
    s=s.replace('<link rel="stylesheet" href="'+up+'language.css">','')
    s=once(s,'</head>','<link rel="stylesheet" href="'+up+'language.css"></head>')
    tag='<script src="'+up+'language.js"></script>'
    if tag not in s: s=once(s,'<title>',tag+'<title>')
    open(p,'w',encoding='utf-8').write(s)
for p in[x for q,o in OUT.items() if q!='eva/index.html' for x in(q,o[0])]+[g+l[2]+'index.html' for l in links for g in('','en/')]: doors(p)
print('built',', '.join(o[0] for o in OUT.values()),'+ %d business pages x 2'%len(links))
if miss: print('\nno English yet (%d):'%len(set(miss)));print('\n'.join(sorted(set(miss))))
