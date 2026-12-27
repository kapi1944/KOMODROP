'use strict';
/* ── Code: porządkowanie nazw i licznik czasu ── */
{
 const PL={ł:'l',Ł:'L'};
 const czysc=()=>{const d=new Date(),dz=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-'),byly={};
  return $('wej').value.split('\n').map(x=>x.trim()).filter(Boolean).map((l,i)=>{const k=l.lastIndexOf('.'),ma=k>0&&/^\.[a-z0-9]{1,8}$/i.test(l.slice(k));let n=ma?l.slice(0,k):l,r=ma?l.slice(k).toLowerCase():'';
   if($('o2').checked)n=n.replace(/[łŁ]/g,c=>PL[c]).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
   if($('o1').checked)n=n.toLowerCase();
   n=n.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'')||'plik';
   if($('o4').checked)n=String(i+1).padStart(2,'0')+'-'+n;if($('o3').checked)n=dz+'_'+n;
   let w=n+r,j=2;while(byly[w.toLowerCase()])w=`${n}-${j++}${r}`;byly[w.toLowerCase()]=1;return w})};
 const rys=()=>{$('wyj').innerHTML=czysc().map(x=>`<li>${esc(x)}</li>`).join('');$('nazstan').textContent=''};
 ['wej','o1','o2','o3','o4'].forEach(i=>$(i).addEventListener('input',rys));rys();
 $('kopnazwy').addEventListener('click',()=>kopiuj(czysc().join('\n'),$('nazstan')));
 const cz=()=>{const a=+$('razy').value,b=+$('minut').value;$('razyo').textContent=a;$('minuto').textContent=b;$('godz').textContent=Math.round(a*b*48/60)+' godz.'};
 ['razy','minut'].forEach(i=>$(i).addEventListener('input',cz));cz();
}
