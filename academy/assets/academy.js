'use strict';
/* ćwiczenie: sekwencer na trzy instrumenty, dźwięk powstaje w przeglądarce */
{
 const T=[['stopa','Stopa'],['werbel','Werbel'],['hat','Hi-hat']];
 const W=[['Boom bap',92,'x......x.xx.....','....x.......x...','x.x.x.x.x.x.x.x.'],['House',124,'x...x...x...x...','....x.......x...','..x...x...x...x.'],['Trap',140,'x.....x...x.....','........x.......','x.x.x.xxx.x.xxx.']];
 let S,ctx,szum,zegar=0,krok=0,nast=0;const kol=[];
 $('sekw').innerHTML=T.map(([k,n],t)=>`<div class="tor"><b id="t-${k}">${n}</b><div role="group" aria-labelledby="t-${k}">${Array.from({length:16},(_,i)=>`<button type="button" data-t="${t}" data-i="${i}" aria-pressed="false" aria-label="${n}, krok ${i+1}"></button>`).join('')}</div></div>`).join('');
 const P=T.map((_,t)=>$$(`[data-t="${t}"]`,$('sekw'))),tempo=$('tempo');
 const rada=()=>{const w=S[1];$('rada').textContent=w.some(Boolean)?(w[4]&&w[12]?'Werbel gra na drugie i czwarte uderzenie.':w[8]&&!w[4]&&!w[12]?'Werbel gra raz w takcie, dlatego rytm wydaje się wolniejszy.':'Werbel wypada poza drugim i czwartym uderzeniem. Porównaj to z przykładem Boom bap.'):'Dodaj werbel na piątym i trzynastym polu, żeby usłyszeć drugie i czwarte uderzenie.'};
 const rys=()=>{P.forEach((r,t)=>r.forEach((b,i)=>b.setAttribute('aria-pressed',!!S[t][i])));rada()};
 const bpm=()=>{$('tempoo').textContent=tempo.value+' uderzeń na minutę'};
 poGrupie($('wzor'),W,w=>w[0],w=>{S=w.slice(2).map(r=>[...r].map(c=>c==='x'));tempo.value=w[1];bpm();rys()});
 $('sekw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const {t,i}=b.dataset;S[t][i]=!S[t][i];rys()});
 $('czysc').addEventListener('click',()=>{S=T.map(()=>Array(16).fill(false));$$('button',$('wzor')).forEach(b=>b.setAttribute('aria-pressed','false'));rys()});
 tempo.addEventListener('input',bpm);
 const obw=(c,v,d)=>{const g=ctx.createGain();g.gain.setValueAtTime(v,c);g.gain.exponentialRampToValueAtTime(.001,c+d);g.connect(ctx.destination);return g};
 const szumi=(c,f,v,d)=>{const s=ctx.createBufferSource(),q=ctx.createBiquadFilter();s.buffer=szum;q.type='highpass';q.frequency.value=f;s.connect(q).connect(obw(c,v,d));s.start(c);s.stop(c+d)};
 const ton=(c,a,b,v,d)=>{const o=ctx.createOscillator();o.frequency.setValueAtTime(a,c);o.frequency.exponentialRampToValueAtTime(b,c+d*.5);o.connect(obw(c,v,d));o.start(c);o.stop(c+d)};
 const G=[c=>ton(c,150,46,.8,.32),c=>{szumi(c,1400,.35,.17);ton(c,210,150,.25,.1)},c=>szumi(c,7500,.16,.05)];
 const plan=()=>{while(nast<ctx.currentTime+.12){S.forEach((r,t)=>r[krok]&&G[t](nast));kol.push([nast,krok]);nast+=15/tempo.value;krok=(krok+1)%16}};
 const maluj=()=>{if(!zegar)return;let k;while(kol.length&&kol[0][0]<=ctx.currentTime)k=kol.shift()[1];if(k!==undefined)P.forEach(r=>r.forEach((b,i)=>b.classList.toggle('teraz',i===k)));requestAnimationFrame(maluj)};
 const stop=()=>{clearInterval(zegar);zegar=0;kol.length=0;$('graj').textContent='Odtwórz';P.flat().forEach(b=>b.classList.remove('teraz'))};
 $('graj').addEventListener('click',async()=>{if(zegar)return stop();
  if(!ctx){ctx=new AudioContext();szum=ctx.createBuffer(1,ctx.sampleRate*.3,ctx.sampleRate);const d=szum.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  await ctx.resume();krok=0;nast=ctx.currentTime+.06;zegar=setInterval(plan,25);plan();$('graj').textContent='Zatrzymaj';maluj()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&zegar)stop()});
}
