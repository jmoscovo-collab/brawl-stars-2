/* Quem sai de um jogo volta pro cartão desse jogo na página inicial (e ele pisca).
   Guarda o último cartão clicado; se não tiver, usa a página de onde a pessoa veio. */
(function () {
  var K = 'cg_volta', mexeu = false;
  var cartoes = function (h) { return [].filter.call(document.querySelectorAll('a.game-card'), function (a) { return a.getAttribute('href') === h; }); };
  function guarda(v) { try { v ? sessionStorage.setItem(K, JSON.stringify(v)) : sessionStorage.removeItem(K); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.game-card'); if (!a) return;
    var h = a.getAttribute('href'); guarda({ h: h, n: cartoes(h).indexOf(a) });
  }, true);
  ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(function (n) { addEventListener(n, function () { mexeu = true; }, { passive: true, capture: true }); });
  function vai() {
    var v = null, de = '';
    try { v = JSON.parse(sessionStorage.getItem(K) || 'null'); } catch (e) {}
    try { var u = new URL(document.referrer); if (u.host === location.host) de = '/' + u.pathname.split('/')[1] + '/'; } catch (e) {}
    // só volta se veio mesmo de um jogo (abrir o site do zero começa no topo)
    var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
    if (location.hash || nav === 'reload') return guarda(null);
    if (!(v && nav === 'back_forward')) { // no botão de voltar do navegador, vale o cartão clicado
      if (de.length < 3) return guarda(null);
      if (!v || v.h !== de) v = { h: de, n: 0 };
    }
    var l = cartoes(v.h), c = l[v.n] || l[0]; guarda(null);
    if (!c || !c.offsetParent) return;
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    var pos = function () { if (!mexeu) c.scrollIntoView({ block: 'center', behavior: 'instant' }); };
    pos(); [150, 500, 1200, 2200].forEach(function (t) { setTimeout(pos, t); }); addEventListener('load', pos);
    var s = document.createElement('style');
    s.textContent = '@keyframes cgVolta{0%,100%{outline-color:transparent}20%,60%{outline-color:#ffe45c}40%,80%{outline-color:#ffe45c33}}.cg-volta{outline:5px solid transparent;outline-offset:3px;animation:cgVolta 2.6s .3s}';
    document.head.appendChild(s); c.classList.add('cg-volta'); setTimeout(function () { c.classList.remove('cg-volta'); }, 3200);
  }
  vai();
})();
