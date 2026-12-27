/* === 📊 CONTADOR DE JOGADAS ===
   Conta 1 jogada por dia, por jogo, em cada navegador, depois de 15 s com o jogo na tela.
   Manda só o nome da pasta do jogo: nada sobre a pessoa.
   Liga sozinho: enquanto o servidor não tiver a ação 'jogada', ele desiste e tenta só na próxima sessão.
   Quem carrega: cogucoins.js (quase todos os jogos) e o /bingo/. Pedido pro servidor: PEDIDO-JOGADAS-PAPAI.md */
(function () {
  if (window.cgJogadas) return; window.cgJogadas = 1;
  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com';
  var pasta = (location.pathname.split('/')[1] || '').toLowerCase();
  if (!/(^|\.)cogumelogames\.com\.br$/.test(location.hostname)) return;   // teste no computador não conta
  if (!/^[a-z0-9-]{2,30}$/.test(pasta) || /^(conta|loja|cogucoins|comunidade|excluir-conta|privacidade|politica|sugestoes|controle|assets|visitas|demo3d|lab|lite|tools)$/.test(pasta)) return;
  var visto = 0, t = setInterval(function () {
    if (document.hidden) return;
    if (++visto < 15) return;
    clearInterval(t);
    try {
      if (sessionStorage.getItem('cg_jogadas_off')) return;
      var hoje = new Date().toISOString().slice(0, 10), d = JSON.parse(localStorage.getItem('cg_jogadas_dia') || '{}') || {};
      if (d.dia !== hoje) d = { dia: hoje, j: [] };
      if (d.j.indexOf(pasta) >= 0) return;
      fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ acao: 'jogada', jogo: pasta }) })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r || !r.ok) { sessionStorage.setItem('cg_jogadas_off', '1'); return; }
          d.j.push(pasta); localStorage.setItem('cg_jogadas_dia', JSON.stringify(d));
        }).catch(function () {});
    } catch (e) {}
  }, 1000);
})();
