'use strict';
/* ── Academy: ćwiczenie z plakatem ── */
{
 const p=$('plakat'),S=['s1','s2','s3'].map($),st=[24,6,8],pp=$('przedpo');
 const ust=v=>{p.style.setProperty('--t',v[0]+'px');p.style.setProperty('--g',v[1]+'px');p.style.setProperty('--m',v[2]+'px')};
 const licz=()=>{const[t,g,m]=S.map(x=>+x.value);pp.setAttribute('aria-pressed','false');pp.textContent='Pokaż wersję początkową';ust([t,g,m]);
  const tyt=p.querySelector('strong'),miesci=!tyt.clientWidth||tyt.scrollWidth<=tyt.clientWidth+1;
  $('ocena').innerHTML=[[t>=51&&miesci,!miesci?'Tytuł wychodzi poza plakat. Zmniejsz go albo margines.':t>=51?'Tytuł jest ponad trzy razy większy od reszty i widać go z daleka.':'Tytuł ginie. Powinien być co najmniej trzy razy większy od reszty.'],[g>=24&&g<=46,g<24?'Data zlewa się z tytułem i opisem. Rozsuń grupy.':g>46?'Grupy rozjechały się i przestały do siebie należeć.':'Datę i miejsce widać jako osobną grupę.'],[m>=22,m>=22?'Tekst ma oddech od krawędzi.':'Tekst dotyka krawędzi. Powiększ margines.']].map(([o,s])=>`<li class="${o?'ok':''}">${nb(s)}</li>`).join('')};
 S.forEach(x=>x.addEventListener('input',licz));
 pp.addEventListener('click',()=>{const w=pp.getAttribute('aria-pressed')!=='true';if(!w)return licz();ust(st);pp.setAttribute('aria-pressed','true');pp.textContent='Wróć do mojej wersji'});
 $('reset').addEventListener('click',()=>{S.forEach((x,i)=>x.value=st[i]);licz()});licz();
}

