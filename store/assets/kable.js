'use strict';
/* kreator kabla: rysunek, opis i treść zapytania powstają z jednego stanu */
{
const C='#172318',J='#F2EFE4',Z='#E8B84A',B='#916425';
/* każdy wtyk rysuję końcówką w lewo; x=0 to nasada, czyli miejsce, w którym zaczyna się przewód */
const trzon=(d,w,h,sym)=>`<path d="M${-d} ${-h/2}H${-d-w}L${-d-w-h*.9} 0L${-d-w} ${h/2}H${-d}Z" fill="${Z}" stroke="${B}" stroke-width="2"/>`+(sym?[.42,.68]:[.6]).map(p=>`<path d="M${-d-w*p} ${-h/2}V${h/2}" stroke="${C}" stroke-width="5"/>`).join('');
const korpus=(w,h,o)=>`<path d="M0 -9H-20V-13H-34V13H-20V9H0Z" fill="${C}"/><rect x="${-34-w}" y="${-h/2}" width="${w}" height="${h}" rx="${o}" fill="${C}"/><path d="M${-44-w*.5} ${-h/2+7}H-48M${-44-w*.5} ${h/2-7}H-48" stroke="${B}" stroke-width="3" stroke-linecap="round"/>`;
const rca=`${korpus(62,38,6)}<rect x="-126" y="-21" width="30" height="42" rx="4" fill="${Z}" stroke="${B}" stroke-width="2"/><path d="M-110 -21V21" stroke="${B}" stroke-width="3"/><rect x="-148" y="-5" width="22" height="10" rx="5" fill="${Z}" stroke="${B}" stroke-width="2"/>`;
const xlr=z=>`${korpus(74,46,8)}<rect x="-172" y="-27" width="66" height="54" rx="5" fill="${Z}" stroke="${B}" stroke-width="2"/>`+(z?`<rect x="-150" y="-33" width="26" height="10" rx="3" fill="${C}"/><g fill="${C}"><circle cx="-160" cy="-12" r="4"/><circle cx="-160" cy="0" r="4"/><circle cx="-160" cy="12" r="4"/></g>`:`<path d="M-172 0H-140" stroke="${C}" stroke-width="7"/><path d="M-190 -13H-172M-190 0H-172M-190 13H-172" stroke="${B}" stroke-width="6" stroke-linecap="round"/>`);
const W={
 mini:{n:'mini-jack 3,5 mm',k:158,sym:1,r:s=>trzon(92,52,13,s)+korpus(58,28,5)},
 jack:{n:'jack 6,3 mm',k:226,sym:1,r:s=>trzon(118,86,22,s)+korpus(84,38,6)},
 rca:{n:'RCA',k:148,r:()=>rca},
 rca2:{n:'2 × RCA',k:228,n0:80,r:(s,p)=>`${p('M0 0C-34 0 -40 -46 -80 -46')}${p('M0 0C-34 0 -40 46 -80 46')}<rect x="-16" y="-15" width="34" height="30" rx="7" fill="${C}"/><g transform="translate(-80 -46)">${rca}</g><g transform="translate(-80 46)">${rca}</g>`},
 xlrm:{n:'XLR męski',k:192,sym:1,r:()=>xlr(0)},
 xlrz:{n:'XLR żeński',k:172,sym:1,r:()=>xlr(1)}};
const KOL=[['czarny','#0B1208','#4E6B34'],['zielony','#24361A','#9EB393'],['brązowy','#4D2A0E','#C98F3A'],['złoty','#E8B84A','#4D2A0E'],['kremowy','#F2EFE4','#916425']];
const S={a:'jack',b:'xlrm',mi:'n',ma:'g',ek:'1',po:'s',ko:0};
for(const i of ['a','b']){const e=$('k-'+i);e.innerHTML=Object.entries(W).map(([k,w])=>`<option value="${k}">${w.n}</option>`).join('');e.value=S[i];e.addEventListener('change',()=>{S[i]=e.value;maluj()})}
const grupa=(id)=>{const b=[...$('k-'+id).children];b.forEach(x=>x.addEventListener('click',()=>{S[id]=x.dataset.v;maluj()}));return ()=>b.forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===String(S[id])))};
$('k-ko').innerHTML=KOL.map((k,i)=>`<button type="button" data-v="${i}"><i style="background:${k[1]}"></i>${k[0]}</button>`).join('');
const odsw=['mi','ma','ek','po','ko'].map(grupa);
$('k-dl').addEventListener('input',()=>maluj());
const dlug=()=>{const n=Math.round(+$('k-dl').value);return n>=10?(n>=100?`${String(n/100).replace('.',',')} m`:`${n} cm`):''};
function maluj(){
 const a=W[S.a],b=W[S.b],moze=!!(a.sym&&b.sym),sym=moze&&S.po==='s',stereo=S.a==='rca2'||S.b==='rca2';
 const k=KOL[S.ko],przewod=d=>`<path d="${d}" stroke="#172318" stroke-width="22"/><path d="${d}" stroke="${k[1]}" stroke-width="17"/>`+(S.ma==='o'?`<path d="${d}" stroke="${k[2]}" stroke-width="17" stroke-dasharray="3 9"/><path d="${d}" stroke="${k[2]}" stroke-width="5" stroke-dasharray="6 6" stroke-dashoffset="4"/>`:`<path d="${d}" stroke="${k[2]}" stroke-width="2.500" opacity=".7" transform="translate(0 -4)"/>`);
 const L=a.k+20,P=1000-b.k-20,m=(L+P)/2,d=`M${L} 110C${L+90} 110 ${L+70} 178 ${m-40} 160S${P-90} 110 ${P} 110`;
 const x1=S.mi==='n'?L-(a.n0||0):20,x2=S.mi==='n'?P+(b.n0||0):980;
 $('kabel').innerHTML=`<svg viewBox="0 0 1000 270" aria-hidden="true"><g fill="none">${przewod(d)}</g><g transform="translate(${L} 110)"><g fill="none">${a.r(sym||stereo,przewod)}</g></g><g transform="translate(${P} 110) scale(-1 1)"><g fill="none">${b.r(sym||stereo,przewod)}</g></g><path d="M${x1} 226V254M${x2} 226V254M${x1} 240H${x2}M${x1+12} 233L${x1} 240L${x1+12} 247M${x2-12} 233L${x2} 240L${x2-12} 247" fill="none" stroke="${B}" stroke-width="4"/></svg>`;
 const dl=dlug(),mi=S.mi==='n'?'od nasady do nasady wtyków':'od końca do końca, z wtykami';
 $('k-opisA').textContent=a.n;$('k-opisB').textContent=b.n;$('k-opisD').textContent=dl?`${dl}, ${mi}`:'Podaj długość';
 const [,,,bp]=['mi','ma','ek','po'].map(i=>$('k-'+i));bp.children[0].disabled=!moze;
 odsw.forEach(f=>f());if(!moze){bp.children[0].setAttribute('aria-pressed',false);bp.children[1].setAttribute('aria-pressed',true)}
 $('k-rada').textContent=(!dl?'Wpisz długość, co najmniej 10 cm. ':'')+(!moze?'Wtyk RCA przenosi tylko sygnał niesymetryczny, dlatego drugiej opcji nie można tu wybrać.':'');
 const opis=[['Wtyki',`${a.n} i ${b.n}`],['Długość',dl?`${dl}, ${mi}`:'do uzupełnienia'],['Przewód',`${k[0]}, ${S.ma==='o'?'w oplocie':'gumowany'}`],['Połączenie',`${sym?'symetryczne':'niesymetryczne'}, ${S.ek==='1'?'ekranowane':'bez ekranu'}`]];
 $('k-lista').replaceChildren(...opis.map(([t,o])=>{const l=document.createElement('li'),h=document.createElement('b');h.textContent=t;l.append(h,o);return l}));
 $('k-tresc').value='\n'+opis.map(o=>`- ${o[0]}: ${o[1]}`).join('\n');
 $('kabel').setAttribute('aria-label',`Podgląd kabla: ${opis.map(o=>o[1]).join(', ')}`);
}
maluj();
}
