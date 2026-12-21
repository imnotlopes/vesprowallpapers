/* Carta escondida na página principal: um envelope pequeno fica num de 6 lugares, sorteado para cada visitante (e guardado,
   para não mudar de lugar quando ele volta). Quem acha e toca abre a carta com o código de desconto.
   Liga, código e preços em window.NATAL.carta, no <head> do index.html. Com ligada:false ela só aparece no computador (localhost).
   O cupom precisa existir na Wiapy, na Coleção Completa, antes de ligar. Some sozinha no prazo do NATAL.
   Teste no computador: /?teste=carta0 até /?teste=carta5 escolhe o lugar e esquece que já foi achada.
   Esta pasta fica 1 ano no cache: mudou algo aqui, troque o ?v= no index.html. */
(function(){
  var h=document.documentElement, N=window.NATAL||{}, C=N.carta, local=/^(localhost|127\.)/.test(location.hostname);
  if(!C || !(C.ligada||local) || !/(^| )natal( |$)/.test(h.className)) return;
  var calmo=window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, $=function(s,e){ return (e||document).querySelector(s); };
  var P='assets/natal/', conta=function(n,d){ if(window.fbq) fbq('trackCustom',n,d||{}); if(window.clarity) clarity('event',n.toLowerCase()); };
  var faz=function(html){ var d=document.createElement('div'); d.innerHTML=html; return d.firstElementChild; };
  var completa=$('#oferta [data-checkout="completa"]'); if(!completa) return;

  // ===== onde ela está para este visitante =====
  var E={}, forca=local && /teste=carta(\d)/.exec(location.search);
  try{ E=JSON.parse(localStorage.getItem('natal-carta'))||{}; }catch(e){}
  if(forca) E={n:+forca[1]};
  if(!(E.n>=0 && E.n<6)) E.n=Math.random()*6|0;
  var guarda=function(){ try{ localStorage.setItem('natal-carta',JSON.stringify(E)); }catch(e){} }; guarda();

  document.head.appendChild(faz('<style>'+
    '.n-toca{position:absolute!important;z-index:2!important;width:88px;height:48px;overflow:hidden}.n-toca .n-acha{padding-top:10px}'+
    '.n-acha{position:relative;display:block;width:88px;border:0;margin:0;padding:0;background:none;cursor:pointer;overflow:hidden;-webkit-tap-highlight-color:transparent}'+
    '.n-acha img{display:block;width:100%;height:auto;transition:transform .25s}.n-acha:hover img{transform:translateY(-4px)}'+
    '.n-acha:after{content:"";position:absolute;top:10px;bottom:0;left:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,236,190,.75),transparent);transform:translateX(-120%);animation:n-pisca 5s ease-in-out infinite}'+
    '@keyframes n-pisca{0%,76%{transform:translateX(-120%)}100%{transform:translateX(300%)}}'+
    '.n-acha:focus-visible,#natal-carta :focus-visible,.n-lembra:focus-visible{outline:3px solid #f0d9a6;outline-offset:2px}'+
    '#natal-aviso{position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom));z-index:60;width:min(92vw,420px);margin-left:calc(min(92vw,420px)/-2);display:flex;align-items:center;gap:12px;text-align:left;border:0;cursor:pointer;font:500 15px/1.4 Inter,system-ui,sans-serif;color:#14203a;background:#f3e8d0 url(assets/tex/impasto-shade-soft.webp) 0 0/240px;background-blend-mode:soft-light;border-radius:14px;padding:12px 16px 12px 12px;box-shadow:0 14px 40px rgba(0,0,0,.55);opacity:0;transform:translateY(24px);transition:opacity .45s,transform .45s cubic-bezier(.2,.9,.25,1);pointer-events:none}'+
    '#natal-aviso.ve{opacity:1;transform:none;pointer-events:auto}#natal-aviso img{flex:none;width:44px;height:44px}'+
    '#natal-selo{position:fixed;left:12px;bottom:calc(88px + env(safe-area-inset-bottom));z-index:60;width:56px;height:56px;border:0;padding:0;background:none;cursor:pointer;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6));opacity:0;transform:scale(.6);transition:opacity .35s,transform .35s;pointer-events:none;-webkit-tap-highlight-color:transparent}'+
    '#natal-selo.ve{opacity:1;transform:none;pointer-events:auto;animation:n-bate 4s ease-in-out 1s infinite}#natal-selo img{display:block;width:100%;height:100%}'+
    '@keyframes n-bate{0%,84%,100%{transform:none}90%{transform:scale(1.14)}95%{transform:scale(.96)}}'+
    '.n-lembra{display:block;margin:12px auto 0;padding:9px 14px;border:1px dashed #d9b878;border-radius:10px;background:rgba(217,184,120,.1);color:#f0d9a6;font:600 14px/1.35 Inter,system-ui,sans-serif;cursor:pointer}'+
    '.n-trava,.n-trava body{overflow:hidden}'+
    '#natal-carta{position:fixed;left:0;top:0;right:0;bottom:0;z-index:199;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;display:flex;background:rgba(4,8,18,.9)}'+
    '#natal-carta .p{position:relative;width:min(92vw,470px);margin:auto;padding:56px 30px 50px;text-align:center;color:#14203a;background:url('+P+'papel.webp?v=1) center/100% 100% no-repeat;font:450 16.5px/1.5 Inter,system-ui,sans-serif}'+
    '#natal-carta .p:focus{outline:0}#natal-carta p{margin:0 0 12px;text-wrap:balance}'+
    '#natal-carta h2{font:italic 400 46px/1 "Instrument Serif",Georgia,serif;margin:0 0 14px;letter-spacing:0;background:none!important;color:#14203a!important;-webkit-text-fill-color:#14203a!important;filter:none!important}'+
    '#natal-carta .c{border:2px dashed #a87a2c;border-radius:12px;background:rgba(255,252,244,.72);padding:14px 10px 12px;margin:14px 0}'+
    '#natal-carta .c b{display:block;font-size:27px;font-weight:800;letter-spacing:2px;line-height:1.1;margin-bottom:10px;-webkit-user-select:all;user-select:all}'+
    '#natal-carta .co{border:0;border-radius:9px;background:#dcb873;color:#14203a;font:600 15px Inter,system-ui,sans-serif;padding:12px 22px;min-width:190px;cursor:pointer}#natal-carta .co.ok{background:#1e6b45;color:#fff}'+
    '#natal-carta .v{display:flex;align-items:baseline;justify-content:center;gap:10px;white-space:nowrap;margin:14px 0 2px}#natal-carta .v s{font-size:18px;color:#3f3a2c}#natal-carta .v b{font-size:42px;font-weight:800;letter-spacing:-1.5px;line-height:1}'+
    '#natal-carta .m{font-size:14px;color:#4b4638}#natal-carta .u{display:block;width:100%;border:0;border-radius:12px;background:#14284f;color:#fff;font:700 17px Inter,system-ui,sans-serif;padding:17px 16px;margin:14px 0 12px;cursor:pointer}'+
    '#natal-carta .a{font:italic 400 27px/1.05 "Instrument Serif",Georgia,serif;margin:14px 0 0}#natal-carta .a small{display:block;font:600 14px Inter,system-ui,sans-serif;margin-top:4px}'+
    '#natal-carta .x{position:absolute;right:14px;top:14px;width:44px;height:44px;border:0;background:none;color:#14203a;font:300 30px/1 Inter,system-ui,sans-serif;cursor:pointer}'+
    '@media (max-width:374px){#natal-carta .p{padding-left:22px;padding-right:22px}#natal-carta .c b{font-size:23px}}'+
    '@media (prefers-reduced-motion:reduce){.n-acha:after{display:none}#natal-selo.ve{animation:none}}</style>'));

  // ===== os 6 lugares =====
  var b=faz('<button type="button" class="n-acha" aria-label="Uma carta fechada"><img src="'+P+'env-mini.webp?v=1" alt="" width="280" height="188"></button>');
  var toca=function(dentro,estilo,antes){ if(!dentro) return false; var t=faz('<div class="n-toca" style="'+estilo+'"></div>'); t.appendChild(b); dentro.insertBefore(t,antes?dentro.firstChild:null); return true; };
  var lugares=[
    ['galeria',function(){ return toca(document.querySelectorAll('#galeria .group')[14],'right:10%;bottom:0'); }],                 // no pé de um quadro
    ['comparador',function(){ var c=$('[data-compare]'), k=c&&$('[data-compare-clip]',c); if(!k) return false;                      // embaixo do "depois": só aparece arrastando
      b.style.cssText='position:absolute;left:66%;bottom:9%'; b.addEventListener('pointerdown',function(e){ e.stopPropagation(); }); c.insertBefore(b,k); return true; }],
    ['pack',function(){ var i=$('#pack .reveal > img'); return i && (i.parentNode.style.position='relative',toca(i.parentNode,'right:5%;bottom:100%',true)); }],  // atrás da pintura larga
    ['comunidade',function(){ return toca($('#comunidade'),'left:8%;bottom:0'); }],                                                // na divisa com a oferta
    ['duvidas',function(){ var f=document.querySelectorAll('[data-faq-body] > div'); if(!f.length) return false;                   // dentro da última resposta
      b.style.cssText='margin:0 auto 20px'; f[f.length-1].appendChild(b); return true; }],
    ['rodape',function(){ var f=$('footer'); if(!f) return false; b.style.cssText='margin:0 auto 34px'; f.insertBefore(b,f.firstChild); return true; }]   // em cima do rodapé: embaixo a barra fixa cobre
  ];
  if(!lugares[E.n][1]()) lugares[5][1]();
  var onde=lugares[E.n][0];

  // ===== copiar: jeito antigo primeiro (funciona dentro do Instagram), depois o novo =====
  var copia=function(fim){
    var ok=false, t=document.createElement('textarea'); t.value=C.codigo; t.readOnly=true; t.style.cssText='position:fixed;left:0;top:0;opacity:0;font-size:16px'; document.body.appendChild(t);
    try{ t.select(); t.setSelectionRange(0,C.codigo.length); ok=document.execCommand('copy'); }catch(e){} document.body.removeChild(t);
    if(!ok && navigator.clipboard) navigator.clipboard.writeText(C.codigo).then(function(){ fim(true); },function(){ fim(false); }); else fim(ok);
  };

  // ===== a carta aberta =====
  var mostra=function(anima){
    if($('#natal-carta')) return;
    var c=faz('<div id="natal-carta" role="dialog" aria-modal="true" aria-label="Carta do Papai Noel da VESPRO"><div class="p" tabindex="-1"><button type="button" class="x" aria-label="Fechar a carta">×</button>'+
      '<h2>Você achou.</h2><p>O Papai Noel da VESPRO™ escondeu esta carta aqui na página, e você procurou até encontrar.</p><p>O seu presente é este código:</p>'+
      '<div class="c"><b>'+C.codigo+'</b><button type="button" class="co">Copiar código</button></div>'+
      '<p>Ele dá desconto na Coleção Completa, com as 150 pinturas.</p><div class="v"><s>R$ '+C.cheio+'</s><b>R$ '+C.preco+'</b></div><p class="m">Pagamento único, no Pix ou no cartão.</p>'+
      '<button type="button" class="u">Usar meu presente</button><p class="m">No checkout, cole em "Cupom de desconto" e toque em "Aplicar". Vale até domingo, 27/12, às 23h59.</p>'+
      '<p class="a">Feliz Natal,<small>VESPRO™</small></p></div></div>');
    var papel=$('.p',c), volta=document.activeElement, fecha=function(){ h.classList.remove('n-trava'); document.removeEventListener('keydown',tecla); c.parentNode.removeChild(c); lembra(); if(volta&&volta.focus) volta.focus({preventScroll:true}); };
    var tecla=function(e){ if(e.key==='Escape') fecha(); if(e.key!=='Tab') return; var l=c.querySelectorAll('button'), a=document.activeElement; if(e.shiftKey&&(a===l[0]||a===papel)){ e.preventDefault(); l[l.length-1].focus(); } else if(!e.shiftKey&&a===l[l.length-1]){ e.preventDefault(); l[0].focus(); } };
    document.addEventListener('keydown',tecla); c.addEventListener('click',function(e){ if(e.target===c) fecha(); }); $('.x',c).addEventListener('click',fecha);
    var co=$('.co',c), t; co.addEventListener('click',function(){ copia(function(ok){ co.textContent=ok?'Código copiado':'Segure o código para copiar'; co.className='co'+(ok?' ok':''); clearTimeout(t); t=setTimeout(function(){ co.textContent='Copiar código'; co.className='co'; },3000); }); conta('CopiouCodigo'); });
    // vai para o checkout pelo botão da própria página, que já leva as UTMs e registra o clique
    $('.u',c).addEventListener('click',function(){ copia(function(){}); var d=completa.dataset, v=d.value, n=d.name; d.value=C.preco.replace(',','.'); d.name=n+' (carta escondida)'; completa.click(); d.value=v; d.name=n; });
    h.classList.add('n-trava'); document.body.appendChild(c); papel.focus({preventScroll:true});
    if(anima) papel.animate([{opacity:0,transform:'translateY(60vh)'},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.9,.25,1)'});
  };

  // ===== depois de achar: o preço do presente aparece perto dos botões =====
  var lembra=function(){
    if(!E.a || $('.n-lembra')) return;
    var poe=function(depois,txt,antes){ if(!depois) return; var l=faz('<button type="button" class="n-lembra">'+txt+'</button>'); l.addEventListener('click',function(){ if(antes) antes(); mostra(false); }); depois.appendChild(l); };
    poe(completa.previousElementSibling,'Com o seu presente: R$ '+C.preco);
    var up=$('#upsell'), q=up && $('[data-checkout="completaUpsell"]',up); if(q) poe(q.previousElementSibling,'Com o seu presente, a Completa sai por R$ '+C.preco,function(){ up.hidden=true; });
  };
  lembra();

  var abrindo=false;
  b.addEventListener('click',function(){
    if(abrindo) return; someAviso();
    if(E.a){ mostra(false); return; }
    E.a=1; guarda(); conta('AchouCarta',{lugar:onde}); if(window.clarity) clarity('set','carta',onde);
    if(calmo || !document.body.animate || !N.abre || !window.Promise){ mostra(false); return; }
    abrindo=true; var r=b.getBoundingClientRect(); N.solta(r.left+r.width/2,r.top+r.height/2,50,700); if(navigator.vibrate) try{ navigator.vibrate(20); }catch(e){}
    var i=function(f,c){ return '<img src="'+P+f+'.webp?v=1" alt="" class="'+(c||'')+'">'; };
    var capa=faz('<div id="natal-capa" aria-hidden="true" style="opacity:0;transition:opacity .3s"><div class="n-env"><span>'+i('env-tras')+'<i class="n-luz"></i>'+i('env-aberta','n-aberta')+'</span><span>'+i('env-frente')+i('env-aba','n-aba')+'<i class="n-selo">'+i('lacre')+i('lacre')+'</i></span></div><i class="n-clarao"></i></div>');
    var vivo=true, tira=function(ms){ if(!vivo) return; vivo=false; abrindo=false; mostra(ms>300); capa.style.transition='opacity '+ms+'ms ease-out'; capa.style.pointerEvents='none'; capa.style.opacity=0; setTimeout(function(){ capa.parentNode.removeChild(capa); },ms+60); };
    new Image().src=P+'papel.webp?v=1';
    h.classList.add('natal-pronta'); h.classList.remove('natal-roda'); document.body.appendChild(capa); capa.offsetWidth; capa.style.opacity=1;
    capa.addEventListener('pointerdown',function(){ tira(260); });                                            // toque pula
    var demora=setTimeout(function(){ tira(260); },3000);                                                     // internet lenta: mostra a carta direto
    N.pecas(capa).then(function(){ if(!vivo) return; clearTimeout(demora); h.classList.add('natal-roda'); N.abre(capa,function(){ return vivo; },function(){ tira(620); }); setTimeout(function(){ tira(260); },5000); },function(){ tira(260); });
  });

  // ===== aviso: em toda visita, até achar. O balão fica 15 s e vira um lacre no canto, que mostra o aviso de novo ao tocar =====
  var av=null, selo=null, tAv, someAviso=function(){ clearTimeout(tAv); if(av) av.classList.remove('ve'); if(selo) selo.classList.remove('ve'); };
  (function(){
    if(E.a) return;
    av=faz('<button type="button" id="natal-aviso"><img src="'+P+'lacre.webp?v=1" alt="" width="260" height="260"><span>Se você procurar bem, vai achar um presente do Papai Noel.</span></button>');
    selo=faz('<button type="button" id="natal-selo" aria-label="Aviso do Papai Noel"><img src="'+P+'lacre.webp?v=1" alt="" width="260" height="260"></button>');
    var recolhe=function(){ clearTimeout(tAv); av.classList.remove('ve'); if(!E.a) selo.classList.add('ve'); };
    var abre=function(ms){ selo.classList.remove('ve'); av.classList.add('ve'); clearTimeout(tAv); tAv=setTimeout(recolhe,ms); };
    av.addEventListener('click',recolhe); selo.addEventListener('click',function(){ abre(8000); conta('AbriuAviso'); });
    document.body.appendChild(av); document.body.appendChild(selo);
    var espera=setInterval(function(){ if($('#natal-capa') || document.hidden) return; clearInterval(espera);
      setTimeout(function(){ if(!E.a) abre(15000); },1500); },250);
  })();
})();
