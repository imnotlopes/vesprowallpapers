"""Gera presente/index.html (página dos COMPRADORES, R$ 19,90) a partir de carta/index.html (ENGAJADOS, R$ 27,90).
Muda só a configuração e os textos da lista TROCAS. Uso: python carta/gerar_compradores.py"""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t = open(os.path.join(R, 'carta', 'index.html'), encoding='utf-8', newline='').read()
TROCAS = [
 # configuração
 ("página dos ENGAJADOS (conhecem a marca e ainda não compraram): R$ 27,90.\n     A dos COMPRADORES (R$ 19,90) é /presente/, gerada desta por carta/gerar_compradores.py: rode de novo sempre que mudar aqui.",
  "página dos COMPRADORES: R$ 19,90.\n     ARQUIVO GERADO por carta/gerar_compradores.py a partir de /carta/ (engajados, R$ 27,90). Não edite aqui."),
 ("/carta/?teste=fechada", "/presente/?teste=fechada"),
 ('codigo: "NOELVESPRO"', 'codigo: "NOELDECASA"'),
 ('preco: "27,90"', 'preco: "19,90"'),
 ("(Presente Engajados)", "(Presente Compradores)"),
 ('funil: "presente-engajados"', 'funil: "presente-compradores"'),
 # textos
 ("A gente já se conhece.", "Agora é a nossa vez."),
 ("<p>Você já viu nossas pinturas passarem por aí. Talvez até tenha uma na sua tela agora.</p>",
  "<p>Você já comprou com a gente. Neste Natal, quem dá o presente é a VESPRO™.</p>"),
 ("<p>Por isso esta carta chegou até você, e não está na nossa página de vendas. O presente é este código:</p>",
  "<p>Este código é só para quem já é cliente, e não está na nossa página de vendas:</p>"),
 ("<b data-codigo>NOELVESPRO</b>", "<b data-codigo>NOELDECASA</b>"),
 ("<p>Ele tira R$ 10 do Acesso VIP, que tem todas as nossas coleções.</p>",
  "<p>Ele tira R$ 18 do Acesso VIP, que abre todas as coleções que faltam na sua área.</p>"),
 ('id="valor">27,90<', 'id="valor">19,90<'),
 ('mudar para R$ <span data-preco>27,90</span>', 'mudar para R$ <span data-preco>19,90</span>'),
 ('<li><b>Pague e entre</b>Na área de membros, com o mesmo <span class="junto">e-mail</span> da compra.</li>',
  '<li><b>Pague e entre</b>Use o mesmo <span class="junto">e-mail</span> da sua outra compra. Assim fica tudo na mesma área.</li>'),
 ("<summary>Já tenho uma coleção. Vale para mim?</summary><p>Vale. O que você já tem continua seu, e o VIP abre o resto.</p>",
  "<summary>Vou pagar de novo pelo que já tenho?</summary><p>Não. O que você já tem continua seu. O VIP abre o resto e as próximas coleções.</p>"),
]
for a, b in TROCAS:
    assert t.count(a) == 1, (t.count(a), a)
    t = t.replace(a, b)
assert '27,90' not in t.split('<style>')[0].split('<script>', 1)[1] and '27,90' not in t.split('<body>')[1] and 'NOELVESPRO' not in t
open(os.path.join(R, 'presente', 'index.html'), 'w', encoding='utf-8', newline='').write(t)
print('gerado: presente/index.html')
