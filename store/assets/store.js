'use strict';
{
const $=i=>document.getElementById(i),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const uri=b=>'data:image/svg+xml;base64,'+b,tlo=(w,k)=>`url("${uri(w[k])}")`;
const KOL={A:'brązowy',B:'jasny',C:'złoty'},URZ={t:{n:'telefon',w:1440,h:3120,kaf:360,zn:460},k:{n:'komputer',w:3840,h:2160,kaf:480,zn:560}};
const menu=$('menu'),nav=$('nav'),zamknij=()=>{nav.classList.remove('otw');menu.setAttribute('aria-expanded','false')};
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',nav.classList.toggle('otw')));
nav.addEventListener('click',zamknij);
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('otw')){zamknij();menu.focus()}});

/* zapis pliku na urządzeniu */
async function zapiszPlik(nazwa,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nazwa;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}

/* wybór: urządzenie, kolor i wersja ustawiają podgląd, kliknięcie wzoru dodaje go do zestawu */
const st={urz:'t',kol:'A',zn:'1'};let Z=[];
const klucz=(w,o=st)=>[w.k,o.kol,o.urz,o.zn].join('-');
const sztuk=n=>n===1?'1 tapeta':(n%10>1&&n%10<5&&(n%100<10||n%100>20)?n+' tapety':n+' tapet');
const lw=$('wzory');
lw.append(...WZORY.map(w=>{const li=document.createElement('li');li.innerHTML=`<button type="button"><span class="ek"><img src="${uri(ZNAK)}" alt=""></span><span class="op"><span>${w.n}</span><span></span></span></button>`;
 li.firstChild.addEventListener('click',()=>{const k=klucz(w),i=Z.findIndex(z=>z.id===k);i<0?Z.push({id:k,w,...st}):Z.splice(i,1);zmiana()});return li}));
function podglad(){lw.classList.toggle('kom',st.urz==='k');
 [...lw.children].forEach((li,i)=>{const w=WZORY[i],b=li.firstChild,jest=Z.some(z=>z.id===klucz(w));b.setAttribute('aria-pressed',jest);
  b.querySelector('.ek').style.backgroundImage=tlo(w,st.kol);b.querySelector('img').hidden=st.zn==='0';b.querySelector('.op span:last-child').textContent=jest?'w zestawie':'0,00\u00a0zł'})}
for(const g of ['urz','kol','zn']){const b=$$('button',$(g));b.forEach(x=>x.addEventListener('click',()=>{st[g]=x.dataset.v;b.forEach(y=>y.setAttribute('aria-pressed',y===x));podglad()}))}

function zmiana(){
 podglad();$('odbior').hidden=true;$('zamstan').textContent='';$('pusty').hidden=Z.length>0;
 $('kosz').replaceChildren(...Z.map(z=>{const li=document.createElement('li');li.innerHTML=`<i></i><span>${z.w.n}<small>${KOL[z.kol]}, ${URZ[z.urz].n}, ${z.zn==='1'?'ze znakiem':'sam wzór'}</small></span><span>0,00\u00a0zł</span><button type="button" class="btn2 maly usun">Usuń</button>`;
  li.firstChild.style.backgroundImage=tlo(z.w,z.kol);const b=li.querySelector('button');b.setAttribute('aria-label',`Usuń: ${z.w.n}, ${KOL[z.kol]}, ${URZ[z.urz].n}`);
  b.addEventListener('click',()=>{Z=Z.filter(y=>y!==z);zmiana()});return li}));
 const o=Z.slice(-3),R=[[0],[-7,7],[-11,0,11]][o.length-1]||[];
 $('srodek').replaceChildren(...o.map((z,i)=>{const e=document.createElement('i');if(z.urz==='k')e.className='k';e.style.backgroundImage=tlo(z.w,z.kol);e.style.setProperty('--r',R[i]+'deg');e.style.setProperty('--y',(R[i]?8:0)+'px');return e}));
 $('torbastan').textContent=Z.length?`W torbie: ${sztuk(Z.length)}, razem 0,00\u00a0zł.`:'Torba czeka na pierwszy wzór.';
}

/* rysowanie plików w przeglądarce */
const obraz=src=>new Promise((ok,zle)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=zle;i.src=src});
const plotno=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]};
const naBlob=c=>new Promise((ok,zle)=>c.toBlob(b=>b?ok(b):zle(new Error('brak pliku')),'image/png'));
async function wypelnij(x,b64,kaf,X,Y,W,H){const [k,kx]=plotno(kaf,kaf);kx.drawImage(await obraz(uri(b64)),0,0,kaf,kaf);
 x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();for(let a=X;a<X+W;a+=kaf)for(let b=Y;b<Y+H;b+=kaf)x.drawImage(k,a,b);x.restore()}
async function plyta(x,X,Y,B){x.fillStyle='#172318';x.beginPath();x.roundRect(X,Y,B,B,B*.22);x.fill();x.drawImage(await obraz(uri(ZNAK)),X+B*.12,Y+B*.12,B*.76,B*.76)}
async function tapeta(z){const u=URZ[z.urz],[c,x]=plotno(u.w,u.h);await wypelnij(x,z.w[z.kol],u.kaf,0,0,u.w,u.h);if(z.zn==='1')await plyta(x,(u.w-u.zn)/2,(u.h-u.zn)/2,u.zn);return naBlob(c)}
const lam=(x,t,X,Y,W,L)=>{let l='';for(const s of t.split(' ')){if(l&&x.measureText(l+' '+s).width>W){x.fillText(l,X,Y);Y+=L;l=s}else l=l?l+' '+s:s}x.fillText(l,X,Y);return Y+L};
async function licencja(imie,nr,data,poz){
 await Promise.all(['700 96px "Bricolage Grotesque"','400 34px "Instrument Sans"','700 34px "Instrument Sans"'].map(f=>document.fonts.load(f,'Zażółć gęślą')));
 const W=1240,H=Math.max(1754,1180+poz.length*52),[c,x]=plotno(W,H);x.fillStyle='#F2EFE4';x.fillRect(0,0,W,H);await wypelnij(x,WZORY[3].A,155,0,0,W,310);await plyta(x,100,205,210);
 const h=(s)=>x.font=`700 ${s}px "Bricolage Grotesque"`,t=(s,g=400)=>x.font=`${g} ${s}px "Instrument Sans"`;
 x.fillStyle='#172318';h(44);x.fillText('Licencja na użytek osobisty',100,510);
 let r=100;h(r);while(x.measureText(imie).width>W-200&&r>40)h(r-=4);x.fillText(imie,100,630);
 t(34);let y=lam(x,'może używać tapet z tego zamówienia na wszystkich swoich urządzeniach, bez ograniczenia czasu.',100,705,W-200,48)+30;
 t(34,700);x.fillText('Tapety w zamówieniu',100,y);y+=54;t(34);for(const p of poz){x.fillText(p,100,y);y+=52}
 y+=30;t(30);y=lam(x,'Licencja nie obejmuje sprzedaży plików, umieszczania ich na produktach ani udostępniania jako własnych. Prawa do wzorów i znaku zostają po stronie Komodrop.',100,y,W-200,44);
 x.fillStyle='#4D2A0E';x.fillRect(100,H-190,W-200,4);t(30,700);x.fillText(nr,100,H-125);t(30);x.fillText(data,100,H-80);x.textAlign='right';x.fillText('Komodrop Store · store.komodrop.pl',W-100,H-80);
 return naBlob(c)}
const plikNazwa=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/Ł/g,'L').toLowerCase().replace(/[^a-z0-9]+/g,'-');
let licUrl;
$('zam').addEventListener('submit',async e=>{e.preventDefault();const s=$('zamstan'),im=$('imie').value.trim();
 if(!Z.length){s.textContent='Najpierw dodaj do zestawu choć jedną tapetę.';return}
 if(!im){s.textContent='Wpisz imię, które ma być na licencji.';$('imie').focus();return}
 s.textContent='Przygotowujemy licencję…';
 try{const d=new Date(),p=n=>String(n).padStart(2,'0'),los=[...crypto.getRandomValues(new Uint8Array(3))].map(b=>b.toString(16).padStart(2,'0')).join('').toUpperCase(),nr=`STO-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${los}`;
  const poz=Z.map(z=>`${z.w.n}, ${KOL[z.kol]}, ${URZ[z.urz].n}`+(z.zn==='1'?', ze znakiem':'')),L=await licencja(im,nr,d.toLocaleDateString('pl-PL',{day:'numeric',month:'long',year:'numeric'}),poz);
  const pr=(t,kl,f)=>{const b=document.createElement('button');b.type='button';b.className=kl;b.textContent=t;b.addEventListener('click',async()=>{b.disabled=true;try{await f();s.textContent=''}catch{s.textContent='Nie udało się zapisać pliku. Spróbuj jeszcze raz.'}b.disabled=false});return b};
  $('pliki').replaceChildren(...Z.map((z,i)=>pr(`${z.w.n}, ${KOL[z.kol]} (${URZ[z.urz].n})`,'btn',async()=>zapiszPlik(`komodrop-${plikNazwa(poz[i])}.png`,await tapeta(z)))),pr('Licencja','btn2',()=>zapiszPlik(`licencja-${nr}.png`,L)));
  if(licUrl)URL.revokeObjectURL(licUrl);$('lic').src=licUrl=URL.createObjectURL(L);$('lic').alt=`Licencja ${nr} dla: ${im}`;
  s.textContent='';$('odbior').hidden=false;$('odb-h').focus()
 }catch{s.textContent='Ta przeglądarka nie przygotowała plików. Spróbuj w nowszej albo napisz na kontakt@komodrop.pl.'}});
zmiana();
}
