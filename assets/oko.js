'use strict';
/* Mruganie oka w nagłówku i na górze strony głównej: wspólny rytm, losowo co 2–9 s.
   Źródłem jest assets/oko.js. Kopie w projektach i księdze odświeża narzedzia/loga.py. */
{
const MIN=2000,MAX=9000,CZAS=700,mniejRuchu=matchMedia('(prefers-reduced-motion:reduce)');
const oczy=[];
/* Znajduje źrenicę i przycina blik jej kształtem, żeby znikał razem z nią. */
function dodaj(svg){
 const kola=(svg.querySelector('.znak')||svg).querySelectorAll('circle'),blik=kola[kola.length-1];
 if(!blik||!svg.animate)return;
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
 const kat=grupa?0:-30,stan=s=>`translate(${x}px,${y}px) rotate(${kat}deg) scaleX(${s}) rotate(${-kat}deg) translate(${-x}px,${-y}px)`;
 oczy.push({czesci:[zrenica,wzor],klatki:[
  {transform:stan(1),transformOrigin:'0 0',easing:'cubic-bezier(.55,0,.75,.5)'},
  {transform:stan(0),transformOrigin:'0 0',offset:.4},
  {transform:stan(0),transformOrigin:'0 0',offset:.52,easing:'cubic-bezier(.2,.6,.3,1)'},
  {transform:stan(1),transformOrigin:'0 0'}]});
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
function mrugnij(){
 if(!mniejRuchu.matches)oczy.forEach(o=>o.czesci.forEach(c=>c.animate(o.klatki,CZAS)));
 zaplanuj();
}
function zaplanuj(){setTimeout(mrugnij,MIN+Math.random()*(MAX-MIN))}
document.querySelectorAll('.top .mini svg,.hero-znak').forEach(dodaj);
document.querySelectorAll('.top .logo img,.top .brand img').forEach(wstaw);
zaplanuj();
}
