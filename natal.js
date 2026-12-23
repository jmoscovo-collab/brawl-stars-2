/* === 🎄 EVENTO DE NATAL 2026 — ideia do Davi (v724, v759) ===
   Botão na home (no lugar dos Ranks) abre o painel:
   🎁 Calendário do Advento: 1 portinha por dia de 1 a 25/12 com Cogu Coins de graça (dá pra abrir os dias que passaram)
   🛒 Loja de Natal: decorações bem baratas pra home (neve, pisca-pisca, árvore, trenó, música...) — liga/desliga
   🎡 Sorteio: inscrição de 100 Cogu Coins, roleta com o nome de todo mundo girando bem devagar
       até 15/12/2026 às 20h. Prêmio: 2,5 BILHÕES de Cogu Coins.
   🎡 Mega Sorteio (v759): mesma lista de participantes (quem já tá inscrito já concorre, sem
       precisar entrar de novo), roleta bem mais rápida, vai até meia-noite de 15/01/2027.
       Prêmio: 1 TRILHÃO de Cogu Coins.
   Os sorteios usam o placar global que já existe (ranking_enviar/ranking_top, jogo 'sorteio-natal-2026'):
   todo mundo vê a mesma lista e o ganhador é calculado igual em todos os aparelhos.
   Depois do fim do Mega Sorteio o botão some sozinho (as decorações compradas também desligam). */
(function () {
  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com';
  var JOGO = 'sorteio-natal-2026';
  var FIM_SORTEIO = Date.parse('2026-12-15T20:00:00-03:00');
  var FIM_SORTEIO2 = Date.parse('2027-01-15T00:00:00-03:00');
  var FIM_EVENTO = Date.parse('2027-01-16T00:00:00-03:00');
  var INSCRICAO = 100, PREMIO = 2500000000, PREMIO2 = 1000000000000;
  var CHAVE = 'natal26';                     // não começa com cg_ → viaja pra nuvem junto com a conta
  if (Date.now() > FIM_EVENTO) { var b0 = document.getElementById('btnNatal'); if (b0) b0.style.display = 'none'; return; }

  function le() { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; } }
  var S = le(); S.itens = S.itens || []; S.ligados = S.ligados || {}; S.cal = S.cal || [];
  function grava() { try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) {} }
  function eu() { return localStorage.getItem('cg_usuario') || ''; }
  function CC() { return window.CoguCoins; }
  function fmt(n) { return Number(n).toLocaleString('pt-BR'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dataBR() { var d = new Date(Date.now() - 3 * 3600e3); return { dia: d.getUTCDate(), mes: d.getUTCMonth() + 1, ano: d.getUTCFullYear() }; }

  // ================= DECORAÇÕES =================
  var ITENS = [
    ['neve', '❄️', 'Neve caindo', 'Flocos de neve caindo na home inteira', 10],
    ['pisca', '💡', 'Pisca-pisca', 'Luzinhas coloridas piscando lá em cima', 15],
    ['meias', '🧦', 'Meias de Natal', 'Meias penduradas no pisca-pisca', 10],
    ['arvore', '🎄', 'Árvore de Natal', 'Uma árvore enorme no cantinho da tela', 20],
    ['estrela', '⭐', 'Estrela da árvore', 'Estrela brilhando em cima da árvore', 10],
    ['presentes', '🎁', 'Presentes', 'Presentes embaixo da árvore', 10],
    ['boneco', '⛄', 'Boneco de neve', 'Um boneco de neve no outro canto', 15],
    ['treno', '🛷', 'Trenó do Papai Noel', 'O Papai Noel passa voando de vez em quando', 30],
    ['gorro', '🎅', 'Gorro no título', 'O título do site ganha gorro de Papai Noel', 10],
    ['cards', '🌨️', 'Neve nos jogos', 'Os cards dos jogos ficam com neve em cima', 25],
    ['fundo', '🌌', 'Noite de Natal', 'Fundo de noite azul com estrelinhas', 20],
    ['sinos', '🔔', 'Sininhos', 'Toca um sininho quando você clica num jogo', 20],
    ['musica', '🎶', 'Música de Natal', 'Jingle Bells tocando baixinho (liga no primeiro clique)', 30]
  ];
  function ligado(id) { return S.itens.indexOf(id) >= 0 && S.ligados[id] !== false; }
  var camada = null, neveCv = null, neveRaf = 0;
  function css() {
    if (document.getElementById('natalCss')) return;
    var s = document.createElement('style'); s.id = 'natalCss';
    s.textContent =
      '#natalDeco{position:fixed;inset:0;pointer-events:none;z-index:40;overflow:hidden}' +
      '#natalDeco .pisca{position:absolute;top:0;left:0;right:0;height:34px;display:flex;justify-content:space-around;align-items:flex-start;border-top:3px solid #1b4d1b}' +
      '#natalDeco .pisca i{width:12px;height:18px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;margin-top:3px;animation:natalPisca 1.2s infinite alternate}' +
      '@keyframes natalPisca{from{opacity:.3;filter:brightness(.6)}to{opacity:1;filter:brightness(1.4) drop-shadow(0 0 6px currentColor)}}' +
      '#natalDeco .meias{position:absolute;top:22px;left:0;right:0;display:flex;justify-content:space-around;font-size:26px}' +
      '#natalDeco .meias span{animation:natalBalanca 3s ease-in-out infinite alternate;transform-origin:top center}' +
      '@keyframes natalBalanca{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}' +
      '#natalDeco .arvore{position:absolute;left:6px;bottom:0;font-size:min(22vw,150px);line-height:1;filter:drop-shadow(0 0 12px rgba(80,255,120,.4))}' +
      '#natalDeco .estrela{position:absolute;left:calc(6px + min(11vw,75px));bottom:calc(min(22vw,150px) - 12px);transform:translateX(-50%);font-size:min(7vw,44px);animation:natalGira 4s linear infinite;filter:drop-shadow(0 0 10px #ffd700)}' +
      '@keyframes natalGira{from{transform:translateX(-50%) rotate(0)}to{transform:translateX(-50%) rotate(360deg)}}' +
      '#natalDeco .presentes{position:absolute;left:min(18vw,120px);bottom:0;font-size:min(8vw,46px)}' +
      '#natalDeco .boneco{position:absolute;right:8px;bottom:0;font-size:min(16vw,110px)}' +
      '#natalDeco .treno{position:absolute;top:12%;left:-260px;font-size:42px;white-space:nowrap;animation:natalVoa 26s linear infinite}' +
      '@keyframes natalVoa{0%{left:-260px;top:14%}45%{left:110vw;top:6%}100%{left:110vw;top:6%}}' +
      'body.natal-fundo{background:radial-gradient(ellipse at 50% 0%,#1a3a6a 0%,#0a1530 55%,#050a18 100%) fixed!important}' +
      'body.natal-cards .game-card{position:relative}' +
      'body.natal-cards .game-card::after{content:"";position:absolute;left:-2px;right:-2px;top:-8px;height:16px;border-radius:12px 12px 8px 8px;pointer-events:none;' +
      'background:radial-gradient(circle at 10px 10px,#fff 8px,transparent 9px) 0 0/22px 16px repeat-x,linear-gradient(#fff,#e8f4ff);filter:drop-shadow(0 2px 2px rgba(0,0,0,.25))}' +
      '.natal-gorro{display:inline-block;transform:rotate(-20deg) translateY(-6px);margin-right:4px}' +
      '#btnNatal{animation:natalBrilha 2s ease-in-out infinite alternate}@keyframes natalBrilha{from{box-shadow:0 0 10px rgba(255,60,60,.5)}to{box-shadow:0 0 24px rgba(80,255,120,.8)}}' +
      // painel
      '#natalPainel{position:fixed;inset:0;z-index:99980;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;font-family:inherit}' +
      '#natalPainel .cx{width:min(620px,95vw);max-height:90vh;overflow:auto;background:linear-gradient(180deg,#5a0f12,#1b2e14);border:3px solid #ffd23a;border-radius:20px;padding:14px;color:#fff;box-shadow:0 0 40px rgba(255,210,58,.4)}' +
      '#natalPainel h2{text-align:center;margin:4px 0 6px;font-size:24px}#natalPainel .sub{text-align:center;font-size:13px;opacity:.85;margin-bottom:8px}' +
      '#natalPainel .abas{display:flex;gap:6px;justify-content:center;margin-bottom:10px;flex-wrap:wrap}' +
      '#natalPainel .abas button{border:2px solid #ffd23a;background:rgba(0,0,0,.35);color:#fff;border-radius:14px;padding:7px 12px;font-weight:bold;font-size:14px;cursor:pointer;width:auto;margin:0}' +
      '#natalPainel .abas button.at{background:#ffd23a;color:#5a0f12}' +
      '#natalPainel .x{float:right;background:none;border:none;color:#fff;font-size:22px;cursor:pointer;width:auto;margin:0;padding:0 4px}' +
      '#natalPainel .cal{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}' +
      '#natalPainel .porta{aspect-ratio:1;border-radius:12px;border:2px solid #ffd23a;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:bold;cursor:pointer;font-size:20px;background:linear-gradient(135deg,#b3141c,#7a0c12)}' +
      '#natalPainel .porta:nth-child(even){background:linear-gradient(135deg,#1f7a2e,#11501c)}' +
      '#natalPainel .porta small{font-size:10px;font-weight:normal}' +
      '#natalPainel .porta.aberta{background:rgba(255,255,255,.08)!important;border-color:#555;cursor:default;font-size:13px}' +
      '#natalPainel .porta.fechada{opacity:.45;cursor:not-allowed}' +
      '#natalPainel .porta.hoje{animation:natalBrilha 1s infinite alternate}' +
      '#natalPainel .it{display:flex;align-items:center;gap:10px;background:rgba(0,0,0,.3);border-radius:12px;padding:8px;margin:6px 0}' +
      '#natalPainel .it .e{font-size:30px;width:42px;text-align:center}#natalPainel .it .t{flex:1;font-size:12px}#natalPainel .it .t b{font-size:15px}' +
      '#natalPainel .it button,#natalPainel .bt{border:none;border-radius:10px;padding:8px 12px;font-weight:bold;cursor:pointer;font-size:13px;width:auto;margin:0;background:#ffd23a;color:#5a0f12}' +
      '#natalPainel .it button.on{background:#3ddc84;color:#062}#natalPainel .it button.off{background:#555;color:#ddd}' +
      '#natalPainel .bt:disabled{background:#555;color:#aaa;cursor:default}' +
      '#natalPainel canvas{display:block;margin:4px auto;max-width:100%}' +
      '#natalPainel .info{text-align:center;font-size:14px;margin:6px 0}#natalPainel .grande{font-size:20px;font-weight:bold;color:#ffd23a}';
    document.head.appendChild(s);
  }
  function aplicaDecor() {
    css();
    if (!camada) { camada = document.createElement('div'); camada.id = 'natalDeco'; document.body.appendChild(camada); }
    var h = '';
    if (ligado('pisca')) { var cores = ['#ff3b3b', '#ffd23a', '#3ddc84', '#4aa8ff', '#ff6bd5']; h += '<div class="pisca">'; for (var i = 0; i < 26; i++) h += '<i style="background:' + cores[i % 5] + ';color:' + cores[i % 5] + ';animation-delay:' + (i % 4) * .3 + 's"></i>'; h += '</div>'; }
    if (ligado('meias')) h += '<div class="meias"><span>🧦</span><span>🧦</span><span>🧦</span><span>🧦</span><span>🧦</span></div>';
    if (ligado('arvore')) h += '<div class="arvore">🎄</div>';
    if (ligado('estrela') && ligado('arvore')) h += '<div class="estrela">⭐</div>';
    if (ligado('presentes')) h += '<div class="presentes">🎁🎁</div>';
    if (ligado('boneco')) h += '<div class="boneco">⛄</div>';
    if (ligado('treno')) h += '<div class="treno">🦌🦌🛷🎅</div>';
    camada.innerHTML = h;
    document.body.classList.toggle('natal-fundo', ligado('fundo'));
    document.body.classList.toggle('natal-cards', ligado('cards'));
    var tit = document.querySelector('h1');
    var g = document.querySelector('.natal-gorro');
    if (ligado('gorro') && tit && !g) { var sp = document.createElement('span'); sp.className = 'natal-gorro'; sp.textContent = '🎅'; tit.insertBefore(sp, tit.firstChild); }
    if (!ligado('gorro') && g) g.remove();
    if (ligado('neve')) ligaNeve(); else desligaNeve();
    if (!ligado('musica')) paraMusica();
  }
  function ligaNeve() {
    if (neveCv) return;
    neveCv = document.createElement('canvas'); neveCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    camada.appendChild(neveCv);
    var cx = neveCv.getContext('2d'), fl = [], ult = 0;
    for (var i = 0; i < 70; i++) fl.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.6, v: .02 + Math.random() * .05, f: Math.random() * 6 });
    function quadro(ts) {
      neveRaf = requestAnimationFrame(quadro);
      if (ts - ult < 40 || document.hidden) return; // ~25fps é suficiente pra neve
      var dt = Math.min(.1, (ts - ult) / 1000); ult = ts;
      if (!neveCv.parentNode) camada.appendChild(neveCv);
      var W = neveCv.width = innerWidth, H = neveCv.height = innerHeight;
      cx.clearRect(0, 0, W, H); cx.fillStyle = 'rgba(255,255,255,.85)';
      fl.forEach(function (p) { p.y += p.v * dt * 3; p.x += Math.sin(ts / 1500 + p.f) * .0006; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
        cx.beginPath(); cx.arc(p.x * W, p.y * H, p.r, 0, 7); cx.fill(); });
    }
    neveRaf = requestAnimationFrame(quadro);
  }
  function desligaNeve() { if (neveCv) { cancelAnimationFrame(neveRaf); neveCv.remove(); neveCv = null; } }
  // 🔔 sininho e 🎶 Jingle Bells (sintetizados, baixinho)
  var AC = null;
  function ac() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} return AC; }
  function nota(f, t0, dur, vol, tipo) { var a = ac(); if (!a) return; var o = a.createOscillator(), g = a.createGain(); o.type = tipo || 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0005, t0 + dur); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + .05); }
  function sino() { var a = ac(); if (!a) return; var t = a.currentTime; nota(1568, t, .8, .06, 'sine'); nota(2093, t + .05, .6, .04, 'sine'); nota(3136, t, .3, .02, 'sine'); }
  document.addEventListener('click', function (e) { if (ligado('sinos') && e.target.closest && e.target.closest('.game-card')) sino(); if (ligado('musica')) tocaMusica(); }, true);
  var MUS = [[659, 1], [659, 1], [659, 2], [659, 1], [659, 1], [659, 2], [659, 1], [784, 1], [523, 1.5], [587, .5], [659, 4], [698, 1], [698, 1], [698, 1.5], [698, .5], [698, 1], [659, 1], [659, 1], [659, .5], [659, .5], [659, 1], [587, 1], [587, 1], [659, 1], [587, 2], [784, 2]];
  var musTimer = null;
  function tocaMusica() {
    if (musTimer || !ac()) return;
    if (AC.state === 'suspended') AC.resume();
    function volta() {
      var t = AC.currentTime + .05, b = .22;
      MUS.forEach(function (n) { nota(n[0], t, n[1] * b * .9, .035, 'triangle'); nota(n[0] / 2, t, n[1] * b * .9, .02, 'sine'); t += n[1] * b; });
      musTimer = setTimeout(volta, (t - AC.currentTime) * 1000 + 2500);
    }
    volta();
  }
  function paraMusica() { clearTimeout(musTimer); musTimer = null; }

  // ================= PAINEL =================
  var aba = 'cal', painel = null, rodaRaf = 0, rodaRaf2 = 0, lista = [], listaEm = 0, carregando = false;
  function abre(a) { css(); aba = a || aba; if (!painel) { painel = document.createElement('div'); painel.id = 'natalPainel'; document.body.appendChild(painel);
      painel.addEventListener('click', clique); } desenha(); }
  function fecha() { if (painel) { painel.remove(); painel = null; } cancelAnimationFrame(rodaRaf); cancelAnimationFrame(rodaRaf2); }
  function msg(t) { var m = painel && painel.querySelector('.msg'); if (m) { m.textContent = t; setTimeout(function () { if (m.textContent === t) m.textContent = ''; }, 3500); } }
  function premioDia(d) { return d === 25 ? 10000 : 500 + d * 100; }
  function desenha() {
    if (!painel) return;
    cancelAnimationFrame(rodaRaf); cancelAnimationFrame(rodaRaf2);
    var h = '<div class="cx"><button class="x" data-a="fecha">✖</button><h2>🎄 Evento de Natal 🎅</h2>' +
      '<div class="sub">Saldo: <b>🍄 ' + (CC() ? CC().texto ? CC().texto() : fmt(CC().saldo()) : '0') + '</b> Cogu Coins</div>' +
      '<div class="abas">' + [['cal', '🎁 Calendário'], ['loja', '🛒 Loja de Natal'], ['sorteio', '🎡 Sorteio'], ['sorteio2', '🎡 Mega Sorteio']].map(function (b) { return '<button data-aba="' + b[0] + '" class="' + (aba === b[0] ? 'at' : '') + '">' + b[1] + '</button>'; }).join('') + '</div>';
    var hoje = dataBR(), dezembro = hoje.ano === 2026 && hoje.mes === 12;
    if (aba === 'cal') {
      h += '<div class="sub">Abra uma portinha por dia e ganhe Cogu Coins <b>de graça</b>! Perdeu um dia? Dá pra abrir depois. 🎁</div><div class="cal">';
      for (var d = 1; d <= 25; d++) {
        var aberta = S.cal.indexOf(d) >= 0, pode = dezembro && d <= hoje.dia;
        h += '<div class="porta ' + (aberta ? 'aberta' : pode ? (d === hoje.dia ? 'hoje' : '') : 'fechada') + '" data-dia="' + d + '">' +
          (aberta ? '✅<small>+' + fmt(premioDia(d)) + '</small>' : (d === 25 ? '🎅' : d) + '<small>' + (pode ? 'abrir!' : '🔒') + '</small>') + '</div>';
      }
      h += '</div>';
    } else if (aba === 'loja') {
      h += '<div class="sub">Tudo baratinho! As decorações aparecem aqui na home. Toque de novo pra ligar ou desligar. 🎄</div>';
      ITENS.forEach(function (it) {
        var tem = S.itens.indexOf(it[0]) >= 0, on = ligado(it[0]);
        h += '<div class="it"><div class="e">' + it[1] + '</div><div class="t"><b>' + it[2] + '</b><br>' + it[3] + '</div>' +
          '<button data-item="' + it[0] + '" class="' + (tem ? (on ? 'on' : 'off') : '') + '">' + (tem ? (on ? 'LIGADO' : 'desligado') : '🍄 ' + it[4]) + '</button></div>';
      });
    } else if (aba === 'sorteio') {
      var acabou = Date.now() >= FIM_SORTEIO;
      h += '<div class="info">Prêmio: <span class="grande">🍄 2,5 BILHÕES</span> de Cogu Coins!</div>' +
        '<canvas width="340" height="340" id="natalRoda"></canvas>' +
        '<div class="info" id="natalConta"></div><div class="info" id="natalQtd">' + (carregando && !lista.length ? 'Carregando os nomes... ⏳' : lista.length + ' participante(s)') + '</div>';
      if (!acabou) {
        if (!eu()) h += '<div class="info">🔑 <a href="/conta/" style="color:#ffd23a">Entre na sua conta</a> pra participar (o prêmio vai pra conta!)</div>';
        else if (S.inscrito || lista.indexOf(eu()) >= 0) h += '<div class="info">✅ <b>Você está participando!</b> Boa sorte, ' + esc(eu()) + '! 🍀</div>';
        else h += '<div class="info"><button class="bt" data-a="inscreve">🎟️ Participar por 🍄 ' + INSCRICAO + '</button></div>';
      }
      h += '<div class="sub">A roleta gira bem devagar e para no dia <b>15/12/2026 às 20h</b>. Quem estiver no ponteiro ganha!</div>';
    } else {
      var acabou2 = Date.now() >= FIM_SORTEIO2;
      h += '<div class="info">Prêmio: <span class="grande">🍄 1 TRILHÃO</span> de Cogu Coins!</div>' +
        '<canvas width="340" height="340" id="natalRoda2"></canvas>' +
        '<div class="info" id="natalConta2"></div><div class="info" id="natalQtd2">' + (carregando && !lista.length ? 'Carregando os nomes... ⏳' : lista.length + ' participante(s)') + '</div>';
      if (!acabou2) {
        if (!eu()) h += '<div class="info">🔑 <a href="/conta/" style="color:#ffd23a">Entre na sua conta</a> pra participar (o prêmio vai pra conta!)</div>';
        else if (S.inscrito || lista.indexOf(eu()) >= 0) h += '<div class="info">✅ <b>Quem já participa do Sorteio já concorre aqui também!</b> Boa sorte, ' + esc(eu()) + '! 🍀</div>';
        else h += '<div class="info"><button class="bt" data-a="inscreve">🎟️ Participar por 🍄 ' + INSCRICAO + '</button></div>';
      }
      h += '<div class="sub">Essa roleta gira bem mais rápido e para na <b>meia-noite do dia 15/01/2027</b>. Quem estiver no ponteiro ganha o TRILHÃO!</div>';
    }
    h += '<div class="info msg" style="color:#ffd23a;min-height:20px"></div></div>';
    painel.innerHTML = h;
    if (aba === 'sorteio') { carregaLista(); roda(); }
    if (aba === 'sorteio2') { carregaLista(); roda2(); }
  }
  function clique(e) {
    if (e.target === painel) return fecha();
    var b = e.target.closest('[data-aba],[data-a],[data-dia],[data-item]'); if (!b) return;
    if (b.dataset.aba) { aba = b.dataset.aba; return desenha(); }
    if (b.dataset.a === 'fecha') return fecha();
    if (b.dataset.dia) {
      var d = +b.dataset.dia, hoje = dataBR();
      if (S.cal.indexOf(d) >= 0) return;
      if (!(hoje.ano === 2026 && hoje.mes === 12 && d <= hoje.dia)) return msg('🔒 Essa portinha só abre no dia ' + d + '/12!');
      S.cal.push(d); grava();
      if (CC()) CC().ganha(premioDia(d));
      sino(); desenha(); msg('🎁 +' + fmt(premioDia(d)) + ' Cogu Coins!');
      return;
    }
    if (b.dataset.item) {
      var id = b.dataset.item, it = ITENS.filter(function (x) { return x[0] === id; })[0];
      if (S.itens.indexOf(id) >= 0) { S.ligados[id] = !ligado(id); grava(); aplicaDecor(); return desenha(); }
      if (!CC() || !CC().gasta(it[4])) return msg('😕 Faltam Cogu Coins! Abra o calendário 🎁');
      try { CC().atualiza && CC().atualiza(); } catch (er) {}
      S.itens.push(id); S.ligados[id] = true; grava(); aplicaDecor(); sino(); desenha(); msg(it[1] + ' ' + it[2] + ' comprado!');
      return;
    }
    if (b.dataset.a === 'inscreve') inscreve();
  }

  // ================= SORTEIO =================
  function carregaLista(forca) {
    if (carregando || (!forca && Date.now() - listaEm < 30000)) return;
    carregando = true;
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ acao: 'ranking_top', jogo: JOGO }) })
      .then(function (r) { return r.json(); }).then(function (j) {
        carregando = false; listaEm = Date.now();
        var nomes = (j.top || []).map(function (x) { return String(x.nome || ''); }).filter(Boolean);
        nomes = nomes.filter(function (n, i) { return nomes.indexOf(n) === i; }).sort(function (a, b) { return a.localeCompare(b); });
        lista = nomes;
        var q = document.getElementById('natalQtd'); if (q) q.textContent = lista.length + ' participante(s)';
        var q2 = document.getElementById('natalQtd2'); if (q2) q2.textContent = lista.length + ' participante(s)';
        if (painel && (aba === 'sorteio' || aba === 'sorteio2') && eu() && lista.indexOf(eu()) >= 0 && !S.inscrito) { S.inscrito = true; grava(); desenha(); }
        confereGanhador(); confereGanhador2();
      }).catch(function () { carregando = false; });
  }
  function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ganhador() { return lista.length ? lista[hashStr('natal2026|' + lista.join('|')) % lista.length] : null; }
  function ganhador2() { return lista.length ? lista[hashStr('natal2026-mega|' + lista.join('|')) % lista.length] : null; }
  var VOLTA = 15 * 60 * 1000; // uma volta inteira a cada 15 minutos: super devagar!
  var VOLTA2 = 3 * 60 * 1000; // mega sorteio gira bem mais rápido: uma volta a cada 3 minutos!
  function anguloAgora() {
    var n = Math.max(1, lista.length), seg = Math.PI * 2 / n, w = lista.length ? lista.indexOf(ganhador()) : 0;
    var alvo = -Math.PI / 2 - (w + .5) * seg;
    var falta = Math.max(0, FIM_SORTEIO - Date.now());
    return alvo - (falta / VOLTA) * Math.PI * 2;
  }
  function anguloAgora2() {
    var n = Math.max(1, lista.length), seg = Math.PI * 2 / n, w = lista.length ? lista.indexOf(ganhador2()) : 0;
    var alvo = -Math.PI / 2 - (w + .5) * seg;
    var falta = Math.max(0, FIM_SORTEIO2 - Date.now());
    return alvo - (falta / VOLTA2) * Math.PI * 2;
  }
  function roda() {
    var cv = document.getElementById('natalRoda'); if (!cv) return;
    var x = cv.getContext('2d'), R = 160, C = 170, ult = 0;
    var cores = ['#c8102e', '#1f7a2e', '#ffd23a', '#2a5ab0', '#e85a9a', '#f07a1a'];
    function q(ts) {
      rodaRaf = requestAnimationFrame(q);
      if (ts - ult < 100) return; ult = ts; // gira tão devagar que 10 desenhos por segundo bastam
      var n = lista.length, ang = anguloAgora(), seg = Math.PI * 2 / Math.max(1, n);
      x.clearRect(0, 0, 340, 340);
      x.save(); x.translate(C, C);
      x.beginPath(); x.arc(0, 0, R + 8, 0, 7); x.fillStyle = '#ffd23a'; x.fill();
      if (!n) { x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = '#1f7a2e'; x.fill(); x.fillStyle = '#fff'; x.font = 'bold 16px sans-serif'; x.textAlign = 'center'; x.fillText('Ninguém ainda...', 0, -10); x.fillText('Seja o primeiro! 🎟️', 0, 14); }
      for (var i = 0; i < n; i++) {
        var a0 = ang + i * seg;
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0, a0 + seg); x.closePath();
        x.fillStyle = cores[i % cores.length]; if (n % cores.length === 1 && i === n - 1) x.fillStyle = cores[1]; x.fill();
        if (n <= 120) { x.save(); x.rotate(a0 + seg / 2); x.fillStyle = i % cores.length === 2 ? '#5a0f12' : '#fff';
          x.font = 'bold ' + Math.max(7, Math.min(15, 300 / n + 4)) + 'px sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle';
          x.fillText(lista[i].slice(0, 14), R - 8, 0); x.restore(); }
      }
      x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fillStyle = '#fff'; x.fill(); x.font = '30px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🎄', 0, 2);
      x.restore();
      x.beginPath(); x.moveTo(C - 14, 2); x.lineTo(C + 14, 2); x.lineTo(C, 30); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#c8102e'; x.lineWidth = 3; x.stroke();
      var el = document.getElementById('natalConta');
      if (el) {
        var falta = FIM_SORTEIO - Date.now();
        if (falta > 0) { var d = Math.floor(falta / 864e5), h = Math.floor(falta / 36e5) % 24, m = Math.floor(falta / 6e4) % 60, s = Math.floor(falta / 1e3) % 60;
          el.innerHTML = '⏳ Para de girar em <b>' + (d ? d + 'd ' : '') + h + 'h ' + m + 'min ' + s + 's</b>'; }
        else el.innerHTML = n ? '🏆 <span class="grande">GANHADOR: ' + esc(ganhador()) + '</span>' : 'O sorteio acabou.';
      }
      if (Date.now() - listaEm > 30000) carregaLista();
    }
    rodaRaf = requestAnimationFrame(q);
  }
  function roda2() {
    var cv = document.getElementById('natalRoda2'); if (!cv) return;
    var x = cv.getContext('2d'), R = 160, C = 170, ult = 0;
    var cores = ['#c8102e', '#1f7a2e', '#ffd23a', '#2a5ab0', '#e85a9a', '#f07a1a'];
    function q(ts) {
      rodaRaf2 = requestAnimationFrame(q);
      if (ts - ult < 100) return; ult = ts; // 10 desenhos por segundo bastam mesmo girando rápido
      var n = lista.length, ang = anguloAgora2(), seg = Math.PI * 2 / Math.max(1, n);
      x.clearRect(0, 0, 340, 340);
      x.save(); x.translate(C, C);
      x.beginPath(); x.arc(0, 0, R + 8, 0, 7); x.fillStyle = '#ffd23a'; x.fill();
      if (!n) { x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = '#1f7a2e'; x.fill(); x.fillStyle = '#fff'; x.font = 'bold 16px sans-serif'; x.textAlign = 'center'; x.fillText('Ninguém ainda...', 0, -10); x.fillText('Seja o primeiro! 🎟️', 0, 14); }
      for (var i = 0; i < n; i++) {
        var a0 = ang + i * seg;
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0, a0 + seg); x.closePath();
        x.fillStyle = cores[i % cores.length]; if (n % cores.length === 1 && i === n - 1) x.fillStyle = cores[1]; x.fill();
        if (n <= 120) { x.save(); x.rotate(a0 + seg / 2); x.fillStyle = i % cores.length === 2 ? '#5a0f12' : '#fff';
          x.font = 'bold ' + Math.max(7, Math.min(15, 300 / n + 4)) + 'px sans-serif'; x.textAlign = 'right'; x.textBaseline = 'middle';
          x.fillText(lista[i].slice(0, 14), R - 8, 0); x.restore(); }
      }
      x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fillStyle = '#fff'; x.fill(); x.font = '30px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🎄', 0, 2);
      x.restore();
      x.beginPath(); x.moveTo(C - 14, 2); x.lineTo(C + 14, 2); x.lineTo(C, 30); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#c8102e'; x.lineWidth = 3; x.stroke();
      var el = document.getElementById('natalConta2');
      if (el) {
        var falta = FIM_SORTEIO2 - Date.now();
        if (falta > 0) { var d = Math.floor(falta / 864e5), h = Math.floor(falta / 36e5) % 24, m = Math.floor(falta / 6e4) % 60, s = Math.floor(falta / 1e3) % 60;
          el.innerHTML = '⏳ Para de girar em <b>' + (d ? d + 'd ' : '') + h + 'h ' + m + 'min ' + s + 's</b>'; }
        else el.innerHTML = n ? '🏆 <span class="grande">GANHADOR: ' + esc(ganhador2()) + '</span>' : 'O sorteio acabou.';
      }
      if (Date.now() - listaEm > 30000) carregaLista();
    }
    rodaRaf2 = requestAnimationFrame(q);
  }
  function inscreve() {
    if (!eu()) return msg('🔑 Entre na sua conta primeiro!');
    if (Date.now() >= FIM_SORTEIO2) return msg('O sorteio já acabou!');
    if (!CC() || !CC().gasta(INSCRICAO)) return msg('😕 Precisa de 🍄 ' + INSCRICAO + ' Cogu Coins. Abra o calendário 🎁');
    try { CC().atualiza && CC().atualiza(); } catch (e) {}
    msg('Inscrevendo... ⏳');
    fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ acao: 'ranking_enviar', jogo: JOGO, nome: eu(), pontos: 1 }) })
      .then(function (r) { if (!r.ok) throw new Error('servidor'); return r.json(); })
      .then(function () { S.inscrito = true; grava(); sino(); carregaLista(true); desenha(); msg('🎟️ Você está participando! Boa sorte! 🍀'); })
      .catch(function () { if (CC()) CC().ganhaSilencioso(INSCRICAO); msg('😕 Não deu pra inscrever agora. Suas Cogu Coins voltaram. Tenta de novo!'); });
  }
  // o ganhador recebe o prêmio quando abrir a home depois do fim (uma vez só)
  function confereGanhador() {
    if (Date.now() < FIM_SORTEIO || !lista.length || !eu() || S.premioPego) return;
    if (ganhador() !== eu()) return;
    S.premioPego = true; grava();
    if (CC()) CC().ganha(PREMIO);
    setTimeout(function () { alert('🏆🎄 VOCÊ GANHOU O SORTEIO DE NATAL!\n\n+ 2.500.000.000 Cogu Coins! 🍄🍄🍄'); }, 300);
  }
  function confereGanhador2() {
    if (Date.now() < FIM_SORTEIO2 || !lista.length || !eu() || S.premioPego2) return;
    if (ganhador2() !== eu()) return;
    S.premioPego2 = true; grava();
    if (CC()) CC().ganha(PREMIO2);
    setTimeout(function () { alert('🏆🎄 VOCÊ GANHOU O MEGA SORTEIO DE NATAL!\n\n+ 1.000.000.000.000 Cogu Coins! 🍄🍄🍄'); }, 300);
  }

  // ================= COMEÇO =================
  window.CgNatal = { abre: abre, aplicaDecor: function () { S = le(); S.itens = S.itens || []; S.ligados = S.ligados || {}; S.cal = S.cal || []; aplicaDecor(); } };
  function inicia() {
    var bt = document.getElementById('btnNatal');
    if (bt) { bt.style.display = 'block'; bt.onclick = function () { abre(); }; }
    aplicaDecor();
    if (((Date.now() >= FIM_SORTEIO && !S.premioPego) || (Date.now() >= FIM_SORTEIO2 && !S.premioPego2)) && eu()) carregaLista(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia); else inicia();
})();
