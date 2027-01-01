/* === COGU COINS — a moeda do Cogumelo Games ===
   Vale no site inteiro (diferente das moedas de cada jogo).
   Ganha no presente diário. NÃO dá pra comprar com dinheiro de verdade.
   Guardado em localStorage e, se estiver logado, sobe junto com o save da conta. */
(function () {
  if (window.CoguCoins) return;

  // painel ADM: mudança no save que ficou esperando o jogo recarregar (aplica antes do jogo ler o save)
  try {
    var pendente = sessionStorage.getItem('cg_adm_aplicar');
    if (pendente) {
      sessionStorage.removeItem('cg_adm_aplicar');
      var pa = JSON.parse(pendente);
      if (pa && typeof pa.k === 'string' && typeof pa.v === 'string' && !/^cg_/.test(pa.k)) localStorage.setItem(pa.k, pa.v);
    }
  } catch (e) {}

  var CHAVE = 'cg_cogucoins';
  var CHAVE_ITENS = 'cg_cogu_itens';
  var CHAVE_CODIGOS = 'cg_cogu_codigos';

  // ---- códigos secretos: dão Cogu Coins uma vez só por conta ----
  var CODIGOS = { '140626': 15000, '609371': 23000, '676767': 67000, '210526': 2000000 };
  function codigosUsados() {
    try { return JSON.parse(localStorage.getItem(CHAVE_CODIGOS) || '[]') || []; }
    catch (e) { return []; }
  }
  function resgatar(codigo) {
    var c = String(codigo || '').trim();
    var valor = CODIGOS[c];
    if (!valor) return { ok: false, motivo: 'invalido' };
    var usados = codigosUsados();
    if (usados.indexOf(c) >= 0) return { ok: false, motivo: 'usado' };
    usados.push(c);
    try { localStorage.setItem(CHAVE_CODIGOS, JSON.stringify(usados)); } catch (e) {}
    ganha(valor);
    try { if (window.cgNuvem) window.cgNuvem.salva(true); } catch (e) {}
    return { ok: true, valor: valor };
  }

  // essas duas contas têm Cogu Coins INFINITAS: nunca acaba e nunca desconta
  var INFINITOS = ['samuel9', 'ovo gostoso', 'davi0'];
  var INFINITO_N = 9007199254740991;   // o maior número que o navegador conta certo

  function ehInfinito() {
    try {
      var u = (localStorage.getItem('cg_usuario') || '').trim().toLowerCase();
      return INFINITOS.indexOf(u) >= 0;
    } catch (e) { return false; }
  }
  // o texto que aparece na tela: ∞ pra quem é infinito, o número pra todo mundo
  function texto() {
    return ehInfinito() ? '∞' : saldo().toLocaleString('pt-BR');
  }

  function leInt(k) {
    try { return parseInt(localStorage.getItem(k) || '0', 10) || 0; } catch (e) { return 0; }
  }
  function saldo() { return ehInfinito() ? INFINITO_N : leInt(CHAVE); }

  function grava(v) {
    try { localStorage.setItem(CHAVE, String(Math.max(0, Math.round(v)))); } catch (e) {}
    pinta();
    try { window.dispatchEvent(new CustomEvent('cogucoins', { detail: saldo() })); } catch (e) {}
  }

  function ganha(n) {
    n = Math.round(n) || 0;
    if (n <= 0 || ehInfinito()) return saldo();
    grava(leInt(CHAVE) + n);
    return saldo();
  }

  // só gasta se tiver; devolve true se conseguiu
  function gasta(n) {
    n = Math.round(n) || 0;
    if (n <= 0 || ehInfinito()) return true;   // infinito: usa à vontade, não desconta
    if (saldo() < n) return false;
    grava(saldo() - n);
    return true;
  }

  // ---- itens comprados (valem em todo o site) ----
  function itens() {
    try { return JSON.parse(localStorage.getItem(CHAVE_ITENS) || '[]') || []; }
    catch (e) { return []; }
  }
  function tem(id) { return itens().indexOf(id) >= 0; }
  function guardaItem(id) {
    var l = itens();
    if (l.indexOf(id) < 0) { l.push(id); }
    try { localStorage.setItem(CHAVE_ITENS, JSON.stringify(l)); } catch (e) {}
  }
  // compra: tira as moedas e guarda o item
  function compra(id, preco) {
    if (tem(id)) return 'ja_tem';
    if (!gasta(preco)) return 'sem_moeda';
    guardaItem(id);
    return 'ok';
  }

  // ---- plaquinha do saldo no canto ----
  var hud = null;
  function pinta() {
    if (!hud) return;
    hud.textContent = '🍄 ' + texto();
  }
  function criaHud() {
    if (hud || !document.body) return;
    hud = document.createElement('a');
    hud.id = 'cg-cogucoins';
    hud.href = '/loja/';
    hud.title = 'Cogu Coins — clique pra ver a loja';
    hud.style.cssText =
      'position:fixed; left:10px; bottom:10px; z-index:2147481500;' +
      'background:rgba(10,10,30,.78); border:2px solid #ffcc33; color:#ffcc33;' +
      'border-radius:18px; padding:6px 12px; font-size:14px; font-weight:bold;' +
      'font-family:Arial,Helvetica,sans-serif; text-decoration:none; line-height:1;' +
      'display:flex; align-items:center; gap:4px;';
    document.body.appendChild(hud);
    pinta();
  }

  // animação de "+N" quando ganha
  function mostraGanho(n) {
    try {
      var d = document.createElement('div');
      d.textContent = '+' + n + ' 🍄';
      d.style.cssText =
        'position:fixed; left:14px; bottom:54px; z-index:2147481600; color:#ffcc33;' +
        'font-size:22px; font-weight:bold; font-family:Arial,Helvetica,sans-serif;' +
        'text-shadow:0 2px 6px #000; pointer-events:none; transition:all 1.1s ease-out;';
      document.body.appendChild(d);
      requestAnimationFrame(function () {
        d.style.transform = 'translateY(-38px)';
        d.style.opacity = '0';
      });
      setTimeout(function () { d.remove(); }, 1200);
    } catch (e) {}
  }

  // v629 (pedido do Davi): jogar NÃO dá mais Cogu Coins. Os jogos chamam CoguCoins.ganha()
  // e aqui a gente ignora fora das páginas do site (home, loja, Cogu Coins, conta).
  // Pra voltar a ganhar nos jogos: troca GANHA_NOS_JOGOS pra true.
  // (presente diário/evento da home, presentes de amigos e devolução de troca continuam funcionando)
  var GANHA_NOS_JOGOS = false;
  var PAGINAS_QUE_DAO = ['/', '/index.html', '/loja/', '/cogucoins/', '/conta/'];
  function podeGanharAqui() {
    if (GANHA_NOS_JOGOS) return true;
    try { return PAGINAS_QUE_DAO.indexOf(location.pathname) >= 0; } catch (e) { return true; }
  }

  window.CoguCoins = {
    saldo: saldo,
    ganha: function (n) { if (!podeGanharAqui()) return saldo(); var s = ganha(n); mostraGanho(n); return s; },
    podeGanhar: podeGanharAqui,
    ganhaSilencioso: ganha,
    gasta: gasta,
    compra: compra,
    tem: tem,
    itens: itens,
    atualiza: pinta,
    infinito: ehInfinito,
    texto: texto,
    resgatar: resgatar,

    // histórico dos presentes: quem te deu e pra quem você deu
    historico: function () {
      try { return JSON.parse(localStorage.getItem('cg_cogu_hist') || '[]') || []; }
      catch (e) { return []; }
    },
    guardaNoHistorico: function (novos) {
      if (!novos || !novos.length) return;
      try {
        var h = JSON.parse(localStorage.getItem('cg_cogu_hist') || '[]') || [];
        h = novos.concat(h).slice(0, 40);
        localStorage.setItem('cg_cogu_hist', JSON.stringify(h));
        window.dispatchEvent(new CustomEvent('coguhist', { detail: h }));
      } catch (e) {}
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', criaHud);
  else criaHud();
})();

/* === OFERTA NA HORA ===
   Em vez de mandar o jogador numa loja, o próprio jogo oferece o que vale a pena
   no momento exato — morreu? aparece "reviver por N 🍄" ali mesmo. */
(function () {
  var CC = window.CoguCoins;
  var aberto = null;

  function fecha() {
    if (aberto) { aberto.remove(); aberto = null; }
  }

  // oferece({emoji, titulo, texto, preco, textoBotao, aoComprar, aoRecusar, textoRecusar})
  function oferece(o) {
    fecha();
    if (!document.body) return false;
    var preco = Math.max(0, Math.round(o.preco || 0));

    var fundo = document.createElement('div');
    fundo.style.cssText =
      'position:fixed; inset:0; z-index:2147483000; background:rgba(5,2,20,.82);' +
      'display:flex; align-items:center; justify-content:center; padding:18px;' +
      'font-family:Arial,Helvetica,sans-serif;';

    var cx = document.createElement('div');
    cx.style.cssText =
      'background:linear-gradient(160deg,#2d1b4e,#140a26); border:3px solid #ffcc33;' +
      'border-radius:22px; padding:22px 20px; max-width:340px; width:100%; text-align:center;' +
      'box-shadow:0 14px 40px rgba(0,0,0,.6); color:#fff;';

    var emo = document.createElement('div');
    emo.textContent = o.emoji || '🍄';
    emo.style.cssText = 'font-size:52px; line-height:1; margin-bottom:6px';

    var tit = document.createElement('div');
    tit.textContent = o.titulo || 'Quer continuar?';
    tit.style.cssText = 'font-size:21px; font-weight:bold; color:#ffcc33; margin-bottom:6px';

    var txt = document.createElement('div');
    txt.textContent = o.texto || '';
    txt.style.cssText = 'font-size:14px; opacity:.85; line-height:1.5; margin-bottom:14px; white-space:pre-line';

    var temGrana = CC.saldo() >= preco;

    var bSim = document.createElement('button');
    bSim.textContent = (o.textoBotao || 'Reviver') + ' — 🍄 ' + preco;
    bSim.style.cssText =
      'width:100%; border:none; border-radius:14px; padding:14px; font-size:17px; font-weight:bold;' +
      'font-family:inherit; cursor:pointer; margin-bottom:8px;' +
      (temGrana
        ? 'background:linear-gradient(135deg,#ffcc33,#ff9500); color:#2a1800;'
        : 'background:rgba(255,255,255,.12); color:#bbb; cursor:default;');

    var saldoTxt = document.createElement('div');
    saldoTxt.style.cssText = 'font-size:12px; opacity:.7; margin-bottom:12px';
    saldoTxt.textContent = temGrana
      ? 'Você tem 🍄 ' + CC.texto()
      : 'Faltam 🍄 ' + (preco - CC.saldo()) + ' — pegue o presente de amanhã!';

    var bNao = document.createElement('button');
    bNao.textContent = o.textoRecusar || 'Não, acabou 💀';
    bNao.style.cssText =
      'width:100%; border:2px solid rgba(255,255,255,.22); border-radius:14px; padding:11px;' +
      'font-size:14px; font-weight:bold; font-family:inherit; cursor:pointer;' +
      'background:rgba(255,255,255,.07); color:#fff;';

    function recusa() { fecha(); if (o.aoRecusar) o.aoRecusar(); }

    bSim.onclick = function () {
      if (!temGrana) return;
      if (!CC.gasta(preco)) return;
      fecha();
      if (o.aoComprar) o.aoComprar();
    };
    bNao.onclick = recusa;

    cx.append(emo, tit, txt, bSim, saldoTxt, bNao);
    fundo.appendChild(cx);
    document.body.appendChild(fundo);
    aberto = fundo;
    return true;
  }

  /* reviver(opcoes) — atalho pro caso mais comum.
     O preço dobra a cada vez na MESMA partida, pra não virar infinito. */
  var revivesNaPartida = 0;
  function reviver(aoReviver, aoDesistir, base) {
    base = base || 25;
    var preco = base * Math.pow(2, revivesNaPartida);
    return oferece({
      emoji: '💀',
      titulo: 'Você morreu!',
      texto: 'Quer voltar do jeito que estava e continuar jogando?',
      preco: preco,
      textoBotao: '❤️ Reviver',
      aoComprar: function () { revivesNaPartida++; aoReviver(); },
      aoRecusar: aoDesistir
    });
  }
  function novaPartida() { revivesNaPartida = 0; }

  CC.oferece = oferece;
  CC.reviver = reviver;
  CC.novaPartida = novaPartida;
  CC.fechaOferta = fecha;
})();


/* === RECEBER DOAÇÃO ===
   Alguém te doou? O presente fica guardado no servidor até você abrir o site.
   Aqui a gente pega, soma no seu saldo e avisa quem mandou. */
(function () {
  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com';
  var CC = window.CoguCoins;

  function cred() {
    try {
      var u = localStorage.getItem('cg_usuario');
      var s = localStorage.getItem('cg_senhaHash');
      return (u && s) ? { nome: u, senhaHash: s } : null;
    } catch (e) { return null; }
  }

  function coleta() {
    var c = cred();
    if (!c || !window.fetch) return;
    fetch(API, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ acao: 'cogu_pegar', nome: c.nome, senhaHash: c.senhaHash })
    })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.doacoes || !j.doacoes.length) return;
        var total = 0, linhas = [], novas = [];
        j.doacoes.forEach(function (d) {
          var v = Math.max(0, Math.round(Number(d.valor) || 0));
          if (!v) return;
          total += v;
          var quem = String(d.de || 'Alguém').slice(0, 20);
          linhas.push('🍄 ' + quem + ' te deu ' + v.toLocaleString('pt-BR'));
          novas.push({ de: quem, valor: v, ts: Number(d.ts) || Date.now(), tipo: 'recebi' });
        });
        if (!total) return;
        CC.ganhaSilencioso(total);
        CC.guardaNoHistorico(novas);
        if (window.cgNuvem) window.cgNuvem.salva(true);
        CC.oferece({
          emoji: '🎁',
          titulo: 'Você ganhou um presente!',
          texto: linhas.join('\n') +
                 (linhas.length > 1 ? '\n\nTotal: 🍄 ' + total.toLocaleString('pt-BR') : ' Cogu Coins!'),
          preco: 0,
          textoBotao: 'OBRIGADO!',
          textoRecusar: 'Fechar',
          aoComprar: function () {}, aoRecusar: function () {}
        });
      })
      .catch(function () {});
  }

  // só nas páginas "de fora" dos jogos — ninguém quer um popup no meio da partida
  var p = location.pathname.replace(/\/+$/, '');
  var podeAqui = (p === '' || p === '/index.html' || p === '/conta' || p === '/cogucoins' || p === '/loja');
  if (!podeAqui) return;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', coleta);
  else coleta();
})();

/* === NUVEM: a conta vale em QUALQUER aparelho ===
   Tudo que o jogador tem (progresso dos jogos, Cogu Coins, histórico,
   favoritos) sobe pra conta na nuvem sozinho e desce quando ele entra
   em outro aparelho. Quem joga SEM conta perde tudo depois de 15 min. */
(function () {
  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com';
  var EXTRAS = ['cg_cogucoins', 'cg_cogu_hist', 'cg_favoritos', 'cg_fundo', 'cg_cogu_codigos'];   // chaves cg_ que também viajam
  var TS = 'cg_nuvem_ts';
  function ls(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }
  function cred(){ var u = ls('cg_usuario'), s = ls('cg_senhaHash'); return (u && s) ? { nome: u, senhaHash: s } : null; }
  function entra(k){ return k.indexOf('cg_') !== 0 || EXTRAS.indexOf(k) >= 0; }
  function snapshot(){
    var d = {};
    try { for (var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if (entra(k)) d[k] = localStorage.getItem(k); } } catch (e) {}
    return d;
  }
  function aplica(dados){
    dados = dados || {};
    // nuvem sem Cogu Coins (salva por um site velho em cache)? mantém as do aparelho
    EXTRAS.forEach(function (k){ if (!(k in dados) && ls(k) !== null) dados[k] = ls(k); });
    var tirar = [];
    try { for (var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if (entra(k)) tirar.push(k); } } catch (e) {}
    tirar.forEach(function (k){ try { localStorage.removeItem(k); } catch (e) {} });
    Object.keys(dados || {}).forEach(function (k){ if (entra(k)) set(k, dados[k]); });
  }
  // chaves em ordem fixa (ordenada): sem isso, "local" (ordem do localStorage) e "nuvem" (ordem do JSON
  // do servidor) davam assinaturas diferentes mesmo com os MESMOS dados, e o site recarregava sozinho
  // toda vez que abria um jogo, achando que a nuvem tinha mudado quando não tinha
  function assina(d){ var chaves = Object.keys(d || {}).sort(), s = JSON.stringify(d || {}, chaves), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return s.length + ':' + h; }

  var ultimaAssinatura = null, salvando = false;
  function salva(forca, keepalive){
    var c = cred(); if (!c || !window.fetch) return;
    var d = snapshot(), a = assina(d);
    if (!forca && a === ultimaAssinatura) return;
    if (salvando && !keepalive) return;
    salvando = true; ultimaAssinatura = a;
    var corpo = JSON.stringify({ acao: 'salvar', nome: c.nome, senhaHash: c.senhaHash, dados: d });
    try {
      // devolve a promise: quem chamou (ex: a troca de Cogu Coins) pode esperar confirmar
      // antes de recarregar a página, senão a página nova pode puxar a nuvem desatualizada
      return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: corpo, keepalive: !!keepalive })
        .then(function (r){
          salvando = false;
          if (r.status === 401){ try { localStorage.removeItem('cg_usuario'); localStorage.removeItem('cg_senhaHash'); } catch (e) {} return null; }
          return r.ok ? r.json() : null;
        })
        .then(function (j){
          if (j && j.atualizado) set(TS, String(j.atualizado));
          if (j && j.forcar){   // o servidor mandou valores que vencem os do aparelho (presente do admin)
            Object.keys(j.forcar).forEach(function (k){ if (entra(k)) set(k, String(j.forcar[k])); });
            ultimaAssinatura = assina(snapshot());
            // trava: sem isso, se o servidor continuar mandando o mesmo "forcar" (ex: a cada salvamento
            // de 15 em 15s), a página entra num loop de recarregar sozinha sem parar
            var gfo = 'cg_recarregou_forcar_' + assina(j.forcar);
            try { if (!sessionStorage.getItem(gfo)){ sessionStorage.setItem(gfo, '1'); location.reload(); } } catch (e) {}
          }
        })
        .catch(function (){ salvando = false; ultimaAssinatura = null; });
    } catch (e) { salvando = false; }
  }
  // puxa da nuvem se lá estiver mais novo do que a última vez que ESTE aparelho sincronizou
  function puxa(){
    var c = cred(); if (!c || !window.fetch) return;
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ acao: 'entrar', nome: c.nome, senhaHash: c.senhaHash }) })
      .then(function (r){ return r.ok ? r.json() : null; })
      .then(function (j){
        if (!j || !j.ok) return;
        var nuvemTs = Number(j.atualizado) || 0, meuTs = Number(ls(TS)) || 0;
        var local = snapshot(), nuvem = j.dados || {};
        if (!meuTs){
          // 1ª vez neste aparelho: JUNTA (nada se perde) — Cogu Coins = o maior saldo dos dois
          var junto = {};
          Object.keys(local).forEach(function (k){ junto[k] = local[k]; });
          Object.keys(nuvem).forEach(function (k){ if (entra(k)) junto[k] = nuvem[k]; });
          var a = Number(local.cg_cogucoins) || 0, b = Number(nuvem.cg_cogucoins) || 0;
          if (a || b) junto.cg_cogucoins = String(Math.max(a, b));
          if ((local.cg_cogu_hist || '').length > (nuvem.cg_cogu_hist || '').length) junto.cg_cogu_hist = local.cg_cogu_hist;
          var mudou = assina(junto) !== assina(local);
          aplica(junto);
          set(TS, String(nuvemTs || 1));
          ultimaAssinatura = null; salva(true);
          if (mudou){ var g0 = 'cg_recarregou_junto'; try { if (!sessionStorage.getItem(g0)){ sessionStorage.setItem(g0, '1'); location.reload(); return; } } catch (e) {} }
        } else if (nuvemTs > meuTs){
          var iguais = assina(nuvem) === assina(local);
          set(TS, String(nuvemTs));
          if (!iguais){
            aplica(nuvem);
            ultimaAssinatura = assina(snapshot());
            var g = 'cg_recarregou_' + nuvemTs;
            try { if (!sessionStorage.getItem(g)){ sessionStorage.setItem(g, '1'); location.reload(); return; } } catch (e) {}
          }
        } else if (nuvemTs < meuTs || !nuvemTs) salva(true);   // nuvem está atrás: manda o meu
        ultimaAssinatura = ultimaAssinatura || assina(snapshot());
      })
      .catch(function (){});
  }
  window.cgNuvem = { snapshot: snapshot, aplica: aplica, salva: salva, puxa: puxa, EXTRAS: EXTRAS };

  if (cred()){
    puxa();
    setInterval(function (){ salva(false); }, 15000);
    document.addEventListener('visibilitychange', function (){ if (document.visibilityState === 'hidden') salva(false, true); });
    window.addEventListener('pagehide', function (){ salva(false, true); });
  }

  // ---- sem conta: 15 minutos e perde tudo ----
  var SC = 'cg_semconta_ms', LIMITE = 15 * 60 * 1000, AVISO = 12 * 60 * 1000, avisou = false;
  function apagaTudoSemConta(){
    var tirar = [];
    try { for (var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); if (entra(k)) tirar.push(k); } } catch (e) {}
    tirar.forEach(function (k){ try { localStorage.removeItem(k); } catch (e) {} });
    set(SC, '0');
  }
  function faixa(txt, cor){
    var f = document.createElement('a'); f.href = '/conta/';
    f.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:99999;max-width:92vw;background:' + cor +
      ';color:#fff;font:bold 14px Arial;padding:10px 16px;border-radius:14px;text-decoration:none;box-shadow:0 6px 24px rgba(0,0,0,.5);text-align:center;line-height:1.35';
    f.textContent = txt;
    (document.body || document.documentElement).appendChild(f);
    setTimeout(function (){ try { f.remove(); } catch (e) {} }, 12000);
  }
  function tiqueSemConta(){
    if (cred()) return;
    if (document.visibilityState === 'hidden') return;
    var t = (Number(ls(SC)) || 0) + 5000;
    set(SC, String(t));
    if (t >= LIMITE){
      apagaTudoSemConta();
      alert('⏳ Você jogou 15 minutos SEM CONTA e o progresso foi apagado!\n\nCrie uma conta grátis em cogumelogames.com.br/conta/ pra guardar tudo pra sempre, em qualquer aparelho.');
      location.reload();
    } else if (t >= AVISO && !avisou){
      avisou = true;
      faixa('⏳ Sem conta, seu progresso SOME em ' + Math.ceil((LIMITE - t) / 60000) + ' min! Toque aqui pra criar uma conta 🍄', '#c0392b');
    }
  }
  if (!cred()){
    var mostra = function (){ var t = Number(ls(SC)) || 0; if (t < AVISO && t > 0) faixa('👤 Jogando sem conta: o progresso some em ' + Math.ceil((LIMITE - t) / 60000) + ' min. Toque pra criar conta!', '#2d6a4f'); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mostra); else mostra();
    setInterval(tiqueSemConta, 5000);
  }

  // painel ADM do Davi — só carrega pra essas contas (usa a função pública: esse pedaço do arquivo é outra função,
  // não enxerga o "ehInfinito" de lá de cima)
  try {
    if (window.CoguCoins && window.CoguCoins.infinito()) {
      var sa = document.createElement('script'); sa.src = '/adm.js?t=' + Math.floor(Date.now() / 600000); sa.async = true; (document.head || document.documentElement).appendChild(sa);
    }
  } catch (e) {}
})();

/* === 🎃 EVENTO DE HALLOWEEN (até 02/11) ===
   Anota pras MISSÕES de cada jogo: minutos jogados em cada jogo e moedas ganhas jogando.
   As missões (separadas por jogo) e a lojinha ficam no botão 🎃 da página inicial. */
(function () {
  var FIM = new Date(2026, 10, 3).getTime();        // acaba no fim do dia 02/11/2026
  var K = 'halloween_partidas';                     // sem "cg_" = sobe junto com a conta
  var KT = 'halloween_tempo';                       // { pasta: segundos jogados }
  var KG = 'halloween_ganho';                       // { pasta: moedas ganhas }
  var KJ = 'halloween_jogos';                       // [pastas onde jogou 2 min]
  var PRECISA = 120;                                // segundos jogando = 1 partida completa
  var MINUTOS = [3, 10, 20];                        // missões de tempo que todo jogo tem
  var FORA = /^\/(conta|loja|cogucoins|comunidade|excluir-conta|privacidade|politica|pai-)/;
  // jogos com moeda: pasta -> [chave, campo dentro do JSON, taxa (moedas do jogo por 🍄)]
  var MOEDA = {
    zombie: ['zombie_coins', null, 40], dino: ['dino_moedas', null, 40], corrida: ['corrida_coins', null, 40],
    parkour2d: ['parkour2d_moedas', null, 40], pescaria: ['pescaria_dinheiro', null, 60], pescaria2: ['pescaria2', 'din', 120],
    brawl: ['arenaCogumeloSave', 'gold', 400], capivara: ['capivara_run_progress', 'coins', 40], capivara2: ['capivara2_moedas', null, 900],
    clicker: ['capivara_clicker_save', 'score', 500], luta: ['luta_moedas', null, 40], voador: ['voador_moedas', null, 40],
    ladrao: ['ladrao_coins', null, 300], figurinhas: ['figurinhas_moedas', null, 180], cozinha: ['cozinha_moedas', null, 40],
    cavando: ['cavando_moedas', null, 40], penaltis: ['penaltis_moedas', null, 400], meteoros: ['meteoros_moedas', null, 900],
    ninja: ['ninja_cogumelos', null, 2500], prisao: ['prisao_moedas', null, 40], golf: ['golf_coins', null, 40],
    boliche: ['boliche_coins', null, 40], barbeiro: ['barbeiro_coins', null, 40], estaciona: ['estaciona_coins', null, 100],
    furacao: ['furacao_moedas', null, 60], parkour: ['parkour_carteira', null, 80], chuva: ['chuva_coins', null, 40],
    chuva2: ['chuva2_coins', null, 40], cidade: ['cidade_moedas', null, 40], tesouro: ['tesouro_moedas', null, 40],
    portas: ['portas_moedas', null, 40], sorte: ['sorte_moedas', null, 40], laser: ['laser_coins', null, 40],
    caindo: ['caindo_moedas', null, 40], quiz: ['quiz_moedas', null, 40], emojiquiz: ['emojiquiz_moedas', null, 40],
    pais: ['pais_moedas', null, 40], aviao: ['avc_vitorias', null, 20]
  };
  function redondo(n) { var mag = Math.pow(10, Math.max(0, String(Math.round(n)).length - 2)); return Math.max(1, Math.round(n / mag) * mag); }
  // quantas moedas cada missão de moeda pede: [fácil, difícil]
  function alvoMoedas(pasta) { var m = MOEDA[pasta]; return m ? [redondo(m[2] * 5), redondo(m[2] * 25)] : null; }
  function partidas() { try { return parseInt(localStorage.getItem(K) || '0', 10) || 0; } catch (e) { return 0; } }
  function leJ(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function gravaJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  window.cgHalloween = { partidas: partidas, ativo: function () { return Date.now() < FIM; }, PRECISA: PRECISA, MINUTOS: MINUTOS,
    alvoMoedas: alvoMoedas, temMoeda: function (p) { return !!MOEDA[p]; },
    tempo: function () { return leJ(KT, {}); }, ganho: function () { return leJ(KG, {}); }, jogos: function () { return leJ(KJ, []); } };
  if (Date.now() >= FIM || location.pathname === '/' || FORA.test(location.pathname)) return;
  var pasta = location.pathname.split('/')[1] || '';
  if (!pasta) return;

  function moedaAgora() {
    var m = MOEDA[pasta];
    try {
      var raw = localStorage.getItem(m[0]);
      if (raw === null) return 0;
      if (m[1]) { var v = JSON.parse(raw); return Number((v && v[m[1]]) || 0) || 0; }
      return parseInt(raw, 10) || 0;
    } catch (e) { return 0; }
  }
  var ultimo = MOEDA[pasta] ? moedaAgora() : 0;
  // trocou Cogu Coins pela moeda do jogo? isso não conta como moeda ganha jogando
  if (MOEDA[pasta]) window.addEventListener('cogucoins', function () { setTimeout(function () { ultimo = moedaAgora(); }, 50); });

  function avisa() {
    try {
      var d = document.createElement('a');
      d.href = '/#halloween=' + pasta;
      d.textContent = '🎃 Missão de Halloween completa! Toque aqui pra pegar seus 🍬 Doces';
      d.style.cssText = 'position:fixed; left:50%; top:14px; transform:translateX(-50%); z-index:2147481600;' +
        'background:#ff7a00; color:#fff; font:bold 15px Arial,Helvetica,sans-serif; padding:10px 18px;' +
        'border-radius:16px; box-shadow:0 4px 16px rgba(0,0,0,.5); text-decoration:none; transition:opacity .6s; text-align:center; max-width:90vw;';
      document.body.appendChild(d);
      setTimeout(function () { d.style.opacity = '0'; }, 4500);
      setTimeout(function () { d.remove(); }, 5200);
    } catch (e) {}
  }

  var jogado = 0, contou = false;
  setInterval(function () {
    if (document.hidden) return;                    // aba escondida não conta
    jogado += 5;
    var t = leJ(KT, {}), antes = t[pasta] || 0; t[pasta] = antes + 5; gravaJ(KT, t);
    var completou = MINUTOS.some(function (mi) { return antes < mi * 60 && t[pasta] >= mi * 60; });
    if (MOEDA[pasta]) {
      var m = moedaAgora();
      if (m > ultimo) {
        var g = leJ(KG, {}), ga = g[pasta] || 0; g[pasta] = ga + (m - ultimo); gravaJ(KG, g);
        completou = completou || alvoMoedas(pasta).some(function (a) { return ga < a && g[pasta] >= a; });
      }
      ultimo = m;
    }
    if (completou) avisa();
    if (jogado < PRECISA || contou) return;
    contou = true;
    try { localStorage.setItem(K, String(partidas() + 1)); } catch (e) {}
    var js = leJ(KJ, []); if (js.indexOf(pasta) < 0) { js.push(pasta); gravaJ(KJ, js); }
  }, 5000);
})();

/* === ⏱️ TEMPO EM CADA JOGO ===
   Os jogos antigos já contam o tempo pelo stats.js (initStats). Este pedaço conta nos que
   NÃO usam o stats.js (Arena 2, Kart, Torre...), só com o jogo aparecendo na tela.
   Fica no mesmo lugar ('cogumelo_playtime', sobe junto com a conta) e aparece no perfil. */
(function () {
  // até a v601 o stats.js contava com a aba escondida (ex.: 11h na Caça ao Tesouro sem jogar):
  // zera UMA vez o tempo velho de todo mundo e começa a contar certo
  try {
    if (!localStorage.getItem('playtime_zerado_v602')) {
      localStorage.setItem('cogumelo_playtime', '{}');
      localStorage.setItem('playtime_zerado_v602', '1');
    }
  } catch (e) {}
  var pasta = (location.pathname.split('/')[1] || '').toLowerCase();
  if (!pasta || /^(conta|loja|cogucoins|comunidade|excluir-conta|privacidade|politica|sugestoes|controle|assets)$/.test(pasta)) return;
  var ultimo = Date.now();
  setInterval(function () {
    var agora = Date.now(), dt = Math.round((agora - ultimo) / 1000);
    ultimo = agora;
    if (document.hidden || dt <= 0 || dt > 30) return;            // aba escondida ou computador dormindo: não conta
    try { if (typeof currentGame !== 'undefined' && currentGame) return; } catch (e) {}   // esse jogo já conta pelo stats.js
    try {
      var t = JSON.parse(localStorage.getItem('cogumelo_playtime') || '{}');
      t[pasta] = (t[pasta] || 0) + dt;
      t.total = (t.total || 0) + dt;
      localStorage.setItem('cogumelo_playtime', JSON.stringify(t));
    } catch (e) {}
  }, 5000);
})();

/* === 🎉 MEGA EVENTO (até 22/11) ===
   TODO jogo do site participa! Anota pras MISSÕES de cada jogo: minutos jogados e moedas ganhas.
   Completou a missão = ganha Cogu Coins DE VERDADE na hora (bastante!). Fica no botão 🎉 da home. */
(function () {
  var FIM = new Date(2026, 10, 23).getTime();        // acaba no fim do dia 22/11/2026
  var KT = 'mega_tempo';                             // { pasta: segundos jogados }
  var KG = 'mega_ganho';                             // { pasta: moedas ganhas }
  var MINUTOS = [3, 10, 20];                         // missões de tempo que todo jogo tem
  var FORA = /^\/(conta|loja|cogucoins|comunidade|excluir-conta|privacidade|politica|pai-|sugestoes)/;
  // jogos com moeda: pasta -> [chave, campo dentro do JSON, taxa (moedas do jogo por 🍄)]
  var MOEDA = {
    zombie: ['zombie_coins', null, 40], dino: ['dino_moedas', null, 40], corrida: ['corrida_coins', null, 40],
    parkour2d: ['parkour2d_moedas', null, 40], pescaria: ['pescaria_dinheiro', null, 60], pescaria2: ['pescaria2', 'din', 120],
    brawl: ['arenaCogumeloSave', 'gold', 400], capivara: ['capivara_run_progress', 'coins', 40], capivara2: ['capivara2_moedas', null, 900],
    clicker: ['capivara_clicker_save', 'score', 500], luta: ['luta_moedas', null, 40], voador: ['voador_moedas', null, 40],
    ladrao: ['ladrao_coins', null, 300], figurinhas: ['figurinhas_moedas', null, 180], cozinha: ['cozinha_moedas', null, 40],
    cavando: ['cavando_moedas', null, 40], penaltis: ['penaltis_moedas', null, 400], meteoros: ['meteoros_moedas', null, 900],
    ninja: ['ninja_cogumelos', null, 2500], prisao: ['prisao_moedas', null, 40], golf: ['golf_coins', null, 40],
    boliche: ['boliche_coins', null, 40], barbeiro: ['barbeiro_coins', null, 40], estaciona: ['estaciona_coins', null, 100],
    furacao: ['furacao_moedas', null, 60], parkour: ['parkour_carteira', null, 80], chuva: ['chuva_coins', null, 40],
    chuva2: ['chuva2_coins', null, 40], cidade: ['cidade_moedas', null, 40], tesouro: ['tesouro_moedas', null, 40],
    portas: ['portas_moedas', null, 40], sorte: ['sorte_moedas', null, 40], laser: ['laser_coins', null, 40],
    caindo: ['caindo_moedas', null, 40], quiz: ['quiz_moedas', null, 40], emojiquiz: ['emojiquiz_moedas', null, 40],
    pais: ['pais_moedas', null, 40], aviao: ['avc_vitorias', null, 20]
  };
  function redondo(n) { var mag = Math.pow(10, Math.max(0, String(Math.round(n)).length - 2)); return Math.max(1, Math.round(n / mag) * mag); }
  function alvoMoedas(pasta) { var m = MOEDA[pasta]; return m ? [redondo(m[2] * 5), redondo(m[2] * 25)] : null; }
  function leJ(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function gravaJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  window.cgMegaEvento = { ativo: function () { return Date.now() < FIM; }, MINUTOS: MINUTOS,
    alvoMoedas: alvoMoedas, temMoeda: function (p) { return !!MOEDA[p]; },
    tempo: function () { return leJ(KT, {}); }, ganho: function () { return leJ(KG, {}); } };
  if (Date.now() >= FIM || location.pathname === '/' || FORA.test(location.pathname)) return;
  var pasta = location.pathname.split('/')[1] || '';
  if (!pasta) return;

  function moedaAgora() {
    var m = MOEDA[pasta];
    try {
      var raw = localStorage.getItem(m[0]);
      if (raw === null) return 0;
      if (m[1]) { var v = JSON.parse(raw); return Number((v && v[m[1]]) || 0) || 0; }
      return parseInt(raw, 10) || 0;
    } catch (e) { return 0; }
  }
  var ultimo = MOEDA[pasta] ? moedaAgora() : 0;
  // trocou Cogu Coins pela moeda do jogo? isso não conta como moeda ganha jogando
  if (MOEDA[pasta]) window.addEventListener('cogucoins', function () { setTimeout(function () { ultimo = moedaAgora(); }, 50); });

  function avisa() {
    try {
      var d = document.createElement('a');
      d.href = '/#mega=' + pasta;
      d.textContent = '🎉 Missão do Mega Evento completa! Toque aqui pra pegar suas Cogu Coins';
      d.style.cssText = 'position:fixed; left:50%; top:14px; transform:translateX(-50%); z-index:2147481600;' +
        'background:#ff2a6a; color:#fff; font:bold 15px Arial,Helvetica,sans-serif; padding:10px 18px;' +
        'border-radius:16px; box-shadow:0 4px 16px rgba(0,0,0,.5); text-decoration:none; transition:opacity .6s; text-align:center; max-width:90vw;';
      document.body.appendChild(d);
      setTimeout(function () { d.style.opacity = '0'; }, 4500);
      setTimeout(function () { d.remove(); }, 5200);
    } catch (e) {}
  }

  var jogado = 0;
  setInterval(function () {
    if (document.hidden) return;                    // aba escondida não conta
    jogado += 5;
    var t = leJ(KT, {}), antes = t[pasta] || 0; t[pasta] = antes + 5; gravaJ(KT, t);
    var completou = MINUTOS.some(function (mi) { return antes < mi * 60 && t[pasta] >= mi * 60; });
    if (MOEDA[pasta]) {
      var m = moedaAgora();
      if (m > ultimo) {
        var g = leJ(KG, {}), ga = g[pasta] || 0; g[pasta] = ga + (m - ultimo); gravaJ(KG, g);
        completou = completou || alvoMoedas(pasta).some(function (a) { return ga < a && g[pasta] >= a; });
      }
      ultimo = m;
    }
    if (completou) avisa();
  }, 5000);
})();

/* === 📊 conta as jogadas de cada jogo (jogadas.js) === */
(function () {
  try { var s = document.createElement('script'); s.src = '/jogadas.js?v=1'; s.async = true; document.head.appendChild(s); } catch (e) {}
})();
