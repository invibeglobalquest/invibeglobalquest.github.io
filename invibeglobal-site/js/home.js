/* InvibeGlobal: home page script (counters, contact form). Runs after site.js. */
(()=>{
'use strict';
const {$,$$,TXT,reduce,hasIO}=window.IGU;

/* ---------- counters ---------- */
if(hasIO&&!reduce){
  const ease=t=>1-Math.pow(1-t,3);
  const co=new IntersectionObserver(es=>es.forEach(x=>{
    if(!x.isIntersecting)return;co.unobserve(x.target);
    const el=x.target,to=+el.dataset.n,t0=performance.now(),dur=1800;
    (function step(now){const p=Math.min(1,(now-t0)/dur);el.textContent=Math.round(to*ease(p));if(p<1)requestAnimationFrame(step)})(t0);
  }),{threshold:.5});
  $$('[data-n]').forEach(el=>{el.textContent='0';co.observe(el)});
}

/* ---------- decorative loops (map routes, orbit diagram, bento icons) run only while they are on screen ---------- */
if(hasIO&&!reduce){
  const lo=new IntersectionObserver(es=>es.forEach(x=>x.target.classList.toggle('live',x.isIntersecting)),{rootMargin:'120px 0px'});
  $$('.map,.orb,.bento').forEach(el=>lo.observe(el));
}

/* ---------- bento cards: a soft light follows the cursor (mouse and trackpad only) ---------- */
if(!reduce&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  $$('.bt').forEach(t=>t.addEventListener('pointermove',e=>{const r=t.getBoundingClientRect();t.style.setProperty('--mx',(e.clientX-r.left)+'px');t.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true}));
}

/* ---------- contact form ---------- */
const f=$('#f'),toast=$('#toast');let tt;
const val=id=>($('#'+id).value||'').trim();
const opt=id=>{const s=$('#'+id);return s.options[s.selectedIndex].text};
const msg=()=>['InvibeGlobal',[val('fn'),val('fc')].filter(Boolean).join(' · '),[val('fp'),val('fe')].filter(Boolean).join(' · '),opt('ft')+' | '+opt('fk'),[val('fcity'),val('fg'),val('fd')].filter(Boolean).join(' | '),val('fm')].filter(Boolean).join('\n');
function say(k){toast.textContent=TXT[k];toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),4500)}
async function copy(t){
  try{await navigator.clipboard.writeText(t);return true}catch(e){
    const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;top:0;opacity:0';document.body.appendChild(ta);ta.select();
    let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();return ok}
}
const waUrl=()=>'https://wa.me/905330189770?text='+encodeURIComponent(msg());
const mailUrl=()=>'mailto:i@invibeglobal.ru?subject='+encodeURIComponent('InvibeGlobal: '+val('fn'))+'&body='+encodeURIComponent(msg());
const act={
  wa(){window.open(waUrl(),'_blank','noopener');say('t_wa')},
  tg(){const p=copy(msg());window.open('https://t.me/invibeglobalistanbul','_blank','noopener');p.then(ok=>say(ok?'t_tg':'t_tg0'))},
  ml(){location.href=mailUrl();say('t_ml')},
  all(){window.open(waUrl(),'_blank','noopener');setTimeout(()=>{location.href=mailUrl()},400);say('t_all')}
};
const api=f.dataset.api||'';
async function send(){
  const b=$('#sall');b.disabled=true;say('t_busy');
  const lang=document.documentElement.lang||'tr';
  const body={name:val('fn'),company:val('fc'),phone:val('fp'),email:val('fe'),type:opt('ft'),duration:opt('fk'),city:val('fcity'),guests:val('fg'),date:val('fd'),message:val('fm'),website:val('fh'),lang,page:location.href};
  try{
    const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(!r.ok)throw new Error(r.status);
    f.reset();say('t_sent');
  }catch(e){say('t_fail')}
  b.disabled=false;
}
f.addEventListener('submit',e=>{e.preventDefault();if(api)send();else act.all()});
[['swa','wa'],['stg','tg'],['sml','ml']].forEach(([id,k])=>$('#'+id).addEventListener('click',()=>{if(f.reportValidity())act[k]()}));
})();
