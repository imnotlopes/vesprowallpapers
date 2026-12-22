/* Páginas de links: carrossel do topo (anda sozinho e dá para arrastar) e origem da visita nos links. */
(function(){
  var wrap=document.querySelector('[data-carro]');
  if(wrap){
    var track=wrap.firstElementChild, speed=parseFloat(wrap.getAttribute('data-carro'))||70, x=0, drag=false, lastX=0, last=performance.now(), half=0;
    [].slice.call(track.children).forEach(function(n){ track.appendChild(n.cloneNode(true)); });   // duas voltas iguais: o fim encosta no começo
    var medir=function(){ half=track.scrollWidth/2; }; medir(); window.addEventListener('resize',medir); window.addEventListener('load',medir);
    wrap.addEventListener('pointerdown',function(e){drag=true;lastX=e.clientX;wrap.setPointerCapture(e.pointerId);});
    wrap.addEventListener('pointermove',function(e){if(drag){x+=e.clientX-lastX;lastX=e.clientX;}});
    ['pointerup','pointercancel'].forEach(function(t){wrap.addEventListener(t,function(){drag=false;});});
    var parado=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function tick(now){
      var dt=Math.min((now-last)/1000,.1); last=now;
      if(!drag&&!parado) x-=speed*dt;
      if(half>0) x=-(((-x%half)+half)%half);
      track.style.transform='translate3d('+x+'px,0,0)';
      requestAnimationFrame(tick);
    })(last);
  }
  /* Leva a origem (bio do Instagram) para a página de destino, para os anúncios e o GA4 saberem de onde veio a visita. */
  var q=new URLSearchParams(location.search), camp=document.body.getAttribute('data-campanha')||'links',
      utm={utm_source:q.get('utm_source')||'instagram',utm_medium:q.get('utm_medium')||'bio',utm_campaign:q.get('utm_campaign')||camp};
  document.querySelectorAll('a[data-utm]').forEach(function(a){
    var u=new URL(a.href); Object.keys(utm).forEach(function(k){u.searchParams.set(k,utm[k]);}); a.href=u.toString();
  });
})();
