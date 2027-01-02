/* Área de membros VESPRO: lógica da página.
   Textos em textos.js, coleções/ofertas/preços em config.js. */
(function () {
  "use strict";
  var C = window.MEMBROS, T = window.TEXTOS, A = "/assets/";
  var qs = new URLSearchParams(location.search);
  var DEMO = !!C.modoDemo || qs.get("demo") === "1";
  var CHAVE_EMAIL = "vespro_email_" + C.pais; // e-mail lembrado neste aparelho
  var LOCAL = /^(localhost|127\.|\[::1\])/.test(location.hostname);
  var app = document.getElementById("app");
  var UA = navigator.userAgent || "";
  var APARELHO = /iPhone|iPod/.test(UA) ? "ios" : /Android/.test(UA) ? "android" : /Macintosh|Mac OS/.test(UA) ? "mac" : "pc";
  var CELULAR = APARELHO === "ios" || APARELHO === "android";
  // galeria com download por pintura: só nas áreas que têm "apiArtes" no config (hoje, a worldwide)
  var GALERIA = C.apiArtes || "";
  var FONE = /iPhone|iPod|Android.*Mobile/.test(UA), IPAD = /iPad/.test(UA) || (/Macintosh/.test(UA) && navigator.maxTouchPoints > 1);
  var PASSO = IPAD ? 0 : { ios: 0, android: 1, pc: 2, mac: 3 }[APARELHO];

  /* ---------- utilidades ---------- */
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravar(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fill(s, v) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); }
  function semHtml(s) { return String(s).replace(/<[^>]+>/g, ""); }

  var st = {
    lang: detectarIdioma(),
    email: "", erro: "", ocupado: false,
    dados: null,
    perfil: ler("vespro_demo_perfil") || "completa",
    galerias: {}, tela: {}, aberta: null
  };
  function L() { return T[st.lang] || T.pt; }
  function t(k, v) { var x = L()[k]; if (x == null) x = T.pt[k]; return v ? fill(x, v) : x; }

  // idiomas que esta área oferece (config "idiomas"); com um só, não aparece a troca no topo
  function idiomas() { return (C.idiomas || Object.keys(T)).filter(function (l) { return T[l]; }); }
  function detectarIdioma() {
    var ok = idiomas();
    var q = (qs.get("lang") || "").slice(0, 2).toLowerCase();
    if (ok.indexOf(q) >= 0) return q;
    var s = ler("vespro_lang"); if (s && ok.indexOf(s) >= 0) return s;
    // primeira visita: a língua do navegador, se a área tiver (alemão no Chrome alemão, e assim por diante)
    var nav = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < nav.length; i++) { var n = String(nav[i]).slice(0, 2).toLowerCase(); if (ok.indexOf(n) >= 0) return n; }
    return ok.indexOf(C.idiomaPadrao) >= 0 ? C.idiomaPadrao : (ok[0] || "pt"); // cada país abre no seu idioma
  }
  function trocarIdioma(l) {
    if (idiomas().indexOf(l) < 0) return;
    st.lang = l; gravar("vespro_lang", l);
    render();
  }

  /* ---------- checkout por país (área worldwide) ----------
     Sem "gateways" no config (Brasil): usa C.loja.
     Com "gateways": escolhe pelo país de quem está vendo. A função de entrada devolve o país
     pelo IP (pais_visitante). Para testar: ?pais=ZA (força o país) ou ?gw=lojou (força o checkout). */
  var PAIS_Q = (qs.get("pais") || "").slice(0, 2).toUpperCase();
  function paisVisitante() { return PAIS_Q || st.paisVisitante || ""; }
  function gateway() {
    var G = C.gateways; if (!G) return null;
    var q = qs.get("gw"); if (q && G[q]) return q;
    var p = paisVisitante();
    for (var k in G) if (G[k].ativo !== false && p && (G[k].paises || []).indexOf(p) >= 0) return k;
    return C.gatewayPadrao;
  }
  // a Lojou cobra na moeda local do país; a área mostra o preço em rand (África do Sul)
  function notaMoedaLocal() {
    var g = gateway(), p = paisVisitante();
    return !!(g && C.gateways[g].paisDaMoeda && p && p !== C.gateways[g].paisDaMoeda);
  }

  /* ---------- dinheiro ---------- */
  function loja() { var g = gateway(); return g ? C.gateways[g].loja : C.loja; }
  function num(s, lj) { if (s === "" || s == null) return NaN; s = String(s); lj = lj || loja(); return lj.decimal === "," ? parseFloat(s.replace(/\./g, "").replace(",", ".")) : parseFloat(s); }
  function fmt(n, lj) {
    lj = lj || loja();
    var v = Math.round(n) === n && lj.moeda === "R" ? String(n) : n.toFixed(2);
    if (lj.decimal === "," || L().decimal === ",") v = v.replace(".", ","); // vírgula onde a língua escreve assim
    return lj.moeda === "R" ? "R" + v : lj.moeda + " " + v;
  }

  /* ---------- posse das coleções ---------- */
  function tem(id) { var d = st.dados; if (!d) return false; return d.acervo || Object.prototype.hasOwnProperty.call(d.colecoes, id); }
  function visivelComoMinha(id) { var c = C.colecoes[id]; return tem(id) && !(c.dentroDe && tem(c.dentroDe)); }
  function ids(universo) {
    return Object.keys(C.colecoes).filter(function (id) { return C.colecoes[id].universo === universo; })
      .sort(function (a, b) { return C.colecoes[a].ordem - C.colecoes[b].ordem; });
  }
  function progresso() {
    var slots = [["signature", "essencial"], ["shadows"], ["sporting"], ["exclusivas"], ["movies"]];
    var n = slots.filter(function (s) { return s.some(tem); }).length;
    return { n: n, t: slots.length };
  }

  /* ---------- estratégia de upsell ----------
     1 oferta principal por área, escolhida pelo que a pessoa já tem (escada de valor).
     Depois dela, o Acervo Completo com o que a pessoa já pagou virando desconto. */
  function ofertaPrincipal(u) {
    if (st.dados.acervo) return null;
    if (u === "wallpapers") {
      if (tem("essencial") && !tem("signature")) return "upgrade_signature";
      var sh = tem("shadows"), sp = tem("sporting");
      if (!sh && !sp) return "shadows_sporting";
      if (!sh) return "shadows";
      if (!sp) return "sporting";
      return "acervo";
    }
    if (!tem("movies")) return "movies";
    if (!tem("signature") && !tem("essencial")) return "signature";
    return "acervo";
  }
  function ofertaDaColecao(id) {
    if (id === "signature") return tem("essencial") ? "upgrade_signature" : "signature";
    if (id === "exclusivas") return "acervo";
    return id; // shadows, sporting, movies
  }
  function precoOferta(of) {
    var o = (loja().ofertas || {})[of]; if (!o) return null;
    if (of === "acervo" && !o.preco) { // modo crédito: cheio menos o que já pagou
      var cheio = num(o.cheio), minimo = num(o.minimo), pago = st.dados.pago || 0;
      if (isNaN(cheio)) return null;
      var falta = cheio - pago;
      if (loja().final7) falta = Math.floor((falta - 7) / 10) * 10 + 7; // África do Sul: preço sempre terminando em 7
      falta = Math.max(falta, isNaN(minimo) ? 0 : minimo);
      return { por: falta, de: falta < cheio ? cheio : null, pago: pago > 0 && falta < cheio ? pago : 0 };
    }
    var p = num(o.preco); if (isNaN(p)) return null;
    var de = num(o.de);
    return { por: p, de: !isNaN(de) && de > p ? de : null };
  }
  function nomeOferta(of) {
    return { upgrade_signature: "Signature Collection (upgrade)", shadows_sporting: "Shadows + Sporting", shadows: "Shadows Collection", sporting: "Sporting Collection", movies: "VESPRO Movies", signature: "Signature Collection", acervo: semHtml(t("acervo_nome")) }[of] || of;
  }
  function linkOferta(of) {
    var o = (loja().ofertas || {})[of];
    if (o && /^https:\/\//.test(o.link || "")) return o.link;
    var msg = t("whats_msg", { oferta: nomeOferta(of) });
    if (C.suporte.whatsapp) return "https://wa.me/" + C.suporte.whatsapp + "?text=" + encodeURIComponent(msg);
    return "mailto:" + C.suporte.email + "?subject=" + encodeURIComponent("VESPRO") + "&body=" + encodeURIComponent(msg);
  }
  // suporte: WhatsApp onde houver número (Brasil); sem número (worldwide), e-mail e Instagram
  function linkAjuda() {
    return C.suporte.whatsapp ? "https://wa.me/" + C.suporte.whatsapp : "mailto:" + C.suporte.email;
  }
  function ajudaHtml() {
    if (C.suporte.whatsapp) return '<a href="https://wa.me/' + C.suporte.whatsapp + '" target="_blank" rel="noopener">' + esc(t("whats")) + "</a>";
    return '<a href="mailto:' + esc(C.suporte.email) + '">' + esc(t("email_suporte")) + "</a>";
  }
  function instaHtml() {
    var ig = C.suporte.instagram;
    return ig ? '<a href="https://www.instagram.com/' + esc(ig) + '/" target="_blank" rel="noopener">' + esc(t("insta")) + " @" + esc(ig) + "</a>" : "";
  }
  function somaQueFalta() {
    var lj = loja(), s = 0, ok = false;
    ["shadows", "sporting", "movies"].forEach(function (id) {
      if (!tem(id)) { var p = precoOferta(id); if (p) { s += p.de || p.por; ok = true; } }
    });
    if (!tem("signature")) { var p = precoOferta(tem("essencial") ? "upgrade_signature" : "signature"); if (p) { s += p.de || p.por; ok = true; } }
    return ok ? s : 0;
  }

  /* ---------- rotas ---------- */
  function rota() {
    var h = location.hash.replace(/^#\/?/, "");
    var m = h.match(/^c\/([a-z_]+)/);
    if (m && m[1] === "essencial" && st.dados && !tem("essencial")) m[1] = "signature"; // as artes do Essential fazem parte do Signature
    if (m && C.colecoes[m[1]]) return { u: C.colecoes[m[1]].universo, col: m[1] };
    if (h === "movies") return { u: "movies" };
    return { u: "wallpapers" };
  }

  /* ---------- pedaços de HTML ---------- */
  var ICONES = {
    cadeado: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    desktop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>',
    celular: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    todos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="13" height="10" rx="2"/><rect x="17" y="8" width="5" height="11" rx="1"/><path d="M5 19h7"/></svg>',
    grade: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    filme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/></svg>',
    ajuda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-4-7.5L21 3l-1 4.5A9 9 0 0 1 21 12z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.4M12 17h.01"/></svg>',
    guia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 11v6m-2.5-2.5L12 17l2.5-2.5"/></svg>',
    seta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>',
    ipad: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2"/><path d="M11 18h2"/></svg>',
    ultrawide: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="22" height="10" rx="2"/><path d="M8 20h8"/></svg>',
    baixar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11m-4.5-4.5L12 15l4.5-4.5M5 20h14"/></svg>',
    anterior: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
    proxima: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    fechar: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    pasta: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 11v5m-2.5-2.5L12 16l2.5-2.5"/></svg>'
  };
  function idiomasHtml() {
    if (idiomas().length < 2) return "";
    // muitas línguas não cabem em botões no celular: vira uma lista, com o nome de cada língua por extenso
    if (idiomas().length > 3) {
      return '<label class="idiomas lista"><span aria-hidden="true">' + esc(L().curto) + '</span><select data-acao="idioma" aria-label="' + esc(t("idioma")) + '">' +
        idiomas().map(function (l) { return '<option value="' + l + '" lang="' + l + '"' + (l === st.lang ? " selected" : "") + ">" + esc(T[l].nome) + "</option>"; }).join("") + "</select></label>";
    }
    return '<div class="idiomas" role="group" aria-label="' + esc(t("idioma")) + '">' +
      idiomas().map(function (l) {
        return '<button type="button" data-lang="' + l + '" aria-pressed="' + (l === st.lang) + '" title="' + esc(T[l].nome) + '">' + T[l].curto + "</button>";
      }).join("") + "</div>";
  }
  function img(src, alt, extra) { return '<img src="' + A + src + '" alt="' + esc(alt || "") + '" loading="lazy" decoding="async"' + (extra || "") + ">"; }

  function cardColecao(id) {
    var c = C.colecoes[id], meu = tem(id);
    var qtd = c.qtd ? '<span class="meta">' + esc(t("wallpapers", { q: c.qtd })) + "</span>" : "";
    var desc = (L().cols || {})[id] || "";
    if (meu) {
      return '<a class="col" href="#/c/' + id + '">' +
        '<div class="img">' + img(c.capa, c.nome) + '<span class="tag ' + (st.dados.acervo ? "vip" : "ok") + '">✓ VESPRO</span></div>' +
        '<div class="corpo"><h3>' + esc(c.nome) + "</h3><p>" + esc(desc) + "</p>" + qtd +
        '<div class="acao"><span class="btn-sec">' + esc(t("abrir")) + " →</span></div></div>" +
        '<span class="chev" aria-hidden="true">' + ICONES.seta + "</span></a>";
    }
    var of = ofertaDaColecao(id), p = precoOferta(of), acao;
    if (c.so === "acervo") {
      acao = '<a class="btn-sec" href="#acervo" data-acao="ir-acervo">' + esc(t("ver_acervo")) + "</a>";
    } else {
      acao = '<a class="btn" href="' + esc(linkOferta(of)) + '" target="_blank" rel="noopener" data-oferta="' + of + '">' + ICONES.cadeado + " " +
        (p ? '<span class="lbl-longo">' + esc(t("desbloquear", { preco: fmt(p.por) })) + '</span><span class="lbl-curto">' + esc(t("desbloquear_curto")) + "</span>"
           : esc(L().ofertas[of].btn)) + "</a>";
    }
    var preco = p && c.so !== "acervo" ? '<div class="preco-linha">' + (p.de ? "<s>" + fmt(p.de) + "</s>" : "") + "<b>" + fmt(p.por) + "</b></div>" : "";
    return '<div class="col trancada">' +
      '<a class="img" href="#/c/' + id + '" aria-label="' + esc(c.nome) + '">' + img(c.capa, "") + '<span class="tag">' + esc(c.so === "acervo" ? t("so_acervo") : t("bloqueada")) + '</span><span class="cadeado"><span>' + ICONES.cadeado + "</span></span></a>" +
      '<div class="corpo"><h3>' + esc(c.nome) + "</h3><p>" + esc(desc) + "</p>" + qtd + preco + '<div class="acao">' + acao + "</div></div></div>";
  }

  function imagemOferta(of) {
    var cs = C.colecoes;
    var mos = function (lista) { return '<div class="mosaico">' + lista.map(function (s) { return img(s, ""); }).join("") + "</div>"; };
    switch (of) {
      case "upgrade_signature": return mos(cs.signature.artes.slice(4, 7));
      case "shadows_sporting": return mos([cs.shadows.artes[0], cs.sporting.artes[0], cs.shadows.artes[1]]);
      case "acervo": return mos(cs.exclusivas.artes.slice(0, 3));
      case "signature": return img(cs.signature.capa, "");
      default: return img(cs[of].capa, "");
    }
  }

  function cardOferta(of, opts) {
    opts = opts || {};
    var tx = L().ofertas[of], p = precoOferta(of), extra = "";
    if (of === "acervo") {
      if (p && p.pago > 0) extra += '<p class="credito">' + t("credito", { pago: fmt(p.pago), falta: fmt(p.por) }) + "</p>";
      if (p && !p.pago && ((loja().ofertas || {}).acervo || {}).preco) extra += '<p class="exclusivo">✦ ' + esc(t("exclusivo_membros")) + "</p>";
      var soma = somaQueFalta();
      if (p && soma > p.por) extra += '<p class="sec-sub">' + esc(t("economia", { soma: fmt(soma) })) + "</p>";
      var ref = loja().precoColecaoSite;
      if (ref) extra += '<p class="ancora">' + t("ancora", { preco: fmt(num(ref)) }) + "</p>";
    }
    var preco = p ? '<div class="o-preco">' + (p.de ? "<s>" + fmt(p.de) + "</s>" : "") + "<b>" + fmt(p.por) + '</b></div><p class="unico">' + esc(t("unico")) + "</p>" +
      (notaMoedaLocal() ? '<p class="unico">' + esc(t("moeda_local")) + "</p>" : "") : "";
    return '<section class="oferta"' + (of === "acervo" ? ' id="acervo"' : "") + ">" +
      '<div class="o-img">' + imagemOferta(of) + "</div>" +
      '<div class="o-corpo"><span class="selo">' + esc(opts.selo || t("prox_selo")) + "</span>" +
      "<h3>" + tx.t + "</h3><p>" + esc(tx.d) + "</p>" + extra + preco +
      '<a class="btn" href="' + esc(linkOferta(of)) + '" target="_blank" rel="noopener" data-oferta="' + of + '">' + esc(tx.btn) + "</a>" +
      '<p class="garantia">' + esc(t("garantia")) + "</p></div></section>";
  }

  function vipHtml() {
    return '<div class="vip"><span class="estrela" aria-hidden="true">✦</span><div><b>' + esc(t("vip_titulo")) + "</b><span>" + esc(t("vip_texto")) + "</span></div></div>";
  }
  // próxima coleção com contador regressivo (config proxima.quando = data e hora de chegada, ISO com fuso)
  var LOCALE = { pt: "pt-BR", en: "en-GB", es: "es-ES", de: "de-DE", fr: "fr-FR", it: "it-IT" };
  function contadorHtml(ate) {
    var s = Math.max(0, Math.floor((ate - Date.now()) / 1000));
    if (!s) return "<em>" + esc(t("proxima_chegou")) + "</em>";
    var u = t("contador_un"), v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    return v.map(function (n, i) { return "<i><b>" + (n < 10 ? "0" : "") + n + "</b>" + esc(u[i]) + "</i>"; }).join("");
  }
  function proximaHtml() {
    var p = C.proxima; if (!p || !p.ativa) return "";
    var ate = p.quando ? Date.parse(p.quando) : NaN, tem_ = !isNaN(ate);
    if (tem_ && Date.now() > ate + 86400000) return ""; // um dia depois da chegada o aviso some sozinho
    var quando = tem_ ? new Date(ate).toLocaleDateString(LOCALE[st.lang] || "pt-BR", { day: st.lang === "pt" ? "2-digit" : "numeric", month: "long", timeZone: "America/Sao_Paulo" }) : p.data;
    return '<div class="ponte proxima">' + (p.capa ? img(p.capa, "") : '<span class="prox-ico" aria-hidden="true">✦</span>') +
      "<div><b>" + esc(t("proxima_selo")) + ": " + esc(p.nome || t("proxima_nome")) + (quando ? " · " + esc(quando) : "") + "</b>" +
      (tem_ ? '<span class="contador" data-ate="' + ate + '">' + contadorHtml(ate) + "</span>" : "") +
      "<span>" + esc(st.dados.acervo ? t("proxima_vip") : t("proxima_nao_vip")) + "</span></div></div>";
  }
  setInterval(function () {
    var l = document.querySelectorAll(".contador[data-ate]");
    for (var i = 0; i < l.length; i++) l[i].innerHTML = contadorHtml(+l[i].getAttribute("data-ate"));
  }, 1000);
  // quem já tem a Movies: atalho na aba Wallpapers (a Movies fica numa aba separada e tem cliente que não acha)
  function ponteMoviesTem() {
    var c = C.colecoes.movies;
    return '<a class="ponte tem" href="#/movies">' + img(c.capa, "") +
      "<div><b>" + semHtml(t("movies_tem_t")) + "</b><span>" + esc(t("movies_tem_d")) + "</span></div></a>";
  }
  function ponte(paraMovies) {
    var c = paraMovies ? C.colecoes.movies : C.colecoes.signature;
    var of = paraMovies ? "movies" : "signature", tx = L().ofertas[of];
    return '<a class="ponte" href="' + (paraMovies ? "#/movies" : "#/") + '">' + img(c.capa, "") +
      "<div><b>" + semHtml(tx.t) + "</b><span>" + esc(tx.d) + "</span></div></a>";
  }

  /* ---------- painel em duas colunas (computador, 1024 px ou mais) ---------- */
  var MQ_LARGO = window.matchMedia ? window.matchMedia("(min-width:1024px)") : null;
  function largo() { return !!(MQ_LARGO && MQ_LARGO.matches); }
  function painel(principal, lateral) {
    if (!lateral) return principal;
    return '<div class="painel"><div class="principal">' + principal + '</div><aside class="lateral">' + lateral + "</aside></div>";
  }

  /* ---------- telas ---------- */
  function telaLogin() {
    var demo = "";
    if (DEMO) {
      var pf = L().demo_perfis;
      demo = '<p class="demo-aviso">' + esc(t("demo_aviso")) + "</p>" +
        '<label for="perfil">' + esc(t("demo_perfil")) + '</label><select id="perfil">' +
        Object.keys(C.demo).map(function (k) { return '<option value="' + k + '"' + (k === st.perfil ? " selected" : "") + ">" + esc(pf[k] || k) + "</option>"; }).join("") + "</select>";
    }
    var form = '<form class="form" data-form="email" novalidate>' + demo +
      '<label for="email">' + esc(t("email_label")) + "</label>" +
      '<input id="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go" required placeholder="' + esc(t("email_ph")) + '" value="' + esc(st.email) + '">' +
      '<button class="btn" type="submit"' + (st.ocupado ? " disabled" : "") + ">" + esc(st.ocupado ? t("entrando") : t("entrar")) + "</button>" +
      (st.erro ? '<p class="erro">' + st.erro + "</p>" : "") + "</form>";
    return '<div class="login">' + idiomasHtml() + '<div class="login-box">' +
      '<img class="logo" src="' + A + 'logo/vespro-nova.webp" alt="VESPRO" width="480" height="157">' +
      '<span class="eyebrow">' + esc(t("area")) + "</span>" +
      "<h1>" + t("login_titulo") + '</h1><p class="sub">' + esc(t("login_sub")) + "</p>" + form +
      '<p class="rodape">' + esc(t("ajuda")) + ' <a href="mailto:' + esc(C.suporte.email) + '">' + esc(C.suporte.email) + "</a></p></div></div>";
  }

  function topo(r) {
    var movTem = tem("movies");
    return '<header class="topo"><div class="wrap" style="position:relative"><div class="topo-linha">' +
      '<div class="marca"><img class="logo" src="' + A + 'logo/vespro-nova.webp" alt="VESPRO" width="480" height="157"><small>' + esc(t("area")) + "</small></div>" +
      '<div class="dir">' + idiomasHtml() + '<button class="sair" type="button" data-acao="sair">' + esc(t("sair")) + "</button></div></div>" +
      '<nav class="abas" aria-label="VESPRO">' +
      '<a href="#/"' + (r.u === "wallpapers" ? ' aria-current="page"' : "") + ">" + esc(t("tab_wallpapers")) + "</a>" +
      '<a href="#/movies"' + (r.u === "movies" ? ' aria-current="page"' : "") + ">" + esc(t("tab_movies")) + (movTem ? "" : ' <span class="cad">' + ICONES.cadeado + "</span>") + "</a>" +
      "</nav></div></header>";
  }
  // celular: abas numa barra fixa embaixo (perto do polegar)
  function abasBaixo(r) {
    var movTem = tem("movies");
    return '<nav class="abas-baixo" aria-label="VESPRO">' +
      '<a href="#/"' + (r.u === "wallpapers" ? ' aria-current="page"' : "") + ">" + ICONES.grade + "<span>" + esc(t("tab_wallpapers")) + "</span></a>" +
      '<a href="#/movies"' + (r.u === "movies" ? ' aria-current="page"' : "") + ">" + ICONES.filme + "<span>" + esc(t("tab_movies")) + (movTem ? "" : " " + ICONES.cadeado) + "</span></a>" +
      '<a href="' + linkAjuda() + '"' + (C.suporte.whatsapp ? ' target="_blank" rel="noopener"' : "") + ">" + ICONES.ajuda + "<span>" + esc(t("ajuda_curto")) + "</span></a>" +
      "</nav>";
  }

  function rodape() {
    var extra = [C.suporte.whatsapp ? ajudaHtml() : "", instaHtml()].filter(Boolean).join(" · ");
    return "<footer><p>" + esc(t("ajuda")) + ' <a href="mailto:' + esc(C.suporte.email) + '">' + esc(C.suporte.email) + "</a>" +
      (extra ? " · " + extra : "") + "</p><p>" + esc(t("rodape")) + "</p></footer>";
  }

  function telaWallpapers() {
    var lista = ids("wallpapers"), pr = progresso();
    var minhas = lista.filter(visivelComoMinha);
    var trancadas = lista.filter(function (id) { return !tem(id) && id !== "essencial"; });
    var of = ofertaPrincipal("wallpapers");
    var ola = '<section class="ola"><h1>' + t("ola") + '</h1><p class="email">' + esc(st.email) + "</p>" +
      '<div class="progresso"><p>' + esc(pr.n >= pr.t ? t("progresso_tudo") : t("progresso", { n: pr.n, t: pr.t })) + '</p><div class="barra"><i style="width:' + Math.round(pr.n / pr.t * 100) + '%"></i></div></div></section>';
    var vip = st.dados.acervo ? vipHtml() : "";
    var blocoMinhas = '<h2 class="sec">' + esc(t("minhas")) + "</h2>" +
      (minhas.length ? '<div class="grade minhas' + (minhas.length === 1 ? " uma" : "") + '">' + minhas.map(cardColecao).join("") + "</div>" : '<p class="vazio">' + esc(t("minhas_vazio")) + "</p>");
    var ofP = of && of !== "acervo" ? cardOferta(of) : "";
    var blocoTrancadas = trancadas.length ? '<h2 class="sec">' + t("complete") + '</h2><p class="sec-sub">' + esc(t("complete_sub")) + "</p>" +
      '<div class="grade">' + trancadas.map(cardColecao).join("") + "</div>" : "";
    var ofA = !st.dados.acervo ? cardOferta("acervo", { selo: of === "acervo" ? t("prox_selo") : t("vip_selo") }) : "";
    var prox = proximaHtml(), pt = !tem("movies") ? ponte(true) : "";
    var mt = tem("movies") ? ponteMoviesTem() : "";
    // computador: coleções à esquerda, ofertas (ou o selo VIP) à direita
    if (largo()) return ola + painel(blocoMinhas + mt + prox + blocoTrancadas + pt, vip + ofP + ofA);
    return ola + vip + blocoMinhas + mt + prox + ofP + blocoTrancadas + ofA + pt;
  }

  function telaMovies() {
    var c = C.colecoes.movies, h;
    if (!tem("movies")) {
      h = '<section class="cine">' + img(c.capa, c.nome) + '<div class="txt"><span class="eyebrow">VESPRO Movies™</span><h1>' + t("movies_trancado_t") + "</h1><p>" + esc(t("movies_trancado_d")) + "</p></div></section>";
      var ofM = cardOferta("movies");
      var previa = '<h2 class="sec">' + esc(t("previa")) + '</h2><p class="sec-sub">' + esc(t("previa_trancada")) + "</p>" +
        '<div class="galeria trancada">' + c.artes.slice(0, largo() ? 9 : 8).map(function (s) { return img(s, ""); }).join("") + "</div>";
      var pt = !tem("signature") && !tem("essencial") ? ponte(false) : "";
      if (largo()) return h + painel(previa + pt, ofM);
      return h + ofM + previa + pt;
    }
    h = '<section class="cine">' + img(c.capa, c.nome) + '<div class="txt"><span class="eyebrow">VESPRO Movies™</span><h1>' + t("ola_movies") + "</h1><p>" + esc(st.email) + "</p></div></section>";
    var vip = st.dados.acervo ? vipHtml() : "";
    var minhasM = ids("movies").filter(visivelComoMinha);
    var blocoMinhas = '<h2 class="sec">' + esc(t("minhas")) + '</h2><div class="grade minhas' + (minhasM.length === 1 ? " uma" : "") + '">' + minhasM.map(cardColecao).join("") + "</div>";
    var of = ofertaPrincipal("movies");
    var ofertas = (of ? cardOferta(of) : "") + (of === "signature" ? cardOferta("acervo", { selo: t("vip_selo") }) : "") + proximaHtml();
    if (largo()) return h + painel(blocoMinhas, vip + ofertas);
    return h + vip + blocoMinhas + ofertas;
  }

  function telaColecao(id) {
    var c = C.colecoes[id], meu = tem(id), desc = (L().cols || {})[id] || "";
    var volta = c.universo === "movies" ? "#/movies" : "#/";
    var h = '<a class="voltar" href="' + volta + '">← ' + esc(t("voltar")) + "</a>" +
      '<section class="c-hero">' + img(c.capa, c.nome) + '<div class="txt"><span class="selo">' + esc(meu ? "✓ VESPRO" : (c.so === "acervo" ? t("so_acervo") : t("bloqueada"))) + "</span>" +
      "<h1>" + esc(c.nome) + "</h1><p>" + esc(desc) + (c.qtd && !(meu && GALERIA) ? " · " + esc(t("wallpapers", { q: c.qtd })) : "") + "</p></div></section>";
    if (meu) {
      if (GALERIA) return h + telaGaleria(id);
      var downloads = '<h2 class="sec">' + t("baixar_titulo") + "</h2>" + botoesPastas(id);
      var abrir = { ios: 0, android: 1, pc: 2, mac: 3 }[APARELHO];
      var como = '<h2 class="sec">' + esc(t("como_titulo")) + '</h2><div class="como">' + L().como.map(function (x, i) {
        return "<details" + (i === abrir ? " open" : "") + "><summary>" + esc(x.t) + "</summary><span>" + esc(x.p) + "</span></details>";
      }).join("") + "</div>";
      como += guiaHtml(id);
      var galeria = '<h2 class="sec">' + esc(t("previa")) + '</h2><div class="galeria">' + c.artes.map(function (s) { return img(s, ""); }).join("") + "</div>";
      var of = ofertaPrincipal(c.universo), ofH = of ? cardOferta(of) : "";
      // computador: galeria à esquerda; downloads, passo a passo e oferta à direita
      if (largo()) return h + painel(galeria, downloads + como + ofH);
      return h + downloads + como + galeria + ofH;
    }
    var ofC = cardOferta(ofertaDaColecao(id));
    var previa = '<h2 class="sec">' + esc(t("previa")) + '</h2><p class="sec-sub">' + esc(t("previa_trancada")) + '</p><div class="galeria trancada">' + c.artes.map(function (s) { return img(s, ""); }).join("") + "</div>";
    if (largo()) return h + painel(previa, ofC);
    return h + ofC + previa;
  }

  /* ---------- pastas do Drive e guia em PDF ---------- */
  function botoesPastas(id) {
    var c = C.colecoes[id], links = (st.dados.colecoes[id]) || {};
    var ordem = c.downloads.slice();
    if (CELULAR && ordem.indexOf("celular") > 0) { ordem.splice(ordem.indexOf("celular"), 1); ordem.unshift("celular"); }
    var ideal = CELULAR ? "celular" : (ordem.indexOf("desktop") >= 0 ? "desktop" : "");
    return '<div class="downloads">' + ordem.map(function (k) {
      var d = L().dl[k], href = links[k] || "";
      return '<a class="dl' + (k === ideal && ordem.length > 1 ? " ideal" : "") + '" href="' + esc(href || "#") + '" target="_blank" rel="noopener" data-dl="' + (href ? (href === "#demo" ? "demo" : "ok") : "falta") + '" data-col="' + id + '">' +
        '<span class="ic">' + ICONES[k] + "</span><span><b>" + esc(d.t) + "</b><small>" + esc(d.d) + "</small>" +
        (k === ideal && ordem.length > 1 ? '<em class="ideal-tag">' + esc(t("ideal_aparelho")) + "</em>" : "") + '</span><span class="seta">↗</span></a>';
    }).join("") + "</div>";
  }
  // guia em PDF (bônus da coleção): arquivo fica no próprio site, em /assets/
  function guiaHtml(id) {
    var c = C.colecoes[id], g = L().guia;
    return c.guia && g ? '<a class="dl guia" href="' + A + c.guia + '" target="_blank" rel="noopener" data-dl="ok" data-col="' + id + '-guia">' +
      '<span class="ic">' + ICONES.guia + "</span><span><b>" + esc(g.t) + "</b><small>" + esc(g.d) + '</small></span><span class="seta">↓</span></a>' : "";
  }

  /* ---------- galeria da coleção (config "apiArtes") ----------
     Mesma experiência do site da marca: a página mostra só as pinturas; o download aparece com a pintura aberta.
     A lista vem de api/membros-artes. Se ela falhar, entram os botões das pastas: ninguém fica sem os arquivos. */
  var baixarUrl = function (id) { return "https://drive.usercontent.google.com/download?id=" + id + "&export=download&confirm=t"; };
  var fotoUrl = function (id, w) { return "https://lh3.googleusercontent.com/d/" + id + (w ? "=w" + w + "-rj" : "=s0"); };
  var fotoReserva = function (id, w) { return "https://drive.google.com/thumbnail?id=" + id + "&sz=w" + (w || 1920); };
  function nomeArte(a, i) { return a.n ? a.n + (a.c ? " · " + t("cena", { n: a.c }) : "") : t("obra", { n: i + 1 }); }

  function carregarGaleria(id) {
    var g = st.galerias[id] = { estado: "indo", secoes: [] }, email = st.email;
    function pronto(secoes) {
      if (st.galerias[id] !== g || !st.dados || st.email !== email) return; // saiu ou trocou de conta no meio
      g.secoes = secoes || []; g.estado = g.secoes.length ? "ok" : "erro";
      if (rota().col === id) render();
    }
    if (DEMO) { // demonstração: as prévias da coleção, sem download
      setTimeout(function () { pronto([{ tela: "desktop", artes: C.colecoes[id].artes.map(function (s) { return { src: A + s }; }) }]); }, 300);
      return g;
    }
    fetch(GALERIA, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email, pais: C.pais, colecao: id }) })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) { pronto(d.secoes); })
      .catch(function () { pronto(null); });
    return g;
  }
  // tela aberta: a que a pessoa escolheu ou a do aparelho dela
  function telaAtual(id, g) {
    var ts = g.secoes.map(function (s) { return s.tela; }), minha = FONE ? "celular" : IPAD ? "ipad" : "desktop";
    return ts.indexOf(st.tela[id]) >= 0 ? st.tela[id] : ts.indexOf(minha) >= 0 ? minha : ts[0];
  }
  function telaGaleria(id) {
    var c = C.colecoes[id], g = st.galerias[id] || carregarGaleria(id), corpo;
    if (g.estado === "ok") {
      var tela = telaAtual(id, g), nomes = L().telas, artes = g.secoes.filter(function (s) { return s.tela === tela; })[0].artes;
      st.aberta = { col: id, tela: tela, artes: artes, de: c.nome + (g.secoes.length > 1 ? " · " + nomes[tela] : "") };
      corpo = '<p class="sec-sub">' + esc(t("abra_uma")) + "</p>" +
        (g.secoes.length < 2 ? "" : '<div class="telas" role="group" aria-label="' + esc(t("telas_rotulo")) + '">' + g.secoes.map(function (s) {
          return '<button class="tela" type="button" data-tela="' + s.tela + '" aria-pressed="' + (s.tela === tela) + '"><span class="ic">' + ICONES[s.tela] + "</span><span><b>" + esc(nomes[s.tela]) + "</b><small>" + esc(t("arquivos", { n: s.artes.length })) + "</small></span></button>";
        }).join("") + "</div>") +
        // opção do Drive (config "pastasNaGaleria", Brasil desde 02/01/2027): quem preferir baixa as pastas inteiras
        (C.pastasNaGaleria ? '<details class="drive"><summary>' + esc(t("drive_titulo")) + '</summary><p class="sec-sub">' + esc(t("drive_sub")) + "</p>" + botoesPastas(id) + "</details>" : "") +
        '<ul class="artes" data-de="' + tela + '">' + artes.map(function (a, i) {
          return '<li><button class="arte" type="button" data-abrir="' + i + '" aria-haspopup="dialog"><span class="foto"><img ' + (a.src ? 'src="' + a.src + '"' : 'data-id="' + esc(a.id) + '"') + ' alt="" loading="lazy" decoding="async"></span><span class="nome">' + esc(nomeArte(a, i)) + "</span></button></li>";
        }).join("") + "</ul>";
    } else if (g.estado === "indo") {
      corpo = '<p class="sec-sub" role="status">' + esc(t("abrindo_galeria")) + '</p><ul class="artes espera" data-de="' + (FONE ? "celular" : "desktop") + '" aria-hidden="true">' + new Array(9).join('<li><span class="foto"></span></li>') + "</ul>";
    } else corpo = '<p class="sec-sub">' + esc(t("galeria_erro")) + "</p>" + botoesPastas(id);
    var como = '<h2 class="sec">' + esc(t("como_titulo")) + '</h2><div class="como">' + L().como_galeria.map(function (x, i) {
      return "<details" + (i === PASSO ? " open" : "") + "><summary>" + esc(x.t) + "</summary><span>" + esc(x.abra + " " + x.depois) + "</span></details>";
    }).join("") + "</div>" + guiaHtml(id);
    var of = ofertaPrincipal(c.universo);
    return '<div class="linha-sec"><h2 class="sec">' + t("baixar_titulo") + "</h2>" +
      "</div>" + corpo + como + (of ? cardOferta(of) : "");
  }
  // O Google recusa parte das miniaturas quando muitas são pedidas de uma vez: tenta de novo com intervalo, alternando o endereço
  function carregarFotos() {
    [].forEach.call(app.querySelectorAll("img[data-id]"), function (im) {
      var id = im.getAttribute("data-id"), n = 0, urls = [fotoUrl(id, 640), fotoReserva(id, 640)];
      im.removeAttribute("data-id"); im.referrerPolicy = "no-referrer";
      im.onerror = function () { if (++n > 5) { im.style.visibility = "hidden"; return; } setTimeout(function () { im.src = urls[n % 2] + (n > 1 ? "#" + n : ""); }, 500 * n + Math.random() * 700); };
      im.src = urls[0];
    });
  }

  /* pintura aberta: grande, com o download e como usar neste aparelho */
  var PROPORCAO = { desktop: 16 / 9, celular: 9 / 16, ipad: 3 / 4, ultrawide: 21 / 9 };
  var zoomEl = null, zoomEm = 0, redesenhar = false;
  function z(sel) { return zoomEl.querySelector(sel); }
  function peca(i) { return app.querySelector('[data-abrir="' + i + '"]'); }
  function abrirArte(i) {
    // só explica o papel de parede quando a pintura é para o tipo de aparelho que a pessoa está usando
    var o = st.aberta, serve = FONE || IPAD || APARELHO === "android" || o.tela === "desktop" || o.tela === "ultrawide", p = L().como_galeria[PASSO];
    zoomEl = document.createElement("div"); zoomEl.className = "zoom"; zoomEl.setAttribute("role", "dialog"); zoomEl.setAttribute("aria-modal", "true"); zoomEl.setAttribute("aria-labelledby", "z-nome");
    zoomEl.innerHTML = '<button class="z-x" type="button" data-z="x" aria-label="' + esc(t("fechar")) + '">' + ICONES.fechar + "</button>" +
      '<div class="z-meio"><button class="z-seta" type="button" data-z="-1" aria-label="' + esc(t("arte_anterior")) + '">' + ICONES.anterior + '</button><div class="z-quadro"><img alt="" referrerpolicy="no-referrer"></div><button class="z-seta" type="button" data-z="1" aria-label="' + esc(t("arte_proxima")) + '">' + ICONES.proxima + "</button></div>" +
      '<div class="z-lado"><p class="z-de">' + esc(o.de) + '</p><h2 id="z-nome" aria-live="polite"></h2><a class="btn" data-baixar rel="noopener"></a>' +
      (serve ? '<p class="z-como"><b>' + esc(p.t) + ".</b> " + esc(p.aqui + " " + p.depois) + "</p>" : "") + '<p class="z-n"></p></div>';
    document.body.appendChild(zoomEl); document.body.style.overflow = "hidden";
    history.pushState({ zoom: 1 }, ""); // o voltar do celular fecha a pintura em vez de sair da coleção
    mostrarArte(i); z(".z-x").focus();
  }
  function mostrarArte(i) {
    var o = st.aberta, n = o.artes.length; i = zoomEm = (i + n) % n;
    var a = o.artes[i], nome = nomeArte(a, i), im = z(".z-quadro img"), box = z(".z-quadro"), p = peca(i), mini = p && p.querySelector("img"), veio = mini && mini.complete && mini.naturalWidth, grande = new Image(), vezes = 0;
    var alta = o.tela === "celular" || o.tela === "ipad", urls = a.src ? [a.src, a.src] : [fotoUrl(a.id, alta ? 0 : 1920), fotoReserva(a.id)];
    z("#z-nome").textContent = nome; z(".z-n").textContent = t("de_n", { i: i + 1, n: n });
    var b = z("[data-baixar]"); b.href = a.src ? "#demo" : baixarUrl(a.id); b.innerHTML = ICONES.baixar + "<span>" + esc(t("baixar")) + "</span>"; b.setAttribute("aria-label", t("baixar") + ": " + nome);
    // a miniatura entra na hora e a versão grande troca de lugar com ela quando chega
    function proporcao(w, h) { box.style.setProperty("--r", w && h ? w / h : PROPORCAO[o.tela]); }
    proporcao(veio && mini.naturalWidth, veio && mini.naturalHeight);
    box.classList.add("chegando"); im.alt = nome; im.src = veio ? mini.currentSrc || mini.src : a.src || fotoUrl(a.id, 640);
    grande.referrerPolicy = "no-referrer";
    grande.onload = function () { if (!zoomEl || zoomEm !== i) return; proporcao(grande.naturalWidth, grande.naturalHeight); im.src = grande.src; box.classList.remove("chegando"); };
    grande.onerror = function () { if (!zoomEl || zoomEm !== i) return; if (++vezes > 3) { box.classList.remove("chegando"); return; } setTimeout(function () { grande.src = urls[vezes % 2] + (vezes > 1 ? "#" + vezes : ""); }, 600 * vezes); };
    grande.src = urls[0];
  }
  function tirarZoom() { if (!zoomEl) return; zoomEl.remove(); zoomEl = null; document.body.style.overflow = ""; }
  function fecharArte() { if (history.state && history.state.zoom) history.back(); else fechou(); }
  function fechou() { // volta para a última pintura vista, não para a primeira que foi aberta
    if (!zoomEl) return;
    tirarZoom(); if (redesenhar) { redesenhar = false; render(); }
    var p = peca(zoomEm); if (p) p.focus();
  }
  function comecando(b) { // o Google leva alguns segundos para começar a mandar o arquivo
    b.innerHTML = ICONES.baixar + "<span>" + esc(t("baixando")) + "</span>"; clearTimeout(comecando.t);
    comecando.t = setTimeout(function () { if (zoomEl && zoomEl.contains(b)) b.innerHTML = ICONES.baixar + "<span>" + esc(t("baixar")) + "</span>"; }, 4000);
  }
  if (GALERIA) {
    document.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tela],[data-abrir],[data-z],[data-baixar]");
      if (!b) { if (zoomEl && e.target.classList.contains("z-meio")) fecharArte(); return; }
      if (b.hasAttribute("data-tela")) {
        st.tela[rota().col] = b.getAttribute("data-tela"); render();
        var on = app.querySelector('.tela[aria-pressed="true"]'); if (on) on.focus({ preventScroll: true });
      } else if (b.hasAttribute("data-abrir")) abrirArte(+b.getAttribute("data-abrir"));
      else if (b.hasAttribute("data-baixar")) {
        if (b.getAttribute("href") === "#demo") { e.preventDefault(); aviso(t("demo_link")); return; }
        rastrear("MembrosDownload", { content_name: st.aberta.col }); comecando(b);
      } else if (b.getAttribute("data-z") === "x") fecharArte();
      else mostrarArte(zoomEm + (+b.getAttribute("data-z")));
    });
    document.addEventListener("keydown", function (e) {
      if (!zoomEl) return;
      if (e.key === "Escape") fecharArte();
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") mostrarArte(zoomEm + (e.key === "ArrowLeft" ? -1 : 1));
      else if (e.key === "Tab") { var f = [].filter.call(zoomEl.querySelectorAll("button,a"), function (x) { return x.offsetWidth; }), i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
    // no celular, arrastar para o lado troca de pintura (menos com a página ampliada pelos dedos)
    var toque = null;
    document.addEventListener("touchstart", function (e) { toque = zoomEl && e.touches.length === 1 && e.target.closest(".z-meio") ? e.touches[0] : null; }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (!zoomEl || !toque || (window.visualViewport && window.visualViewport.scale > 1.05)) return;
      var fim = e.changedTouches[0], x = fim.clientX - toque.clientX, y = fim.clientY - toque.clientY; toque = null;
      if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.5) mostrarArte(zoomEm + (x < 0 ? 1 : -1));
    }, { passive: true });
    window.addEventListener("popstate", function (e) { if (!(e.state && e.state.zoom)) fechou(); });
  }

  function telaDemoBar() {
    if (!DEMO) return "";
    var pf = L().demo_perfis;
    return '<div class="demo-bar"><span>DEMO</span><select data-acao="perfil" aria-label="' + esc(t("demo_perfil")) + '">' +
      Object.keys(C.demo).map(function (k) { return '<option value="' + k + '"' + (k === st.perfil ? " selected" : "") + ">" + esc(pf[k] || k) + "</option>"; }).join("") + "</select></div>";
  }

  var ultimaRota = "";
  function render() {
    var l = L();
    document.documentElement.lang = l.lang;
    document.title = l.titulo_pag;
    tirarZoom();
    if (!st.dados) { document.body.className = ""; app.innerHTML = telaLogin(); focoLogin(); return; }
    var r = rota();
    document.body.className = (r.u === "movies" ? "u-movies" : "") + (GALERIA ? " nova" : "");
    var corpo = r.col ? telaColecao(r.col) : r.u === "movies" ? telaMovies() : telaWallpapers();
    app.innerHTML = topo(r) + '<main class="wrap">' + corpo + "</main>" + rodape() + abasBaixo(r) + telaDemoBar();
    carregarFotos();
    var chave = location.hash;
    if (chave !== ultimaRota) { window.scrollTo(0, 0); ultimaRota = chave; }
  }
  function focoLogin() {
    var el = document.getElementById("email");
    if (el && !("ontouchstart" in window)) el.focus();
  }
  function aviso(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg; el.hidden = false;
    clearTimeout(aviso.t); aviso.t = setTimeout(function () { el.hidden = true; }, 3800);
  }

  /* ---------- dados: demonstração ---------- */
  function dadosDemo() {
    var p = C.demo[st.perfil] || C.demo.completa;
    var acervo = p.colecoes.indexOf("acervo") >= 0, cols = {};
    Object.keys(C.colecoes).forEach(function (id) {
      if (acervo || p.colecoes.indexOf(id) >= 0) {
        var l = {}; C.colecoes[id].downloads.forEach(function (k) { l[k] = "#demo"; }); cols[id] = l;
      }
    });
    return { acervo: acervo, colecoes: cols, pago: num(p.pagou), loja: C.pais };
  }

  /* ---------- entrada só com e-mail ----------
     A página manda o e-mail para a nossa função (api/membros-entrar), que confere
     no banco o que essa pessoa comprou NESTE país e devolve as coleções e os links. */
  function entrar(email, silencioso) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { st.erro = esc(t("erro_email")); render(); return; }
    st.email = email; st.erro = "";
    if (DEMO) {
      gravar(CHAVE_EMAIL, email); gravar("vespro_demo_perfil", st.perfil);
      st.dados = dadosDemo(); render(); return;
    }
    st.ocupado = true;
    if (silencioso) app.innerHTML = '<div class="carregando">' + esc(t("carregando")) + "</div>"; else render();
    fetch(C.api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email, pais: C.pais }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, d: d }; }); })
      .then(function (x) {
        st.ocupado = false;
        if (x.status === 200) {
          var d = x.d || {};
          st.dados = { acervo: !!d.acervo, colecoes: d.colecoes || {}, pago: Number(d.pago) || 0, loja: C.pais };
          if (d.pais_visitante) st.paisVisitante = String(d.pais_visitante).toUpperCase();
          gravar(CHAVE_EMAIL, email);
          rastrear("MembrosEntrou");
          render(); return;
        }
        gravar(CHAVE_EMAIL, null);
        if (x.status === 404) st.erro = esc(t("erro_nao_achou")) + " " + ajudaHtml();
        else if (x.status === 429) st.erro = esc(t("erro_muitas"));
        else st.erro = esc(t("erro_carregar"));
        render();
      })
      .catch(function () { st.ocupado = false; st.erro = esc(t("erro_carregar")); render(); });
  }
  function sair() {
    st.dados = null; st.erro = ""; st.galerias = {}; st.tela = {};
    gravar(CHAVE_EMAIL, null);
    location.hash = "";
    render();
  }

  /* ---------- medição (Pixel e Clarity) ---------- */
  function rastrear(ev, dados) {
    if (window.fbq) fbq("trackCustom", ev, dados || {});
    if (window.clarity) clarity("event", ev);
  }
  (function () {
    if (LOCAL || DEMO) return;
    var id = (C.metaPixelId || "").trim();
    if (id) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", id); fbq("track", "PageView");
    }
    var c = (C.clarityId || "").trim();
    if (c) (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, "clarity", "script", c);
  })();

  /* ---------- eventos ---------- */
  app.addEventListener("submit", function (e) {
    var f = e.target.getAttribute("data-form"); if (!f) return;
    e.preventDefault();
    if (f === "email" && !st.ocupado) entrar(document.getElementById("email").value.trim().toLowerCase());
  });
  app.addEventListener("change", function (e) {
    if (e.target.id === "perfil") { st.perfil = e.target.value; return; }
    if (e.target.getAttribute("data-acao") === "idioma") { trocarIdioma(e.target.value); return; }
    if (e.target.getAttribute("data-acao") === "perfil") {
      st.perfil = e.target.value; gravar("vespro_demo_perfil", st.perfil);
      st.galerias = {}; st.dados = dadosDemo(); render();
    }
  });
  app.addEventListener("click", function (e) {
    var el = e.target.closest("[data-lang],[data-acao],[data-oferta],[data-dl]"); if (!el) return;
    if (el.hasAttribute("data-lang")) { trocarIdioma(el.getAttribute("data-lang")); return; }
    var acao = el.getAttribute("data-acao");
    if (acao === "sair") { sair(); return; }
    if (acao === "ir-acervo") {
      e.preventDefault();
      var alvo = document.getElementById("acervo");
      if (alvo) alvo.scrollIntoView({ behavior: "smooth", block: "start" }); else location.hash = "#/";
      return;
    }
    if (el.hasAttribute("data-oferta")) {
      var of = el.getAttribute("data-oferta"), p = precoOferta(of);
      rastrear("MembrosCliqueOferta", { content_name: nomeOferta(of), value: p ? p.por : 0, currency: loja().codigoMoeda || "BRL" });
      if (DEMO) { e.preventDefault(); aviso("DEMO: " + nomeOferta(of) + (p ? " · " + fmt(p.por) : "") + " → " + linkOferta(of).slice(0, 60) + "..."); }
      return;
    }
    if (el.hasAttribute("data-dl")) {
      var s = el.getAttribute("data-dl");
      if (s === "demo") { e.preventDefault(); aviso(t("demo_link")); }
      else if (s === "falta") { e.preventDefault(); aviso(t("sem_link")); }
      else rastrear("MembrosDownload", { content_name: el.getAttribute("data-col") });
    }
  });
  window.addEventListener("hashchange", function () { if (st.dados) render(); });
  if (MQ_LARGO) {
    var aoMudar = function () { if (zoomEl) redesenhar = true; else if (st.dados) render(); };
    if (MQ_LARGO.addEventListener) MQ_LARGO.addEventListener("change", aoMudar); else if (MQ_LARGO.addListener) MQ_LARGO.addListener(aoMudar);
  }

  /* ---------- início: entra direto se o e-mail já foi usado neste aparelho ---------- */
  var lembrado = ler(CHAVE_EMAIL) || (DEMO ? ler("vespro_demo_email") : null);
  if (lembrado) entrar(lembrado, true); else render();
})();
