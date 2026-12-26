# -*- coding: utf-8 -*-
"""Make the event detail pages from the event list in index.html.  build.py runs this first.
Each page: what it is, agenda, time, place, and the registration form (signup.js)."""
import os,re
from html import escape
# slug, words in the title of the matching entries, form topic, kind, page title (None = same as the entry)
EV=[('quant-lab',['Quant Lab：'],'报名：AI × Quant Lab 量化策略沙龙','报名',None),
('ai-summit',['生态大会'],'预登记：全球首届 AI 生态大会 · 新加坡站','预登记',None),
('investment-2026',['投资逻辑大赛'],'咨询：AI 时代投资逻辑大赛 2026','咨询',None),
('salons',['行业沙龙 ·'],'预登记：AI 创业者与行业沙龙系列','预登记','AI 创业者与行业沙龙系列')]
SHORT={'quant-lab':'AI × Quant Lab 量化策略沙龙'}
ANCHOR=['payments','creative','industry','founders']
def part(d,name):
    m=re.search(r'<div class="mono xsub"><span>'+name+r'</span></div>(.*?)(?=<div class="mono xsub">|<div class="x3">)',d,re.S)
    return m[1].strip() if m else ''
def agenda(d): return ''.join(f'<li><time>{a}</time><p>{b}</p></li>' for a,b in re.findall(r'<b class="mono">(.*?)</b><span>(.*?)</span>',part(d,'议程')))
def topics(d): return ''.join(f'<li>{t}</li>' for t in re.findall(r'<span class="tg">(.*?)</span>',part(d,'议题')))
def one(p,d):
    m=re.search(p,d,re.S);return m[1].strip() if m else ''
def css(): return '''*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
:root{--n:#0b1430;--m:#51607f;--l:#d5ddec;--o:#1d4fd8;--bg:#f4f7fc;--g:clamp(20px,5vw,72px)}
body{margin:0;background:var(--bg);color:var(--n);font:400 16px/1.8 Inter,"PingFang SC","Noto Sans SC","Microsoft YaHei",system-ui,sans-serif}h1,h2,h3,p,ol,ul,dl,dd{margin:0;padding:0}ol,ul{list-style:none}a{color:inherit}a:focus-visible{outline:3px solid #2563ff;outline-offset:3px}
header{display:flex;align-items:center;padding:12px var(--g);background:#0a0f1d;color:#fff;font-weight:600}header a{display:flex;gap:10px;align-items:center;min-height:44px;text-decoration:none}header img{width:26px}header a:first-child{margin-right:auto}header .lang{margin-left:22px}
.hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:stretch;background:#0a0f1d;color:#fff}.hero>div{padding:clamp(40px,6vw,88px) var(--g)}.hero img{width:100%;height:100%;min-height:280px;max-height:560px;object-fit:cover;display:block}
h1{font-size:clamp(30px,4.2vw,56px);line-height:1.2;font-weight:800;letter-spacing:-.01em;text-wrap:balance}.hero p{margin-top:20px;font-size:18px;color:#d6dbe6;max-width:34em}.tagl{font-weight:600;color:#9cc0ff;margin:0 0 14px!important;font-size:16px!important}
.btn{display:inline-flex;align-items:center;min-height:52px;padding:10px 28px;margin-top:28px;border-radius:10px;background:#2f6bff;color:#fff;font-weight:700;text-decoration:none}.btn.alt{background:none;box-shadow:inset 0 0 0 2px currentColor;margin-top:20px}
main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,440px);gap:clamp(36px,6vw,88px);padding:clamp(44px,6vw,80px) var(--g)}h2{font-size:clamp(24px,2.6vw,34px);line-height:1.3;margin-bottom:18px}section+section{margin-top:clamp(44px,5vw,68px)}
.ag li{display:grid;grid-template-columns:84px minmax(0,1fr);gap:18px;padding:14px 0;border-top:1px solid var(--l)}time{font-weight:600;font-variant-numeric:tabular-nums;color:var(--o)}
.tp{display:flex;flex-wrap:wrap;gap:4px 24px;margin-bottom:18px;font-weight:600}.wh{color:var(--m);margin-bottom:14px}.nt{color:var(--m);max-width:44em}.sub{margin-bottom:16px;max-width:42em}
aside{align-self:start;position:sticky;top:24px}.f{background:#fff;border:1px solid var(--l);border-radius:14px;padding:clamp(20px,3vw,30px)}dl{padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid var(--l)}dl div+div{margin-top:12px}dt{font-size:14px;color:var(--m)}dd{font-weight:600;line-height:1.55}.f h2{font-size:24px;margin-bottom:8px}
footer{border-top:1px solid var(--l);padding:22px var(--g);font-size:15px;color:var(--m)}footer a{display:inline-flex;align-items:center;min-height:44px}
@media(max-width:940px){.hero,main{grid-template-columns:minmax(0,1fr)}.hero img{order:-1;max-height:300px;min-height:0}aside{position:static}}'''
def make():
    s=open('index.html',encoding='utf-8').read()
    ds=re.findall(r'<details class="ar2" data-c="(?:upcoming|ongoing|prep)".*?</details>',s,re.S);out=[]
    for slug,keys,topic,kind,title in EV:
        m=[d for d in ds if any(k in one('<h4>(.*?)</h4>',d) for k in keys)]
        assert m,slug
        d=m[0];t=title or SHORT.get(slug) or one('<h4>(.*?)</h4>',d);lead=one('<p class="xlead">(.*?)</p>',d);img=one(r'class="ximg"[^>]*src="([^"]*)"',d);when,where=one('<h4>.*?</h4><p>(.*?)　<span>',d),one('<h4>.*?</h4><p>.*?　<span>(.*?)</span></p>',d)
        kv=re.findall(r'<small class="mono">(.*?)</small><span>(.*?)</span>',d);note=one(r'<div class="xnote">.*?<span>(.*?)</span></div>',d);ext=one(r'<div class="x3"><a class="btn mono" href="(https?://[^"]*)"',d)
        if slug=='salons':
            lead='四个专题：跨境支付与合规、数字艺术与创意生成、实体企业智能化、早期创业者与天使资本。';when,where='日期待公布','新加坡';status='筹备中'
            body=''.join(f'<section id="{a}"><h2>{one("<h4>(.*?)</h4>",x).split(" · ",1)[1]}</h2><p class="sub">{one(chr(60)+"p class=.xlead.>(.*?)</p>",x).replace("筹备中独立记录。","")}</p><p class="wh">{one("<h4>.*?</h4><p>.*?　<span>(.*?)</span></p>",x)}</p><ol class="ag">{agenda(x)}</ol></section>' for a,x in zip(ANCHOR,m))
        else:
            status={'quant-lab':'隔周六','ai-summit':'筹备中','investment-2026':'正在进行'}[slug]
            if slug=='quant-lab': when='隔周六 · 14:00 - 17:30 SGT'
            if slug=='investment-2026': when='以官方页面为准'
            a=agenda(d) if slug!='investment-2026' else ''
            body=''
            if topics(d): body+=f'<section><h2>议题</h2><ul class="tp">{topics(d)}</ul></section>'
            if a: body+=f'<section><h2>议程</h2><ol class="ag">{a}</ol></section>'
            if note: body+=f'<section><h2>合作范围</h2><p class="nt">{note}</p></section>'
        act={'报名':'我要报名','预登记':'预登记','咨询':'咨询活动'}[kind]
        hero=f'<a class="btn" href="{ext}" target="_blank" rel="noopener">去官方页面报名</a>' if ext else f'<a class="btn" href="#join">{act}</a>'
        pg=f'''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t} · AI SPACEHUB</title><meta name="description" content="{lead}"><link rel="canonical" href="https://aispacehub.ai/events/{slug}/"><meta property="og:title" content="{t}"><meta property="og:description" content="{lead}"><meta property="og:image" content="https://aispacehub.ai/{img}">
<style>
{css()}
</style><link rel="icon" href="../../favicon.ico" sizes="16x16 32x32 48x48"><link rel="icon" type="image/svg+xml" href="../../a/logo.svg"></head><body>
<header><a href="../../"><img src="../../a/logo.svg" alt="">AI SPACEHUB</a><a href="../../#eva">全部活动</a></header>
<div class="hero"><div><p class="tagl">{status}</p><h1>{t}</h1><p>{lead}</p>{hero}</div><img src="../../{img}" alt=""></div>
<main><div>
{body}
</div>
<aside id="join"><div class="f"><dl><div><dt>时间</dt><dd>{when}</dd></div><div><dt>地点</dt><dd>{where}</dd></div></dl><h2>{act}</h2><div data-signup="{topic}" data-event="{slug}" data-kind="{kind}"></div></div></aside></main>
<footer><a href="../../">返回 AI SPACEHUB 官网</a></footer><script src="../../signup.js"></script></body></html>
'''
        p=f'events/{slug}/index.html';os.makedirs(os.path.dirname(p),exist_ok=True)
        open(p,'w',encoding='utf-8').write(pg);out.append(slug)
    return out
