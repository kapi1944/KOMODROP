'use strict';
/* wspólne dla stron projektów: menu, wiadomości i drobne narzędzia */
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const nb=s=>s.replace(/(^|[\s(„>])([aiouwz]) (?=\S)/gi,'$1$2\u00a0');
const wcisk=(gr,b)=>gr.forEach(x=>x.setAttribute('aria-pressed',x===b));
const poGrupie=(el,dane,etyk,cb,start=0)=>{el.innerHTML=dane.map((d,i)=>`<button type="button" aria-pressed="${i===start}">${etyk(d)}</button>`).join('');
 const b=[...el.children];b.forEach((x,i)=>x.addEventListener('click',()=>{wcisk(b,x);cb(dane[i],i)}));cb(dane[start],start)};
const kopiuj=async(tekst,st)=>{try{await navigator.clipboard.writeText(tekst);st.textContent='Skopiowano.'}catch{st.textContent='Przeglądarka zablokowała kopiowanie. Zaznacz tekst i skopiuj go ręcznie.'}};
{
const menu=$('menu'),nav=$('nav'),zamknij=()=>{nav.classList.remove('otw');menu.setAttribute('aria-expanded','false')};
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',nav.classList.toggle('otw')));
nav.addEventListener('click',zamknij);
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('otw')){zamknij();menu.focus()}});
$$('form.wiad:not([data-serwer])').forEach(f=>{
 const stan=f.querySelector('.stan'),tresc=()=>[f.dataset.start,'',...$$('[data-et]',f).map(p=>[p.dataset.et,p.value.trim()]).filter(p=>p[1]).map(p=>p.join(': '))].join('\n');
 f.addEventListener('submit',e=>{e.preventDefault();location.href=`mailto:kontakt@komodrop.pl?subject=${encodeURIComponent(f.dataset.temat)}&body=${encodeURIComponent(tresc())}`;stan.textContent='Otwieramy Twoją pocztę. Jeśli nic się nie stało, skopiuj wiadomość i wyślij ją na kontakt@komodrop.pl.'});
 f.querySelector('.kopiuj').addEventListener('click',()=>kopiuj(tresc(),stan))});
}
