/* InvibeGlobal: shared script (navigation, language links, reveal, language suggestion). Page data comes from window.IG. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const IG=window.IG||{},L=IG.L||document.documentElement.lang,TXT=IG.TXT||{},BANNER=IG.BANNER||{},PAGES=IG.PAGES||{};
const getPref=()=>{try{return localStorage.getItem('ig_lang')}catch(e){return null}};
const setPref=v=>{try{localStorage.setItem('ig_lang',v)}catch(e){}};

/* arriving with a #section (e.g. from the other language page): jump straight there instead of a long smooth scroll from the top */
if(location.hash.length>1){
  let t=null;try{t=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch(e){}
  if(t){const h=document.documentElement;h.style.scrollBehavior='auto';t.scrollIntoView();setTimeout(()=>{h.style.scrollBehavior=''},80)}
}

/* ---------- navigation ---------- */
const nav=$('#nav'),burger=$('#burger'),menu=$('#menu');
let curSec='';
const keepSolid=nav.classList.contains('keep');
const onScroll=()=>{
  nav.classList.toggle('solid',keepSolid||scrollY>30);
  if(scrollY<innerHeight*.45){curSec='';$$('.links a.active').forEach(x=>x.classList.remove('active'))}
};
addEventListener('scroll',onScroll,{passive:true});onScroll();
function toggleMenu(open){
  open=open===undefined?!menu.classList.contains('open'):open;
  menu.classList.toggle('open',open);nav.classList.toggle('menu-open',open);
  document.body.classList.toggle('lock',open);
  burger.setAttribute('aria-expanded',open);menu.setAttribute('aria-hidden',!open);
  burger.setAttribute('aria-label',TXT[open?'close':'menu']||'');
}
burger.addEventListener('click',()=>toggleMenu());
$$('a',menu).forEach(a=>a.addEventListener('click',()=>toggleMenu(false)));
addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){toggleMenu(false);burger.focus()}});
const scrollers=$$('.cards,.grt');const fixScr=()=>scrollers.forEach(s=>{s.tabIndex=s.scrollWidth>s.clientWidth+2?0:-1});addEventListener('resize',fixScr);fixScr();
matchMedia('(min-width:1021px)').addEventListener('change',e=>{if(e.matches)toggleMenu(false)});

/* language links: remember the choice and stay on the section being read */
$$('.lang a').forEach(a=>a.addEventListener('click',e=>{
  if(a.dataset.l===L){e.preventDefault();return}
  setPref(a.dataset.l);
  if(curSec&&IG.home)a.href=a.getAttribute('href').split('#')[0]+'#'+curSec;
}));

const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,hasIO='IntersectionObserver' in window;
if(hasIO&&IG.home){
  const links=new Map($$('.links a[href^="#"]').map(a=>[a.getAttribute('href').slice(1),a]));
  const blogLink=$('.links a[href="blog/"]');if(blogLink&&$('#blog'))links.set('blog',blogLink);/* the blog teaser lights up the Blog link; it has no twin section in the other language, so it is not remembered */
  const so=new IntersectionObserver(es=>es.forEach(e=>{const a=links.get(e.target.id);if(a&&e.isIntersecting){links.forEach(x=>x.classList.remove('active'));a.classList.add('active');curSec=e.target.id==='blog'?'':e.target.id}}),{rootMargin:'-45% 0px -50% 0px'});
  links.forEach((a,id)=>{const s=document.getElementById(id);if(s)so.observe(s)});
}

/* ---------- reveal ---------- */
$$('.rv').forEach(el=>{const sib=Array.from(el.parentElement.children).filter(c=>c.classList.contains('rv'));el.style.setProperty('--i',Math.min(sib.indexOf(el),5))});
if(!hasIO||reduce){$$('.rv').forEach(e=>e.classList.add('in'))}
else{
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
  $$('.rv').forEach(el=>io.observe(el));
}
window.IGU={$,$$,L,TXT,reduce,hasIO};

/* ---------- language suggestion (browser language differs from the page, no choice made yet) ---------- */
(()=>{
  if(getPref())return;
  try{if(sessionStorage.getItem('ig_bn'))return}catch(e){}
  const want=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']).map(x=>String(x).slice(0,2).toLowerCase()).find(x=>BANNER[x]);
  if(!want||want===L||!PAGES[want])return;
  const b=BANNER[want],bar=document.createElement('div');
  bar.className='langbar';bar.setAttribute('role','region');bar.setAttribute('aria-label',b.msg);bar.lang=want;
  const t=document.createElement('span');t.textContent=b.msg;
  const go=document.createElement('a');go.href=PAGES[want]+location.hash;go.lang=want;go.hreflang=want;go.textContent=b.go;go.addEventListener('click',()=>setPref(want));
  const x=document.createElement('button');x.type='button';x.setAttribute('aria-label',b.close);x.textContent='×';
  x.addEventListener('click',()=>{bar.classList.remove('show');try{sessionStorage.setItem('ig_bn','1')}catch(e){}setTimeout(()=>bar.remove(),500)});
  bar.append(t,go,x);document.body.appendChild(bar);
  setTimeout(()=>bar.classList.add('show'),1500);
  setTimeout(()=>{if(bar.isConnected){bar.classList.remove('show');setTimeout(()=>bar.remove(),500)}},13500);
})();
})();
