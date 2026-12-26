// The network on the partnership and conference pages: every circle is the photo of one event (data-net: [role, date, name], in the order of ev.webp).
document.querySelectorAll('figure.net').forEach(F=>{const N=JSON.parse(F.dataset.net),C=['#ff5c8a','#f3a33c','#7c86ff','#3fd6b4','#c9b6ff'],c=F.querySelector('canvas'),x=c.getContext('2d'),B=[...F.querySelectorAll('button')],tip=F.querySelector('.tip'),d=Math.min(2,devicePixelRatio||1),still=matchMedia('(prefers-reduced-motion:reduce)').matches,im=new Image;
let P=[],K=[],W=0,H=0,pick=-1,hot=-1,raf=0,seen=true;im.src=F.dataset.img;
function lay(){W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;const m=W<760,cx=m?W/2:W*.58,cy=m?H*.61:H*.5,rx=m?W*.32:W*.27,ry=m?H*.22:H*.25,g=[-2.35,-.75,.55,1.75,2.95];let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
 const X=k=>cx+Math.cos(g[k])*rx,Y=k=>cy+Math.sin(g[k])*ry;
 P=N.map((n,i)=>({g:n[0],n,i,r:(m?13:19)+r()*(m?9:15),x:X(n[0])+(r()-.5)*90,y:Y(n[0])+(r()-.5)*90,q:r()*6}));
 for(let i=0;i<110;i++){const k=i%5;P.push({g:k,r:1.5+r()*2.5,x:X(k)+(r()-.5)*rx*1.6,y:Y(k)+(r()-.5)*ry*1.7,q:r()*6})}
 for(let t=0;t<160;t++)for(const p of P){if(p.n){p.x+=(X(p.g)-p.x)*.02;p.y+=(Y(p.g)-p.y)*.02}
  for(const o of P){if(o===p)continue;const a=p.x-o.x,b=p.y-o.y,h=Math.hypot(a,b)||1,w=p.r+o.r+5;if(h<w){const f=(w-h)/h*.5;p.x+=a*f;p.y+=b*f}}
  p.x=Math.max(p.r+8,Math.min(W-p.r-8,p.x));p.y=Math.max(p.r+(m?178:8),Math.min(H-p.r-44,p.y))}
 K=[];P.forEach((p,i)=>P.map((o,j)=>[Math.hypot(o.x-p.x,o.y-p.y)*(o.g===p.g?1:1.9),j]).sort((a,b)=>a[0]-b[0]).slice(1,p.n?6:3).forEach(e=>K.push([i,e[1]])))}
function draw(t){x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);const z=still?0:t/1400,on=p=>pick<0||p.g===pick;for(const p of P){p.a=p.x+Math.sin(z+p.q)*2.5;p.b=p.y+Math.cos(z*.8+p.q)*2.5}
 x.lineWidth=.8;for(const[i,j]of K){const a=P[i],b=P[j];x.globalAlpha=on(a)&&on(b)?.42:.06;x.strokeStyle=C[a.g];x.beginPath();x.moveTo(a.a,a.b);x.lineTo(b.a,b.b);x.stroke()}
 for(const p of P){x.globalAlpha=on(p)?1:.13;x.shadowColor=C[p.g];x.shadowBlur=p.n&&p.i===hot?30:14;x.fillStyle=C[p.g];x.beginPath();x.arc(p.a,p.b,p.r+(p.n?2:0),0,7);x.fill();x.shadowBlur=0;
  if(p.n&&im.complete){x.save();x.beginPath();x.arc(p.a,p.b,p.r,0,7);x.clip();x.drawImage(im,p.i%10*88,(p.i/10|0)*88,88,88,p.a-p.r,p.b-p.r,p.r*2,p.r*2);x.restore()}}
 x.globalAlpha=1;raf=still||!seen?0:requestAnimationFrame(draw)}
const go=()=>{cancelAnimationFrame(raf);draw(performance.now())};
B.forEach((b,i)=>{b.querySelector('i').style.background=C[i];b.onclick=()=>{pick=pick===i?-1:i;B.forEach((o,j)=>o.setAttribute('aria-pressed',pick===j));if(still)draw(0)}});
c.onpointermove=c.onpointerdown=e=>{const b=c.getBoundingClientRect(),p=P.find(p=>p.n&&Math.hypot(p.x-e.clientX+b.left,p.y-e.clientY+b.top)<p.r+4);hot=p?p.i:-1;if(p)tip.textContent=`${p.n[1]}　${p.n[2]}`;if(still)draw(0)};
let w0=0;addEventListener('resize',()=>{if(c.clientWidth!==w0){w0=c.clientWidth;lay();go()}});new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)go()}).observe(F);w0=c.clientWidth;lay();im.decode().catch(()=>{}).then(go)});
