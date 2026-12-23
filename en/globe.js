// Home globe: Singapore hub, city links with travelling lights, drag with inertia, click a city for its events
(()=>{
const gc=document.getElementById('globe'),gi=document.getElementById('ginfo'),W=window.WORLD;if(!gc||!W)return;
const g=gc.getContext('2d'),D2=Math.PI/180,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=7;
// name, lat, lon, rank (3 hub, 2 boxed, 1 linked, 0 quiet), Chinese name, words that name it in the event list, node section
const C=[['SINGAPORE',1.3,103.85,3,'Singapore',/Singapore|新加坡/,'singapore'],['KUALA LUMPUR',3.14,101.69,2,'Kuala Lumpur',/Kuala Lumpur|吉隆坡|TRX/,'malaysia'],['JAKARTA',-6.2,106.85,2,'Jakarta',/Jakarta|雅加达/,'indonesia'],['BANGKOK',13.75,100.5,2,'Bangkok',/Bangkok|曼谷/,'thailand'],['MANILA',14.6,120.98,2,'Manila',/Manila|马尼拉/],
['TOKYO',35.68,139.69,1,'Tokyo',/Tokyo|东京/,'japan'],['SHENZHEN',22.54,114.06,1,'Shenzhen',/Shenzhen|深圳/,'china'],['HONG KONG',22.3,114.17,1,'Hong Kong',/Hong Kong|香港/],['CHENGDU',30.57,104.07,1,'Chengdu',/Chengdu|成都/],['DUBAI',25.2,55.27,1,'Dubai',/Dubai|迪拜/,'middle'],['SYDNEY',-33.87,151.21,1,'Sydney',/Sydney|悉尼/],['NEW YORK',40.7,-74,1,'New York',/New York|纽约/],
['BEIJING',39.9,116.4,0,'Beijing',/Beijing|北京/],['SHANGHAI',31.23,121.47,0,'Shanghai',/Shanghai|上海/],['HANGZHOU',30.27,120.15,0,'Hangzhou',/Hangzhou|杭州/],['GUANGZHOU',23.13,113.26,0,'Guangzhou',/Guangzhou|广州/],['NANNING',22.82,108.32,0,'Nanning',/Nanning|南宁/],["XI'AN",34.34,108.94,0,'Xi’an',/Xi'an|西安/],['DALIAN',38.91,121.6,0,'Dalian',/Dalian|大连/],['SEOUL',37.57,126.98,0,'Seoul',/Seoul|首尔/],['OSAKA',34.69,135.5,0,'Osaka',/Osaka|大阪/],['HANOI',21.03,105.85,0,'Hanoi',/Hanoi|河内/],['HO CHI MINH',10.82,106.63,0,'Ho Chi Minh City',/Ho Chi Minh|胡志明/,'vietnam'],['MELBOURNE',-37.8,144.96,0,'Melbourne',/Melbourne|墨尔本/],['AUCKLAND',-36.85,174.76,0,'Auckland',/Auckland|奥克兰/],['RIYADH',24.7,46.7,0,'Riyadh',/Riyadh|利雅得/,'middle'],['MUNICH',48.14,11.58,0,'Munich',/Munich|慕尼黑/,'europe'],['LONDON',51.5,-.13,0,'London',/London|伦敦/,'europe']];
const N=[['THAILAND',16.6,102,1],['MALAYSIA',5.6,109.5,1],['INDONESIA',-11.3,115,1],['PHILIPPINES',9.6,126.5,1],['CHINA',34.5,101,0],['INDIA',21.5,79,0],['JAPAN',39.8,143.5,0],['MONGOLIA',46.5,103,0],['RUSSIA',60,100,0],['AUSTRALIA',-25,134,0],['VIETNAM',14.8,109.8,0],['SAUDI ARABIA',22,43,0]];
const V=(la,lo)=>{const a=la*D2,b=lo*D2,c=Math.cos(a);return[c*Math.cos(b),c*Math.sin(b),Math.sin(a)]};
const pack=L=>L.map(r=>{const o=new Float32Array(r.length/2*3);for(let i=0;i<r.length/2;i++)o.set(V(r[i*2+1]/10,r[i*2]/10),i*3);return o});
const dn=W.dots.length/3,dots=new Float32Array(dn*3),hi=new Uint8Array(dn);for(let i=0;i<dn;i++){dots.set(V(W.dots[i*3+1]/10,W.dots[i*3]/10),i*3);hi[i]=W.dots[i*3+2]}
const coast=pack(W.coast),focus=pack(W.focus),cv=C.map(c=>V(c[1],c[2])),nv=N.map(c=>V(c[1],c[2]));
const grat=[];for(let o=-180;o<180;o+=30)grat.push(Float32Array.from(Array.from({length:37},(_,i)=>V(i*5-90,o)).flat()));for(let a=-60;a<=60;a+=30)grat.push(Float32Array.from(Array.from({length:73},(_,i)=>V(a,i*5)).flat()));
const K=64,link=(a,b)=>{const w=Math.acos(Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),o=new Float32Array((K+1)*3);for(let i=0;i<=K;i++){const t=i/K,p=Math.sin((1-t)*w)/Math.sin(w),q=Math.sin(t*w)/Math.sin(w),h=1+Math.sin(Math.PI*t)*Math.min(.3,.03+w*.17);for(let j=0;j<3;j++)o[i*3+j]=(p*a[j]+q*b[j])*h}return o};
const arcs=C.map((c,i)=>c[3]===3||!c[3]?null:{i,p:link(cv[0],cv[i]),s:.00016+(i%4)*.00003,o:(i*.37)%1});
let lon=108,lat=11,vx=0,vy=0,S=0,hot=-1,pin=-1,dr=null,fly=null,idle=0,vis=true,pts=[],born=0,m=[],now=0;
const HOME=[108,11],aim=()=>{const a=lat*D2,b=lon*D2,s=Math.sin(a),c=Math.cos(a),u=Math.sin(b),v=Math.cos(b);m=[-u,v,0,-s*v,-s*u,c,c*v,c*u,s]};
const X=(p,i)=>S/2+S*.46*(m[0]*p[i]+m[1]*p[i+1]),Y=(p,i)=>S/2-S*.46*(m[3]*p[i]+m[4]*p[i+1]+m[5]*p[i+2]),Z=(p,i)=>m[6]*p[i]+m[7]*p[i+1]+m[8]*p[i+2];
const trace=p=>{let on=false;for(let i=0;i<p.length;i+=3){if(Z(p,i)>0){on?g.lineTo(X(p,i),Y(p,i)):g.moveTo(X(p,i),Y(p,i));on=true}else on=false}};
const lines=(L,st,w)=>{g.strokeStyle=st;g.lineWidth=w;g.beginPath();L.forEach(trace);g.stroke()};
const seen=(x,y,z)=>z>0||Math.hypot(x-S/2,y-S/2)>S*.46;
function draw(t){
 const w=gc.clientWidth;if(!w)return;const D=Math.min(2,devicePixelRatio||1);if(S!==w||gc.width!==(w*D|0)){S=w;gc.width=gc.height=w*D|0}
 aim();g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,S,S);const r=S*.46,c=S/2,u=Math.max(.75,S/900),sel=pin>=0?pin:hot,small=S<520;
 let q=g.createRadialGradient(c,c,r*.94,c,c,r*1.085);q.addColorStop(0,'rgba(74,125,255,.6)');q.addColorStop(1,'rgba(74,125,255,0)');g.fillStyle=q;g.fillRect(0,0,S,S);
 q=g.createRadialGradient(c-r*.12,c+r*.02,r*.05,c,c,r);q.addColorStop(0,'#0a1a44');q.addColorStop(.55,'#050d26');q.addColorStop(1,'#01030a');g.fillStyle=q;g.beginPath();g.arc(c,c,r,0,TAU);g.fill();
 lines(grat,'rgba(120,160,255,.06)',1);
 // land dots in four depth steps, so each frame needs only a few fills
 const B=[[],[],[],[]],F=[];for(let i=0;i<dn;i++){const j=i*3,z=Z(dots,j);if(z<.03)continue;(hi[i]?F:B[Math.min(3,z*4|0)]).push(j)}
 B.forEach((b,k)=>{g.fillStyle=`rgba(122,160,255,${.2+k*.13})`;g.beginPath();const z=u*1.5;for(const j of b)g.rect(X(dots,j)-z/2,Y(dots,j)-z/2,z,z);g.fill()});
 lines(coast,'rgba(110,145,255,.3)',.8);
 const br=calm?.8:.72+Math.sin(t*.0016)*.16;lines(focus,`rgba(60,220,240,${.1*br})`,7*u);lines(focus,`rgba(80,230,245,${.22*br})`,3.4*u);lines(focus,`rgba(120,243,255,${br})`,1.3*u);
 g.fillStyle='rgba(205,248,255,.92)';g.beginPath();for(const j of F){const z=u*2;g.rect(X(dots,j)-z/2,Y(dots,j)-z/2,z,z)}g.fill();
 // links
 g.lineCap='round';for(const a of arcs){if(!a)continue;const P=a.p,on=sel===a.i,dim=sel>0&&!on,al=dim?.2:1,grow=calm?1:Math.max(0,Math.min(1,(t-born-500-a.i*110)/900)),end=Math.round(K*(1-(1-grow)**3));if(end<1)continue;
  const seg=(f,e)=>{g.beginPath();let on=false;for(let i=f;i<=e;i++){const j=i*3,x=X(P,j),y=Y(P,j);if(seen(x,y,Z(P,j))){on?g.lineTo(x,y):g.moveTo(x,y);on=true}else on=false}g.stroke()};
  g.strokeStyle=`rgba(70,190,255,${.16*al})`;g.lineWidth=(on?12:8)*u;seg(0,end);g.strokeStyle=on?'#fff':`rgba(140,220,255,${.82*al})`;g.lineWidth=(on?3:C[a.i][3]===2?2.3:2)*u;seg(0,end);
  if(!calm&&grow===1){for(let d=0;d<2;d++){let h=(t*a.s+a.o+d*.5)%1;if(d)h=1-h;const k=h*K,s=d?1:-1;for(let n=9;n>0;n--){const f=k+s*n*.8,e=k+s*(n-1)*.8;if(Math.min(f,e)<0||Math.max(f,e)>K)continue;const A=lerp(P,f),E=lerp(P,e);if(!A||!E)continue;g.strokeStyle=`rgba(225,250,255,${(1-n/10)*.85*al})`;g.lineWidth=(3.4-n*.24)*u;g.beginPath();g.moveTo(...A);g.lineTo(...E);g.stroke()}
   const H=lerp(P,k);if(H){g.fillStyle=`rgba(255,255,255,${al})`;g.beginPath();g.arc(H[0],H[1],2.6*u,0,TAU);g.fill()}}}}
 // cities
 pts=[];const used=[],free=b=>!used.some(o=>b[0]<o[0]+o[2]&&o[0]<b[0]+b[2]&&b[1]<o[1]+o[3]&&o[1]<b[1]+b[3]);
 const ord=[...C.keys()].sort((a,b)=>(b===sel)-(a===sel)||C[b][3]-C[a][3]);
 for(const i of ord){const k=C[i][3],z=Z(cv[i],0);if(z<.06)continue;const x=X(cv[i],0),y=Y(cv[i],0);pts.push([i,x,y]);used.push([x-5,y-5,10,10]);const on=i===sel,al=k||on?1:Math.min(.62,z);
  if(k||on){const R=(k===3?15:11)*u+4;if(!calm){const h=(t*.0005+i*.21)%1;g.strokeStyle=k===3?`rgba(255,158,203,${(1-h)*.8})`:`rgba(110,243,255,${(1-h)*.6})`;g.lineWidth=1.2;g.beginPath();g.arc(x,y,R*(.5+h*(k===3?2.1:1.5)),0,TAU);g.stroke()}g.strokeStyle=k===3?'rgba(255,255,255,.7)':'rgba(110,243,255,.55)';g.lineWidth=1;g.beginPath();g.arc(x,y,R,0,TAU);g.stroke()}
  g.fillStyle=`rgba(255,255,255,${al})`;g.beginPath();g.arc(x,y,(k===3?5:k?4:2.4)*Math.max(.85,u),0,TAU);g.fill()}
 for(const i of ord){const p=pts.find(o=>o[0]===i);if(!p)continue;const k=C[i][3],on=i===sel;if(small&&!k&&!on)continue;const f=small?(k>1||on?10:9):k||on?13:11;g.font=`${k===1||on?700:k?500:400} ${f}px "JetBrains Mono",monospace`;g.textBaseline='middle';const box=k>1||on,w=g.measureText(C[i][0]).width,hq=k===3&&!small,ph=box?(hq?38:f+13):f+5,pw=w+(box?18:6),L=['KUALA LUMPUR','BANGKOK','JAKARTA','CHENGDU','DUBAI','BEIJING','HANGZHOU'].includes(C[i][0]),e=box?16:9;
  const R=[e,-ph/2],Q=[-pw-e,-ph/2],T=L?[Q,R]:[R,Q],all=[...T,...[1,-1,2,-2,3].flatMap(s=>T.map(o=>[o[0],o[1]+s*(ph*1.06)]))].filter(o=>k||on||o[0]===T[0][0]);
  for(const o of all){const b=[p[1]+o[0],p[2]+o[1],pw,ph];if(b[0]<0||b[0]+b[2]>S||!free(b)||(!k&&!on&&[b[0],b[0]+pw].some(q=>Math.hypot(q-c,b[1]+ph/2-c)>r-4)))continue;used.push(b);
   if(box){if(o!==T[0]){g.strokeStyle='rgba(110,243,255,.4)';g.lineWidth=1;g.beginPath();g.moveTo(p[1],p[2]);g.lineTo(o[0]>0?b[0]:b[0]+pw,b[1]+ph/2);g.stroke()}g.fillStyle='rgba(2,6,16,.84)';g.strokeStyle=on||k===3?'rgba(255,255,255,.9)':'rgba(90,200,215,.5)';g.lineWidth=1;g.beginPath();g.roundRect(...b,4);g.fill();g.stroke()}
   g.fillStyle=k||on?'#fff':'rgba(190,205,235,.62)';g.fillText(C[i][0],b[0]+(box?9:3),hq?b[1]+12:b[1]+ph/2+.5);if(hq){g.font='600 10px "JetBrains Mono",monospace';g.fillStyle='#ff9ecb';g.fillText('HQ',b[0]+9,b[1]+27)}break}}
 if(!small){g.font='400 11px "JetBrains Mono",monospace';if('letterSpacing' in g)g.letterSpacing='3px';N.forEach((n,i)=>{const z=Z(nv[i],0);if(z<.25)return;const w=g.measureText(n[0]).width,x=X(nv[i],0)-w/2,y=Y(nv[i],0),b=[x-2,y-8,w+4,16];if(!free(b))return;used.push(b);g.fillStyle=n[3]?'rgba(110,235,250,.85)':`rgba(140,160,210,${.5*z})`;g.fillText(n[0],x,y)});if('letterSpacing' in g)g.letterSpacing='0px'}
}
const lerp=(P,k)=>{const i=Math.min(K-1,k|0),f=k-i,a=i*3,b=a+3,x=X(P,a)*(1-f)+X(P,b)*f,y=Y(P,a)*(1-f)+Y(P,b)*f;return seen(x,y,Z(P,a))?[x,y]:null};
// real events, read from the page itself
const rows=[...document.querySelectorAll('#album .row')],up=[...document.querySelectorAll('.xp[data-p="3"] details[data-c="upcoming"]')];
const place=(i,r)=>{const s=(r.querySelector('.at')?.textContent||'');return C[i][5].test(s)},EV=C.map((c,i)=>rows.filter(r=>place(i,r)));
const UP=C.map(c=>up.filter(d=>{const L=[...d.querySelector('summary').querySelectorAll('*')].filter(e=>!e.children.length).map(e=>e.textContent.trim()).filter(s=>s&&s!=='＋');return L.length&&c[5].test(L[L.length-1])}));
const el=(n,c,t)=>{const e=document.createElement(n);if(c)e.className=c;if(t)e.textContent=t;return e};
function card(){const i=pin>=0?pin:hot;gc.classList.toggle('pt',hot>=0);gi.classList.toggle('on',i>=0);gi.classList.toggle('pin',pin>=0);if(i<0)return;gi.textContent='';const c=C[i],ev=EV[i],nx=UP[i];
 const h=el('div','gt');h.append(el('b','',c[4]));if(pin>=0){const x=el('button','gx','×');x.type='button';x.setAttribute('aria-label','Close');x.onclick=()=>{pin=-1;hot=-1;idle=now;card()};h.append(x)}gi.append(h);
 gi.append(el('span','gr',c[3]===3?'Global headquarters · linking Asia from Singapore':ev.length?'A city we have been to':nx.length?'Coming soon':c[3]?'A city we are connecting':'A city we are watching'));
 if(ev.length||nx.length){const s=el('div','gst');if(ev.length){const d=el('div');d.append(el('b','',ev.length),el('small','',ev.length>1?'past events':'past event'));s.append(d)}if(nx.length){const d=el('div');d.append(el('b','',nx.length),el('small','',nx.length>1?'upcoming events':'upcoming event'));s.append(d)}gi.append(s)}
 const n=nx[0]?.querySelector('h3,h4,b');if(ev[0])gi.append(el('span','ge','Latest: '+ev[0].querySelector('h3').textContent));
 if(pin>=0){const a=el('div','ga');if(ev.length){const b=el('button','','See events here →');b.type='button';b.onclick=()=>{const al=document.getElementById('album');al.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'});al.scrollTo({left:al.scrollLeft+ev[0].getBoundingClientRect().left-al.getBoundingClientRect().left-parseFloat(getComputedStyle(al).paddingLeft),behavior:calm?'auto':'smooth'})};a.append(b)}
  const d=c[6]&&document.querySelector(`.nd2[data-region^="${c[6]}"]`);if(d){const b=el('button','','See this location →');b.type='button';b.onclick=()=>{document.querySelector('.xtabs button[data-x="2"]').click();document.querySelectorAll('.nd2').forEach(x=>x.open=x===d);d.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})};a.append(b)}
  if(!a.children.length&&!nx.length)a.append(el('span','','No events recorded here yet'));gi.append(a)}
 else gi.append(el('i','',i===0?'Connected to '+C.filter(c=>c[3]===1||c[3]===2).map(c=>c[4]).join(' · '):'Tap for details'))}
const near=(e,R=22)=>{const b=gc.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;let k=-1,d=R;pts.forEach(p=>{const h=Math.hypot(p[1]-x,p[2]-y)-(C[p[0]][3]?4:0);if(h<d){d=h;k=p[0]}});return k};
gc.style.touchAction='pan-y';
gc.onpointerdown=e=>{dr={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()};vx=vy=0;fly=null;gc.setPointerCapture(e.pointerId);gc.classList.add('drag')};
gc.onpointermove=e=>{if(dr){const t=performance.now(),dx=e.clientX-dr.x,dy=e.clientY-dr.y,dt=Math.max(8,t-dr.t),s=130/S;lon-=dx*s;lat=Math.max(-55,Math.min(60,lat+dy*s));vx=.6*vx+.4*(-dx*s/dt);vy=.6*vy+.4*(dy*s/dt);dr.x=e.clientX;dr.y=e.clientY;dr.t=t;if(calm)draw(now)}else if(e.pointerType==='mouse'){const k=near(e);if(k!==hot){hot=k;card();if(calm)draw(now)}}};
gc.onpointerup=e=>{if(!dr)return;const tap=Math.hypot(e.clientX-dr.sx,e.clientY-dr.sy)<6;if(performance.now()-dr.t>90)vx=vy=0;dr=null;idle=performance.now();gc.classList.remove('drag');if(tap){vx=vy=0;const k=near(e,e.pointerType==='mouse'?22:34);pin=k===pin?-1:k;hot=-1;if(pin>=0)to(C[pin][2]+(C[pin][2]<90||C[pin][2]>130?0:3),Math.max(-20,Math.min(34,C[pin][1]-4)));card();if(calm){if(fly){lon=fly.b[0];lat=fly.b[1];fly=null}draw(now)}}};
gc.onpointercancel=()=>{dr=null;vx=vy=0;gc.classList.remove('drag')};gc.onpointerleave=()=>{if(!dr&&hot>=0){hot=-1;card();if(calm)draw(now)}};
const wrap=d=>((d+540)%360+360)%360-180,to=(o,a,ms=1100)=>{fly={t:performance.now(),ms,a:[lon,lat],b:[lon+wrap(o-lon),a]}};
gc.tabIndex=0;gc.onkeydown=e=>{const d={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(d){e.preventDefault();to(lon+d[0],Math.max(-55,Math.min(60,lat+d[1])),350);idle=performance.now();if(calm){[lon,lat]=fly.b;fly=null;draw(now)}}else if(e.key==='Escape'&&pin>=0){pin=-1;card()}};
new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(gc);new ResizeObserver(()=>draw(now||performance.now())).observe(gc);document.fonts?.ready.then(()=>draw(now||performance.now()));
if(calm){born=-1e6;draw(0);return}
born=performance.now();lon=HOME[0]-75;lat=24;to(...HOME,2300);let last=0;
const step=t=>{requestAnimationFrame(step);if(!vis||document.hidden||t-last<24)return;const dt=Math.min(60,t-last);last=now=t;
 if(fly){const k=Math.min(1,(t-fly.t)/fly.ms),e=1-(1-Math.max(0,k))**4;lon=fly.a[0]+(fly.b[0]-fly.a[0])*e;lat=fly.a[1]+(fly.b[1]-fly.a[1])*e;if(k===1){fly=null;idle=t}}
 else if(!dr){if(Math.abs(vx)+Math.abs(vy)>.0006){lon+=vx*dt;lat=Math.max(-55,Math.min(60,lat+vy*dt));const f=Math.exp(-dt/420);vx*=f;vy*=f;idle=t}
  else if(pin<0&&hot<0){if(t-idle>7000&&Math.abs(wrap(lon-HOME[0]))+Math.abs(lat-HOME[1])>16)to(...HOME,2600);else{lon+=Math.cos(t*.00022)*dt*.0021;lat+=Math.sin(t*.00017)*dt*.0004}}}
 draw(t)};requestAnimationFrame(step);
window.__globe={C,EV,UP,get pts(){return pts}};
})();
