// 报名与咨询表单。活动详情页里直接显示（<div data-signup>），其他带主题的邮件按钮点开后弹出。提交后进后台「新线索」。
(()=>{
const ENDPOINT=window.SIGNUP_ENDPOINT??'https://app.aispacehub.ai/api/contact';
const MAIL='service@aispacehub.ai';
// WhatsApp 群邀请链接（https://chat.whatsapp.com/…）。填上以后，提交成功的画面会出现「加入 WhatsApp 群」。留空就不显示。
const WHATSAPP=window.WHATSAPP_GROUP??'https://chat.whatsapp.com/J9wqGoSLHVKIJiDMMAfiGW';
const L=(zh,en)=>/^en/i.test(document.documentElement.lang)?en:zh;
const css=`
.sg{font-family:inherit;line-height:1.6;color:#f3f7ff}.sg *{box-sizing:border-box}
dialog.sg{width:min(560px,calc(100vw - 32px));max-height:calc(100dvh - 32px);margin:auto;padding:30px;border:1px solid rgba(140,170,255,.28);border-radius:14px;background:#0a0f1d;overflow:auto;overscroll-behavior:contain}
.sg::backdrop{background:rgba(3,5,12,.82);backdrop-filter:blur(8px)}
.sg h2{font-size:22px;line-height:1.4;font-weight:600;margin:0 44px 6px 0;letter-spacing:0;color:inherit;text-align:left}
.sg .st{color:#c2cadb;font-size:14px;margin:0 0 20px}
.sg .sx{position:absolute;top:18px;right:18px;width:44px;height:44px;border:0;background:none;color:inherit;font-size:26px;line-height:1;cursor:pointer}
.sg label{display:block;font-size:14px;font-weight:500;margin:0 0 16px}
.sg label small{color:#aab4ca;font-weight:400;font-size:13px}
.sg input:not([type=checkbox]),.sg textarea{display:block;width:100%;margin-top:6px;padding:11px 13px;font:inherit;font-size:16px;color:inherit;background:#121a2e;border:1px solid #6b7899;border-radius:8px}
.sg textarea{min-height:84px;resize:vertical}
.sg .two{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.sg .ck{display:flex;gap:10px;align-items:flex-start;font-weight:400;font-size:13px;color:#c2cadb}
.sg .ck input{width:18px;height:18px;flex:none;margin:2px 0 0;accent-color:#4a7dff}
.sg fieldset{border:0;margin:0 0 16px;padding:0;min-width:0}.sg legend{padding:0;font-size:14px;font-weight:500;margin-bottom:8px}.sg legend small{color:#aab4ca;font-weight:400;font-size:13px}
.sg .chips{display:flex;flex-wrap:wrap;gap:8px}.sg .chip{position:relative;margin:0}.sg .chip input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
.sg .chip span{display:flex;align-items:center;min-height:44px;padding:4px 18px;border:1px solid #6b7899;border-radius:99px;font-size:15px;line-height:1.35}.sg .chip input:checked+span{background:#6ef3ff;border-color:#6ef3ff;color:#02040a}.sg .chip input:focus-visible+span{outline:2px solid #6ef3ff;outline-offset:2px}
.sg .wa{display:flex;align-items:center;justify-content:center;min-height:56px;margin-top:20px;padding:0 24px;border-radius:99px;background:#25d366;color:#06240f;font-size:17px;font-weight:600;text-decoration:none}
.sg .hp{position:absolute;left:-9999px}
.sg .go{width:100%;min-height:48px;border:0;border-radius:8px;background:#6ef3ff;color:#02040a;font:inherit;font-size:16px;font-weight:600;cursor:pointer}
.sg .go:disabled{opacity:.6;cursor:wait}
.sg .er{color:#ffb4b4;font-size:14px;margin:0 0 12px}
.sg .er:empty{display:none}
.sg .alt{display:inline-block;margin-top:14px;font-size:14px;text-decoration:underline}
.sg :focus-visible,.sg input:focus,.sg textarea:focus{outline:2px solid #6ef3ff;outline-offset:2px}
.sg.lt{color:#10182b}dialog.sg.lt{background:#fff;border-color:#c5cede}
.sg.lt .st,.sg.lt .ck,.sg.lt label small{color:#4a5570}
.sg.lt input:not([type=checkbox]),.sg.lt textarea{background:#f5f7fb;border-color:#78849c}
.sg.lt .chip input:checked+span{background:#1d4fd8;border-color:#1d4fd8;color:#fff}
.sg.lt .go{background:#1d4fd8;color:#fff}
.sg.lt .er{color:#b3261e}
.sg.lt :focus-visible,.sg.lt input:focus,.sg.lt textarea:focus{outline-color:#1d4fd8}
@media(max-width:520px){dialog.sg{padding:22px 18px}.sg .two{grid-template-columns:1fr}}`;
const s=document.createElement('style');s.textContent=css;document.head.append(s);
const dlg=document.createElement('dialog');dlg.className='sg';dlg.setAttribute('aria-labelledby','sgt');document.body.append(dlg);
let home=null;let d=dlg,topic='',busy=false,opener,id='',ev='',k='咨询',cfg={};
const light=()=>{if(document.documentElement.classList.contains('light'))return true;const c=getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)||[];return c[3]!=='0'&&+c[0]+ +c[1]+ +c[2]>450};
const kind=t=>/预登记$|^预登记|^Pre-regist|pre-registration$/i.test(t)?'预登记':/^报名|^Regist/i.test(t)?'报名':/^加入|^Join/i.test(t)?'加入':'咨询';
const KE={报名:'registration',预登记:'pre-registration',加入:'request to join',咨询:'enquiry'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10);
const mailto=()=>{const f=d.querySelector('form'),v=n=>f.elements[n].value.trim();
 return `mailto:${MAIL}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(`${L('姓名：','Name: ')}${v('name')}\n${L('邮箱：','Email: ')}${v('email')}\n${L('公司与职位：','Company and role: ')}${v('company')}\n${L('WhatsApp 或微信：','WhatsApp or WeChat: ')}${v('contact')}\n${L('留言：','Message: ')}${note(f)}`)}`};
const H=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
// extra questions of a page: data-fields='[{t:one|many|text|url,l:label,o:[options],r:1}]'
const field=(q,i)=>{const n='q'+i,m=q.r?'':` <small>${q.t==='many'?L('选填，可多选','Optional, pick any'):L('选填','Optional')}</small>`,h=q.r&&q.t==='many'?` <small>${L('可多选','Pick any')}</small>`:m;
 return q.o?`<fieldset><legend>${H(q.l)}${h}</legend><div class="chips">${q.o.map(o=>`<label class="chip"><input type="${q.t==='many'?'checkbox':'radio'}" name="${n}" value="${H(o)}"><span>${H(o)}</span></label>`).join('')}</div></fieldset>`
 :`<label>${H(q.l)}${h}<input name="${n}" ${q.t==='url'?'type="url" inputmode="url" placeholder="https://"':''} maxlength="200"></label>`};
// the answers travel inside the message, one per line, so the back office shows them as they are
const note=f=>{const g=new FormData(f),o=(cfg.fields||[]).map((q,i)=>[q.l,g.getAll('q'+i).map(x=>x.trim()).filter(Boolean).join(L('、',', '))]).filter(x=>x[1]),m=g.get('message').trim();
 if(!o.length)return m;if(m)o.push([d.querySelector('.ml').textContent,m]);return o.map(x=>x.join(L('：',': '))).join('\n').slice(0,1500)};
function open(t){d=dlg;ev='';cfg={};d.classList.toggle('lt',light());draw(t,kind(t));d.showModal();d.scrollTop=0;d.querySelector('[name=name]').focus()}
function draw(t,kd){
 topic=t;k=kd;id=uid();const pop=d===dlg;
 d.innerHTML=(pop?`<button class="sx" type="button" aria-label="${L('关闭','Close')}">×</button><h2 id="sgt"></h2>`:'')+`<p class="st">${k==='报名'?L('填好提交。我们确认后，会把报名成功的邮件发给你。','Fill this in. Once we confirm your place, we will email you.'):k==='预登记'?L('先留个位置。时间和地点确定后，我们会发邮件通知你。','Save your place. We will email you when the date and venue are set.'):L('填好提交，我们会通过邮件联系你。','Fill this in and we will reply by email.')}</p>
<form novalidate><div class="two"><label>${L('姓名','Name')}<input name="name" autocomplete="name" maxlength="80" required></label><label>${L('邮箱','Email')}<input name="email" type="email" autocomplete="email" maxlength="160" required></label></div>
<div class="two"><label><span class="wl"></span> <small>${L('选填','Optional')}</small><input name="company" autocomplete="organization" maxlength="160"></label><label>${L('WhatsApp 或微信','WhatsApp or WeChat')} <small>${L('选填，号码带国家区号','Optional, with country code')}</small><input name="contact" maxlength="80"></label></div>
${(cfg.fields||[]).map(field).join('')}
<label><span class="ml"></span> <small>${L('选填','Optional')}</small><textarea name="message" maxlength="800"></textarea></label>
<label class="hp" aria-hidden="true">网址<input name="website" tabindex="-1" autocomplete="off"></label>
<label class="ck"><input name="consent" type="checkbox" required><span>${L(`同意 AI SPACEHUB 保存以上信息，用于处理这次${k}并与我联系。如需删除，可发邮件至 ${MAIL}。`,`I agree that AI SPACEHUB may keep these details to handle this ${KE[k]} and contact me. To have them deleted, email ${MAIL}.`)}</span></label>
<p class="er" role="alert"></p><button class="go" type="submit">${({报名:L('提交报名','Register'),预登记:L('提交预登记','Pre-register'),加入:L('申请加入','Ask to join'),咨询:L('提交咨询','Send enquiry')})[k]}</button></form>`;
 if(pop){d.querySelector('h2').textContent=t.replace(/^(报名：|预登记：|咨询：|Registration: ?|Pre-registration: ?|Enquiry: ?)/,'');d.querySelector('.sx').onclick=()=>d.close()}
 d.querySelector('.wl').textContent=cfg.who||L('公司与职位','Company and role');
 d.querySelector('.ml').textContent=cfg.long||(k==='报名'||k==='预登记'?L('最想了解什么','What would you most like to learn?'):L('想聊什么','What would you like to discuss?'));
 d.querySelector('form').onsubmit=send;
}
async function send(e){
 e.preventDefault();if(busy)return;
 const f=e.target,er=d.querySelector('.er'),b=d.querySelector('.go'),bad=(n,m)=>{er.textContent=m;f.elements[n].setAttribute('aria-invalid','true');f.elements[n].focus()};
 er.textContent='';[...f.elements].forEach(x=>x.removeAttribute('aria-invalid'));
 if(!f.elements.name.value.trim())return bad('name',L('请填写姓名。','Please enter your name.'));
 if(!f.elements.email.value.trim()||!f.elements.email.validity.valid)return bad('email',L('请填写正确的邮箱，例如 name@company.com。','Please enter a valid email, such as name@company.com.'));
 for(const[i,q]of(cfg.fields||[]).entries()){const v=new FormData(f).getAll('q'+i).join('').trim(),x=f.querySelector(`[name=q${i}]`);
  const m=q.r&&!v?(q.o?L(`请选择：${q.l}。`,`Please choose: ${q.l}.`):L(`请填写：${q.l}。`,`Please fill in: ${q.l}.`)):q.t==='url'&&v&&!/^(https?:\/\/)?[^\s.]+\.\S+$/i.test(v)?L(`请检查链接：${q.l}。`,`Please check the link: ${q.l}.`):'';
  if(m){er.textContent=m;x.setAttribute('aria-invalid','true');x.focus();return}}
 if(!f.elements.consent.checked)return bad('consent',L('请先勾选同意，我们才能保存并联系你。','Please tick the box so we can keep your details and contact you.'));
 if(!ENDPOINT){location.href=mailto();return}
 busy=true;b.disabled=true;const old=b.textContent;b.textContent=L('正在提交…','Sending…');
 const data=Object.fromEntries(new FormData(f));data.message=note(f);(cfg.fields||[]).forEach((q,i)=>delete data['q'+i]);data.topic=topic;data.event=ev;data.kind=k;data.lang=L('zh','en');data.id=id;data.page=location.origin+location.pathname;
 const c=new AbortController(),tm=setTimeout(()=>c.abort(),20000);
 try{
  const r=await fetch(ENDPOINT,{method:'POST',body:JSON.stringify(data),signal:c.signal});
  const j=await r.json();if(!r.ok||!j.ok)throw 0;
  const pop=d===dlg,to=data.email.trim();
  d.innerHTML=(pop?`<button class="sx" type="button" aria-label="${L('关闭','Close')}">×</button>`:'')+`<h2 id="sgt" tabindex="-1">${k==='报名'?L('报名已提交','Registration received'):k==='预登记'?L('预登记已提交','Pre-registration received'):L('收到了，谢谢你','Thank you, we have it')}</h2><p class="st"></p>`+(WHATSAPP?`<a class="wa" target="_blank" rel="noopener">${L('加入 WhatsApp 群','Join the WhatsApp group')}</a>`:'')+(pop?`<button class="go" type="button">${L('完成','Done')}</button>`:'');
  d.querySelector('.st').textContent=k==='报名'?L(`我们确认后，会把报名成功的邮件发到 ${to}。`,`Once we confirm your place, we will email ${to}.`):k==='预登记'?L(`时间和地点确定后，我们会发邮件到 ${to}。`,`We will email ${to} when the date and venue are set.`):L(`我们会通过 ${to} 联系你。`,`We will contact you at ${to}.`);
  if(WHATSAPP){d.querySelector('.st').textContent+=L('先进群，第一时间收到消息。',' Join the group to hear first.');d.querySelector('.wa').href=WHATSAPP}
  d.querySelectorAll('button').forEach(x=>x.onclick=()=>d.close());d.querySelector('h2').focus();
 }catch(x){
  er.textContent=L('没有收到提交成功的确认。你填的内容还在，可以再试一次，或','We could not confirm that this was sent. Your details are still here. Try again, or ');
  const a=document.createElement('a');a.className='alt';a.style.margin='0';a.href=mailto();a.textContent=L('改用邮件发送','send it by email');er.append(a,L('。','.'));
  b.disabled=false;b.textContent=old;
 }finally{clearTimeout(tm);busy=false}
}
dlg.addEventListener('close',()=>{if(home)[d,topic,ev,k,id,cfg]=home;opener?.focus({preventScroll:true})}); // back to the form in the page
dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="mailto:service@aispacehub.ai?subject="]');
 if(!a||a.closest('.sg')||e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();opener=a;home=d===dlg?null:[d,topic,ev,k,id,cfg];open(new URL(a.href).searchParams.get('subject'));
});
const mount=box=>{const v=box.dataset;d=box;box.classList.add('sg');box.classList.toggle('lt',light());ev=v.event||'';cfg={who:v.who,long:v.long,fields:v.fields?JSON.parse(v.fields):[]};draw(v.signup,v.kind)};
const box=document.querySelector('[data-signup]');if(box)mount(box);window.signupMount=mount;
if(ENDPOINT)document.querySelectorAll('a[href^="mailto:service@aispacehub.ai?subject="]').forEach(a=>{
 const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode())n.data=n.data.replace('发邮件报名','立即报名').replace('发邮件加入','申请加入').replace('Register by email','Register').replace('Join by email','Ask to join');
});
})();
