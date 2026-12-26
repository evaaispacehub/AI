"""Build the English site from the Chinese pages.  Run from the repo root:  python3 i18n/build.py
Chinese text is the source. English lives in i18n/en.json (Chinese -> English).
New Chinese text without English is listed at the end and stays Chinese until it is added."""
import json,os,re,sys
from urllib.parse import quote
sys.path.insert(0,os.path.dirname(__file__))
from common import *
import events,business
SLUGS=events.make()          # event detail pages come from the list in index.html
links=business.make()         # detail pages behind the seven businesses, both languages (i18n/business/*.txt)
s=open('index.html',encoding='utf-8').read();z=business.link(s,links)
if z!=s: open('index.html','w',encoding='utf-8').write(z)
J=json.load(open('i18n/en.json'));D,M=J['text'],J['mail'];miss=[]
B='https://aispacehub.ai/'
OUT={'index.html':('en/index.html','../','',''),'interviews/index.html':('en/interviews/index.html','../../interviews/','interviews/','../en/interviews/'),
'go-summit/index.html':('en/go-summit/index.html','../../go-summit/','go-summit/','../en/go-summit/'),'eva/index.html':('eva/en/index.html','../','eva/','en/')}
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
    m=re.match(re.escape(B)+r'(?!eva/|tokyo/)((?:[\w-]+/)?(?:#.*)?)$',v)
    if m: return B+'en/'+m[1]
    if not v or re.match(r'(https?:|mailto:|tel:|data:|#|/)',v): return v
    if re.match(r'(\.\./){0,2}((interviews|go-summit|events/[\w-]+|business/[\w-]+/[\w-]+)/)?(#.*)?$',v): return v      # page links stay on the English side
    if v in('app.js','globe.js','eva.js'): return v                             # English copies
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
    alt=''.join(f'<link rel="alternate" hreflang="{l}" href="{u}">' for l,u in(('zh-CN',zh),('en',e),('x-default',zh)))
    c=re.search(r'<link rel="canonical" href="[^"]*">',s)
    if c: s=s.replace(c[0],(f'<link rel="canonical" href="{e}">' if en else c[0])+alt,1)
    else: s=once(s,'<title>',(f'<link rel="canonical" href="{e}">' if en else '')+alt+'<title>')
    if en: s=re.sub(r'(<meta property="og:url" content=")[^"]*',lambda m:m[1]+e,s)
    return s
def switch(s,p,en):
    s=re.sub(r'<a class="lang"[^>]*>.*?</a>','',s)
    to=(OUT[p][3],'../../../'+OUT[p][2])[en] if p.startswith('events/') else {'index.html':('en/','../'),'interviews/index.html':('../en/interviews/','../../interviews/'),'go-summit/index.html':('../en/go-summit/','../../go-summit/'),'eva/index.html':('en/','../')}[p][en]
    a=f'<a class="lang" href="{to}" lang="{"zh-CN" if en else "en"}" hreflang="{"zh-CN" if en else "en"}">{"中文" if en else "EN"}</a>'
    if p=='index.html': return once(s,'<button aria-label="'+('Switch' if en else '切换'),a+'<button aria-label="'+('Switch' if en else '切换'))
    if p=='eva/index.html': return once(s,'</nav></header>',a+'</nav></header>')
    return once(s,'</a></header>','</a>'+a+'</header>')
# ---- English copies of the scripts
JS={'app.js':('en/app.js',[("'p/'","'../p/'"),('已复制','Copied'),('复制邮箱','Copy email address'),("'已结束'","'Ended'"),("'进行中'","'In progress'")]),
'globe.js':('en/globe.js',[("el('b','',c[4]),' '+c[0]","el('b','',c[4])"),("'关闭'","'Close'"),('全球总部 · 以新加坡连接亚洲','Global headquarters · linking Asia from Singapore'),('我们走过的城市','A city we have been to'),('即将到达的城市','Coming soon'),('连接中的城市','A city we are connecting'),('关注中的城市','A city we are watching'),
 ("'场走过的活动'","ev.length>1?'past events':'past event'"),("'场即将举办'","nx.length>1?'upcoming events':'upcoming event'"),('最近：','Latest: '),('看这里的活动 →','See events here →'),('查看该节点 →','See this location →'),('这里还没有活动记录','No events recorded here yet'),("'连接 '","'Connected to '"),('点击看详情','Tap for details')]),
'eva/eva.js':('eva/en/eva.js',[('img/${','../img/${'),('已复制','Copied'),('复制主页链接','Copy page link'),("writeText('https://eva.aispacehub.ai/')","writeText('https://eva.aispacehub.ai/en/')"),("b.setAttribute('aria-label',r[0])","b.setAttribute('aria-label',r[1])"),("$('.zh',role).textContent=R[i][0];$('.en',role).textContent=R[i][1];","$('.zh',role).textContent=R[i][1];"),
 ('演讲与主持','Speaking and hosting'),('联合主办','Co-hosted'),('全球连接','Around the world'),('Applied AI Summit 圆桌，金沙会展中心','Panel at Applied AI Summit, Sands Expo'),('AI 投资开放麦现场','At the AI Investment Open Mic'),('马来西亚东海岸经济特区 ECER 交流','ECER exchange, East Coast Economic Region, Malaysia'),
 ('AI for Good 论坛 Panel 主持','AI for Good forum, panel moderator'),('《笑看风云行善路》导读会 创业分享嘉宾','Guest speaker, reading session of “Smiling at the Storms, Walking the Path of Giving”'),('翡翠山年度思想峰会「重启新增长」分享','Emerald Insight Summit, “Restarting growth”'),('Emerald Insight Summit，SMU','Singapore Management University'),('白鲸出海 Applied AI Summit 对谈嘉宾','Applied AI Summit by Baijing, panel guest'),('Founder Park AGI Playground 受邀创作者','Founder Park AGI Playground, invited creator'),('Invited creator，Gardens by the Bay','Gardens by the Bay, Singapore'),
 ('吉隆坡 AI 创业交流局','Kuala Lumpur AI Founders Meetup'),('First Kuala Lumpur meetup，Exchange 106','Our first in the city, Exchange 106'),('全球 AI 投资闭门交流','Closed-door session on global AI investment'),('联合发起「沪新 AI 智能体出海挑战赛」','Co-initiated the Shanghai–Singapore AI Agent Global Challenge'),('Global AI Agent challenge，Shanghai','Shanghai'),('具身智能专场 × ConNeXT','Embodied AI session × ConNeXT'),('Embodied AI: Lab to Industry，YMCA','From lab to industry, YMCA'),('AI × Quant Lab 量化共创实验室','AI × Quant Lab co-creation lab'),('AI 投资开放麦 · AI 未来投资家大赛发布','AI Investment Open Mic · launch of the Future AI Investors Competition'),('AI investment open mic，Singapore','Singapore'),('AI 开放麦 × Ahaya 十字路口','AI Open Mic × Ahaya'),('AI open mic，Singapore','Singapore'),
 ('曼谷 · AI 圈首次线下小聚','Bangkok · first AI meetup'),('First community meetup，Bangkok','Our first in the city'),('吉隆坡 · 马来西亚东海岸 ECER 投资交流','Kuala Lumpur · ECER investment exchange'),('Energy & AI infrastructure，Kuala Lumpur','Energy and AI infrastructure'),('北京 · 全球弗雷德奖暨国际经贸文化合作论坛','Beijing · Global Fred Award and trade and culture forum'),('International trade forum，Beijing','International trade forum'),('雅加达 · JABABEKA 考察与合作洽谈','Jakarta · JABABEKA visit'),('Site visit and partnership talks，Jakarta','Site visit and partnership talks'),('深圳 · AI SpaceHub × OpenMax 中国行','Shenzhen · AI SpaceHub × OpenMax China tour'),('China tour，Shenzhen stop','First stop, Shenzhen'),('东京 · 与 TikTok 直播基地团队交流','Tokyo · exchange with a TikTok livestream base team'),('Partner exchange，Tokyo','Partner exchange'),
 ("'06 月'","'06'"),("'08 月'","'08'"),("'09 月'","'09'"),("'11 月'","'11'"),("'12 月'","'12'")])}
CITY=dict(zip('新加坡 吉隆坡 雅加达 曼谷 马尼拉 东京 深圳 香港 成都 迪拜 悉尼 纽约 北京 上海 杭州 广州 南宁 西安 大连 首尔 大阪 河内 胡志明市 墨尔本 奥克兰 利雅得 慕尼黑 伦敦'.split(),"Singapore|Kuala Lumpur|Jakarta|Bangkok|Manila|Tokyo|Shenzhen|Hong Kong|Chengdu|Dubai|Sydney|New York|Beijing|Shanghai|Hangzhou|Guangzhou|Nanning|Xi’an|Dalian|Seoul|Osaka|Hanoi|Ho Chi Minh City|Melbourne|Auckland|Riyadh|Munich|London".split('|')))
for src,(dst,rs) in JS.items():
    s=open(src,encoding='utf-8').read()
    for a,b in sorted(rs,key=lambda x:-len(x[0])): s=once(s,a,b,0)
    if src=='globe.js':
        for z,e in CITY.items(): s=once(s,f"'{z}'",f"'{e}'",0)
    s=re.sub(r'(?<=[\w.])，(?=\w)',', ',s)
    left=[x for x in re.findall(r"'[^'\n]*'",s) if ZH.search(x)] if src!='globe.js' else []
    miss+=['[%s] %s'%(src,x) for x in left if not('AI 顾问' in x or '创始人' in x or '发起人' in x or '负责人' in x or '笑看风云' in x)]
    os.makedirs(os.path.dirname(dst),exist_ok=True);open(dst,'w',encoding='utf-8').write(s)
# ---- pages
for p,(dst,up,_,_) in OUT.items():
    s=open(p,encoding='utf-8').read()
    z=switch(head(s,p,0),p,0)
    if z!=s: open(p,'w',encoding='utf-8').write(z)
    s=re.sub(r'<a class="lang"[^>]*>.*?</a>','',s)
    if p=='eva/index.html':          # lines that already repeat the Chinese in English
        s=re.sub(r'<span class="en">.*?</span>','',s,1);s=re.sub(r'\s*<p class="sub">.*?</p>','',s,1)
        s=re.sub(r'<em>(Learn|Find|Use|Manage|Invest|Connect|Discuss|Talk)[^<]*</em>','',s)
        s=re.sub(r'(<small>)(Enterprises|AI info|Founder and)[^<]*</small>','',s)
        s=s.replace('<p class="e">The gateway into the AI era</p>','').replace('<p class="e">In progress</p>','').replace('<p class="e">Let’s connect</p>','')
    e=english(s,up,p)
    e=once(e,'lang="zh-CN"','lang="en"')
    same=lambda m:m[1] if re.sub(r'\W','',m[2].lower())==re.sub(r'\W','',m[3].lower()) else m[0]      # drop an English label that repeats the line above
    e=re.sub(r'(<h4>([^<]*)</h4>)\s*<div class="en mono">([^<]*)</div>',same,e)
    e=re.sub(r'(<b>([^<]*)</b>)<small>([^<]*)</small>',same,e)
    e=e.replace('<span class="mono">Notice Board</span><h3>Notice board</h3>','<h3>Notice board</h3>')
    e=switch(head(e,p,1),p,1)
    os.makedirs(os.path.dirname(dst),exist_ok=True);open(dst,'w',encoding='utf-8').write(e)
print('built',', '.join(o[0] for o in OUT.values()),'+ %d business pages x 2'%len(links))
if miss: print('\nno English yet (%d):'%len(set(miss)));print('\n'.join(sorted(set(miss))))
