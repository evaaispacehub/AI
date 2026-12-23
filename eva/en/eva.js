const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// roles
const R=[['AI SpaceHub 创始人','Founder, AI SpaceHub'],['全球 AI KOL & GTM 网络联合发起人','Co-initiator, Global AI KOL & GTM Network'],['新加坡教育文化促进会 AI 顾问','AI Advisor, Singapore Education and Culture Promotion Association'],['IBA AI 商务拓展负责人','AI Business Development Lead, IBA']];
const role=$('#role'),dots=$('.dots');let ri=0,rt;
R.forEach((r,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',r[1]);b.onclick=()=>{clearInterval(rt);show(i)};dots.append(b)});
function mark(){[...dots.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===ri))}
function show(i){ri=i;mark();role.classList.add('sw');setTimeout(()=>{$('.zh',role).textContent=R[i][1];role.classList.remove('sw')},calm?0:280)}
mark();if(!calm)rt=setInterval(()=>document.hidden||show((ri+1)%R.length),3800);
// light follows the pointer
const h=$('.hero'),sun=$('.sun');h.addEventListener('pointermove',e=>{const b=h.getBoundingClientRect();sun.style.setProperty('--x',e.clientX-b.left+'px');sun.style.setProperty('--y',e.clientY-b.top+'px')});
// run illustrations only while visible; count numbers once
const io=new IntersectionObserver(es=>es.forEach(e=>{e.target.classList.toggle('on',e.isIntersecting||e.target.matches('li'))}),{threshold:.2});
$$('.cards article,.now li').forEach(e=>e.matches('li')?new IntersectionObserver((x,o)=>{if(x[0].isIntersecting){e.classList.add('on');o.disconnect()}},{threshold:.4}).observe(e):io.observe(e));
const nums=$$('[data-n]');new IntersectionObserver((x,o)=>{if(!x[0].isIntersecting)return;o.disconnect();if(calm)return;const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/1500),k=1-Math.pow(1-p,4);nums.forEach(n=>n.textContent=Math.round(n.dataset.n*k));if(p<1)requestAnimationFrame(f)})(t0)},{threshold:.4}).observe($('.nums dl'));
$$('.path li').forEach((e,i)=>e.style.setProperty('--i',i));new IntersectionObserver((x,o)=>{if(x[0].isIntersecting){$('.path').classList.add('on');o.disconnect()}},{threshold:.15}).observe($('.path ol'));
// contour map, marching squares over a drifting field
const cv=$('#topo'),g=cv.getContext('2d');let vis=false,last=0,W,H;const C=22;
function size(){const d=Math.min(devicePixelRatio||1,2),r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)}
const fld=(x,y,t)=>Math.sin(x*.0042+t)+Math.sin(y*.0061-t*.7)+Math.sin((x+y)*.0033+t*.5)+Math.sin(Math.hypot(x-W*.7,y-H*.35)*.0085-t*.9);
function draw(t){g.clearRect(0,0,W,H);const nx=Math.ceil(W/C)+1,ny=Math.ceil(H/C)+1,v=new Float32Array(nx*ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)v[j*nx+i]=fld(i*C,j*C,t);
 g.lineWidth=1.2;g.strokeStyle='rgba(190,140,82,.34)';g.beginPath();
 for(let L=-3;L<=3;L+=.42)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=v[j*nx+i],b=v[j*nx+i+1],c=v[(j+1)*nx+i+1],d=v[(j+1)*nx+i],p=[],x=i*C,y=j*C;
  if(a<L!==b<L)p.push(x+C*(L-a)/(b-a),y);if(b<L!==c<L)p.push(x+C,y+C*(L-b)/(c-b));if(d<L!==c<L)p.push(x+C*(L-d)/(c-d),y+C);if(a<L!==d<L)p.push(x,y+C*(L-a)/(d-a));
  for(let q=0;q+3<p.length;q+=4){g.moveTo(p[q],p[q+1]);g.lineTo(p[q+2],p[q+3])}}g.stroke()}
function loop(t){if(!vis)return;if(t-last>40){last=t;draw(t/9000)}requestAnimationFrame(loop)}
size();draw(1);addEventListener('resize',()=>{size();draw(last/9000)});if(!calm)new IntersectionObserver(x=>{const w=vis;vis=x[0].isIntersecting;if(vis&&!w)requestAnimationFrame(loop)}).observe(cv);
// route
const T=[{n:'Speaking and hosting',a:'#1d43b5',c:'#e6ebf8',i:'stage',k:'Panel at Applied AI Summit, Sands Expo',l:[['11.07','AI for Good forum, panel moderator','The Enterprise AI Stack, Shangri-La Singapore'],['11.03','Guest speaker, reading session of “Smiling at the Storms, Walking the Path of Giving”','Founder talk, Singapore'],['10.16','Emerald Insight Summit, “Restarting growth”','Singapore Management University'],['09.17','Applied AI Summit by Baijing, panel guest','AI in global expansion, Marina Bay Sands'],['08.03','Founder Park AGI Playground, invited creator','Gardens by the Bay, Singapore']]},
{n:'Co-hosted',a:'#762a5b',c:'#f6e6ef',i:'mic',k:'At the AI Investment Open Mic',l:[['11.25','Kuala Lumpur AI Founders Meetup','Our first in the city, Exchange 106'],['11.21','Closed-door session on global AI investment','With Implic Capital & IC Combinator, Singapore'],['11','Co-initiated the Shanghai–Singapore AI Agent Global Challenge','Shanghai'],['11.06','Embodied AI session × ConNeXT','From lab to industry, YMCA'],['09.11','AI × Quant Lab co-creation lab','With NUS ConNeXT, Singapore'],['08.18','AI Investment Open Mic · launch of the Future AI Investors Competition','Singapore'],['07.16','AI Open Mic × Ahaya','Singapore']]},
{n:'Around the world',a:'#0d5a50',c:'#e0eeeb',i:'ecer',k:'ECER exchange, East Coast Economic Region, Malaysia',l:[['12.17','Bangkok · first AI meetup','Our first in the city'],['12','Kuala Lumpur · ECER investment exchange','Energy and AI infrastructure'],['09','Beijing · Global Fred Award and trade and culture forum','International trade forum'],['08','Jakarta · JABABEKA visit','Site visit and partnership talks'],['08','Shenzhen · AI SpaceHub × OpenMax China tour','First stop, Shenzhen'],['06','Tokyo · exchange with a TikTok livestream base team','Partner exchange']]}];
const tb=$('.tabs'),st=$('.stage'),li=$('#rlist');T.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.role='tab';b.textContent=t.n;b.style.setProperty('--a',t.a);b.onclick=()=>tab(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=(i+d+3)%3;tab(n);tb.children[n].focus()}};tb.append(b);if(i)new Image().src=`../img/${t.i}.jpg`});
function tab(i,first){const t=T[i];[...tb.children].forEach((b,j)=>{b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1});st.style.setProperty('--a',t.a);st.style.setProperty('--c',t.c);li.replaceChildren(...t.l.map((r,j)=>{const e=document.createElement('li');e.style.setProperty('--i',j);const m=document.createElement('time'),d=document.createElement('div'),b=document.createElement('b'),s=document.createElement('small');m.textContent=r[0];b.textContent=r[1];s.textContent=r[2];d.append(b,s);e.append(m,d);return e}));
 const set=()=>{$('#rimg').src=`../img/${t.i}.jpg`;$('#rimg').alt=t.k;$('#rcap').textContent=t.k;st.classList.remove('sw')};if(first||calm)set();else{st.classList.add('sw');setTimeout(set,300)}}
tab(0,true);
$('#share').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText('https://eva.aispacehub.ai/en/');b.textContent='Copied'}catch(x){b.textContent='eva.aispacehub.ai'}setTimeout(()=>b.textContent='Copy page link',1800)};
