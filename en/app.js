{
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
// links back from the business pages: #business-0 to #business-6 open that business
const bz=location.hash.match(/^#business-([0-6])$/);if(bz){$$('.hexb')[bz[1]].click();addEventListener('load',()=>document.getElementById('explore').scrollIntoView())}
$$('.xall').forEach(b=>b.onclick=()=>$$('details',b.closest('.xp')).forEach(d=>d.open=b.dataset.all==='1'));
// dated events change status by themselves: upcoming, under way, ended
$$('[data-when]').forEach(e=>{const[a,b]=e.dataset.when.split('/').map(x=>+new Date(x)),n=Date.now();if(n<a)return;const end=n>b,t=end?'Ended':'In progress';e.querySelectorAll('.ac>span,.xbadge,.os>span,.live>span').forEach(x=>x.textContent=t);
 if(e.matches('details')){const f=$('#x3f'),k=end?'past':'ongoing',sp=c=>$('[data-c="'+c+'"]',f)?.lastChild;const o=sp(e.dataset.c),p=sp(k);if(o&&p){o.textContent=' '+(parseInt(o.textContent)-1);p.textContent=' '+(parseInt(p.textContent)+1)}e.dataset.c=k}
 if(end&&!e.matches('a'))e.querySelectorAll('.pub,.x3 .btn').forEach(x=>x.hidden=true)});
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
const pg=$('#pg');let set=[],pi=0,back;const pv=()=>{$('img',pg).src='../p/'+set[pi]+'.jpg';$('.pgc',pg).textContent=(pi+1)+' / '+set.length;$('figure',pg).scrollTop=0};
$('img',pg).onload=e=>pg.classList.toggle('tall',e.target.naturalHeight>e.target.naturalWidth*2);
const shut=()=>{pg.classList.remove('on');back?.focus({preventScroll:true})};
$$('.rpic[data-ph]').forEach(b=>b.onclick=()=>{back=b;set=b.dataset.ph.split(' ');pi=0;const r=b.closest('.row');$('figcaption b',pg).textContent=$('h3',r).textContent;$('figcaption span',pg).textContent=$('p',r).textContent;$('img',pg).alt=$('h3',r).textContent;pg.classList.toggle('one',set.length<2);pv();pg.classList.add('on');$('.pgx',pg).focus()});
const st=d=>{pi=(pi+d+set.length)%set.length;pv()};$('.pgx',pg).onclick=shut;$('.pgp',pg).onclick=()=>st(-1);$('.pgn',pg).onclick=()=>st(1);pg.onclick=e=>{if(e.target===pg)shut()};
addEventListener('keydown',e=>{if(pg.classList.contains('on')){if(e.key==='Escape')shut();if(e.key==='ArrowLeft')st(-1);if(e.key==='ArrowRight')st(1)}else if(e.key==='Escape')menu(false)});
$('#cpmail').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('service@aispacehub.ai');b.classList.add('ok');b.title='Copied';setTimeout(()=>{b.classList.remove('ok');b.title='Copy email address'},1600)}catch(x){}};
// background: triangle lines (light) or stars (dark)
const seed=n=>()=>(n=(n*16807)%2147483647)/2147483647;
function lines(){const lt=R.classList.contains('light'),c=$(lt?'#ltlines':'#stars'),w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext('2d'),r=seed(77);
 if(!lt){for(let i=0;i<w*h/5200;i++){g.fillStyle=`rgba(200,220,255,${.15+r()*.6})`;g.beginPath();g.arc(r()*w,r()*h,.4+r()*1.1,0,7);g.fill()}return}
 const s=Math.max(190,w/7),pt=[],X=Math.ceil(w/s)+2,Y=Math.ceil(h/s)+2;for(let y=0;y<Y;y++)for(let x=0;x<X;x++)pt.push([(x-.5+(r()-.5)*.8)*s,(y-.5+(r()-.5)*.8)*s]);
 const ln=(a,b)=>{if(!a||!b)return;g.strokeStyle=`rgba(${40+r()*60|0},${120+r()*60|0},255,${.07+r()*.17})`;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()};
 pt.forEach((p,i)=>{const e=(i+1)%X;if(e)ln(p,pt[i+1]);ln(p,pt[i+X]);if(e)ln(p,pt[i+X+1])})}
lines();let lt;addEventListener('resize',()=>{clearTimeout(lt);lt=setTimeout(()=>{lines();upd()},150)});
}
