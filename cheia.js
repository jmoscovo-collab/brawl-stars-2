/* === COGUMELO GAMES — TELA CHEIA QUE NÃO SAI (só na página inicial, carrega antes de tudo) ===
   O navegador sai da tela cheia quando a página troca. Então, se o site está em tela cheia e a
   pessoa clica num jogo, ele abre numa moldura por cima do site: continua em tela cheia.
   Com o jogo aberto, o site de trás fica escondido e parado (não gasta o computador). */
(function () {
  var naMoldura = false;
  try { naMoldura = window.top !== window.self && !!window.parent.cgQuadro && window.parent.cgQuadro.aberto(); } catch (e) {}
  if (naMoldura) {               // o jogo mandou voltar pro site: fecha a moldura em vez de abrir o site dentro dela
    document.documentElement.style.display = 'none';
    try { window.stop(); } catch (e) {}
    window.parent.cgQuadro.fecha(); return;
  }
  if (window.top !== window.self) return;

  var q = null, rola = 0, rolaB = 0, titulo = '', espera = [], n = 0, RA = window.requestAnimationFrame, CA = window.cancelAnimationFrame;
  window.requestAnimationFrame = function (f) { if (q) { espera.push([--n, f]); return n; } return RA.call(window, f); };
  window.cancelAnimationFrame = function (i) { if (i < 0) espera = espera.filter(function (e) { return e[0] !== i; }); else CA.call(window, i); };
  var d = document, st = d.createElement('style');
  st.textContent = 'html.cg-moldura body>*:not(#cgMoldura){display:none!important}html.cg-moldura,html.cg-moldura body{overflow:hidden!important;background:#000!important}#cgMoldura{position:fixed;left:0;top:0;width:100%;height:100%;border:0;z-index:2147483000;background:#000}';
  d.head.appendChild(st);

  function cheia() { return !!(d.fullscreenElement || d.webkitFullscreenElement || (window.cgIphone && window.cgIphone.ligado())); }
  function abre(url) {
    if (q) return;
    rola = window.scrollY; rolaB = d.body.scrollTop; titulo = d.title;
    try { window.cgRadio && window.cgRadio.para(); } catch (e) {}
    q = d.createElement('iframe'); q.id = 'cgMoldura'; q.allow = 'fullscreen; gamepad; autoplay; clipboard-write; web-share'; q.setAttribute('allowfullscreen', ''); q.src = url;
    q.onload = function () { try { var w = q.contentWindow; d.title = w.document.title || titulo; history.replaceState({ cgq: 1 }, '', w.location.pathname + w.location.search); w.focus(); } catch (e) {} };
    d.documentElement.classList.add('cg-moldura'); d.body.appendChild(q);
    try { history.pushState({ cgq: 1 }, '', url); } catch (e) {}
  }
  function fecha(semUrl) {
    if (!q) return;
    var f = q; q = null; f.onload = null; f.remove(); d.title = titulo;
    d.documentElement.classList.remove('cg-moldura');
    if (!semUrl) try { history.replaceState(null, '', '/'); } catch (e) {}
    window.scrollTo(0, window.cgIphone && window.cgIphone.ligado() ? Math.max(1, rola) : rola); d.body.scrollTop = rolaB;
    var l = espera; espera = []; l.forEach(function (e) { RA.call(window, e[1]); });
    window.dispatchEvent(new Event('resize')); window.focus();
    window.dispatchEvent(new Event('cg-voltou'));
  }
  window.cgQuadro = { aberto: function () { return !!q; }, abre: abre, fecha: fecha, cheia: cheia };
  addEventListener('popstate', function () { if (q && !(history.state && history.state.cgq)) fecha(true); });

  d.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !cheia()) return;
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    var u = new URL(a.href, location.href); if (u.origin !== location.origin || u.pathname === location.pathname) return;
    e.preventDefault(); abre(u.pathname + u.search + u.hash);
  });
})();
