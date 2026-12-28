/* Hasła z przewijanym słowem: <span class="slowo" data-slowa="drugie,trzecie"><span>pierwsze</span></span>
   Stare słowo wyjeżdża w górę, nowe wjeżdża od dołu. Przy ograniczonym ruchu zostaje pierwsze słowo.
   Słowo w kolorze projektu: „film:FIL” dostaje klasę k-FIL.
   Wspólny plik: kopie w projektach odświeża narzedzia/loga.py. */
(function(){
  if(!Element.prototype.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('[data-slowa]').forEach(function(el){
    var stare=el.firstElementChild,slowa=[stare.textContent+(stare.className?':'+stare.className.slice(2):'')].concat(el.dataset.slowa.split(',')),i=0;
    setInterval(function(){
      if(document.hidden)return;
      var idzie=stare,nowe=document.createElement('span'),ruch={duration:550,easing:'cubic-bezier(.65,0,.25,1)',fill:'both'};
      var przed=el.offsetWidth;
      i=(i+1)%slowa.length;var s=slowa[i].split(':');nowe.textContent=s[0];if(s[1])nowe.className='k-'+s[1];stare=nowe;
      idzie.style.position='absolute';el.append(nowe);
      el.animate({width:[przed+'px',el.offsetWidth+'px']},{duration:550,easing:ruch.easing});
      nowe.animate({transform:['translateY(140%)','none']},ruch);
      idzie.animate({transform:['none','translateY(-140%)']},ruch).onfinish=function(){idzie.remove()};
    },2200);
  });
})();
