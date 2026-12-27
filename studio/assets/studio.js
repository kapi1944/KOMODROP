'use strict';
{
const $$=(s,r=document)=>[...r.querySelectorAll(s)],$=(s,r=document)=>r.querySelector(s);
const MAIL='kontakt@komodrop.pl';
const wcisk=(gr,b)=>gr.forEach(x=>x.setAttribute('aria-pressed',x===b));
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const godz=n=>n===1?'1 godzina':n<5?n+' godziny':n+' godzin';

/* menu na telefonie */
const menu=$('#menu'),nav=$('.top nav');
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',nav.classList.toggle('otw')));
const zamknij=()=>{nav.classList.remove('otw');menu.setAttribute('aria-expanded','false')};
nav.addEventListener('click',zamknij);
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('otw')){zamknij();menu.focus()}});

/* odsłuch: obie wersje grają równolegle, przełącznik zmienia tylko, którą słychać */
const g=$('#gracz');
if(g){
 const m=$('.miernik',g),n=56,sp=Array.from({length:n},(_,i)=>10+70*Math.abs(Math.sin(i*.47))*(.45+.55*Math.abs(Math.sin(i*.13+.6))));
 m.innerHTML=sp.map(h=>`<i style="--h:${h.toFixed(1)}"></i>`).join('');
 const sl=[...m.children],A=new Audio(g.dataset.przed),B=new Audio(g.dataset.po),graj=$('.graj',g),poz=$('[type=range]',g),czas=$('.czas',g),stan=$('.stan',g);
 let ctx,gA,gB,an,dane,raf,w='po';
 [A,B].forEach(a=>{a.loop=true;a.preload='auto'});
 const ustaw=()=>{if(gA){gA.gain.setTargetAtTime(w==='przed'?1:0,ctx.currentTime,.015);gB.gain.setTargetAtTime(w==='po'?1:0,ctx.currentTime,.015)}else{A.muted=w!=='przed';B.muted=w!=='po'}g.classList.toggle('przedm',w==='przed')};
 const postep=()=>{const p=B.currentTime/(B.duration||1);poz.value=p*1000;czas.textContent=fmt(B.currentTime);sl.forEach((x,i)=>x.classList.toggle('gr',i/n<p))};
 const rysuj=()=>{if(an){an.getByteFrequencyData(dane);sl.forEach((x,i)=>x.style.setProperty('--h',(6+dane[Math.floor(i*dane.length*.65/n)]/255*92).toFixed(1)))}postep();raf=requestAnimationFrame(rysuj)};
 const stop=()=>{A.pause();B.pause();cancelAnimationFrame(raf);graj.textContent='Odtwórz';sl.forEach((x,i)=>x.style.setProperty('--h',sp[i].toFixed(1)))};
 graj.addEventListener('click',async()=>{
  if(!B.paused)return stop();
  if(!ctx)try{ctx=new(window.AudioContext||window.webkitAudioContext)();gA=ctx.createGain();gB=ctx.createGain();an=ctx.createAnalyser();an.fftSize=256;dane=new Uint8Array(an.frequencyBinCount);ctx.createMediaElementSource(A).connect(gA).connect(an);ctx.createMediaElementSource(B).connect(gB).connect(an);an.connect(ctx.destination);A.muted=B.muted=false;ustaw()}catch{gA=an=null}
  try{if(ctx)await ctx.resume();A.currentTime=B.currentTime;await Promise.all([A.play(),B.play()]);graj.textContent='Zatrzymaj';rysuj()}catch{stan.textContent='Ta przeglądarka nie odtworzyła próbki.'}});
 const ab=$$('[data-w]',g);ab.forEach(b=>b.addEventListener('click',()=>{w=b.dataset.w;wcisk(ab,b);ustaw()}));
 poz.addEventListener('input',()=>{A.currentTime=B.currentTime=poz.value/1000*(B.duration||0);czas.textContent=fmt(B.currentTime)});ustaw();
}

/* wiadomość: z działającym serwerem wysyła ją strona, bez niego poczta użytkownika */
const DOPISKI=[],SESJA={};let serwer=null;
$$('form.wiad').forEach(f=>{
 const tresc=()=>{
  const l=[f.dataset.start||'Cześć!',''];
  DOPISKI.forEach(d=>{const t=d();if(t)l.push(t)});
  $$('[data-et]',f).forEach(p=>{const v=p.value.trim();if(v)l.push(`${p.dataset.et}: ${v}`)});
  return l.join('\n');
 };
 const stan=$('.stan',f),wyslij=$('.wyslij',f);
 const wymagany=()=>f.dataset.temat==='Nagranie wokalu'&&!(SESJA.data&&SESJA.godzina);
 f.addEventListener('submit',async e=>{e.preventDefault();
  if(wymagany()){stan.textContent='Najpierw zaznacz w kalendarzu dzień i godzinę.';return}
  if(!serwer){location.href=`mailto:${MAIL}?subject=${encodeURIComponent(f.dataset.temat)}&body=${encodeURIComponent(tresc())}`;
   stan.textContent='Otwieramy Twoją pocztę. Jeśli nic się nie stało, skopiuj wiadomość i wyślij ją ręcznie.';return}
  const d=new FormData(),pl=$('[type=file][name="pliki[]"]',f),roz=pl?[...pl.files].reduce((a,p)=>a+p.size,0):0;
  if(roz>serwer.limit){stan.textContent=`Pliki są za duże. Razem mogą mieć do ${Math.floor(serwer.limit/1048576)} MB. Większe wyślij linkiem.`;return}
  d.append('temat',f.dataset.temat);d.append('imie',$('[data-imie]',f).value);d.append('email',$('[type=email]',f).value);d.append('zgoda',$('.zgoda input',f).checked?'tak':'');d.append('strona_www',$('.pulapka input',f).value);d.append('tresc',tresc());
  if(pl)[...pl.files].forEach(p=>d.append('pliki[]',p));
  if(f.dataset.temat==='Nagranie wokalu')Object.entries(SESJA).forEach(([k,v])=>d.append(k,v));
  wyslij.disabled=true;stan.textContent=roz?'Wysyłamy pliki. Nie zamykaj strony.':'Wysyłamy…';
  try{const r=await fetch('wyslij.php',{method:'POST',body:d}),o=await r.json();stan.textContent=o.tekst;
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
 const zPlikami=!/^(Bon|Uwagi)/.test(f.dataset.temat),mb=Math.floor(serwer.limit/1048576),d=document.createElement('div');
 d.innerHTML=($('[data-imie]',f)?'':`<div class="pole"><label for="s-imie${i}">Imię lub pseudonim</label><input type="text" id="s-imie${i}" autocomplete="name" data-imie></div>`)
  +`<div class="pole"><label for="s-mail${i}">E-mail, na który odpiszemy</label><input type="email" id="s-mail${i}" autocomplete="email"></div>`
  +(zPlikami?`<div class="pole"><label for="s-pl${i}">Pliki, razem do ${mb} MB</label><input type="file" id="s-pl${i}" name="pliki[]" multiple accept=".wav,.mp3,.flac,.aif,.aiff,.m4a,.ogg,.zip,.txt,.pdf,.doc,.docx"></div>`:'')
  +`<div class="pulapka" aria-hidden="true"><label>Nie wypełniaj<input type="text" tabindex="-1" autocomplete="off"></label></div>`
  +`<label class="zgoda"><input type="checkbox"><span>Znam <a href="polityka-prywatnosci.php" target="_blank" rel="noopener">politykę prywatności</a> i chcę dostać odpowiedź na podany adres.</span></label>`;
 const cta=$('.cta',f);cta.classList.add('wyslane');cta.before(d);$('.wyslij',f).textContent=f.dataset.temat==='Nagranie wokalu'?'Wyślij propozycję terminu':'Wyślij'});
async function wczytajStan(){try{const r=await fetch('stan.php',{cache:'no-store'}),o=await r.json();if(o.dziala){serwer=o;pokazPola()}kalendarz(o)}catch{}}

/* sesja: 80 zł za godzinę, od 3 godzin blok ze zniżką */
const STAWKA=80,BLOK=3;
const gz=$('#godziny');
if(gz){
 let ile=2;
 const licz=()=>{const blok=ile>=BLOK;
  $('#koszt').textContent=(blok?'poniżej ':'')+ile*STAWKA+' zł';
  $('#koszt-op').textContent=blok
   ?`Bez zniżki byłoby ${ile*STAWKA} zł. Im dłuższy blok, tym większa zniżka. Dokładną kwotę podamy, zanim potwierdzisz termin.`
   :`Przed sesją wpłacasz połowę, czyli ${ile*STAWKA/2} zł.`};
 const b=$$('button',gz);b.forEach(x=>x.addEventListener('click',()=>{ile=+x.dataset.h;wcisk(b,x);licz()}));licz();
 DOPISKI.push(()=>`Sesja: ${godz(ile)}`+(ile>=BLOK?' (blok ze zniżką)':` (${ile*STAWKA}\u00a0zł)`));
 DOPISKI.push(()=>SESJA.data?`Termin: ${slownie(SESJA.data)}, godz. ${SESJA.godzina}:00`:'Termin: do ustalenia');

 /* kalendarz: godziny i zajęte terminy podaje serwer, bez niego działają wartości domyślne */
 const M=['styczeń','luty','marzec','kwiecień','maj','czerwiec','lipiec','sierpień','wrzesień','październik','listopad','grudzień'];
 const iso=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
 const slownie=t=>new Date(t+'T12:00').toLocaleDateString('pl-PL',{weekday:'long',day:'numeric',month:'long'});
 const dzis=new Date();dzis.setHours(0,0,0,0);
 let O={godziny:Object.fromEntries([1,2,3,4,5,6,7].map(d=>[d,[17,18,19,20,21]])),dniNaprzod:60,zajete:{}},mies=new Date(dzis.getFullYear(),dzis.getMonth(),1);
 const koniec=()=>{const k=new Date(dzis);k.setDate(k.getDate()+O.dniNaprzod);return k};
 const wolne=t=>{const d=new Date(t+'T12:00');return (O.godziny[d.getDay()||7]||[]).filter(g=>!(O.zajete[t]||[]).some(z=>z>=g&&z<g+ile))};
 const jest=d=>d>dzis&&d<=koniec()&&wolne(iso(d)).length>0;
 const kg=$('#kal-h'),ks=$('#kal-s'),kst=$('#kal-stan');
 const rysG=()=>{const w=SESJA.data?wolne(SESJA.data):[];if(!w.includes(SESJA.godzina))delete SESJA.godzina;
  $('#kal-et').hidden=!SESJA.data;kg.replaceChildren(...w.map(h=>{const b=document.createElement('button');b.type='button';b.textContent=h+':00';b.setAttribute('aria-pressed',h===SESJA.godzina);b.addEventListener('click',()=>{SESJA.godzina=h;wcisk([...kg.children],b);opis()});return b}));opis()};
 const opis=()=>{SESJA.ile=ile;kst.textContent=!SESJA.data?'':SESJA.godzina?`${slownie(SESJA.data)}, ${SESJA.godzina}:00, ${godz(ile)}`:'Wybierz jeszcze godzinę.'};
 const rys=()=>{const r=mies.getFullYear(),m=mies.getMonth();$('#kal-m').textContent=`${M[m]} ${r}`;
  $('#kal-w').disabled=mies<=dzis;$('#kal-n').disabled=new Date(r,m+1,1)>koniec();
  const p=(mies.getDay()+6)%7,n=new Date(r,m+1,0).getDate();
  ks.replaceChildren(...Array.from({length:n},(_,i)=>{const d=new Date(r,m,i+1),t=iso(d),b=document.createElement('button');b.type='button';b.textContent=i+1;b.dataset.t=t;b.disabled=!jest(d);b.setAttribute('aria-label',slownie(t));b.setAttribute('aria-pressed',t===SESJA.data);if(!i)b.style.gridColumnStart=p+1;
   b.addEventListener('click',()=>{SESJA.data=t;wcisk([...ks.children],b);rysG()});return b}))};
 $('#kal-w').addEventListener('click',()=>{mies=new Date(mies.getFullYear(),mies.getMonth()-1,1);rys()});
 $('#kal-n').addEventListener('click',()=>{mies=new Date(mies.getFullYear(),mies.getMonth()+1,1);rys()});
 const odnow=()=>{if(SESJA.data&&!wolne(SESJA.data).length)delete SESJA.data;rys();rysG()};
 kalendarz=o=>{O={...O,...o};odnow()};b.forEach(x=>x.addEventListener('click',odnow));
 if(!jest(new Date(dzis.getFullYear(),dzis.getMonth(),dzis.getDate()+1))||new Date(dzis.getFullYear(),dzis.getMonth(),dzis.getDate()+1).getMonth()!==dzis.getMonth())mies=new Date(dzis.getFullYear(),dzis.getMonth()+1,1);
 odnow();
}

/* bon podarunkowy */
const bon=$('#bon');
if(bon){
 const f=$('#bon-form'),v=i=>$('#'+i).value.trim();
 const maluj=()=>{const h=$('#b-co').value==='nagranie';$('#b-hp').hidden=!h;const n=+$('#b-h').value;
  $('#p-dla').textContent=v('b-dla')||'Imię';$('#p-ded').textContent=v('b-ded')||'Tu pojawi się Twoja dedykacja.';$('#p-od').textContent=v('b-od')?'Od: '+v('b-od'):'';
  $('#p-co').textContent=h?`Nagranie wokalu, ${godz(n)}`:$('#b-co').selectedOptions[0].textContent;
  $('#b-cena').textContent=h?(n>=BLOK?`Blok ${n} godzin kosztuje mniej niż ${n*STAWKA} zł. Kwotę ze zniżką podamy w odpowiedzi.`:`Wartość bonu: ${n*STAWKA} zł.`):'Wartość bonu ustalimy w odpowiedzi na Twoją wiadomość.'};
 f.addEventListener('input',maluj);maluj();
 DOPISKI.push(()=>'Bon na: '+$('#p-co').textContent);
}

/* uwagi przypięte do sekundy utworu; plik nie opuszcza przeglądarki */
const uw=$('#uwagi');
if(uw){
 const a=new Audio(uw.dataset.probka),c=$('canvas',uw),x=c.getContext('2d'),poz=$('[type=range]',uw),czas=$('.czas',uw),graj=$('.graj',uw),dodaj=$('#dodaj'),lst=$('#lista'),pkt=$('.punkty',uw),stan=$('.stan',uw);
 let sz=null,U=[],nr=0,url=null,tytul='próbka testowa',raf;
 const slupki=()=>{const d=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;c.width=W*d;c.height=H*d;x.scale(d,d);const n=Math.floor(W/5),p=a.currentTime/(a.duration||1);
  for(let i=0;i<n;i++){const h=sz?Math.max(.03,sz[Math.floor(i/n*sz.length)]):.12;x.fillStyle=i/n<p?'#E0C16C':'#859C60';x.fillRect(i*5,H/2-h*H/2,3,h*H)}};
 const odsw=()=>{slupki();poz.value=a.currentTime/(a.duration||1)*1000;czas.textContent=fmt(a.currentTime)+' / '+fmt(a.duration||0);dodaj.textContent='Dodaj uwagę w '+fmt(a.currentTime)};
 const petla=()=>{odsw();if(!a.paused)raf=requestAnimationFrame(petla)};
 const czytaj=async(buf)=>{sz=null;try{const k=new(window.AudioContext||window.webkitAudioContext)(),b=await k.decodeAudioData(buf),d=b.getChannelData(0),n=400,q=Math.floor(d.length/n),o=[];
   for(let i=0;i<n;i++){let mx=0;for(let j=i*q;j<(i+1)*q;j+=16)mx=Math.max(mx,Math.abs(d[j]));o.push(mx)}const M=Math.max(...o)||1;sz=o.map(v=>v/M);k.close()}catch{}odsw()};
 a.addEventListener('loadedmetadata',()=>{odsw();punkty()});a.addEventListener('ended',()=>{graj.textContent='Odtwórz';odsw()});
 a.addEventListener('error',()=>{stan.textContent='Ta przeglądarka nie otworzyła pliku. Spróbuj z MP3 albo WAV.'});
 graj.addEventListener('click',async()=>{if(!a.paused){a.pause();cancelAnimationFrame(raf);graj.textContent='Odtwórz';return}try{await a.play();graj.textContent='Zatrzymaj';petla()}catch{stan.textContent='Nie udało się odtworzyć pliku.'}});
 poz.addEventListener('input',()=>{a.currentTime=poz.value/1000*(a.duration||0);odsw()});
 const skocz=t=>{a.currentTime=t;odsw()};
 const punkty=()=>{pkt.replaceChildren(...U.map((u,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i+1;b.style.left=Math.min(97,Math.max(3,u.t/(a.duration||1)*100))+'%';b.setAttribute('aria-label',`Uwaga ${i+1}, ${fmt(u.t)}`);b.addEventListener('click',()=>skocz(u.t));return b}))};
 const lista=()=>{U.sort((p,q)=>p.t-q.t);$('#pusto').hidden=U.length>0;
  lst.replaceChildren(...U.map((u,i)=>{const li=document.createElement('li');
   const b=document.createElement('button');b.type='button';b.className='btn2 maly';b.textContent=fmt(u.t);b.setAttribute('aria-label',`Przejdź do ${fmt(u.t)}`);b.addEventListener('click',()=>skocz(u.t));
   const t=document.createElement('textarea');t.rows=1;t.value=u.o;t.dataset.id=u.id;t.placeholder='Co ma się tu zmienić?';t.setAttribute('aria-label',`Uwaga ${i+1} w ${fmt(u.t)}`);t.addEventListener('input',()=>u.o=t.value);
   const k=document.createElement('button');k.type='button';k.className='btn2 maly usun';k.textContent='Usuń';k.addEventListener('click',()=>{U=U.filter(z=>z!==u);lista();punkty();dodaj.focus()});
   li.append(b,t,k);return li}))};
 dodaj.addEventListener('click',()=>{a.pause();graj.textContent='Odtwórz';const u={t:a.currentTime,o:'',id:++nr};U.push(u);lista();punkty();$(`[data-id="${u.id}"]`,lst).focus()});
 $('#plik').addEventListener('change',e=>{const p=e.target.files[0];if(!p)return;a.pause();graj.textContent='Odtwórz';if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(p);a.src=url;tytul=p.name;U=[];lista();punkty();$('#nazwa').textContent=p.name;stan.textContent='';
  sz=null;if(p.size<8e7)p.arrayBuffer().then(czytaj)});
 addEventListener('resize',odsw);
 DOPISKI.push(()=>`Plik: ${tytul}\n`+(U.length?U.map(u=>`${fmt(u.t)} – ${u.o.trim()||'(bez opisu)'}`).join('\n'):'Bez uwag.')+'\n');
 fetch(uw.dataset.probka).then(r=>r.arrayBuffer()).then(b=>{if(!url)czytaj(b)}).catch(()=>{});
 odsw();lista();
}
if($('form.wiad'))wczytajStan();
}
