{
// Address of the member server (login, circles, event pages, files). If the main domain moves to this site, change this one line, e.g. to https://app.aispacehub.ai/
const APP='https://app.aispacehub.ai/';
document.querySelectorAll('[data-app]').forEach(a=>a.href=APP+a.dataset.app);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],R=document.documentElement;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// theme
$('#themeb').onclick=()=>{const l=R.classList.toggle('light');try{localStorage.setItem('sh-theme',l?'light':'dark')}catch(e){}lines()};
// header, side rail, mobile menu
const hd=$('#hd'),rail=$$('#rail a'),secs=rail.map(a=>document.getElementById(a.dataset.s));
const onS=()=>{hd.classList.toggle('solid',scrollY>40);let k=0;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)k=i});rail.forEach((a,i)=>a.classList.toggle('on',i===k))};
addEventListener('scroll',onS,{passive:true});onS();
const mb=$('#mnav'),md=$('#mdraw');$('.mdin').innerHTML=$$('nav>a:not(.signin):not(.cta)').map(a=>a.outerHTML).join('');
const menu=o=>{mb.classList.toggle('open',o);md.classList.toggle('open',o);md.inert=!o;mb.setAttribute('aria-expanded',o)};menu(false);
mb.onclick=()=>menu(!md.classList.contains('open'));md.onclick=e=>{if(e.target.closest('a'))menu(false)};
// tabs
const tab=n=>{$$('.xtabs button').forEach(b=>b.classList.toggle('on',b.dataset.x===n));$$('.xp').forEach(p=>p.classList.toggle('on',p.dataset.p===n))};
$$('.xtabs button').forEach(b=>b.onclick=()=>tab(b.dataset.x));
const acts={1:'1',2:'2',3:'5',4:'3',5:'4'};
$$('.act').forEach(b=>b.onclick=()=>{tab(acts[b.dataset.act]);$('.xtabs').scrollIntoView({block:'start'})});
$$('[data-xgo]').forEach(a=>a.addEventListener('click',()=>tab(a.dataset.xgo)));
$$('.hexb').forEach(b=>b.onclick=()=>{$$('.hexb').forEach(x=>x.classList.toggle('on',x===b));$$('.pjd').forEach(p=>p.classList.toggle('on',p.dataset.pjd===b.dataset.pj))});
$$('.xall').forEach(b=>b.onclick=()=>$$('details',b.closest('.xp')).forEach(d=>d.open=b.dataset.all==='1'));
// filters and search
const pick=(box,sel,f)=>$$(sel,box).forEach(b=>b.addEventListener('click',()=>{$$(sel,box).forEach(x=>x.classList.toggle('on',x===b));f(b)}));
const f3=$('#x3f');if(f3){let c='all',r='all';const go=()=>{let n=0;$$('.xp[data-p="3"] details').forEach(d=>{const h=(c!=='all'&&d.dataset.c!==c)||(r!=='all'&&!(d.dataset.r||'').split(/[ ,]/).includes(r));d.hidden=h;n+=!h});const e=$('.xp[data-p="3"] .xempty');if(e)e.hidden=n>0};pick(f3,'button[data-c]',b=>{c=b.dataset.c;go()});pick(f3,'button[data-r]',b=>{r=b.dataset.r;go()})}
const p5=$('.xp[data-p="5"]'),q5=$('.xsearch input',p5);let c5='all';const go5=()=>{const q=q5.value.trim().toLowerCase();let n=0;$$('details.ar2',p5).forEach(d=>{const h=(c5!=='all'&&!d.dataset.c.startsWith(c5))||(q&&!d.textContent.toLowerCase().includes(q));d.hidden=h;n+=!h});$('.xempty',p5).hidden=n>0};
pick($('#x5f'),'button',b=>{c5=b.dataset.ic;go5()});q5.oninput=go5;
$('#faqs input').oninput=e=>{const q=e.target.value.trim().toLowerCase();$$('#faql details').forEach(d=>d.hidden=q&&!d.textContent.toLowerCase().includes(q))};
// album
const al=$('#album'),rows=$$('.row',al),nav=$$('.alb-nav>button'),cnt=$('.alb-nav>span'),ms=$$('#alb-m button');
const cur=()=>{const x=al.getBoundingClientRect().left+parseFloat(getComputedStyle(al).paddingLeft);let k=0,b=1e9;rows.forEach((r,i)=>{const d=Math.abs(r.getBoundingClientRect().left-x);if(d<b){b=d;k=i}});return al.scrollLeft+al.clientWidth>=al.scrollWidth-4?Math.max(k,0):k};
const to=i=>{const r=rows[Math.max(0,Math.min(rows.length-1,i))];al.scrollTo({left:al.scrollLeft+r.getBoundingClientRect().left-al.getBoundingClientRect().left-parseFloat(getComputedStyle(al).paddingLeft),behavior:calm?'auto':'smooth'})};
const upd=()=>{const i=cur();cnt.textContent=String(i+1).padStart(2,'0')+' / '+rows.length;ms.forEach(m=>m.classList.toggle('on',m.dataset.m===rows[i].dataset.m));nav[0].disabled=al.scrollLeft<4;nav[1].disabled=al.scrollLeft+al.clientWidth>=al.scrollWidth-4};
al.addEventListener('scroll',upd,{passive:true});nav[0].onclick=()=>to(cur()-1);nav[1].onclick=()=>to(cur()+1);
ms.forEach(m=>m.onclick=()=>to(rows.findIndex(r=>r.dataset.m===m.dataset.m)));
al.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();to(cur()+d)}};upd();
// photo viewer
const pg=$('#pg');let set=[],pi=0,back;const pv=()=>{$('img',pg).src='p/'+set[pi]+'.jpg';$('.pgc',pg).textContent=(pi+1)+' / '+set.length;$('figure',pg).scrollTop=0};
$('img',pg).onload=e=>pg.classList.toggle('tall',e.target.naturalHeight>e.target.naturalWidth*2);
const shut=()=>{pg.classList.remove('on');back?.focus({preventScroll:true})};
$$('.rpic[data-ph]').forEach(b=>b.onclick=()=>{back=b;set=b.dataset.ph.split(' ');pi=0;const r=b.closest('.row');$('figcaption b',pg).textContent=$('h3',r).textContent;$('figcaption span',pg).textContent=$('p',r).textContent;$('img',pg).alt=$('h3',r).textContent;pg.classList.toggle('one',set.length<2);pv();pg.classList.add('on');$('.pgx',pg).focus()});
const st=d=>{pi=(pi+d+set.length)%set.length;pv()};$('.pgx',pg).onclick=shut;$('.pgp',pg).onclick=()=>st(-1);$('.pgn',pg).onclick=()=>st(1);pg.onclick=e=>{if(e.target===pg)shut()};
addEventListener('keydown',e=>{if(pg.classList.contains('on')){if(e.key==='Escape')shut();if(e.key==='ArrowLeft')st(-1);if(e.key==='ArrowRight')st(1)}else if(e.key==='Escape')menu(false)});
$('#cpmail').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('service@aispacehub.ai');b.classList.add('ok');b.title='已复制';setTimeout(()=>{b.classList.remove('ok');b.title='复制邮箱'},1600)}catch(x){}};
// background: triangle lines (light) or stars (dark)
const seed=n=>()=>(n=(n*16807)%2147483647)/2147483647;
function lines(){const lt=R.classList.contains('light'),c=$(lt?'#ltlines':'#stars'),w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext('2d'),r=seed(77);
 if(!lt){for(let i=0;i<w*h/5200;i++){g.fillStyle=`rgba(200,220,255,${.15+r()*.6})`;g.beginPath();g.arc(r()*w,r()*h,.4+r()*1.1,0,7);g.fill()}return}
 const s=Math.max(190,w/7),pt=[],X=Math.ceil(w/s)+2,Y=Math.ceil(h/s)+2;for(let y=0;y<Y;y++)for(let x=0;x<X;x++)pt.push([(x-.5+(r()-.5)*.8)*s,(y-.5+(r()-.5)*.8)*s]);
 const ln=(a,b)=>{if(!a||!b)return;g.strokeStyle=`rgba(${40+r()*60|0},${120+r()*60|0},255,${.07+r()*.17})`;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 pt.forEach((p,i)=>{const e=(i+1)%X;if(e)ln(p,pt[i+1]);ln(p,pt[i+X]);if(e)ln(p,pt[i+X+1])})}
lines();let lt;addEventListener('resize',()=>{clearTimeout(lt);lt=setTimeout(()=>{lines();upd()},150)});
// globe: city positions are latitude and longitude
const C=[['SINGAPORE',1.35,103.82,2,'新加坡'],['KUALA LUMPUR',3.14,101.69,1,'吉隆坡'],['JAKARTA',-6.2,106.85,1,'雅加达'],['BANGKOK',13.75,100.5,1,'曼谷'],['MANILA',14.6,120.98,1,'马尼拉'],['BEIJING',39.9,116.4,0,'北京'],['SHANGHAI',31.23,121.47,0,'上海'],['HANGZHOU',30.27,120.15,0,'杭州'],['SHENZHEN',22.54,114.06,0,'深圳'],['HONG KONG',22.32,114.17,0,'香港'],['TOKYO',35.68,139.69,0,'东京'],['SEOUL',37.57,126.98,0,'首尔'],['HO CHI MINH',10.82,106.63,0,'胡志明市'],['DUBAI',25.2,55.27,0,'迪拜'],['RIYADH',24.7,46.7,0,'利雅得'],['SYDNEY',-33.87,151.21,0,'悉尼'],['MUNICH',48.14,11.58,0,'慕尼黑'],['LONDON',51.5,-.13,0,'伦敦']];
const gc=$('#globe'),gx=gc.getContext('2d'),gi=$('#ginfo'),rd=Math.PI/180;let lon=108,lat=12,S=0,hot=-1,dr=null,vis=true,pts=[];
const land=window.LAND||[];
const pj=(la,lo,k=1)=>{const a=la*rd,b=(lo-lon)*rd,t=lat*rd,r=S*.46*k,z=Math.sin(t)*Math.sin(a)+Math.cos(t)*Math.cos(a)*Math.cos(b);return[S/2+r*Math.cos(a)*Math.sin(b),S/2-r*(Math.cos(t)*Math.sin(a)-Math.sin(t)*Math.cos(a)*Math.cos(b)),z]};
const vec=(a,o)=>[Math.cos(a*rd)*Math.cos(o*rd),Math.cos(a*rd)*Math.sin(o*rd),Math.sin(a*rd)];
const arcs=C.slice(1).map(c=>{const a=vec(C[0][1],C[0][2]),b=vec(c[1],c[2]),w=Math.acos(a.reduce((s,x,i)=>s+x*b[i],0));return Array.from({length:41},(_,i)=>{const t=i/40,p=Math.sin((1-t)*w)/Math.sin(w),q=Math.sin(t*w)/Math.sin(w),v=a.map((x,j)=>p*x+q*b[j]);return[Math.asin(Math.max(-1,Math.min(1,v[2])))/rd,Math.atan2(v[1],v[0])/rd,1+Math.sin(Math.PI*t)*w*.13]})});
function draw(){const D=Math.min(2,devicePixelRatio||1),w=gc.clientWidth;if(!w)return;if(S!==w||gc.width!==(w*D|0)){S=w;gc.width=gc.height=w*D|0}
 gx.setTransform(D,0,0,D,0,0);gx.clearRect(0,0,S,S);const r=S*.46,m=S/2;let g=gx.createRadialGradient(m,m,r*.94,m,m,r*1.08);g.addColorStop(0,'rgba(74,125,255,.55)');g.addColorStop(1,'rgba(74,125,255,0)');gx.fillStyle=g;gx.fillRect(0,0,S,S);
 g=gx.createRadialGradient(m-r*.2,m-r*.25,r*.1,m,m,r);g.addColorStop(0,'#0c1c4a');g.addColorStop(1,'#01030a');gx.fillStyle=g;gx.beginPath();gx.arc(m,m,r,0,7);gx.fill();
 const path=(L,st,lw)=>{gx.strokeStyle=st;gx.lineWidth=lw;gx.beginPath();let on=false;for(const q of L){const p=pj(...q);if(p[2]>0||(q[2]>1&&Math.hypot(p[0]-m,p[1]-m)>r)){on?gx.lineTo(p[0],p[1]):gx.moveTo(p[0],p[1]);on=true}else on=false}gx.stroke()};
 for(let o=-180;o<180;o+=30)path(Array.from({length:37},(_,i)=>[i*5-90,o]),'rgba(120,160,255,.09)',1);for(let a=-60;a<=60;a+=30)path(Array.from({length:73},(_,i)=>[a,i*5]),'rgba(120,160,255,.09)',1);
 gx.fillStyle='rgba(120,170,255,.55)';const u=Math.max(1,S/560);for(const q of land){const p=pj(q[0],q[1]);if(p[2]>.04){gx.globalAlpha=.25+p[2]*.7;gx.fillRect(p[0]-u*.7,p[1]-u*.7,u*1.5,u*1.5)}}gx.globalAlpha=1;
 arcs.forEach((a,i)=>path(a,hot===i+1?'#fff':C[i+1][3]?'rgba(255,158,203,.8)':'rgba(110,243,255,.34)',hot===i+1?2:1.1));
 gx.font=`600 ${S<480?10:12}px "JetBrains Mono",monospace`;gx.textBaseline='middle';pts=[];const used=[];
 [...C.keys()].sort((a,b)=>(b===hot)-(a===hot)||C[b][3]-C[a][3]).forEach(i=>{const c=C[i],p=pj(c[1],c[2]);if(p[2]<.05)return;pts.push([i,p[0],p[1]]);const k=i===hot?2:c[3];gx.fillStyle='#fff';gx.beginPath();gx.arc(p[0],p[1],k?4:2.6,0,7);gx.fill();gx.strokeStyle=c[3]===2?'#ff9ecb':'#6ef3ff';gx.lineWidth=1;gx.beginPath();gx.arc(p[0],p[1],k===2?14:k?10:7,0,7);gx.stroke();
  const tw=gx.measureText(c[0]).width;for(const[x,y]of[[13,0],[-tw-13,0],[13,17],[-tw-13,17],[13,-17],[-tw-13,-17]]){const b=[p[0]+x-4,p[1]+y-9,tw+8,18];if(used.some(o=>b[0]<o[0]+o[2]&&o[0]<b[0]+b[2]&&b[1]<o[1]+o[3]&&o[1]<b[1]+b[3]))continue;used.push(b);if(c[3]||i===hot){gx.fillStyle='rgba(3,6,16,.85)';gx.fillRect(...b)}gx.fillStyle='#fff';gx.fillText(c[0],p[0]+x,p[1]+y);break}})}
const near=e=>{const b=gc.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let k=-1,d=20;pts.forEach(p=>{const h=Math.hypot(p[1]-x,p[2]-y);if(h<d){d=h;k=p[0]}});return k};
const info=()=>{gi.classList.toggle('on',hot>=0);if(hot>=0){gi.innerHTML='<b></b> <i style="font-style:normal"></i><span></span>';gi.children[0].textContent=C[hot][4];gi.children[1].textContent=C[hot][0];gi.children[2].textContent=hot?'连接 新加坡':'全球总部'}};
gc.style.touchAction='pan-y';gc.onpointerdown=e=>{dr=[e.clientX,e.clientY,lon,lat];gc.setPointerCapture(e.pointerId);gc.classList.add('drag');hot=near(e);info();draw()};
gc.onpointermove=e=>{if(dr){lon=dr[2]-(e.clientX-dr[0])*.28;lat=Math.max(-55,Math.min(55,dr[3]+(e.clientY-dr[1])*.28));draw()}else{const k=near(e);if(k!==hot){hot=k;info();draw()}}};
gc.onpointerup=gc.onpointercancel=()=>{dr=null;gc.classList.remove('drag')};gc.onpointerleave=()=>{if(!dr){hot=-1;info()}};
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(gc);new ResizeObserver(draw).observe(gc);document.fonts?.ready.then(draw);
if(!calm){let last=0;const spin=t=>{if(vis&&!dr&&hot<0&&t-last>33){lon+=Math.min(60,t-last)*.0022;last=t;draw()}requestAnimationFrame(spin)};requestAnimationFrame(spin)}
}
