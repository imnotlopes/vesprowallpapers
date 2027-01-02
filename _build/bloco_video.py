# -*- coding: utf-8 -*-
"""Bloco "por dentro da área de membros" (vídeo da área) nas páginas de venda do BRASIL.

Rode:   python -X utf8 _build/bloco_video.py
Pode rodar quantas vezes quiser: nunca duplica (tira o bloco antigo e põe o novo).

- Página principal (Essencial e Completa): vídeo da Coleção Completa, antes de <!-- 6. COMUNIDADE -->.
- As 7 páginas de colecoes/ (oferta das 200 exclusivas): vídeo das exclusivas, antes do card da oferta.
Modelo: página dos EUA (landing Impasto inglês, _build/rodape_entrega.py), aprovada em 01/01/2027.
O vídeo toca mudo enquanto não há voz. Com a voz pronta: trocar o arquivo em TIPOS, tirar o "muted" e pôr o botão de som.
Os segundos de cada passo (data-t) saem de oil wallpaper/video-membros/brasil/palco-app.html (T).
"""
import os, re
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

FIM = '<!-- /Como recebe -->'
BLOCO_RE = r'<!-- Como recebe [^>]*-->.*?' + re.escape(FIM) + r'\s*'
TIPOS = {
 'exclusivas': dict(ini='<!-- Como recebe as 200 exclusivas -->', classe='recebe', h2='', css='', video='membros-exclusivas.mp4?v=2', poster='membros-exclusivas-poster.webp?v=2',
  titulo='Como você recebe <span class="serif">as 200 exclusivas</span>',
  sub='Elas abrem na sua área de membros assim que o pagamento é aprovado. Veja o caminho todo, do e-mail até a sua tela nova.',
  rotulo='Vídeo da área de membros: entrando com o e-mail, abrindo as pinturas exclusivas, baixando uma e colocando na tela',
  passos=[(0, 'Entre com o seu e-mail', 'Acesse membros.vesprowallpapers.com com o e-mail da compra. Sem senha.'),
          (11.0, 'Abra a Exclusive Expansion', 'As 200+ exclusivas abrem ali mesmo, dentro da área.'),
          (14.8, 'Escolha a sua tela', '99 para celular, 153 para notebook, 50 para iPad e 50 para ultrawide.'),
          (20.6, 'Escolha e baixe', 'Veja a pintura grande, toque em Baixar e coloque na sua tela.')]),
 'principal': dict(ini='<!-- Como recebe a coleção -->', classe='recebe px-6 py-20 md:py-36 border-t border-border/30', h2=' class="text-4xl md:text-6xl font-medium tracking-[-1px] text-center mb-4"',
  css='.recebe{margin:0}.recebe .rs{font-size:17px;margin-bottom:34px}@media (min-width:960px){.recebe .rs{margin-bottom:56px}}', video='membros-area.mp4?v=2', poster='membros-area-poster.webp?v=2',
  titulo='Por dentro da sua <span class="font-serif italic font-normal">área de membros</span>',
  sub='Ela abre assim que o pagamento é aprovado. O vídeo mostra a Coleção Completa.',
  rotulo='Vídeo da área de membros: entrando com o e-mail, abrindo a coleção, baixando uma pintura e colocando na tela',
  passos=[(0, 'Entre com o seu e-mail', 'Acesse membros.vesprowallpapers.com com o e-mail da compra. Sem senha.'),
          (11.0, 'Abra a sua coleção', 'As pinturas abrem ali mesmo, dentro da área.'),
          (14.8, 'Escolha a sua tela', 'Celular e notebook nas duas coleções. iPad e ultrawide vêm na Completa.'),
          (20.6, 'Escolha e baixe', 'Veja a pintura grande, toque em Baixar e coloque na sua tela.')]),
}
BLOCO = '''{INI}
<section class="{CLASSE}" id="como-recebe">
<style>
.recebe{margin:52px 0 8px}
.recebe h2{margin-top:0;text-wrap:balance}
.recebe .rs{text-align:center;color:#cfd4da;font-size:16px;line-height:1.55;max-width:460px;margin:0 auto 26px;text-wrap:balance}
.recebe .rg{display:grid;gap:28px;justify-items:center}
.recebe .tel{width:min(280px,76vw);padding:8px;border-radius:44px;background:#05080d;border:1px solid rgba(217,184,120,.45);box-shadow:0 34px 80px -36px #000}
.recebe video{display:block;width:100%;height:auto;aspect-ratio:320/693;border-radius:36px;background:#060a10}
.recebe ol{list-style:none;margin:0;padding:0;width:100%;max-width:440px;display:grid;gap:6px}
.recebe li button{display:grid;grid-template-columns:34px 1fr;gap:14px;width:100%;text-align:left;padding:14px;border-radius:14px;border:1px solid transparent;background:none;color:#fff;font:inherit;cursor:pointer;transition:background-color .25s,border-color .25s}
.recebe li button[aria-current]{background:rgba(217,184,120,.09);border-color:rgba(217,184,120,.42)}
.recebe li button:focus-visible{outline:2px solid var(--gold,#d9b878);outline-offset:2px}
.recebe li i{font-style:normal;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-size:14px;font-weight:700;border:1px solid rgba(217,184,120,.6);color:var(--gold,#d9b878)}
.recebe li button[aria-current] i{background:var(--gold,#d9b878);color:#060a10}
.recebe li b{display:block;font-size:17px;font-weight:600;line-height:1.35}
.recebe li small{display:block;font-size:14.5px;line-height:1.5;color:#b9c0c9;margin-top:3px}
.recebe .rn{text-align:center;color:#b9c0c9;font-size:14.5px;margin:22px auto 0;max-width:460px;text-wrap:balance}
@media (min-width:960px){.recebe{margin-top:80px}.recebe .rg{grid-template-columns:auto 1fr;gap:72px;align-items:center;max-width:820px;margin:0 auto}.recebe .tel{width:300px}}{CSS}
</style>
<h2{H2}>{TITULO}</h2>
<p class="rs">{SUB}</p>
<div class="rg">
<div class="tel"><video muted loop playsinline preload="none" poster="{A}assets/video/{POSTER}" data-src="{A}assets/video/{VIDEO}" width="640" height="1386" aria-label="{ROTULO}"></video></div>
<ol>
{LI}
</ol>
</div>
<p class="rn">Sua coleção fica guardada na área: dá para voltar e baixar de novo.</p>
<script>
(function(){
  var s=document.getElementById('como-recebe'),v=s.querySelector('video'),bs=[].slice.call(s.querySelectorAll('[data-t]'));
  var calmo=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function carrega(){ if(!v.getAttribute('src')) v.src=v.getAttribute('data-src'); }
  function toca(){ carrega(); var p=v.play(); if(p&&p.catch) p.catch(function(e){ if(e&&e.name==='NotAllowedError') v.controls=true; }); }
  // no celular os passos ficam abaixo do vídeo: tocar num passo traz o vídeo de volta para a tela
  function mostra(){ var r=v.getBoundingClientRect(),h=innerHeight; if(r.top<0||r.bottom>h) v.scrollIntoView({block:'center',behavior:calmo?'auto':'smooth'}); }
  // passo tocado antes de o vídeo carregar: guarda o ponto e pula assim que der, sem recomeçar o carregamento
  var alvo=null;
  function marca(){ var n=alvo===null?v.currentTime:alvo,a=0; bs.forEach(function(b,i){ if(n>=+b.getAttribute('data-t')-.1) a=i; }); bs.forEach(function(b,i){ if(i===a) b.setAttribute('aria-current','step'); else b.removeAttribute('aria-current'); }); }
  v.addEventListener('timeupdate',marca); v.addEventListener('seeked',marca);
  v.addEventListener('loadedmetadata',function(){ if(alvo!==null){ v.currentTime=alvo; alvo=null; } });
  bs.forEach(function(b){ b.addEventListener('click',function(){ var t=+b.getAttribute('data-t'); mostra();
    if(v.readyState>0) v.currentTime=t; else alvo=t;
    marca(); toca(); }); });
  if(calmo||!('IntersectionObserver' in window)){ v.controls=true; carrega(); return; }
  // só baixa o vídeo quando ele aparece, e pausa fora da tela
  new IntersectionObserver(function(e){ if(e[e.length-1].intersectionRatio>=.25) toca(); else v.pause(); },{threshold:[0,.25,.5]}).observe(v);
})();
</script>
</section>
''' + FIM + '\n\n  '

def bloco(sobe, tipo):
    T = TIPOS[tipo]
    li = '\n'.join(f'<li><button type="button" data-t="{t}"' + (' aria-current="step"' if i == 0 else '') + f'><i>{i+1}</i><span><b>{a}</b><small>{b}</small></span></button></li>' for i, (t, a, b) in enumerate(T['passos']))
    h = BLOCO
    for k, v in dict(INI=T['ini'], CLASSE=T['classe'], CSS=T['css'], H2=T['h2'], TITULO=T['titulo'], SUB=T['sub'], POSTER=T['poster'], VIDEO=T['video'], ROTULO=T['rotulo'], A=sobe, LI=li).items(): h = h.replace('{' + k + '}', v)
    return h

CAMPO = '<section class="oferta card" id="oferta">'
CAMPO_PRINCIPAL = '<!-- 6. COMUNIDADE -->'  # o bloco entra antes dela, logo depois de "O que vem na coleção"
COLECOES = ['colecoes', 'colecoes/completa', 'colecoes/completa-oferta', 'colecoes/essencial', 'colecoes/movies', 'colecoes/movies-signature', 'colecoes/movies-signature-oferta']

def le(p): return open(p, encoding='utf-8', newline='').read()
def grava(p, h, antes):
    if h != antes: open(p, 'w', encoding='utf-8', newline='').write(h); return 1
    return 0

if __name__ == '__main__':
    mudou = 0
    p = os.path.join(RAIZ, 'index.html'); a = le(p); h = re.sub(BLOCO_RE, '', a, flags=re.S)
    if h.count(CAMPO_PRINCIPAL) != 1: raise SystemExit('página principal: não achei o lugar do bloco')
    mudou += grava(p, h.replace(CAMPO_PRINCIPAL, bloco('', 'principal').rstrip() + '\n' + CAMPO_PRINCIPAL), a)
    for rel in COLECOES:
        p = os.path.join(RAIZ, rel, 'index.html'); a = le(p); h = re.sub(BLOCO_RE, '', a, flags=re.S)
        if h.count(CAMPO) != 1: raise SystemExit(f'{rel}: não achei o lugar do bloco')
        mudou += grava(p, h.replace(CAMPO, bloco('../' * (rel.count('/') + 1), 'exclusivas') + CAMPO), a)
    print(f'páginas mudadas: {mudou} de {1 + len(COLECOES)}')
