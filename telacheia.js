/* === COGUMELO GAMES — botões de TELA CHEIA e SAIR (roda em todos os jogos) ===
   🏠 Sair: pergunta antes, pra ninguém perder a partida sem querer.
   Opções na tag: data-semf (o jogo usa a tecla F) e data-sosair (o jogo já tem tela cheia).
   Põe um botãozinho no canto que faz o jogo ocupar a tela inteira.
   Funciona com clique, com a tecla F e no celular. Some sozinho quando
   não dá pra usar (alguns navegadores de iPhone não deixam). */
(function () {
  if (window.__cgTelaCheia) return;
  window.__cgTelaCheia = true;

  var el = document.documentElement, TAG = document.currentScript, op = function (n) { return !!(TAG && TAG.hasAttribute(n)); };
  var SEMF = op('data-semf'), SOSAIR = op('data-sosair');

  function temSuporte() {
    return !!(el.requestFullscreen || el.webkitRequestFullscreen ||
              el.webkitRequestFullScreen || el.msRequestFullscreen);
  }
  function estaCheia() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement ||
              document.webkitCurrentFullScreenElement || document.msFullscreenElement);
  }
  function entra() {
    var f = el.requestFullscreen || el.webkitRequestFullscreen ||
            el.webkitRequestFullScreen || el.msRequestFullscreen;
    if (f) { try { f.call(el); } catch (e) {} }
  }
  function sai() {
    var f = document.exitFullscreen || document.webkitExitFullscreen ||
            document.webkitCancelFullScreen || document.msExitFullscreen;
    if (f) { try { f.call(document); } catch (e) {} }
  }
  function alterna() { estaCheia() ? sai() : entra(); }

  // caixinha no meio da tela (usada pra sair e pra dica do iPhone)
  function caixa(titulo, texto, botoes) {
    var velha = document.getElementById('cg-sair-caixa'); if (velha) velha.remove();
    var f = document.createElement('div'); f.id = 'cg-sair-caixa';
    f.style.cssText = 'position:fixed; inset:0; z-index:2147483600; background:rgba(5,3,20,.72); display:flex; align-items:center; justify-content:center; font-family:Arial,Helvetica,sans-serif;';
    var c = document.createElement('div');
    c.style.cssText = 'background:#241448; color:#fff; border:3px solid #ffcc33; border-radius:20px; padding:20px; width:min(320px,86vw); text-align:center; box-sizing:border-box;';
    var h = document.createElement('div'); h.textContent = titulo; h.style.cssText = 'font-size:23px; font-weight:bold; margin-bottom:8px;'; c.appendChild(h);
    var t = document.createElement('div'); t.textContent = texto; t.style.cssText = 'font-size:16px; opacity:.88; margin-bottom:16px; line-height:1.35;'; c.appendChild(t);
    botoes.forEach(function (b) {
      var q = document.createElement('button'); q.type = 'button'; q.textContent = b[0];
      q.style.cssText = 'display:block; width:100%; margin:8px 0 0; padding:13px; border:0; border-radius:13px; font-size:18px; font-weight:bold; cursor:pointer; color:#fff; background:' + b[1] + ';';
      q.onclick = function (e) { e.stopPropagation(); f.remove(); if (b[2]) b[2](); }; c.appendChild(q);
    });
    ['pointerdown', 'mousedown', 'touchstart', 'click', 'keydown'].forEach(function (n) { f.addEventListener(n, function (e) { e.stopPropagation(); if (n === 'click' && e.target === f) f.remove(); }); });
    f.appendChild(c); document.body.appendChild(f);
  }
  function redondo(id, baixo, nome) {
    var b = document.createElement('button'); b.id = id; b.type = 'button'; b.setAttribute('aria-label', nome); b.title = nome;
    b.style.cssText = 'position:fixed; right:10px; bottom:' + baixo + 'px; z-index:2147482000; width:44px; height:44px; border-radius:50%; border:2px solid rgba(255,255,255,.35);' +
      'background:rgba(10,10,30,.72); color:#fff; font-size:19px; cursor:pointer; padding:0; line-height:1; display:flex; align-items:center; justify-content:center; font-family:Arial,Helvetica,sans-serif; opacity:.92; touch-action:manipulation;';
    ['pointerdown', 'mousedown', 'touchstart'].forEach(function (n) { b.addEventListener(n, function (e) { e.stopPropagation(); }); });
    return b;
  }
  // se já tem botão do jogo naquele lugar, sobe até achar um lugar livre
  function acomoda(b, lugares) {
    if (!b.isConnected || document.getElementById('cg-sair-caixa')) return;
    for (var i = 0; i < lugares.length; i++) {
      var y = innerHeight - lugares[i] - 22, x = innerWidth - 32, livre = y > 60;
      [[0, 0], [-20, 0], [0, -20], [0, 20]].forEach(function (d) {
        if (!livre) return;
        document.elementsFromPoint(x + d[0], y + d[1]).forEach(function (q) {
          if (q === b) return;
          var k = q.closest('button,a,input,select,[onclick],[role=button]');
          if (k && k !== b && getComputedStyle(k).opacity !== '0' && !(k.offsetWidth > innerWidth * .8 && k.offsetHeight > innerHeight * .5)) livre = false;
        });
      });
      if (livre) { b.style.bottom = lugares[i] + 'px'; return; }
    }
  }
  var naHome = location.pathname === '/' || location.pathname === '/index.html', emQuadro = false;
  try { emQuadro = window.top !== window.self; } catch (e) { emQuadro = true; }
  if (!naHome && !emQuadro) {
    var casa = redondo('cg-sair-btn', 114, 'Sair pro site');
    casa.textContent = '🏠';
    casa.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      caixa('Sair do jogo?', 'Você vai voltar pro Cogumelo Games.', [['🏠 Ir pro site', '#e0483a', function () { location.href = '/'; }], ['▶ Continuar jogando', '#23a05a']]);
    };
    var poeCasa = function () { document.body.appendChild(casa); var a = function () { acomoda(casa, [114, 166, 218, 270, 322, 62]); }; setTimeout(a, 700); setTimeout(a, 2600); addEventListener('resize', function () { setTimeout(a, 300); }); };
    if (document.body && document.readyState !== 'loading') poeCasa(); else document.addEventListener('DOMContentLoaded', poeCasa);
  }

  if (SOSAIR) return;
  if (!temSuporte()) {          // iPhone: o Safari não deixa; ensina o jeito que funciona
    if (naHome || navigator.standalone || emQuadro) return;
    var ip = redondo('cg-telacheia-btn', 62, 'Tela cheia'); ip.textContent = '⛶';
    ip.onclick = function (e) { e.preventDefault(); e.stopPropagation(); caixa('⛶ Tela cheia no iPhone', 'Toque em Compartilhar (o quadradinho com a seta) e depois em "Adicionar à Tela de Início". Abra por lá e fica em tela cheia!', [['Entendi!', '#23a05a']]); };
    var poeIp = function () { document.body.appendChild(ip); };
    if (document.body && document.readyState !== 'loading') poeIp(); else document.addEventListener('DOMContentLoaded', poeIp);
    return;
  }

  var btn = document.createElement('button');
  btn.id = 'cg-telacheia-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Tela cheia');
  btn.style.cssText =
    'position:fixed; right:10px; bottom:62px; z-index:2147482000;' +
    'width:44px; height:44px; border-radius:50%; border:2px solid rgba(255,255,255,.35);' +
    'background:rgba(10,10,30,.72); color:#fff; font-size:19px; cursor:pointer;' +
    'padding:0; line-height:1; display:flex; align-items:center; justify-content:center;' +
    'font-family:Arial,Helvetica,sans-serif; opacity:.92; touch-action:manipulation;';

  function pinta() {
    btn.textContent = estaCheia() ? '✕' : '⛶';
    btn.title = estaCheia() ? 'Sair da tela cheia (F)' : 'Tela cheia (F)';
  }

  btn.onclick = function (e) {
    e.preventDefault();
    e.stopPropagation();
    alterna();
  };

  function coloca() {
    (document.body || document.documentElement).appendChild(btn);
    pinta();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', coloca);
  else coloca();

  ['fullscreenchange', 'webkitfullscreenchange', 'msfullscreenchange'].forEach(function (ev) {
    document.addEventListener(ev, pinta);
  });

  // tecla F — mas não atrapalha quem está digitando num campo
  document.addEventListener('keydown', function (e) {
    if (SEMF || (e.key !== 'f' && e.key !== 'F')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var a = document.activeElement;
    if (a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.isContentEditable)) return;
    e.preventDefault();
    alterna();
  });

  window.cgTelaCheia = { entra: entra, sai: sai, alterna: alterna, estaCheia: estaCheia };
})();
