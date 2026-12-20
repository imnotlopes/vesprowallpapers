/* Natal na página principal: abertura (o envelope cai, abre sozinho e mostra a página), neve pintada e ouro na oferta.
   Liga e desliga em window.NATAL, no <head> do index.html. Mesma tinta de /carta/ e /presente/.
   Esta pasta fica 1 ano no cache: mudou algo aqui, troque o ?v= no index.html. */
(function(){
  var h=document.documentElement, N=window.NATAL||{}; if(!/(^| )natal( |$)/.test(h.className)) return;
  var safe=function(fn){ try{ fn(); }catch(e){ if(window.console) console.error(e); } };
  var calmo=window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  var solta=function(){}, sorte=Math.random;

  // ===== tinta no ar: neve atrás do texto, respingos dourados na frente =====
  safe(function(){
    if(calmo || !window.requestAnimationFrame) return;
    var cria=function(id){ var c=document.createElement('canvas'); c.id=id; c.setAttribute('aria-hidden','true'); return c; };
    var A=cria('natal-neve'), B=cria('natal-ouro'), a=A.getContext('2d'), b=B.getContext('2d'), raiz=document.querySelector('#root > div');
    raiz.insertBefore(A,raiz.firstChild); document.body.appendChild(B);
    var W,H,R=Math.min(window.devicePixelRatio||1,1.5), neve=[], ouro=[], sujo=false;
    var pingo=function(claro,meio,escuro){
      var c=document.createElement('canvas'), s=48, x, n=9, k, p=[]; c.width=c.height=s; x=c.getContext('2d');
      for(k=0;k<n;k++){ var g=k/n*6.283, r=s*(.30+sorte()*.14); p.push([s/2+Math.cos(g)*r*(.8+sorte()*.4),s/2+Math.sin(g)*r*.8]); }
      x.beginPath(); for(k=0;k<n;k++){ var q=p[(k+1)%n]; x.quadraticCurveTo(p[k][0],p[k][1],(p[k][0]+q[0])/2,(p[k][1]+q[1])/2); } x.closePath();
      var d=x.createLinearGradient(0,s*.14,0,s*.86); d.addColorStop(0,claro); d.addColorStop(.45,meio); d.addColorStop(1,escuro); x.fillStyle=d; x.fill();
      x.clip(); x.globalAlpha=.45; x.strokeStyle=claro; x.lineWidth=2; for(k=0;k<4;k++){ var y=s*(.24+k*.15); x.beginPath(); x.moveTo(s*.1,y); x.quadraticCurveTo(s/2,y+4*sorte()-2,s*.9,y); x.stroke(); }
      return c;
    };
    var lista=function(n,c,m,e){ var l=[]; while(n--) l.push(pingo(c,m,e)); return l; };
    var brancos=lista(5,'#ffffff','#e9edf5','#aab6cc'), dourados=lista(5,'#fff0c2','#e0b45c','#8a5d1e').concat(lista(2,'#ffffff','#f3ead6','#c9b48c')).concat(lista(1,'#ff8b7c','#c8201c','#6d0b0b'));
    var mede=function(){ W=innerWidth; H=innerHeight; [A,B].forEach(function(c){ c.width=W*R; c.height=H*R; c.getContext('2d').setTransform(R,0,0,R,0,0); }); };
    mede(); addEventListener('resize',function(){ if(innerWidth!==W||Math.abs(innerHeight-H)>160) mede(); });
    var floco=function(alto){ var z=sorte(); return {x:sorte()*W,y:alto?-20:sorte()*H,z:z,s:3+z*z*11,v:16+z*42,f:sorte()*6.28,i:brancos[sorte()*brancos.length|0],o:.22+z*.5}; };
    for(var n=W<700?36:72;n--;) neve.push(floco());
    solta=function(x,y,n,forca,cima){
      while(n--){ var g=sorte()*6.283, v=forca*(.25+sorte()*.75);
        ouro.push({x:x,y:y,vx:Math.cos(g)*v*(cima?.35:1),vy:cima?-v*(.7+sorte()*.6):Math.sin(g)*v-forca*.28,s:5+Math.pow(sorte(),2.2)*22,t:0,d:1+sorte()*1.3,f:sorte()*6.28,w:5+sorte()*9,i:dourados[sorte()*dourados.length|0]}); }
    };
    var ult=0;
    (function quadro(ag){
      requestAnimationFrame(quadro); var dt=Math.min((ag-ult)/1000||0,.05); ult=ag; if(document.hidden) return;
      a.clearRect(0,0,W,H);
      neve.forEach(function(p,i){ p.y+=p.v*dt; p.f+=dt*(.5+p.z); if(p.y>H+20) p=neve[i]=floco(true); a.globalAlpha=p.o; a.drawImage(p.i,p.x+Math.sin(p.f)*10*p.z-p.s/2,p.y-p.s/2,p.s,p.s); });
      if(!ouro.length){ if(sujo){ b.clearRect(0,0,W,H); sujo=false; } return; }
      b.clearRect(0,0,W,H); sujo=true;
      ouro=ouro.filter(function(p){ p.t+=dt; if(p.t>p.d||p.y>H+40) return false;
        var f=Math.pow(.2,dt); p.vx*=f; p.vy=p.vy*f+980*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
        var vira=Math.abs(Math.cos(p.f+p.t*p.w))*.75+.25; b.globalAlpha=Math.min(1,(p.d-p.t)*2.4); b.drawImage(p.i,p.x-p.s/2,p.y-p.s*vira/2,p.s,p.s*vira); return true; });
    })(0);
  });

  // ===== ouro quando o preço da Completa aparece (uma vez só) =====
  safe(function(){
    var alvo=document.querySelector('#oferta [data-checkout="completa"]'); if(calmo || !alvo || !window.IntersectionObserver) return;
    var o=new IntersectionObserver(function(l){ if(!l[0].isIntersecting) return; o.disconnect();
      var r=alvo.getBoundingClientRect(); solta(r.left+8,r.top,26,620,true); solta(r.right-8,r.top,26,620,true); },{threshold:1,rootMargin:'0px 0px -12% 0px'});
    o.observe(alvo);
  });

  // ===== o envelope cai, o lacre racha, a aba abre e a luz sai (usado na abertura e na carta escondida) =====
  // vivo() diz se ainda vale a pena soltar tinta; pronto() roda quando a luz toma a tela
  N.abre=function(capa,vivo,pronto){
    var $=function(s){ return capa.querySelector(s); }, env=$('.n-env'), mola='cubic-bezier(.2,.9,.25,1)';
    var mexe=function(e,q,ms,espera,curva){ return e.animate(q,{duration:ms,delay:espera||0,easing:curva||mola,fill:'both'}); };
    // espera contada no relógio das animações: se o aparelho engasgar, tudo atrasa junto e a ordem não muda
    var em=function(ms,fn){ capa.animate([{zIndex:200},{zIndex:200}],ms).onfinish=function(){ if(vivo()) fn(); }; };
    var selo=$('.n-selo'), metades=selo.querySelectorAll('img'), aba=$('.n-aba'), ab=$('.n-aberta'), luz=$('.n-luz');
    var lugar=function(e){ var r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,r:r}; }, m=lugar(env), s=lugar(selo);
    // 1. o envelope cai e assenta
    mexe(env,[{transform:'translateY(-105vh)',easing:'cubic-bezier(.5,0,.9,.55)'},{transform:'translateY(0) scale(1.03,.94)',offset:.6,easing:'ease-out'},{transform:'translateY(-14px) scale(.99,1.02)',offset:.8,easing:'ease-in'},{transform:'none'}],700,0,'linear');
    em(430,function(){ solta(m.x-m.w*.4,m.r.bottom,8,260); solta(m.x+m.w*.4,m.r.bottom,8,260); });
    // 2. o lacre racha ao meio
    em(820,function(){ solta(s.x,s.y,innerWidth<700?70:110,880); });
    [-1,1].forEach(function(l,i){ mexe(metades[i],[{transform:'none',opacity:1,easing:'cubic-bezier(.1,.7,.4,1)'},{transform:'translate('+l*30+'%,-16%)',opacity:1,offset:.32,easing:'cubic-bezier(.5,0,.9,.5)'},{transform:'translate('+l*62+'%,260%)',opacity:0}],800,820,'linear'); });
    // 3. a aba gira e a luz sai de dentro
    mexe(aba,[{transform:'rotateX(0deg)'},{transform:'rotateX(90deg)'}],260,960,'cubic-bezier(.5,0,1,.7)');
    mexe(ab,[{opacity:0},{opacity:1}],1,1220,'linear'); mexe(aba,[{opacity:1},{opacity:0}],1,1220,'linear');
    mexe(ab,[{transform:'rotateX(-90deg)'},{transform:'rotateX(12deg)',offset:.62},{transform:'none'}],480,1220,'cubic-bezier(.1,.6,.3,1)');
    mexe(luz,[{opacity:0,transform:'scaleY(0)'},{opacity:1,transform:'scaleY(1)'}],620,1180,'ease-out');
    for(var k=0;k<14;k++) em(1300+k*40,function(){ solta(m.x+(sorte()-.5)*m.w*.7,m.r.top+m.r.height*.2,3,640,true); });
    // 4. o clarão toma a tela, o envelope desce e a página aparece
    mexe($('.n-clarao'),[{opacity:0},{opacity:1}],420,1480,'ease-in');
    env.animate([{transform:'none'},{transform:'translateY(90vh)'}],{duration:640,delay:1760,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'});   // só 'forwards': com 'both' ela anula a queda
    em(1880,pronto);
  };
  N.solta=function(x,y,n,forca,cima){ solta(x,y,n,forca,cima); };
  // espera todas as peças ficarem prontas para desenhar
  N.pecas=function(capa){ var um=function(i){ return i.decode ? i.decode() : new Promise(function(ok,nao){ if(i.complete) ok(); else { i.onload=ok; i.onerror=nao; } }); };
    return Promise.all([].slice.call(capa.querySelectorAll('img')).map(um)); };

  // ===== abertura =====
  safe(function(){
    var capa=document.getElementById('natal-capa'); if(!capa) return;
    var fim=false;
    var mola='cubic-bezier(.2,.9,.25,1)';
    var mexe=function(e,q,ms,espera,curva){ return e.animate(q,{duration:ms,delay:espera||0,easing:curva||mola,fill:'both'}); };
    // mostra a página: a capa some e o topo entra
    var mostra=function(rapido){
      if(fim) return; fim=true; try{ sessionStorage.setItem('natal','1'); }catch(e){}
      N.tira(rapido?260:620);
      var entra=function(s,q,ms,esp){ var e=document.querySelector(s); if(e) mexe(e,[q,{opacity:1,transform:'none'}],ms,esp).onfinish=function(){ this.cancel(); }; };
      entra('.natal-logo',{opacity:0,transform:'translateY(-40px)'},800,120);
      entra('#inicio h1',{opacity:.2,transform:'translateY(34px)'},800,60);
    };
    if(N.saiu) return;
    ['pointerdown','wheel','touchmove','keydown'].forEach(function(t){ addEventListener(t,function(){ mostra(true); },{passive:true,once:true}); });

    var roda=function(){
      if(fim || N.saiu) return; N.comecou=true; h.classList.add('natal-roda');
      N.abre(capa,function(){ return !fim; },function(){ mostra(false); });
    };
    // só começa com todas as peças baixadas e prontas para desenhar, senão a queda do envelope se perde
    N.pecas(capa).then(function(){
      N.tem=true;
      h.classList.add('natal-pronta');   // o envelope é desenhado uma vez, invisível, antes de cair
      var n=0; (function espera(){ if(++n>4) roda(); else requestAnimationFrame(espera); })();
    },function(){ mostra(true); });
  });
})();
