/* Galeria da área de membros (função da Vercel): as pinturas de UMA coleção, com o arquivo de cada uma para baixar direto.
   A página manda { email, pais, colecao } e só recebe se esse e-mail tiver a coleção: a conferência e o limite de
   tentativas são os mesmos de membros-entrar.js. Mesmas variáveis na Vercel. */
const { liberar, consultar } = require("./membros-entrar.js");
const { artesDaColecao } = require("./_drive.js");

module.exports = async (req, res) => {
  if (liberar(req, res)) return;
  try {
    const { status, erro, corpo, dados } = await consultar(req);
    if (erro) return res.status(status).json({ erro });
    const colecao = String(corpo.colecao || "");
    if (!Object.prototype.hasOwnProperty.call(dados.colecoes, colecao)) return res.status(403).json({ erro: "sem_acesso" });
    const secoes = await artesDaColecao(colecao, dados.colecoes[colecao], String(corpo.pais || "")).catch((e) => { console.error("Pasta de entrega sem resposta:", colecao, e.message); return null; });
    if (!secoes) return res.status(502).json({ erro: "pasta" });
    if (!secoes.length) console.error("Pasta de entrega VAZIA:", colecao);
    return res.status(200).json({ secoes });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "servidor" });
  }
};
