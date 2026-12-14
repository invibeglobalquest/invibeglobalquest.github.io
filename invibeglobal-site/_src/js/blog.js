/* InvibeGlobal: article page helpers (copy link, contents highlight, reading progress). Needs site.js first. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const hasIO='IntersectionObserver' in window;

/* copy link */
const toast=$('#toast');let tt=0;
const say=m=>{if(!toast)return;toast.textContent=m;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),2200)};
$$('.share').forEach(box=>{
  const btn=$('.sh-copy',box);if(!btn)return;
  btn.addEventListener('click',async()=>{
    const url=box.dataset.url||location.href,ok=btn.dataset.ok||'OK';
    try{await navigator.clipboard.writeText(url)}
    catch(e){const t=document.createElement('textarea');t.value=url;t.style.cssText='position:fixed;opacity:0';document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(_){}t.remove()}
    say(ok);
  });
});

/* wide tables and code blocks scroll sideways: make them reachable from the keyboard only when they really overflow */
const wide=$$('.prose .tbl,.prose pre');
const fixWide=()=>wide.forEach(s=>{s.tabIndex=s.scrollWidth>s.clientWidth+2?0:-1});
if(wide.length){addEventListener('resize',fixWide);fixWide()}

/* contents: highlight the section being read */
const toc=$('.toc');
if(toc&&hasIO){
  const map=new Map($$('a[href^="#"]',toc).map(a=>[decodeURIComponent(a.getAttribute('href').slice(1)),a]));
  const set=id=>map.forEach((a,k)=>{const on=k===id;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  const heads=$$('.prose h2[id]');
  const io=new IntersectionObserver(es=>{
    es.forEach(e=>{if(e.isIntersecting)set(e.target.id)});
  },{rootMargin:'-18% 0px -72% 0px'});
  heads.forEach(h=>io.observe(h));
}

/* reading progress */
const art=$('.prose');
if(art){
  const bar=document.createElement('div');bar.className='rprog';bar.setAttribute('aria-hidden','true');document.body.appendChild(bar);
  let raf=0;
  const upd=()=>{raf=0;const r=art.getBoundingClientRect(),h=r.height-innerHeight*.6;const p=h>0?Math.min(1,Math.max(0,(-r.top+innerHeight*.15)/h)):0;bar.style.transform='scaleX('+p.toFixed(3)+')'};
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd();
}
})();
