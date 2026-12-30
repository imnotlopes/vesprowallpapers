"""Gera presente/index.html (página dos COMPRADORES) a partir de carta/index.html (ENGAJADOS). As duas a R$ 29,90 desde 20/12/2026.
Muda só a configuração e os textos da lista TROCAS. Uso: python carta/gerar_compradores.py"""
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t = open(os.path.join(R, 'carta', 'index.html'), encoding='utf-8', newline='').read()
TROCAS = [
 # configuração
 ("página dos ENGAJADOS (conhecem a marca e ainda não compraram): R$ 29,90.\n     A dos COMPRADORES (também R$ 29,90) é /presente/, gerada desta por carta/gerar_compradores.py: rode de novo sempre que mudar aqui.",
  "página dos COMPRADORES: R$ 29,90.\n     ARQUIVO GERADO por carta/gerar_compradores.py a partir de /carta/ (engajados). Não edite aqui."),
 ("/carta/?teste=fechada", "/presente/?teste=fechada"),
 ('codigo: "VIRADAVESPRO"', 'codigo: "VIRADADECASA"'),
 ("(Presente Engajados)", "(Presente Compradores)"),
 ('funil: "presente-engajados"', 'funil: "presente-compradores"'),
 # textos
 ("A gente já se conhece.", "Agora é a nossa vez."),
 ("<p>Você já viu nossas pinturas passarem por aí. Talvez até tenha uma na sua tela agora.</p>",
  "<p>Você já comprou com a gente. Neste Ano Novo, quem dá o presente é a VESPRO™.</p>"),
 ("<p>Por isso esta carta chegou até você, e não está na nossa página de vendas. O presente é este código:</p>",
  "<p>Este código é só para quem já é cliente, e não está na nossa página de vendas:</p>"),
 ("<b data-codigo>VIRADAVESPRO</b>", "<b data-codigo>VIRADADECASA</b>"),
 ("<p>Ele tira R$ 8 do Acesso VIP, que tem todas as nossas coleções.</p>",
  "<p>Ele tira R$ 8 do Acesso VIP, que abre todas as coleções que faltam na sua área.</p>"),
 ('<li><b>Pague e entre</b>Na área de membros, com o mesmo <span class="junto">e-mail</span> da compra.</li>',
  '<li><b>Pague e entre</b>Use o mesmo <span class="junto">e-mail</span> da sua outra compra. Assim fica tudo na mesma área.</li>'),
 ("<summary>Já tenho uma coleção. Vale para mim?</summary><p>Vale. O que você já tem continua seu, e o VIP abre o resto.</p>",
  "<summary>Vou pagar de novo pelo que já tenho?</summary><p>Não. O que você já tem continua seu. O VIP abre o resto e as próximas coleções.</p>"),
]
for a, b in TROCAS:
    assert t.count(a) == 1, (t.count(a), a)
    t = t.replace(a, b)
assert 'VIRADAVESPRO' not in t and t.count('29,90') == 4, t.count('29,90')
open(os.path.join(R, 'presente', 'index.html'), 'w', encoding='utf-8', newline='').write(t)
print('gerado: presente/index.html')
