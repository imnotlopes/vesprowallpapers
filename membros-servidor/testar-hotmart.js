// Teste local (sem banco): avisos da Hotmart no formato oficial 2.0.0 -> o que a área de membros gravaria.
// Uso: node membros-servidor/testar-hotmart.js
process.env.MEMBROS_WEBHOOK_KEY = "teste"; process.env.SUPABASE_URL = "https://banco.test"; process.env.SUPABASE_SERVICE_ROLE_KEY = "x";
const chamadas = []; global.fetch = async (url, o = {}) => { chamadas.push([o.method || "GET", url.replace("https://banco.test/rest/v1/", ""), o.body ? JSON.parse(o.body) : null]); return { ok: true, status: 200, json: async () => [], text: async () => "" }; };
const rota = require("../api/membros-compra.js");
const aviso = (event, status, name, tx, valor, bump) => ({ id: "evento-" + Math.random(), creation_date: 1, event, version: "2.0.0", data: {
  product: { id: 213344, name, support_email: "support@vesprowallpapers.com" }, affiliates: [{ affiliate_code: "", name: "" }],
  buyer: { email: "Cliente@Exemplo.it", name: "Cliente" }, producer: { name: "VESPRO" },
  commissions: [{ value: 0.65, source: "MARKETPLACE" }, { value: 5.1, source: "PRODUCER" }],
  purchase: { full_price: { value: valor, currency_value: "EUR" }, price: { value: valor, currency_value: "EUR" }, offer: { code: "abc" }, order_bump: { is_order_bump: !!bump }, status, transaction: tx, payment: { type: "PAYPAL" } } } });
const casos = [
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Essential Collection", 7.9, "liberado: essencial"],
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Complete Collection", 15.9, "liberado: signature"],
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Movies Collection", 7.9, "liberado: movies"],
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Movies + Signature Collection", 15.9, "liberado: movies, signature"],
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Shadows Collection", 3.9, "liberado: shadows"],
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Sporting Collection", 3.9, "liberado: sporting"],
  ["PURCHASE_APPROVED", "APPROVED", "Shadows + Sporting + Movies Bundle", 9.9, "liberado: shadows, sporting, movies"],
  ["PURCHASE_APPROVED", "APPROVED", "Shadows + Sporting Bundle", 5.9, "liberado: shadows, sporting"],
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Complete Archive · VIP Access", 27.9, "liberado: acervo"],
  ["PURCHASE_APPROVED", "APPROVED", "VESPRO™ Collections + 200 Exclusives", 15.9, "liberado: signature, shadows, sporting, movies, exclusivas"],
  ["PURCHASE_COMPLETE", "COMPLETE", "VESPRO™ Essential Collection", 7.9, "liberado: essencial"],
  ["PURCHASE_REFUNDED", "REFUNDED", "VESPRO™ Essential Collection", 7.9, "reembolso registrado"],
  ["PURCHASE_CHARGEBACK", "CHARGEBACK", "VESPRO™ Essential Collection", 7.9, "reembolso registrado"],
  ["PURCHASE_CANCELED", "CANCELLED", "VESPRO™ Essential Collection", 7.9, "ignorado"],
  ["PURCHASE_PROTEST", "DISPUTE", "VESPRO™ Essential Collection", 7.9, "ignorado"],
  ["PURCHASE_BILLET_PRINTED", "PRINTED_BILLET", "VESPRO™ Essential Collection", 7.9, "ignorado"],
];
(async () => {
  let ruim = 0;
  for (const [ev, st, nome, valor, esperado] of casos) {
    chamadas.length = 0; let saida; const res = { status() { return this; }, json(j) { saida = j; return this; }, end() {} };
    await rota({ method: "POST", query: { hotmart: "teste" }, body: aviso(ev, st, nome, "HP123", valor) }, res);
    const g = chamadas.find((c) => /^compras/.test(c[1])), ok = saida.resultado.startsWith(esperado) && (!/^(liberado|reembolso)/.test(esperado) || (g && (g[0] === "PATCH" ? /pedido=eq\.HP123/.test(g[1]) : g[2].pedido === "HP123" && g[2].valor === valor && g[2].email === "cliente@exemplo.it" && g[2].loja === "ww")));
    if (!ok) ruim++; console.log(ok ? "ok  " : "ERRO", ev, "|", nome, "->", saida.resultado);
  }
  for (const [q, codigo] of [[{ hotmart: "errada" }, 401], [{ hotmart: "" }, 401], [{ plataforma: "hotmart", "amp;chave": "teste" }, 401], [{ plataforma: "hotmart", chave: "teste" }, 200], [{ plataforma: "wiapy", chave: "errada" }, 401], [{ plataforma: "wiapy", chave: "teste" }, 200]]) {
    let c; const res = { status(n) { c = n; return this; }, json() { return this; }, end() {} };
    await rota({ method: "POST", query: q, body: {} }, res);
    if (c !== codigo) ruim++; console.log(c === codigo ? "ok  " : "ERRO", "acesso", JSON.stringify(q), "->", c);
  }
  console.log(ruim ? ruim + " com erro" : "todos certos"); process.exit(ruim ? 1 : 0);
})();
