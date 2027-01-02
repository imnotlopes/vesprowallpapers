/* Lista as pinturas das pastas de entrega (Drive, "qualquer pessoa com o link") sem chave de API:
   lê a versão simples da pasta (embeddedfolderview), do mesmo jeito que o site da marca.
   Arte nova na pasta aparece sozinha na área. Os links vêm do banco; nenhum fica neste arquivo. */
const { NOMES, FILMES } = require("./_nomes.js");
const { NOMES_PT, FILMES_PT } = require("./_nomes-pt.js");

const TTL = 10 * 60 * 1000;
const cache = new Map();
const TELAS = ["desktop", "celular", "ipad", "ultrawide"];

const idDaPasta = (link) => {
  const m = String(link || "").match(/folders\/([\w-]{20,})|[?&]id=([\w-]{20,})/);
  return m ? m[1] || m[2] : null;
};
const desfaz = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&quot;/g, '"').replace(/&#39;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

// Conteúdo de uma pasta: [{ id, nome, pasta, imagem }]. Guarda 10 minutos na memória da função.
async function listar(id) {
  const c = cache.get(id);
  if (c && Date.now() - c.em < TTL) return c.itens;
  const ler = async () => {
    const r = await fetch("https://drive.google.com/embeddedfolderview?id=" + id, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error("Drive " + r.status);
    return r.text();
  };
  const html = await ler().catch(ler); // uma segunda tentativa se o Google falhar
  const itens = html.split('id="entry-').slice(1).map((p) => {
    const nome = desfaz((p.match(/flip-entry-title">([^<]*)</) || [])[1] || "").trim();
    return {
      id: (p.match(/^[\w-]+/) || [""])[0], nome,
      pasta: /href="[^"]*\/folders\//.test(p),
      imagem: /type\/image\//.test(p) || /\.(png|jpe?g|webp)$/i.test(nome) // tem arte sem .png no nome
    };
  }).filter((i) => i.id);
  cache.set(id, { em: Date.now(), itens });
  return itens;
}

// Nome limpo do arquivo: sem "Cópia de", sem extensão, sem acento ("015-xadrez-reflexo-na-agua")
const chave = (nome) => nome.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\.(png|jpe?g|webp)$/, "").replace(/^((copia de|copy of)\s+)+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function telaDaPasta(nome) {
  const n = chave(nome);
  if (/celular|phone|mobile|vertical/.test(n)) return "celular";
  if (/ipad|tablet/.test(n)) return "ipad";
  if (/ultra/.test(n)) return "ultrawide";
  if (/desktop|computador|notebook/.test(n)) return "desktop";
  return "";
}

// Título pelo nome do arquivo: n em inglês, pt em português (área do Brasil); sem título, a página mostra o número da arte
function titulo(k) {
  const f = k.match(/^impasto-(.+)-(\d+)$/);
  if (f && FILMES[f[1]]) return { n: FILMES[f[1]], pt: FILMES_PT[f[1]], filme: true };
  let b = k.replace(/^(cel-)?(?!911-)\d{2,3}-/, ""), antes, fim = "", fimPt = "";
  do {
    antes = b;
    b = b.replace(/-(noir|dourada)$/, (_, v) => { fim = v === "noir" ? " Noir" : " in Gold"; fimPt = v === "noir" ? " Noir" : " em dourado"; return ""; })
      .replace(/-(ipad|ultrawide|ultra|celular|phone|mobile|desktop|pc|png|jpe?g|webp|2k|4k|hd|lock|lockscreen|\d{6,})$/, "");
  } while (b !== antes);
  return NOMES[b] ? { n: NOMES[b] + fim, pt: (NOMES_PT[b] || NOMES[b]) + fimPt } : {};
}

async function juntarPasta(id, tela, prof, saida) {
  const itens = await listar(id);
  for (const i of itens) if (!i.pasta && i.imagem) saida[tela].push({ id: i.id, k: chave(i.nome) });
  if (prof < 2) await Promise.all(itens.filter((i) => i.pasta).map((p) => juntarPasta(p.id, telaDaPasta(p.nome) || tela, prof + 1, saida)));
}

// As pinturas mais pedidas abrem a galeria; as outras vêm depois, na ordem de sempre
const PRIMEIRO = ["No Risk, No Story", "Money Talks", "Gladiator and Child in the Valley", "Panther by the Fountain", "Golf by the Alpine Lake", "Standing Among Lions",
  "Hercules and the Lion", "Red Seaplane over the Ocean", "Polo Players on Deep Blue", "Portofino Harbour", "Villa Tennis Court on the Riviera", "Boats on a Blue Sea"];
const vez = (a) => (PRIMEIRO.indexOf(a.n) + 1) || PRIMEIRO.length + 1;

/* Artes de uma coleção, separadas por tela: [{ tela, artes: [{ id, n, c }] }]  (n = título, c = número da cena nos filmes).
   Se alguma pasta não responder, dá erro: a página mostra os botões das pastas, e ninguém vê a coleção pela metade. */
async function artesDaColecao(colecao, links, pais) {
  links = links || {};
  const saida = { desktop: [], celular: [], ipad: [], ultrawide: [] };
  if (colecao === "exclusivas") {
    // o link é o da pasta do Acervo inteiro: aqui entram só as exclusivas
    const raiz = idDaPasta(links.pasta), sub = raiz && (await listar(raiz)).find((i) => i.pasta && /expans|exclusiv/.test(chave(i.nome)));
    if (raiz) await juntarPasta(sub ? sub.id : raiz, "desktop", 0, saida);
  } else {
    const usar = idDaPasta(links.todos) ? { desktop: links.todos } : { desktop: links.desktop || links.pasta, celular: links.celular };
    await Promise.all(Object.keys(usar).map((tela) => { const id = idDaPasta(usar[tela]); return id && juntarPasta(id, tela, 0, saida); }));
  }
  return TELAS.map((tela) => {
    const vistos = new Set(), cenas = {};
    const artes = saida[tela].filter((a) => !vistos.has(a.k) && vistos.add(a.k)).sort((a, b) => (a.k < b.k ? -1 : 1)).map((a) => ({ id: a.id, ...titulo(a.k) }));
    for (const a of artes) if (a.filme) cenas[a.n] = (cenas[a.n] || 0) + 1;
    const conta = {};
    for (const a of artes) {
      const x = a.n && (conta[a.n] = (conta[a.n] || 0) + 1);
      if (a.filme) { if (cenas[a.n] > 1) a.c = x; } else if (x > 1) { a.n += " " + "I".repeat(x); if (a.pt) a.pt += " " + "I".repeat(x); } // outra pintura da mesma cena
      delete a.filme;
    }
    // ordena pelo nome em inglês (PRIMEIRO) e só depois troca para o português
    artes.sort((a, b) => vez(a) - vez(b));
    for (const a of artes) { if (pais === "br" && a.pt) a.n = a.pt; delete a.pt; }
    return { tela, artes };
  }).filter((s) => s.artes.length);
}

module.exports = { artesDaColecao };
