# -*- coding: utf-8 -*-
"""Google Analytics 4 (e Clarity onde falta) em todas as páginas públicas deste repositório.

Rode depois de qualquer gerador de páginas:  python membros-servidor/medicao.py
Pode rodar quantas vezes quiser: o bloco antigo é trocado pelo novo, nunca duplica.

- GA4 "VESPRO BR" (reais): G-FTQ7W12HN7. GA4 "VESPRO Mundo" (dólar, todos os sites fora do Brasil): G-TPZKYJ4K6V.
- O script do Google só baixa 1,5 s depois de a página abrir, para não atrasar a imagem principal.
- O código limpa o endereço, mas a 1ª visita o Google envia com o endereço original: quem protege é o "Encobrir dados"
  do fluxo no Analytics (session_id, order, free, token, email...). Parâmetro novo com dado de cliente: incluir lá.
- O clique no checkout vira "begin_checkout". A compra acontece no checkout e não é contada aqui.
- Áreas de membros ficam de fora de propósito (endereço pode ter chave de acesso).
"""
import io, os, re, sys
RAIZ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
REGRAS = [('world/', 'G-TPZKYJ4K6V', 'yyby7xt2qu'), ('', 'G-FTQ7W12HN7', 'yyc0uitibt')]  # (começo do caminho, GA4, Clarity)
FORA = ('_build/', '_', 'members/', 'membros/', 'fuja/', '.', 'node_modules/', 'membros-servidor/', 'assets/', 'vigilancia-clones/', 'oil wallpaper/', 'app/')
INI, FIM = '<!-- Medição: Google Analytics -->', '<!-- /Medição -->'
JS = """<script>
(function(){
  if (!/(^|\\.)vesprowallpapers\\.com$/.test(location.hostname)) return;
  var ID = '{ga}', MOEDA = '{moeda}', OK = /^(utm_\\w+|gclid|gbraid|wbraid|fbclid|ttclid|src|sck)$/;
  // só os parâmetros de campanha seguem para o Google
  var limpa = function(u){ try { u = new URL(u); var q = new URLSearchParams(); u.searchParams.forEach(function(v, k){ if (OK.test(k)) q.append(k, v); }); q = q.toString(); return u.origin + u.pathname + (q ? '?' + q : ''); } catch(e) { return ''; } };
  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', ID, { page_location: limpa(location.href), page_referrer: limpa(document.referrer) });
    var baixa = function(){ setTimeout(function(){ var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID; document.head.appendChild(s); }, 1500); };
    if (document.readyState === 'complete') baixa(); else window.addEventListener('load', baixa);
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[data-checkout]');
    if (!a || !/^https?:/i.test(a.getAttribute('href') || '')) return;
    var v = parseFloat(a.getAttribute('data-value')), nome = a.getAttribute('data-name') || a.getAttribute('data-local') || document.title;
    var d = { send_to: ID, items: [{ item_name: nome }], transport_type: 'beacon' };
    if (MOEDA && !isNaN(v)) { d.value = v; d.currency = MOEDA; d.items[0].price = v; }
    gtag('event', 'begin_checkout', d);
  });
})();
</script>"""
CLARITY = """<script>
(function(c){ if (window.clarity || !/(^|\\.)vesprowallpapers\\.com$/.test(location.hostname)) return;
  window.clarity = function(){ (window.clarity.q = window.clarity.q || []).push(arguments); };
  window.addEventListener('load', function(){ var s = document.createElement('script'); s.async = true; s.src = 'https://www.clarity.ms/tag/' + c; document.head.appendChild(s); });
})('{cl}');
</script>"""

def regra(rel):
    for prefixo, ga, cl in REGRAS:
        if rel.startswith(prefixo): return ga, cl

feitas = 0
for pasta, dirs, arqs in os.walk(RAIZ):
    r = os.path.relpath(pasta, RAIZ).replace(os.sep, '/')
    r = '' if r == '.' else r + '/'
    dirs[:] = [d for d in dirs if not (r + d + '/').startswith(FORA) and d != 'node_modules']
    if 'index.html' not in arqs: continue
    rel = r + 'index.html'
    cam = os.path.join(pasta, 'index.html')
    with io.open(cam, encoding='utf-8', newline='') as f: h = f.read()
    nl = '\r\n' if '\r\n' in h else '\n'
    base = re.sub(re.escape(INI) + '.*?' + re.escape(FIM) + r'\r?\n', '', h, flags=re.S)
    if base.count('</head>') != 1: sys.exit('ERRO: </head> em ' + rel)
    ga, cl = regra(rel)
    m = re.search(r"currency: ?'([A-Z]{3})'", base)
    bloco = JS.replace('{ga}', ga).replace('{moeda}', m.group(1) if m else '')
    if not re.search(r'clarity\.ms/tag/', base): bloco += '\n' + CLARITY.replace('{cl}', cl)
    novo = base.replace('</head>', (INI + '\n' + bloco + '\n' + FIM + '\n').replace('\n', nl) + '</head>')
    if novo != h:
        with io.open(cam, 'w', encoding='utf-8', newline='') as f: f.write(novo)
    feitas += 1
    print(rel, ga, m.group(1) if m else '-', '+clarity' if 'c){ if (window.clarity' in novo else '')
print(feitas, 'páginas')
