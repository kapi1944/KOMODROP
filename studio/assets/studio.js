'use strict';
{
const $$=(s,r=document)=>[...r.querySelectorAll(s)],$=(s,r=document)=>r.querySelector(s);
const wcisk=(gr,b)=>gr.forEach(x=>x.setAttribute('aria-pressed',x===b));
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const godz=n=>n===1?'1 godzina':n<5?n+' godziny':n+' godzin';

/* menu na telefonie */
const menu=$('#menu'),nav=$('.top nav');
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',nav.classList.toggle('otw')));
const zamknij=()=>{nav.classList.remove('otw');menu.setAttribute('aria-expanded','false')};
nav.addEventListener('click',zamknij);
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('otw')){zamknij();menu.focus()}});

/* jedno nagranie naraz: gdy rusza jeden odtwarzacz, drugi się zatrzymuje */
const gra=k=>dispatchEvent(new CustomEvent('kmd-gra',{detail:k})),ustap=(k,stop)=>addEventListener('kmd-gra',e=>{if(e.detail!==k)stop()});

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
 ustap(g,()=>{if(!B.paused)stop()});
 graj.addEventListener('click',async()=>{
  if(!B.paused)return stop();
  if(!ctx)try{ctx=new(window.AudioContext||window.webkitAudioContext)();gA=ctx.createGain();gB=ctx.createGain();an=ctx.createAnalyser();an.fftSize=256;dane=new Uint8Array(an.frequencyBinCount);ctx.createMediaElementSource(A).connect(gA).connect(an);ctx.createMediaElementSource(B).connect(gB).connect(an);an.connect(ctx.destination);A.muted=B.muted=false;ustaw()}catch{gA=an=null}
  try{if(ctx)await ctx.resume();A.currentTime=B.currentTime;await Promise.all([A.play(),B.play()]);graj.textContent='Zatrzymaj';gra(g);rysuj()}catch{stan.textContent='Ta przeglądarka nie odtworzyła próbki.'}});
 const ab=$$('[data-w]',g);ab.forEach(b=>b.addEventListener('click',()=>{w=b.dataset.w;wcisk(ab,b);ustaw()}));
 poz.addEventListener('input',()=>{A.currentTime=B.currentTime=poz.value/1000*(B.duration||0);czas.textContent=fmt(B.currentTime)});ustaw();
}

/* głosy postaci: wybór z obsady, odsłuch i usta poruszające się w rytm nagrania */
const gl=$('#glosy');
if(gl){
 const ob=$('.obsada',gl),b=$$('button',ob),G=$$('.glos',gl),spokoj=matchMedia('(prefers-reduced-motion:reduce)').matches,stopy=[];
 const kat=$('.kat',gl),K=$$('button',kat),R=$$('.gr',ob),sekcja=gl.closest('section');
 /* kategoria wybranej postaci nadaje tło całej sekcji */
 const pokaz=i=>{wcisk(b,b[i]);G.forEach((x,j)=>x.hidden=j!==i);const r=b[i].parentElement;R.forEach((x,j)=>{x.hidden=x!==r;if(x===r)wcisk(K,K[j])});sekcja.className='band glosy t-'+r.dataset.tlo};
 ob.hidden=kat.hidden=false;K.forEach((x,j)=>x.addEventListener('click',()=>$('button',R[j]).click()));b.forEach((x,i)=>x.addEventListener('click',()=>{stopy.forEach(f=>f());pokaz(i)}));pokaz(0);
 $$('[data-wybor]',gl).forEach(a=>a.addEventListener('click',()=>{const n=a.dataset.wybor;const s=$('#l-glos');s.selectedIndex=[...s.options].findIndex(o=>o.text.replace(/\s/g,' ')===n);$('#l-co').value=/^(narrator|głos reklamowy|głos informacyjny)$/.test(n)?'nagranie lektorskie':'dubbing lub głos postaci';$('#l-co').dispatchEvent(new Event('change'))}));
 G.filter(x=>x.dataset.src).forEach(x=>{
  const a=new Audio(x.dataset.src),graj=$('.graj',x),poz=$('[type=range]',x),czas=$('.czas',x),st=$('.stan',x),u=$('.usta',x);let ctx,an,dane,raf;a.preload='metadata';
  const post=()=>{poz.value=a.currentTime/(a.duration||1)*1000;czas.textContent=fmt(a.currentTime)};
  const petla=()=>{if(an&&!spokoj){an.getByteTimeDomainData(dane);let m=0;for(const v of dane)m=Math.max(m,Math.abs(v-128));u.style.transform=`scaleY(${(.35+Math.min(1,m/70)*1.05).toFixed(2)})`}post();raf=requestAnimationFrame(petla)};
  const stop=()=>{a.pause();cancelAnimationFrame(raf);graj.textContent='Odtwórz';u.style.transform=''};stopy.push(stop);ustap(x,stop);
  a.addEventListener('ended',()=>{a.currentTime=0;stop();post()});poz.addEventListener('input',()=>{a.currentTime=poz.value/1000*(a.duration||0);post()});
  graj.addEventListener('click',async()=>{if(!a.paused)return stop();
   if(!ctx)try{ctx=new(window.AudioContext||window.webkitAudioContext)();an=ctx.createAnalyser();an.fftSize=1024;dane=new Uint8Array(an.fftSize);ctx.createMediaElementSource(a).connect(an).connect(ctx.destination)}catch{an=null}
   try{if(ctx)await ctx.resume();await a.play();graj.textContent='Zatrzymaj';gra(x);petla()}catch{st.textContent='Ta przeglądarka nie odtworzyła nagrania.'}})});
}

/* preferencje czytania: ponowne kliknięcie odznacza; przy samym montażu nie mają zastosowania */
const pf=$('#pref');
if(pf){
 const co=$('#l-co'),gr=$$('.pref',pf),montaz=()=>co.value.startsWith('montaż');
 gr.forEach(p=>{const b=$$('button',p);b.forEach(x=>x.addEventListener('click',()=>{const w=x.getAttribute('aria-pressed')!=='true';if(!('kilka' in p.dataset))wcisk(b,null);x.setAttribute('aria-pressed',w)}))});
 co.addEventListener('change',()=>{const g=$('#l-glos'),nd=g.options.length-1;pf.hidden=montaz();if(montaz())g.selectedIndex=nd;else if(g.selectedIndex===nd)g.selectedIndex=0});pf.hidden=montaz();
 window.KMD.DOPISKI.push(f=>f.dataset.temat!=='Lektor lub podcast'||montaz()?'':gr.map(p=>[p.dataset.nazwa,$$('[aria-pressed=true]',p).map(x=>x.textContent).join(', ')]).filter(x=>x[1]).map(x=>x.join(': ')).join('\n'));
}

/* sesja: 80 zł za godzinę, bloki w jednym dniu z rabatem */
const STAWKA=80,RABAT={3:10,4:10,5:15,6:15},cena=n=>Math.round(n*STAWKA*(100-(RABAT[n]||0))/100),{DOPISKI,ustawIle}=window.KMD;
const gz=$('#godziny');
if(gz){
 let ile=2;
 const licz=()=>{const r=RABAT[ile],c=cena(ile);
  $('#koszt').textContent=c+' zł';
  $('#koszt-op').textContent=(r?`Rabat ${r}% jest już odliczony. `:'')+`Przed sesją wpłacasz połowę, czyli ${c/2} zł.`+(ile>=5?' W cenie masz też przerwę do 30 minut, której nie wliczamy w czas sesji.':'');
  ustawIle(ile)};
 const b=$$('button',gz);b.forEach(x=>x.addEventListener('click',()=>{ile=+x.dataset.h;wcisk(b,x);licz()}));licz();
 DOPISKI.unshift(()=>`Sesja: ${godz(ile)}, ${cena(ile)} zł`+(RABAT[ile]?` po rabacie ${RABAT[ile]}%`:''));
}

/* pakiety miksu: przełącznik i przeniesienie wyboru do formularza */
const pk=$('#pakiety');
if(pk){
 const gr=$('.zakl',pk),b=$$('button',gr),P=$$('.pakiet',pk),pokaz=i=>{wcisk(b,b[i]);P.forEach((x,j)=>x.hidden=j!==i)};
 gr.hidden=false;b.forEach((x,i)=>x.addEventListener('click',()=>pokaz(i)));pokaz(0);
 $$('[data-mat]',pk).forEach(a=>a.addEventListener('click',()=>{$('#m-mat').value=a.dataset.mat}));
}

/* bon podarunkowy */
const bon=$('#bon');
if(bon){
 const f=$('#bon-form'),v=i=>$('#'+i).value.trim();
 const maluj=()=>{const co=$('#b-co').value,h=co==='nagranie',kw=co==='kwota',zl=Math.floor(+$('#b-kw').value)||0;$('#b-hp').hidden=!h;$('#b-kwp').hidden=!kw;const n=+$('#b-h').value;
  $('#p-dla').textContent=v('b-dla')||'Imię';$('#p-ded').textContent=v('b-ded')||'Tu pojawi się Twoja dedykacja.';$('#p-od').textContent=v('b-od')?'Od: '+v('b-od'):'';
  $('#p-co').textContent=h?`Nagranie wokalu, ${godz(n)}`:kw?(zl>0?`${zl} zł na dowolną usługę`:'Wpisz kwotę'):$('#b-co').selectedOptions[0].textContent;
  $('#b-cena').textContent=h?`Wartość bonu: ${cena(n)} zł`+(RABAT[n]?`, z rabatem ${RABAT[n]}% za blok w jednym dniu.`:'.'):kw?(zl>0?`Wartość bonu: ${zl} zł.`:''):'Wartość bonu ustalimy w odpowiedzi na Twoją wiadomość.'};
 f.addEventListener('input',maluj);maluj();
 DOPISKI.push(()=>'Bon na: '+$('#p-co').textContent);
}

/* uwagi przypięte do sekundy utworu; plik nie opuszcza przeglądarki */
const uw=$('#uwagi');
if(uw){
 const a=new Audio(uw.dataset.probka),c=$('canvas',uw),x=c.getContext('2d'),poz=$('[type=range]',uw),czas=$('.czas',uw),graj=$('.graj',uw),dodaj=$('#dodaj'),lst=$('#lista'),pkt=$('.punkty',uw),stan=$('.stan',uw);
 const dalej=$('#uwagi-dalej');
 let sz=null,U=[],nr=0,url=null,tytul='próbka testowa',raf;
 const slupki=()=>{const d=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight;c.width=W*d;c.height=H*d;x.scale(d,d);const n=Math.floor(W/5),p=a.currentTime/(a.duration||1);
  for(let i=0;i<n;i++){const h=sz?Math.max(.03,sz[Math.floor(i/n*sz.length)]):.12;x.fillStyle=i/n<p?'#E0C16C':'#859C60';x.fillRect(i*5,H/2-h*H/2,3,h*H)}};
 const odsw=()=>{slupki();poz.value=a.currentTime/(a.duration||1)*1000;czas.textContent=fmt(a.currentTime)+' / '+fmt(a.duration||0);dodaj.textContent='Dodaj uwagę w '+fmt(a.currentTime)};
 const petla=()=>{odsw();if(!a.paused)raf=requestAnimationFrame(petla)};
 const czytaj=async(buf)=>{sz=null;try{const k=new(window.AudioContext||window.webkitAudioContext)(),b=await k.decodeAudioData(buf),d=b.getChannelData(0),n=400,q=Math.floor(d.length/n),o=[];
   for(let i=0;i<n;i++){let mx=0;for(let j=i*q;j<(i+1)*q;j+=16)mx=Math.max(mx,Math.abs(d[j]));o.push(mx)}const M=Math.max(...o)||1;sz=o.map(v=>v/M);k.close()}catch{}odsw()};
 a.addEventListener('loadedmetadata',()=>{odsw();punkty()});a.addEventListener('ended',()=>{graj.textContent='Odtwórz';odsw()});
 a.addEventListener('error',()=>{stan.textContent='Ta przeglądarka nie otworzyła pliku. Spróbuj z MP3 albo WAV.'});
 const pauza=()=>{a.pause();cancelAnimationFrame(raf);graj.textContent='Odtwórz'};ustap(uw,pauza);
 graj.addEventListener('click',async()=>{if(!a.paused)return pauza();try{await a.play();graj.textContent='Zatrzymaj';gra(uw);petla()}catch{stan.textContent='Nie udało się odtworzyć pliku.'}});
 poz.addEventListener('input',()=>{a.currentTime=poz.value/1000*(a.duration||0);odsw()});
 const skocz=t=>{a.currentTime=t;odsw()};
 const punkty=()=>{pkt.replaceChildren(...U.map((u,i)=>{const b=document.createElement('button');b.type='button';b.textContent=i+1;b.style.left=Math.min(97,Math.max(3,u.t/(a.duration||1)*100))+'%';b.setAttribute('aria-label',`Uwaga ${i+1}, ${fmt(u.t)}`);b.addEventListener('click',()=>skocz(u.t));return b}))};
 const lista=()=>{U.sort((p,q)=>p.t-q.t);$('#pusto').hidden=U.length>0;if(dalej)dalej.hidden=!U.length;
  lst.replaceChildren(...U.map((u,i)=>{const li=document.createElement('li');
   const b=document.createElement('button');b.type='button';b.className='btn2 maly';b.textContent=fmt(u.t);b.setAttribute('aria-label',`Przejdź do ${fmt(u.t)}`);b.addEventListener('click',()=>skocz(u.t));
   const t=document.createElement('textarea');t.rows=1;t.value=u.o;t.dataset.id=u.id;t.placeholder='Co ma się tu zmienić?';t.setAttribute('aria-label',`Uwaga ${i+1} w ${fmt(u.t)}`);t.addEventListener('input',()=>u.o=t.value);
   const k=document.createElement('button');k.type='button';k.className='btn2 maly usun';k.textContent='Usuń';k.addEventListener('click',()=>{U=U.filter(z=>z!==u);lista();punkty();dodaj.focus()});
   li.append(b,t,k);return li}))};
 dodaj.addEventListener('click',()=>{a.pause();graj.textContent='Odtwórz';const u={t:a.currentTime,o:'',id:++nr};U.push(u);lista();punkty();$(`[data-id="${u.id}"]`,lst).focus()});
 $('#plik').addEventListener('change',e=>{const p=e.target.files[0];if(!p)return;a.pause();graj.textContent='Odtwórz';if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(p);a.src=url;tytul=p.name;U=[];lista();punkty();$('#nazwa').textContent=p.name;stan.textContent='';
  sz=null;if(p.size<8e7)p.arrayBuffer().then(czytaj)});
 addEventListener('resize',odsw);
 /* tylko do formularza uwag, bo na stronie może być też inny */
 DOPISKI.push(f=>f.dataset.temat!=='Uwagi do utworu'?'':`Plik: ${tytul}\n`+(U.length?U.map(u=>`${fmt(u.t)} – ${u.o.trim()||'(bez opisu)'}`).join('\n'):'Bez uwag.')+'\n');
 fetch(uw.dataset.probka).then(r=>r.arrayBuffer()).then(b=>{if(!url)czytaj(b)}).catch(()=>{});
 odsw();lista();
}
}
