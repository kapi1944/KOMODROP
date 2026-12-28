// KOMODROP · Księga marki · interakcje (bez zależności)
(function(){
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // kolory projektów
  $$('[data-set-marka]').forEach(function(b){b.addEventListener('click',function(){
    document.body.setAttribute('data-marka',b.dataset.setMarka);
    $$('[data-set-marka]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
  })});

  // aktywny rozdział w nawigacji
  var links=$$('.top nav a[href^="#"]');
  if('IntersectionObserver' in window&&links.length){
    var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){links.forEach(function(a){a.setAttribute('aria-current',a.getAttribute('href')==='#'+x.target.id?'true':'false')})}})},{rootMargin:'-40% 0px -55% 0px'});
    links.forEach(function(a){var t=$(a.getAttribute('href'));if(t)io.observe(t)});
  }

  // otwarcie znaku 0 / 120 / 480 ms
  var st=$('#stage'),pl=$('#play');
  if(st&&pl){pl.addEventListener('click',function(){
    if(reduce){st.className='stage done';return}
    st.className='stage';void st.offsetWidth;st.className='stage play';
    setTimeout(function(){st.className='stage done'},500);
  })}

  // lupa mikrowzorów
  var lw=$('#loupe');
  if(lw){
    var lp=$('.loupe',lw),im=$('#loupe-img'),Z=7;
    function setSrc(s){lw.dataset.src=s;im.src=s;lp.style.backgroundImage='url("'+s+'")'}
    function move(cx,cy){var r=lw.getBoundingClientRect(),x=Math.min(Math.max(cx-r.left,0),r.width),y=Math.min(Math.max(cy-r.top,0),r.height),d=lp.offsetWidth;
      lp.style.left=x+'px';lp.style.top=y+'px';lp.style.backgroundSize=(r.width*Z)+'px '+(r.height*Z)+'px';lp.style.backgroundPosition=(-(x*Z-d/2))+'px '+(-(y*Z-d/2))+'px'}
    setSrc(lw.dataset.src);
    lw.addEventListener('pointermove',function(ev){move(ev.clientX,ev.clientY)});
    lw.addEventListener('pointerdown',function(ev){move(ev.clientX,ev.clientY)});
    var r0=function(){var r=lw.getBoundingClientRect();move(r.left+r.width*.36,r.top+r.height*.34)};
    window.addEventListener('load',r0);r0();
    $$('[data-micro]').forEach(function(b){b.addEventListener('click',function(){
      setSrc('zrodla/'+b.dataset.micro);im.alt='Znak Komodrop L z mikrowzorem: '+b.dataset.name;
      $('#micro-name').textContent=b.dataset.name;$('#micro-desc').textContent=b.dataset.desc;
      $$('[data-micro]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});r0();
    })});
  }

  // wyszukiwarka plików
  var f=$('#finder');
  if(f){
    var upd=function(){var v=function(n){return f.querySelector('input[name='+n+']:checked').value};
      var b=v('b'),l=v('l'),u=v('u'),w=v('w'),name=b+'-'+l+'-'+u+'-'+w+'.svg',src='zrodla/znaki/'+b+'/'+name;
      var light=(w==='mono-ciemny'||w==='kontur'),T=JSON.parse(f.dataset.tla)[b],t={'ciemne-tlo':T.ciemne,'jasniejsze-tlo':T.jasniejsze,'jasne-tlo':T.jasne}[w];
      var pv=$('#fprev');pv.style.background=t||(light?T.jasne:(w==='podstawowy'&&b==='STU')?T.jasniejsze:T.ciemne);pv.style.boxShadow='inset 0 0 0 1px var(--k-linia)';
      var i=$('img',pv);i.src=src;i.alt='Podgląd: '+name;$('#fdl').href=src;$('#fdl').setAttribute('download',name);$('#fname').textContent=name};
    f.addEventListener('change',upd);upd();
  }

  // katalog
  var cat=$('#cat');
  if(cat){
    var V='A',F='all',D=window.KATALOG||{};
    function bg(c,v,s){return 'url("zrodla/wzory/'+c.slice(0,3)+'/'+c+'-'+v+'.svg")'}
    function apply(){var n=0;$$('.pc',cat).forEach(function(a){var c=a.dataset.code,show=(F==='all'||a.dataset.b===F);a.hidden=!show;if(show)n++;
      var p=$('.pat',a);p.style.backgroundImage=bg(c,V);});
      $('#count').textContent=n+(n===1?' wzór':(n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?' wzory':' wzorów'))}
    $$('[data-f]').forEach(function(b){b.addEventListener('click',function(){F=b.dataset.f;$$('[data-f]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});apply()})});
    $$('[data-v]').forEach(function(b){b.addEventListener('click',function(){V=b.dataset.v;$$('[data-v]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});apply()})});
    var dlg=$('#dlg');
    $$('[data-open]',cat).forEach(function(b){b.addEventListener('click',function(){var c=b.dataset.open,d=D[c];dlg.setAttribute('data-marka',c.slice(0,3));
      var p=$('#dlg-p');p.style.backgroundImage=bg(c,V);p.style.backgroundSize=d.px+'px '+d.px+'px';p.setAttribute('role','img');p.setAttribute('aria-label','Wzór '+d.n+' w rozmiarze 1:1 ekranowym');
      $('#dlg-c').textContent=c+' · wariant '+V+' · strona katalogu '+d.s;$('#dlg-t').textContent=d.n;$('#dlg-m').textContent=d.m;
      var t=$('#dlg-s');t.textContent='';[['Bok kafelka',d.mm+' mm · '+d.px+' px'],['Na stronie WWW',d.w],['Produkt 1',d.p[0]],['Produkt 2',d.p[1]]].forEach(function(r){var tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');th.scope='row';th.textContent=r[0];td.textContent=r[1];tr.appendChild(th);tr.appendChild(td);t.appendChild(tr)});
      var fl=$('#dlg-f');fl.textContent='';['A','B','C','haft'].forEach(function(v){var a=document.createElement('a');a.href='zrodla/wzory/'+c.slice(0,3)+'/'+c+'-'+v+'.svg';a.setAttribute('download','');a.textContent='SVG '+v;fl.appendChild(a)});
      dlg.showModal()})});
    $('.x',dlg).addEventListener('click',function(){dlg.close()});
    dlg.addEventListener('click',function(ev){if(ev.target===dlg)dlg.close()});
  }
})();
(function(){
  var ico=document.querySelector('link[rel=icon]');if(!ico)return;var open=ico.href,closed=new URL('assets/oko-zamkniete.svg',document.baseURI).href;
  document.addEventListener('visibilitychange',function(){ico.href=document.hidden?closed:open});
  try{console.log('%c  ●●●●●●  \n ●  ◖●   ●\n●   ●●●   ●\n ●       ●\n  ●●●●●●  ','color:#E8B84A;font:14px/14px monospace');
      console.log('%cZaglądasz pod maskę? Komodrop Code dopiero się rozkręca. Odezwij się przez komodrop.pl.','color:#A9C47F;font:13px sans-serif')}catch(e){}
})();
