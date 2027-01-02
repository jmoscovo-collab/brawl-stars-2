/* === COGUMELO GAMES — botões de TELA CHEIA e SAIR (roda em todos os jogos) ===
   🏠 Sair: pergunta antes, pra ninguém perder a partida sem querer.
   Opções na tag: data-semf (o jogo usa a tecla F) e data-sosair (o jogo já tem tela cheia).
   Põe um botãozinho no canto que faz o jogo ocupar a tela inteira.
   Funciona com clique, com a tecla F e no celular. Some sozinho quando
   não dá pra usar (alguns navegadores de iPhone não deixam). */
(function () {
  if (window.__cgTelaCheia) return;
  window.__cgTelaCheia = true;

  var document0 = document, el = document.documentElement, TAG = document.currentScript, op = function (n) { return !!(TAG && TAG.hasAttribute(n)); };
  var SEMF = op('data-semf'), SOSAIR = op('data-sosair');

  function temSuporte() {
    return !!(el.requestFullscreen || el.webkitRequestFullscreen ||
              el.webkitRequestFullScreen || el.msRequestFullscreen);
  }
  function estaCheia() {
    return !!(document0.fullscreenElement || document0.webkitFullscreenElement ||
              document0.webkitCurrentFullScreenElement || document0.msFullscreenElement);
  }
  function entra() {
    var f = el.requestFullscreen || el.webkitRequestFullscreen ||
            el.webkitRequestFullScreen || el.msRequestFullscreen;
    if (f) { try { f.call(el); } catch (e) {} }
  }
  function sai() {
    var f = document0.exitFullscreen || document0.webkitExitFullscreen ||
            document0.webkitCancelFullScreen || document0.msExitFullscreen;
    if (f) { try { f.call(document0); } catch (e) {} }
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
  var moldura = null;            // jogo aberto por cima do site em tela cheia (cheia.js)
  try { if (emQuadro && window.parent.cgQuadro && window.parent.cgQuadro.aberto()) { moldura = window.parent; emQuadro = false; document0 = moldura.document; el = document0.documentElement; } } catch (e) {}
  if (!naHome && !emQuadro) {
    var casa = redondo('cg-sair-btn', 114, 'Sair pro site');
    casa.textContent = '🏠';
    casa.onclick = function (e) {
      e.preventDefault(); e.stopPropagation();
      caixa('Sair do jogo?', 'Você vai voltar pro Cogumelo Games.', [['🏠 Ir pro site', '#e0483a', function () { if (moldura) moldura.cgQuadro.fecha(); else location.href = '/'; }], ['▶ Continuar jogando', '#23a05a']]);
    };
    var poeCasa = function () { document.body.appendChild(casa); var a = function () { acomoda(casa, [114, 166, 218, 270, 322, 62]); }; setTimeout(a, 700); setTimeout(a, 2600); addEventListener('resize', function () { setTimeout(a, 300); }); };
    if (document.body && document.readyState !== 'loading') poeCasa(); else document.addEventListener('DOMContentLoaded', poeCasa);
  }

  if (SOSAIR) return;
  // iPhone: a Apple não deixa a página entrar em tela cheia sozinha. Dois jeitos que funcionam:
  // 1) arrastar pra cima: o Safari esconde as barras e o jogo cresce; 2) ícone na Tela de Início: abre sem barra nenhuma
  if (!temSuporte()) {
    if (emQuadro || moldura || navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) return;
    [['apple-mobile-web-app-capable', 'yes'], ['mobile-web-app-capable', 'yes'], ['apple-mobile-web-app-status-bar-style', 'black'], ['apple-mobile-web-app-title', document.title.split(/[—|]| - /)[0].trim().slice(0, 24) || 'Cogumelo']].forEach(function (m) {
      if (document.querySelector('meta[name="' + m[0] + '"]')) return;
      var q = document.createElement('meta'); q.name = m[0]; q.content = m[1]; document.head.appendChild(q);
    });
    if (!document.querySelector('link[rel="apple-touch-icon"]')) { var li = document.createElement('link'); li.rel = 'apple-touch-icon'; li.href = '/icons/icon-180.png'; document.head.appendChild(li); }
    var ip = redondo('cg-telacheia-btn', 62, 'Tela cheia'), ligado = null; ip.textContent = '⛶';
    var conta9 = function () { try { window.dispatchEvent(new Event('cg-iphone')); } catch (e) {} };
    var avisaTam = function () { try { window.dispatchEvent(new Event('resize')); } catch (e) {} };
    var desliga = function () { if (!ligado) return; ligado.forEach(function (q) { q.remove(); }); ligado = null; ip.textContent = '⛶'; conta9(); window.scrollTo(0, 0); setTimeout(avisaTam, 60); };
    var arrasta = function () {
      desliga();
      var alt0 = window.innerHeight, pronto = false, st = document.createElement('style'), esp = document.createElement('div'), v = document.createElement('div');
      st.textContent = 'html{height:auto!important;min-height:0!important;overflow-x:hidden!important;overflow-y:scroll!important;position:static!important;touch-action:pan-y!important}' +
        'html.cg-tc{touch-action:none!important;overscroll-behavior:none!important}' +
        'body{position:fixed!important;left:0!important;top:0!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important}' +
        (naHome ? 'html.cg-tc body{overflow-x:hidden!important;overflow-y:auto!important;-webkit-overflow-scrolling:touch;touch-action:pan-y!important}' : '') +
        '@keyframes cgSobe{0%,15%{transform:translateY(46px);opacity:0}35%{opacity:1}80%,100%{transform:translateY(-58px);opacity:0}}';
      esp.style.cssText = 'height:260vh;width:1px;pointer-events:none;';
      v.style.cssText = 'position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483600;background:rgba(5,3,20,.66);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:bold 23px Arial,Helvetica,sans-serif;text-align:center;touch-action:pan-y;padding:14px;box-sizing:border-box;';
      v.innerHTML = '<div style="font-size:60px;line-height:1;animation:cgSobe 1.5s ease-in-out infinite">👆</div><div style="margin-top:8px">Arraste o dedo pra CIMA!</div><div style="font-size:15px;opacity:.85;margin-top:8px">Fica ainda maior com o celular deitado 📱↔️</div><button type="button" style="margin-top:16px;padding:11px 26px;border:0;border-radius:13px;background:#e0483a;color:#fff;font-size:16px;font-weight:bold">Cancelar</button>';
      v.querySelector('button').onclick = function (e) { e.stopPropagation(); desliga(); };
      ['pointerdown', 'mousedown', 'touchstart', 'touchmove', 'click'].forEach(function (n) { v.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true }); });
      document.head.appendChild(st); document.documentElement.appendChild(esp); document.documentElement.appendChild(v);
      var tira = { remove: function () { document.documentElement.classList.remove('cg-tc'); removeEventListener('scroll', ve); removeEventListener('touchend', ve, true); } };
      ligado = [st, esp, v, tira]; window.scrollTo(0, 1);
      function ve() {
        if (pronto || (window.scrollY < 70 && window.innerHeight < alt0 + 30)) return;
        pronto = true;      // espera a barra terminar de sumir e trava a página ali
        setTimeout(function () { if (!ligado) return; v.remove(); document.documentElement.classList.add('cg-tc'); ip.textContent = '✕'; conta9(); avisaTam(); setTimeout(avisaTam, 400); }, 450);
      }
      addEventListener('scroll', ve, { passive: true }); addEventListener('touchend', ve, true);
    };
    var menuIp = function () {
      if (ligado) return desliga();
      caixa('⛶ Tela cheia no iPhone', 'Escolha um jeito:', [
        ['👆 Agora: esconder as barras', '#23a05a', arrasta],
        ['📲 Melhor: virar aplicativo', '#3a7ad8', function () { caixa('📲 Virar aplicativo', '1) Toque em Compartilhar (o quadradinho com a seta). 2) Toque em "Adicionar à Tela de Início". 3) Abra pelo ícone novo: o jogo fica em tela cheia sempre!', [['Entendi!', '#23a05a']]); }],
        ['Voltar', '#5a4a80']]);
    };
    ip.onclick = function (e) { e.preventDefault(); e.stopPropagation(); menuIp(); };
    window.cgIphone = { abre: menuIp, ligado: function () { return !!(ligado && document.documentElement.classList.contains('cg-tc')); } };
    if (naHome) return;         // a página inicial já tem o botão dela
    var poeIp = function () { document.body.appendChild(ip); };
    if (document.body && document.readyState !== 'loading') poeIp(); else document.addEventListener('DOMContentLoaded', poeIp);
    return;
  }

  if (naHome) return;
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
    document0.addEventListener(ev, pinta);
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
