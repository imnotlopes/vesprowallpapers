/* Servidor só para testar a área de membros no computador, com as funções de verdade (membros-entrar e membros-artes)
   e as pastas de entrega de verdade (links de 02-links.sql), mas com um banco de mentira: nada vai para o Supabase.
   Usar: node membros-servidor/testar-area.js  e abrir http://localhost:5250/members/ (mundo) ou /membros/ (Brasil)
   O e-mail escolhe o perfil pelo começo: vip@..., completa@..., essencial@..., movies@..., bumps@... (Signature + Shadows +
   Sporting), tudo@... (todas, sem VIP), falha@... (pasta que não responde). Qualquer outro = "não encontrado".
   ?pais=NG muda o checkout, como no site. */
const http = require("http"), fs = require("fs"), path = require("path");
const PORTA = Number(process.env.PORT) || 5250, RAIZ = path.resolve(__dirname, "..");
process.env.SUPABASE_URL = "http://127.0.0.1:" + PORTA + "/banco";
process.env.SUPABASE_SERVICE_ROLE_KEY = "teste";
const FUNCOES = { "/api/membros-entrar": require("../api/membros-entrar.js"), "/api/membros-artes": require("../api/membros-artes.js") };
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon", ".woff2": "font/woff2", ".pdf": "application/pdf", ".svg": "image/svg+xml" };

// 02-links.sql não vai para o git: numa cópia do projeto (.claude/worktrees/...), usa o da pasta principal
const sqlEm = [__dirname, path.resolve(RAIZ, "../../../membros-servidor")].map((p) => path.join(p, "02-links.sql")).find((p) => fs.existsSync(p));
const LINKS = {};
for (const [, js, id] of fs.readFileSync(sqlEm, "utf8").matchAll(/update public\.colecoes set links = '(\{[\s\S]*?\})' where id = '(\w+)'/g)) LINKS[id] = JSON.parse(js);
const PERFIS = {
  vip: ["signature", "essencial", "shadows", "sporting", "exclusivas", "movies"], tudo: ["signature", "shadows", "sporting", "exclusivas", "movies"],
  completa: ["signature"], essencial: ["essencial"], movies: ["movies"], bumps: ["signature", "shadows", "sporting"], falha: ["signature"]
};
let falhas = [];
function banco(caminho, corpo) {
  if (caminho.startsWith("/rpc/area_por_email")) {
    const perfil = corpo.p_loja === "za" ? null : PERFIS[corpo.p_email.split("@")[0]], cols = {};
    for (const id of perfil || []) cols[id] = corpo.p_email.startsWith("falha@") ? { ...LINKS[id], todos: "https://drive.google.com/drive/folders/1pastaquenaoexiste000000000" } : LINKS[id];
    return { acervo: corpo.p_email.startsWith("vip@"), loja: corpo.p_loja, pago: perfil ? 14.9 : 0, colecoes: cols };
  }
  if (caminho.startsWith("/acessos?")) return falhas;
  if (corpo && corpo.encontrado === false) falhas.push({ id: falhas.length });
  return [];
}

http.createServer((req, res) => {
  const u = new URL(req.url, "http://localhost"), funcao = FUNCOES[u.pathname];
  const json = (s, o) => { res.writeHead(s, { "Content-Type": "application/json" }); res.end(JSON.stringify(o)); };
  if (u.pathname === "/zerar") { falhas = []; return json(200, {}); }
  if (funcao || u.pathname.startsWith("/banco/")) {
    let b = ""; req.on("data", (d) => (b += d));
    req.on("end", async () => {
      if (!funcao) return json(200, banco(req.url.replace("/banco/rest/v1", ""), b ? JSON.parse(b) : null));
      req.body = b; const t = Date.now();
      res.status = (s) => { res.statusCode = s; return res; };
      res.json = (o) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(o)); console.log(u.pathname, res.statusCode, (Date.now() - t) + "ms"); };
      await funcao(req, res);
    });
    return;
  }
  let f = path.normalize(path.join(RAIZ, decodeURIComponent(u.pathname)));
  if (f !== RAIZ && !f.startsWith(RAIZ + path.sep)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end("404"); }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(d);
  });
}).listen(PORTA, "127.0.0.1", () => console.log("Área em http://localhost:" + PORTA + "/members/"));
