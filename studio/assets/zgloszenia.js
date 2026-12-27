'use strict';
/* Formularze wysyłane przez serwer Studio i jeden kalendarz dla sesji oraz rozmów. Używają go strony Studio i Webs. */
{
const $$=(s,r=document)=>[...r.querySelectorAll(s)],$=(s,r=document)=>r.querySelector(s);
const MAIL='kontakt@komodrop.pl',wcisk=(gr,b)=>gr.forEach(x=>x.setAttribute('aria-pressed',x===b));
const BAZA=location.hostname.startsWith('webs.')?'https://studio.komodrop.pl/':$('[data-serwer]')?'../studio/':'';
let ustawIle=n=>{SESJA.ile=n};

/* wiadomość: z działającym serwerem wysyła ją strona, bez niego poczta użytkownika */
const DOPISKI=[],SESJA={ile:1};let serwer=null;
$$('form.wiad').forEach(f=>{
 const tresc=()=>{
  const l=[f.dataset.start||'Cześć!',''];
  DOPISKI.forEach(d=>{const t=d(f);if(t)l.push(t)});
  $$('[data-et]',f).forEach(p=>{const v=p.value.trim();if(v)l.push(`${p.dataset.et}: ${v}`)});
  return l.join('\n');
 };
 const stan=$('.stan',f),wyslij=$('.wyslij',f);
 /* sesja wymaga terminu; przy rozmowie można go pominąć, ale nie zostawić dnia bez godziny */
 const wymagany=()=>f.dataset.temat==='Nagranie wokalu'?!(SESJA.data&&SESJA.godzina):$('#kal')&&SESJA.data&&!SESJA.godzina;
 f.addEventListener('submit',async e=>{e.preventDefault();
  if(wymagany()){stan.textContent='Najpierw zaznacz w kalendarzu dzień i godzinę.';return}
  if(!serwer){location.href=`mailto:${MAIL}?subject=${encodeURIComponent(f.dataset.temat)}&body=${encodeURIComponent(tresc())}`;
   stan.textContent='Otwieramy Twoją pocztę. Jeśli nic się nie stało, skopiuj wiadomość i wyślij ją ręcznie.';return}
  const d=new FormData(),pl=$('[type=file][name="pliki[]"]',f),roz=pl?[...pl.files].reduce((a,p)=>a+p.size,0):0;
  if(roz>serwer.limit){stan.textContent=`Pliki są za duże. Razem mogą mieć do ${Math.floor(serwer.limit/1048576)} MB. Większe wyślij linkiem.`;return}
  d.append('temat',f.dataset.temat);d.append('imie',$('[data-imie]',f).value);d.append('email',$('[type=email]',f).value);d.append('zgoda',$('.zgoda input',f).checked?'tak':'');d.append('strona_www',$('.pulapka input',f).value);d.append('tresc',tresc());
  if(pl)[...pl.files].forEach(p=>d.append('pliki[]',p));
  if($('#kal')&&SESJA.data)Object.entries(SESJA).forEach(([k,v])=>d.append(k,v));
  wyslij.disabled=true;stan.textContent=roz?'Wysyłamy pliki. Nie zamykaj strony.':'Wysyłamy…';
  try{const r=await fetch(BAZA+'wyslij.php',{method:'POST',body:d}),o=await r.json();stan.textContent=o.tekst;
   if(o.ok){$('.wyslane',f).hidden=true;stan.tabIndex=-1;stan.focus()}
   else{const p={imie:'[data-imie]',email:'[type=email]',zgoda:'.zgoda input',pliki:'[type=file]'}[o.pole];if(p)$(p,f)?.focus();if(o.pole==='data')wczytajStan()}}
  catch{stan.textContent=`Połączenie się urwało. Spróbuj jeszcze raz albo napisz na ${MAIL}.`}
  wyslij.disabled=false});
 $('.kopiuj',f).addEventListener('click',async()=>{const t=tresc();
  try{await navigator.clipboard.writeText(t);stan.textContent=`Skopiowano. Wklej wiadomość do maila na ${MAIL}.`}
  catch{let a=$('.reczna',f);if(!a){a=document.createElement('textarea');a.className='reczna';a.rows=8;a.readOnly=true;a.setAttribute('aria-label','Treść wiadomości');f.append(a)}a.value=t;a.select();stan.textContent='Przeglądarka zablokowała kopiowanie. Skopiuj tekst z pola poniżej.'}});
});
/* pola potrzebne tylko do wysyłki przez serwer */
let kalendarz=()=>{};
const pokazPola=()=>$$('form.wiad').forEach((f,i)=>{if($('.pulapka',f))return;
 const zPlikami=!/^(Bon|Uwagi|Rozmowa)/.test(f.dataset.temat),mb=Math.floor(serwer.limit/1048576),d=document.createElement('div');
 d.innerHTML=($('[data-imie]',f)?'':`<div class="pole"><label for="s-imie${i}">Imię lub pseudonim</label><input type="text" id="s-imie${i}" autocomplete="name" data-imie></div>`)
  +`<div class="pole"><label for="s-mail${i}">E-mail, na który odpiszemy</label><input type="email" id="s-mail${i}" autocomplete="email"></div>`
  +(zPlikami?`<div class="pole"><label for="s-pl${i}">Pliki, razem do ${mb} MB</label><input type="file" id="s-pl${i}" name="pliki[]" multiple accept=".wav,.mp3,.flac,.aif,.aiff,.m4a,.ogg,.zip,.txt,.pdf,.doc,.docx"></div>`:'')
  +`<div class="pulapka" aria-hidden="true"><label>Nie wypełniaj<input type="text" tabindex="-1" autocomplete="off"></label></div>`
  +`<label class="zgoda"><input type="checkbox"><span>Znam <a href="${BAZA}polityka-prywatnosci.php" target="_blank" rel="noopener">politykę prywatności</a> i chcę dostać odpowiedź na podany adres.</span></label>`;
 const cta=$('.cta',f);cta.classList.add('wyslane');cta.before(d);$('.wyslij',f).textContent=f.dataset.temat==='Nagranie wokalu'?'Wyślij propozycję terminu':'Wyślij'});
async function wczytajStan(){try{const r=await fetch(BAZA+'stan.php',{cache:'no-store'}),o=await r.json();if(o.dziala){serwer=o;pokazPola()}kalendarz(o)}catch{}}

/* kalendarz wspólny dla sesji i rozmów: godziny i zajęte terminy podaje serwer, bez niego działają wartości domyślne */
if($('#kal')){
 const M=['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
 const iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
 const slownie=t=>new Date(t+'T12:00').toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long'});
 const dzis=new Date();dzis.setHours(0,0,0,0);
 const od=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 let O={godziny:Object.fromEntries([1,2,3,4,5,6,7].map(d=>[d,d<6?od(17,22):od(10,22)])),koniec:23,przerwaOd:5,dniNaprzod:60,zajete:{}},mies=new Date(dzis.getFullYear(),dzis.getMonth(),1);
 const koniec=()=>{const k=new Date(dzis);k.setDate(k.getDate()+O.dniNaprzod);return k};
 /* od 5 godzin sesja ma przerwę gratis, więc następny blok też musi być wolny */
 const wolne=t=>{const d=new Date(t+'T12:00'),n=SESJA.ile,bl=n+(n>=O.przerwaOd?1:0);return (O.godziny[d.getDay()||7]||[]).filter(g=>g+n<=O.koniec&&!(O.zajete[t]||[]).some(z=>z>=g&&z<g+bl))};
 const jest=d=>d>dzis&&d<=koniec()&&wolne(iso(d)).length>0;
 const kg=$('#kal-h'),ks=$('#kal-s'),kst=$('#kal-stan');
 const opis=()=>{kst.textContent=!SESJA.data?'':SESJA.godzina?`${slownie(SESJA.data)}, ${SESJA.godzina}:00–${SESJA.godzina+SESJA.ile}:00. To propozycja, czeka na potwierdzenie.`:'Wybierz jeszcze godzinę.'};
 const rysG=()=>{const w=SESJA.data?wolne(SESJA.data):[];if(!w.includes(SESJA.godzina))delete SESJA.godzina;
  $('#kal-et').hidden=!SESJA.data;kg.replaceChildren(...w.map(h=>{const b=document.createElement('button');b.type='button';b.textContent=h+':00';b.setAttribute('aria-pressed',h===SESJA.godzina);b.addEventListener('click',()=>{SESJA.godzina=h;wcisk([...kg.children],b);opis()});return b}));opis()};
 const rys=()=>{const r=mies.getFullYear(),m=mies.getMonth();$('#kal-m').textContent=`${M[m]} ${r}`;
  $('#kal-w').disabled=mies<=dzis;$('#kal-n').disabled=new Date(r,m+1,1)>koniec();
  const p=(mies.getDay()+6)%7,n=new Date(r,m+1,0).getDate();
  ks.replaceChildren(...Array.from({length:n},(_,i)=>{const d=new Date(r,m,i+1),t=iso(d),b=document.createElement('button');b.type='button';b.textContent=i+1;b.dataset.t=t;b.disabled=!jest(d);b.setAttribute('aria-label',slownie(t));b.setAttribute('aria-pressed',t===SESJA.data);if(!i)b.style.gridColumnStart=p+1;
   b.addEventListener('click',()=>{SESJA.data=t;wcisk([...ks.children],b);rysG()});return b}))};
 $('#kal-w').addEventListener('click',()=>{mies=new Date(mies.getFullYear(),mies.getMonth()-1,1);rys()});
 $('#kal-n').addEventListener('click',()=>{mies=new Date(mies.getFullYear(),mies.getMonth()+1,1);rys()});
 const odnow=()=>{if(SESJA.data&&!wolne(SESJA.data).length)delete SESJA.data;rys();rysG()};
 kalendarz=o=>{O={...O,...o};odnow()};ustawIle=n=>{SESJA.ile=n;odnow()};
 if(!jest(new Date(dzis.getFullYear(),dzis.getMonth(),dzis.getDate()+1))||new Date(dzis.getFullYear(),dzis.getMonth(),dzis.getDate()+1).getMonth()!==dzis.getMonth())mies=new Date(dzis.getFullYear(),dzis.getMonth()+1,1);
 odnow();
 DOPISKI.push(()=>SESJA.data?`Proponowany termin: ${slownie(SESJA.data)}${SESJA.godzina?`, godz. ${SESJA.godzina}:00`:''}`:'Termin: do ustalenia');
}
window.KMD={DOPISKI,ustawIle:n=>ustawIle(n)};
if($('form.wiad'))wczytajStan();
}
