/* Ano Novo: pingos de tinta dourada caindo devagar, brilhos que acendem e apagam e, de vez em quando, um fogo de artifício pequeno e discreto.
   Usa o mesmo arquivo da neve de Natal (que acabou em 27/12) porque ele já está em todas as páginas.
   O mesmo arquivo vai em assets/natal/ da landing em inglês e da landing za, e em public/js/ano-novo.js do site da marca: mudou aqui, copie para lá.
   Fogos: sobe um risco reto na vertical e abre em pontinhos dourados (sem traço diagonal), só na parte de cima da tela.
   Aparece de INICIO a FIM e some sozinho. Pasta com 1 ano de cache: mudou algo aqui, troque o ?v= nas páginas. */
(function(){
  var INICIO=Date.parse('2026-12-28T00:00:00-03:00'), FIM=Date.parse('2027-01-04T23:59:59-03:00'), agora=Date.now();
  if(agora<INICIO || agora>FIM || document.getElementById('vespro-ouro') || document.getElementById('natal-neve')) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if(!window.requestAnimationFrame) return;
  var c=document.createElement('canvas'); if(!c.getContext) return;
  c.id='vespro-ouro'; c.setAttribute('aria-hidden','true');
  c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:90';
  var x=c.getContext('2d'), sorte=Math.random, W, H, R=Math.min(window.devicePixelRatio||1,1.5), ouro=[], brilho=[], fogos=[], proximo=2.5;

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

  // pontinho do fogo: círculo dourado com o miolo claro
  var faisca=(function(){
    var p=document.createElement('canvas'), s=16, g=p.getContext('2d'), m=s/2; p.width=p.height=s;
    var r=g.createRadialGradient(m,m,0,m,m,m); r.addColorStop(0,'#ffffff'); r.addColorStop(.3,'#ffe7b0'); r.addColorStop(.55,'rgba(240,200,120,.6)'); r.addColorStop(1,'rgba(214,170,90,0)');
    g.fillStyle=r; g.fillRect(0,0,s,s); return p;
  })();

  var mede=function(){ W=innerWidth; H=innerHeight; c.width=W*R; c.height=H*R; x.setTransform(R,0,0,R,0,0); };
  var gota=function(alto){ var z=sorte(); return {x:sorte()*W,y:alto?-20:sorte()*H,z:z,s:5+z*z*11,v:12+z*24,f:sorte()*6.28,i:dourados[sorte()*dourados.length|0],o:.45+z*.45}; };
  var acende=function(){ return {x:sorte()*W,y:sorte()*H*.85,s:16+sorte()*18,t:-sorte()*6,d:1.6+sorte()*1.2}; };

  // um fogo: sobe do meio da tela até o terço de cima e abre num anel de pontinhos que caem e apagam
  var solta=function(){
    var px=W*(.15+sorte()*.7), topo=H*(.1+sorte()*.22), raio=(W<700?42:62)*(.8+sorte()*.4);
    fogos.push({x:px,y:H*.62,alvo:topo,vs:H*.62-topo,t:0,sobe:.9+sorte()*.3,raio:raio,n:W<700?22:30,p:null});
  };
  var abre=function(f){
    f.p=[]; for(var k=0;k<f.n;k++){ var a=k/f.n*6.2832+sorte()*.12, v=f.raio*(.8+sorte()*.3);
      f.p.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:5+sorte()*3}); }
    for(k=0;k<f.n/2;k++){ a=k/(f.n/2)*6.2832+.2, v=f.raio*.45; f.p.push({vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:4+sorte()*2}); } // anel de dentro
    f.t=0;
  };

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

      // fogos: um de cada vez, a cada 4 a 8 segundos
      proximo-=dt; if(proximo<=0 && fogos.length<2){ solta(); proximo=4+sorte()*4; }
      for(var j=fogos.length-1;j>=0;j--){ var f=fogos[j]; f.t+=dt;
        if(!f.p){ // subindo: risco reto na vertical, curto e fraco
          var q=Math.min(f.t/f.sobe,1), e=1-(1-q)*(1-q), y=f.alvo+f.vs*(1-e);
          var g=x.createLinearGradient(0,y,0,y+38); g.addColorStop(0,'rgba(255,240,205,.75)'); g.addColorStop(1,'rgba(255,240,205,0)');
          x.globalAlpha=1; x.fillStyle=g; x.fillRect(f.x-1,y,2,38);
          if(q>=1) abre(f);
        } else { // abriu: pontinhos que se espalham, caem um pouco e apagam
          var vida=2.3, k2=f.t/vida; if(k2>=1){ fogos.splice(j,1); continue; }
          var ab=1-Math.pow(1-Math.min(f.t/.9,1),3), queda=18*f.t*f.t, luz=Math.pow(1-k2,1.3)*.95;
          for(var m=0;m<f.p.length;m++){ var pp=f.p[m], s2=pp.s*(1-k2*.5);
            x.globalAlpha=luz*(.7+.3*Math.sin(f.t*14+m)); x.drawImage(faisca,f.x+pp.vx*ab-s2/2,f.alvo+pp.vy*ab+queda-s2/2,s2,s2); }
          if(f.t<.18){ x.globalAlpha=(1-f.t/.18)*.6; x.drawImage(estrela,f.x-22,f.alvo-22,44,44); }
        }
      }
    })(0);
  };
  if(document.body) liga(); else document.addEventListener('DOMContentLoaded',liga);
})();
