"""Marca nova da VESPRO (palavra "vespro" pintada, sem o cavalo) nas imagens deste site.

O que gera em assets/:
  - logo/vespro-nova.webp          a logo do topo e do rodapé das páginas
  - logo/*.png e /favicon.ico      ícones da aba e do celular (letra "v"), copiados do site da marca
  - sporting/, acervo/             artes de prévia com a marca d'água nova
  - comunidade/cliente-notebook-56 foto de cliente com a marca d'água nova
  - acervo/*capa-720.webp          capas dos upsells com a logo nova
  - membros/guia-wallpaper-vespro.pdf   guia de bônus com a logo nova

Fontes (ficam só no computador, fora do git): pasta "oil wallpaper" e o site da marca em vespro-brand-reforma.
Uso: python membros-servidor/gerar-marca.py ["caminho da pasta landing Impasto que tem a oil wallpaper"]
Depois de gerar, trocar o ?v= das imagens nas páginas: o site guarda tudo de assets/ por 1 ano no navegador.
"""
import base64, io, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor
import cv2
import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTES = sys.argv[1] if len(sys.argv) > 1 else RAIZ
OIL = os.path.join(FONTES, "oil wallpaper")
SITE_MARCA = os.path.join(os.path.dirname(FONTES), "vespro-brand-reforma", "public")
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
sys.path.insert(0, os.path.join(OIL, "_marca-dagua"))
from marca_nova import marca

LOGO = Image.open(os.path.join(OIL, "logos-novas", "escolhida", "vespro-transparente.png")).convert("RGBA")
LOGO = LOGO.crop(LOGO.getchannel("A").point(lambda v: 255 * (v > 8)).getbbox())
asset = lambda *p: os.path.join(RAIZ, "assets", *p)
webp = lambda im, rel, q=84: im.save(asset(*rel.split("/")), "WEBP", quality=q, method=6)


def cobrir(im, w, h):
    s = max(w / im.width, h / im.height)
    im = im.resize((max(w, round(im.width * s)), max(h, round(im.height * s))), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def logo(largura):
    return LOGO.resize((largura, round(largura * LOGO.height / LOGO.width)), Image.LANCZOS)


def logo_e_icones():
    webp(logo(480), "logo/vespro-nova.webp", 88)
    for n in ("favicon-32.png", "apple-touch-icon.png", "icon-512.png"):
        shutil.copyfile(os.path.join(SITE_MARCA, "img", "brand", n), asset("logo", n))
    shutil.copyfile(os.path.join(SITE_MARCA, "favicon.ico"), os.path.join(RAIZ, "favicon.ico"))


SPORTING = {  # os recortes são os mesmos de antes: o miolo da arte, 939 de 1672 px
    "01": "001-f1-classico-chuva-spray", "02": "002-piloto-em-pe-sobre-carro-por-do-sol", "03": "003-comemoracao-pista-fotografos",
    "04": "004-f1-vermelho-burnout-pista", "05": "005-pelotao-circuito-de-rua", "06": "006-muro-boxes-bandeira-quadriculada",
    "07": "008-retrato-piloto-capacete-vermelho", "08": "009-piloto-capacete-branco-comemorando", "09": "014-cavalo-corrida-joquei"}


def sporting(item):
    n, orig = item
    im = Image.open(os.path.join(OIL, "desktop", orig + ".png")).convert("RGB")
    w = round(im.width * .5625); h = round(w * 9 / 16); x, y = (im.width - w) // 2, (im.height - h) // 2
    webp(marca(im.crop((x, y, x + w, y + h)).resize((400, 225), Image.LANCZOS)), f"sporting/{n}.webp")


def acervo(n):
    im = Image.open(os.path.join(OIL, "capas", "artes", n + ".webp")).convert("RGB")
    for t in (400, 800):
        rel = f"acervo/{n}-{t}.webp"
        webp(marca(cobrir(im, *Image.open(asset(*rel.split("/"))).size)), rel)


def foto_cliente():
    """A original está deitada (celular em pé): gira e recorta igual à foto que já está no site."""
    rel = "comunidade/cliente-notebook-56.webp"
    velha = Image.open(asset(*rel.split("/"))).convert("RGB")
    im = Image.open(os.path.join(OIL, "comunidade-originais", "IMG_20261009_201230_038.jpg")).convert("RGB").rotate(90, expand=True)
    a, b = (cv2.cvtColor(np.asarray(i), cv2.COLOR_RGB2GRAY) for i in (im, velha))
    s = cv2.SIFT_create(4000); (ka, da), (kb, db) = s.detectAndCompute(a, None), s.detectAndCompute(b, None)
    bons = [m for m, n in cv2.BFMatcher().knnMatch(db, da, k=2) if m.distance < .7 * n.distance]
    M, ok = cv2.estimateAffinePartial2D(np.float32([ka[m.trainIdx].pt for m in bons]), np.float32([kb[m.queryIdx].pt for m in bons]))
    print(f"foto do cliente: {int(ok.sum())} pontos em comum de {len(bons)}, escala {np.hypot(*M[0, :2]):.3f}")
    limpa = Image.fromarray(cv2.warpAffine(np.asarray(im), M, velha.size, flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE))
    webp(marca(limpa), rel, 86)


def capa(origem, saida, caixa, meio_y, largura=250):
    """Cobre o cavalo com a tinta vizinha da própria capa e põe a logo nova no lugar."""
    im = np.asarray(Image.open(os.path.join(OIL, "capas", origem)).convert("RGB"))[:, :, ::-1].copy()
    x0, y0, x1, y1 = caixa; w, h = x1 - x0, y1 - y0
    vizinha = im[y0:y1, x0 - w - 10:x0 - 10]                  # mesmo tamanho, logo à esquerda
    im = cv2.seamlessClone(vizinha, im, np.full((h, w), 255, np.uint8), (x0 + w // 2, y0 + h // 2), cv2.NORMAL_CLONE)
    im = Image.fromarray(im[:, :, ::-1]); m = logo(largura)
    im.paste(m, ((im.width - m.width) // 2, meio_y - m.height // 2), m)
    webp(im.resize((720, 720), Image.LANCZOS), saida, 86)


def guia():
    html = open(os.path.join(OIL, "entregaveis", "guia-wallpaper-automatico-vespro.html"), encoding="utf-8").read()
    b = io.BytesIO(); logo(700).save(b, "PNG", optimize=True)
    nova = '<img class="logo" src="data:image/png;base64,' + base64.b64encode(b.getvalue()).decode() + '"'
    html, n = re.subn(r'<img class="logo" src="data:image/png;base64,[^"]+"', lambda _: nova, html)
    assert n == 1, "logo do guia não encontrada"
    html = html.replace(".logo{height:17mm;", ".logo{height:13mm;")
    with tempfile.TemporaryDirectory() as d:
        f = os.path.join(d, "guia.html"); open(f, "w", encoding="utf-8").write(html)
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--user-data-dir=" + os.path.join(d, "p"),
                        "--virtual-time-budget=4000", "--print-to-pdf=" + asset("membros", "guia-wallpaper-vespro.pdf"), "file:///" + f.replace("\\", "/")],
                       check=True, capture_output=True, timeout=90)


if __name__ == "__main__":
    logo_e_icones()
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(sporting, SPORTING.items())); list(ex.map(acervo, ["polo-nuvem", "relogio-9-5", "no-risk-no-story"]))
    foto_cliente()
    capa("acervo-completo-1080x1080.jpg", "acervo/capa-720.webp", (450, 34, 630, 186), 112)
    capa("_gerador-filmes/membros/colecoes-sq.png", "acervo/colecoes-capa-720.webp", (450, 40, 630, 184), 112)
    guia()
    print("pronto")
