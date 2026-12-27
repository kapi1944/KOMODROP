'use strict';
/* ── Webs: trzy klikalne przykłady ── */
{
 const W=[
 ['Jedna strona','pracowniaglina.example',`<div class="sa"><div><h3>Ulep pierwszą miskę.</h3><p>Trzygodzinne zajęcia przy kole dla sześciu osób. Glinę, szkliwo i wypał mamy na miejscu.</p><b>Najbliższa sobota</b><div class="godz"><button>10:00</button><button>13:00</button><button>16:00</button></div><p class="od" role="status"></p></div><svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Miska na kole garncarskim"><path fill="#9980BD" d="M0 0H400V400H0z"/><path fill="#6D5392" d="M0 290H400V400H0z"/><ellipse cx="200" cy="300" rx="150" ry="34" fill="#291D41"/><ellipse cx="200" cy="288" rx="150" ry="34" fill="#3F2B61"/><path d="M78 150C84 230 140 282 164 284H236C260 282 316 230 322 150Z" fill="#F7F0FF"/><path d="M240 283C262 280 316 230 322 150H270C268 220 252 268 236 284Z" fill="#C4A1FF"/><ellipse cx="200" cy="150" rx="122" ry="28" fill="#6D5392"/><path d="M92 198C130 216 270 216 308 198M108 226C150 242 250 242 292 226" fill="none" stroke="#9980BD" stroke-width="5"/></svg></div>`],
 ['Z podstronami','ogrodykornelia.example',`<div class="sd"><nav aria-label="Podstrony przykładu"><b>Ogrody Kornelia</b><button aria-pressed="true">Oferta</button><button aria-pressed="false">Realizacje</button><button aria-pressed="false">Kontakt</button></nav><div class="pod" aria-live="polite"></div></div>`],
 ['Wydarzenie','biegpowydmach.example',`<div class="sc"><h3>Bieg po wydmach</h3><div class="rz"><div><b>14 czerwca</b>start o 7:30</div><div><b>10 km</b>plaża i las</div><div><b class="msc">120 miejsc</b>na liście startowej</div></div><div><button class="g">Zapisz się na bieg</button><p class="od" role="status"></p></div></div>`]];
 const POD=['<h3>Ogród, który radzi sobie sam.</h3><p>Dobieramy rośliny do gleby i do tego, ile czasu chcesz im poświęcać.</p><dl><dt>Projekt ogrodu</dt><dd>3 tygodnie</dd><dt>Sadzenie</dt><dd>od marca do maja</dd><dt>Opieka</dt><dd>raz w miesiącu</dd></dl>','<h3>Trzy ogrody z tego roku</h3><p>Każdy ma własną podstronę ze zdjęciami i listą roślin.</p><dl><dt>Skarpa bez koszenia</dt><dd>180 m²</dd><dt>Taras dla pszczół</dt><dd>24 m²</dd><dt>Cień pod orzechem</dt><dd>95 m²</dd></dl>','<h3>Pokaż nam swój ogród.</h3><p>Wyślij dwa zdjęcia i napisz, o której godzinie jest w nim najwięcej słońca.</p>'];
 const s=$('strona');
 poGrupie($('webz'),W,d=>d[0],(d,i)=>{$('adres').textContent=d[1];s.innerHTML=nb(d[2]);s.classList.toggle('nocna',i===2);const od=s.querySelector('.od'),b=$$('button',s);let zap=false;if(i===1)s.querySelector('.pod').innerHTML=nb(POD[0]);
  b.forEach(x=>x.addEventListener('click',()=>{
   if(i===0){wcisk(b,x);od.textContent=`Wybrana godzina: ${x.textContent}. Na prawdziwej stronie podasz teraz imię.`}
   if(i===1){wcisk(b,x);s.querySelector('.pod').innerHTML=nb(POD[b.indexOf(x)])}
   if(i===2){zap=!zap;s.querySelector('.msc').textContent=(zap?119:120)+' miejsc';x.textContent=zap?'Wypisz się':'Zapisz się na bieg';od.textContent=zap?'Miejsce zajęte. Na prawdziwej stronie licznik zmieni się u wszystkich.':''}}))});
 const sz=$$('[data-sz]');sz.forEach(b=>b.addEventListener('click',()=>{wcisk(sz,b);$('okno').classList.toggle('tel',b.dataset.sz==='t')}));
if(innerWidth<=560){$('suwak').value=30;$('por').style.setProperty('--x','30%')}
 $('suwak').addEventListener('input',e=>$('por').style.setProperty('--x',e.target.value+'%'));
}
