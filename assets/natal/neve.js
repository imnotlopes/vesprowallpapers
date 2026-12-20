/* Neve pintada de Natal nas páginas da VESPRO BR que não têm neve própria.
   A página principal, a /carta/ e a /presente/ já têm a delas: lá este arquivo não é usado.
   Só roda em página em português (a área worldwide em inglês, gerada da /membros/, fica sem).
   Some sozinha depois de FIM. Pasta com 1 ano de cache: mudou algo aqui, troque o ?v= nas páginas. */
(function(){
  var FIM=Date.parse('2026-12-27T23:59:59-03:00');
  var h=document.documentElement;
  if(Date.now()>FIM || !/^pt/i.test(h.lang||'') || document.getElementById('vespro-neve')) return;
  if(/^members\./.test(location.hostname) || /^\/members(\/|$)/.test(location.pathname)) return;
  if(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if(!window.requestAnimationFrame) return;
  var c=document.createElement('canvas'); if(!c.getContext) return;
  c.id='vespro-neve'; c.setAttribute('aria-hidden','true');
  c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:90';
  var x=c.getContext('2d'), sorte=Math.random, W, H, R=Math.min(window.devicePixelRatio||1,1.5), neve=[];

  // um pingo de tinta branca, com a luz em cima e o risco do pincel
  var pingo=function(){
    var p=document.createElement('canvas'), s=48, g=p.getContext('2d'), n=9, k, pt=[]; p.width=p.height=s;
    for(k=0;k<n;k++){ var a=k/n*6.283, r=s*(.30+sorte()*.14); pt.push([s/2+Math.cos(a)*r*(.8+sorte()*.4),s/2+Math.sin(a)*r*.8]); }
    g.beginPath(); for(k=0;k<n;k++){ var q=pt[(k+1)%n]; g.quadraticCurveTo(pt[k][0],pt[k][1],(pt[k][0]+q[0])/2,(pt[k][1]+q[1])/2); } g.closePath();
    var d=g.createLinearGradient(0,s*.14,0,s*.86); d.addColorStop(0,'#ffffff'); d.addColorStop(.45,'#e9edf5'); d.addColorStop(1,'#aab6cc'); g.fillStyle=d; g.fill();
    g.clip(); g.globalAlpha=.45; g.strokeStyle='#ffffff'; g.lineWidth=2;
    for(k=0;k<4;k++){ var y=s*(.24+k*.15); g.beginPath(); g.moveTo(s*.1,y); g.quadraticCurveTo(s/2,y+4*sorte()-2,s*.9,y); g.stroke(); }
    return p;
  };
  var brancos=[]; for(var i=0;i<5;i++) brancos.push(pingo());

  var mede=function(){ W=innerWidth; H=innerHeight; c.width=W*R; c.height=H*R; x.setTransform(R,0,0,R,0,0); };
  // mesmos flocos da principal; aqui a neve passa na frente do texto (pointer-events:none, não atrapalha o clique)
  var floco=function(alto){ var z=sorte(); return {x:sorte()*W,y:alto?-20:sorte()*H,z:z,s:4+z*z*12,v:16+z*42,f:sorte()*6.28,i:brancos[sorte()*brancos.length|0],o:.35+z*.5}; };

  var liga=function(){
    document.body.appendChild(c); mede();
    addEventListener('resize',function(){ if(innerWidth!==W||Math.abs(innerHeight-H)>160) mede(); });
    for(var n=W<700?34:64;n--;) neve.push(floco());
    var ult=0;
    (function quadro(ag){
      if(Date.now()>FIM){ c.remove(); return; }
      requestAnimationFrame(quadro); var dt=Math.min((ag-ult)/1000||0,.05); ult=ag; if(document.hidden) return;
      x.clearRect(0,0,W,H);
      neve.forEach(function(p,i){ p.y+=p.v*dt; p.f+=dt*(.5+p.z); if(p.y>H+20) p=neve[i]=floco(true);
        x.globalAlpha=p.o; x.drawImage(p.i,p.x+Math.sin(p.f)*10*p.z-p.s/2,p.y-p.s/2,p.s,p.s); });
    })(0);
  };
  if(document.body) liga(); else document.addEventListener('DOMContentLoaded',liga);
})();
