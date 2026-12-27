'use strict';
/* Mruganie oka w nagłówku i na górze strony głównej: wspólny rytm, losowo co 2–9 s.
   Źródłem jest assets/oko.js. Kopie w projektach i księdze odświeża narzedzia/loga.py. */
{
const MIN=2000,MAX=9000,CZAS=620,mniejRuchu=matchMedia('(prefers-reduced-motion:reduce)');
const oczy=[];
/* Znajduje źrenicę i przycina blik jej kształtem, żeby znikał razem z nią. */
function dodaj(svg){
 const kola=(svg.querySelector('.znak')||svg).querySelectorAll('circle'),blik=kola[kola.length-1];
 if(!blik)return;
 const przed=blik.previousElementSibling,grupa=przed.localName==='g'?przed:null,zrenica=grupa?grupa.firstElementChild:przed;
 const oko=[...blik.parentNode.children].find(e=>e.localName==='circle'),x=oko.getAttribute('cx'),y=oko.getAttribute('cy');
 let wzor=svg.querySelector('.zrc');
 if(!wzor){
  const maska=document.createElementNS(svg.namespaceURI,'clipPath');
  maska.id='oko-'+oczy.length;
  if(grupa)maska.setAttribute('transform',grupa.getAttribute('transform'));
  wzor=zrenica.cloneNode();maska.append(wzor);blik.before(maska);
  blik.setAttribute('clip-path',`url(#${maska.id})`);
 }
 /* w znaku grupy źrenicę obraca grupa, w znakach projektów pochylenie −30° jest już w rysunku */
 const kat=grupa?0:-30;
 oczy.push({czesci:[zrenica,wzor],stan:s=>`translate(${x} ${y}) rotate(${kat}) scale(${s} 1) rotate(${-kat}) translate(${-x} ${-y})`});
}
/* Logo wczytane jako obrazek zamienia na ten sam rysunek w kodzie strony. Gdy się nie uda, zostaje obrazek. */
async function wstaw(img){
 try{
  const o=await fetch(img.src);if(!o.ok)return;
  const svg=new DOMParser().parseFromString(await o.text(),'image/svg+xml').documentElement;
  if(svg.localName!=='svg')return;
  svg.setAttribute('width',img.getAttribute('width'));svg.setAttribute('height',img.getAttribute('height'));
  svg.setAttribute('focusable','false');
  if(img.alt){svg.setAttribute('role','img');svg.setAttribute('aria-label',img.alt)}else svg.setAttribute('aria-hidden','true');
  const wezel=document.importNode(svg,true);
  dodaj(wezel);img.replaceWith(wezel);
 }catch{}
}
/* Otwarcie źrenicy w chwili t (0–1): zamyka się, chwilę czeka i otwiera do pełnego rozmiaru. */
const otwarcie=t=>t<.38?1-(t/.38)**2:t<.48?0:1-((1-t)/.52)**2;
/* Źrenica i maska bliku zmieniają się w tej samej klatce. Na końcu znikają wszystkie przekształcenia,
   więc oko zawsze wraca dokładnie do rysunku znaku. */
function mrugnij(){
 zaplanuj();
 if(mniejRuchu.matches)return;
 const start=performance.now();
 requestAnimationFrame(function klatka(){
  const t=(performance.now()-start)/CZAS,koniec=t>=1;
  oczy.forEach(o=>o.czesci.forEach(c=>{
   if(koniec){c.removeAttribute('transform');c.style.removeProperty('transform-origin')}
   else{c.style.transformOrigin='0 0';c.setAttribute('transform',o.stan(otwarcie(t).toFixed(4)))}
  }));
  if(!koniec)requestAnimationFrame(klatka);
 });
}
function zaplanuj(){setTimeout(mrugnij,MIN+Math.random()*(MAX-MIN))}
document.querySelectorAll('.top .mini svg,.hero-znak').forEach(dodaj);
document.querySelectorAll('.top .logo img,.top .brand img').forEach(wstaw);
zaplanuj();
}
