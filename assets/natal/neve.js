/* Ano Novo: pingos de tinta dourada caindo devagar e alguns brilhos que acendem e apagam, bem de leve.
   Usa o mesmo arquivo da neve de Natal (que acabou em 27/12) porque ele já está em todas as páginas.
   O mesmo arquivo vai em assets/natal/ da landing em inglês e da landing za, e em public/js/ano-novo.js do site da marca: mudou aqui, copie para lá.
   Aparece de INICIO a FIM e some sozinho. Pasta com 1 ano de cache: mudou algo aqui, troque o ?v= nas páginas. */
(function(){
  var INICIO=Date.parse('2026-12-28T00:00:00-03:00'), FIM=Date.parse('2027-01-02T23:59:59-03:00'), agora=Date.now();
  if(agora<INICIO || agora>FIM || document.getElementById('vespro-ouro') || document.getElementById('natal-neve')) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if(!window.requestAnimationFrame) return;
  var c=document.createElement('canvas'); if(!c.getContext) return;
  c.id='vespro-ouro'; c.setAttribute('aria-hidden','true');
  c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:90';
  var x=c.getContext('2d'), sorte=Math.random, W, H, R=Math.min(window.devicePixelRatio||1,1.5), ouro=[], brilho=[];

  // um pingo de tinta dourada, com a luz em cima e o risco do pincel
  var pingo=function(){
    var p=document.createElement('canvas'), s=48, g=p.getContext('2d'), n=9, k, pt=[]; p.width=p.height=s;
    for(k=0;k<n;k++){ var a=k/n*6.283, r=s*(.30+sorte()*.14); pt.push([s/2+Math.cos(a)*r*(.8+sorte()*.4),s/2+Math.sin(a)*r*.8]); }
    g.beginPath(); for(k=0;k<n;k++){ var q=pt[(k+1)%n]; g.quadraticCurveTo(pt[k][0],pt[k][1],(pt[k][0]+q[0])/2,(pt[k][1]+q[1])/2); } g.closePath();
    var d=g.createLinearGradient(0,s*.14,0,s*.86); d.addColorStop(0,'#fff4d2'); d.addColorStop(.4,'#e6c789'); d.addColorStop(1,'#9a7536'); g.fillStyle=d; g.fill();
    g.clip(); g.globalAlpha=.5; g.strokeStyle='#fff8e6'; g.lineWidth=2;
    for(k=0;k<4;k++){ var y=s*(.24+k*.15); g.beginPath(); g.moveTo(s*.1,y); g.quadraticCurveTo(s/2,y+4*sorte()-2,s*.9,y); g.stroke(); }
    return p;
  };
  var dourados=[]; for(var i=0;i<5;i++) dourados.push(pingo());

  // brilho em cruz, só traços retos (na horizontal e na vertical)
  var estrela=(function(){
    var p=document.createElement('canvas'), s=40, g=p.getContext('2d'), m=s/2; p.width=p.height=s;
    var h=g.createLinearGradient(0,0,s,0); h.addColorStop(0,'rgba(255,240,200,0)'); h.addColorStop(.5,'#fff6dc'); h.addColorStop(1,'rgba(255,240,200,0)');
    var v=g.createLinearGradient(0,0,0,s); v.addColorStop(0,'rgba(255,240,200,0)'); v.addColorStop(.5,'#fff6dc'); v.addColorStop(1,'rgba(255,240,200,0)');
    g.fillStyle=h; g.fillRect(0,m-1,s,2); g.fillStyle=v; g.fillRect(m-1,0,2,s);
    var r=g.createRadialGradient(m,m,0,m,m,7); r.addColorStop(0,'rgba(255,246,220,.95)'); r.addColorStop(1,'rgba(255,230,170,0)'); g.fillStyle=r; g.fillRect(m-7,m-7,14,14);
    return p;
  })();

  var mede=function(){ W=innerWidth; H=innerHeight; c.width=W*R; c.height=H*R; x.setTransform(R,0,0,R,0,0); };
  var gota=function(alto){ var z=sorte(); return {x:sorte()*W,y:alto?-20:sorte()*H,z:z,s:5+z*z*11,v:12+z*24,f:sorte()*6.28,i:dourados[sorte()*dourados.length|0],o:.45+z*.45}; };
  var acende=function(){ return {x:sorte()*W,y:sorte()*H*.85,s:16+sorte()*18,t:-sorte()*6,d:1.6+sorte()*1.2}; };

  var liga=function(){
    document.body.appendChild(c); mede();
    addEventListener('resize',function(){ if(innerWidth!==W||Math.abs(innerHeight-H)>160) mede(); });
    for(var n=W<700?18:32;n--;) ouro.push(gota());
    for(n=W<700?4:7;n--;) brilho.push(acende());
    var ult=0;
    (function quadro(ag){
      if(Date.now()>FIM){ c.remove(); return; }
      requestAnimationFrame(quadro); var dt=Math.min((ag-ult)/1000||0,.05); ult=ag; if(document.hidden) return;
      x.clearRect(0,0,W,H);
      ouro.forEach(function(p,i){ p.y+=p.v*dt; p.f+=dt*(.4+p.z*.6); if(p.y>H+20) p=ouro[i]=gota(true);
        x.globalAlpha=p.o*(.75+.25*Math.sin(p.f*2)); x.drawImage(p.i,p.x+Math.sin(p.f)*8*p.z-p.s/2,p.y-p.s/2,p.s,p.s); });
      brilho.forEach(function(b,i){ b.t+=dt; if(b.t>b.d){ b=brilho[i]=acende(); return; } if(b.t<0) return;
        var k=Math.sin(b.t/b.d*3.1416), s=b.s*(.6+.4*k); x.globalAlpha=k*.9; x.drawImage(estrela,b.x-s/2,b.y-s/2,s,s); });
    })(0);
  };
  if(document.body) liga(); else document.addEventListener('DOMContentLoaded',liga);
})();
