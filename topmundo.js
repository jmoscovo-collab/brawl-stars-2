/* === 🏆 TOP DO MUNDO (serve pra qualquer jogo) ===
   Mostra quem é o melhor de TODO MUNDO, não o recorde da pessoa.
   var t = CgTopMundo({ titulo: 'CLICKER', abas: [{ jogo: 'clicker-clicks', n: '👆 Clicks', val: function () { return S.cliques; }, fmt: fmt, log: 0 }] });
   t.abre()  abre a tabela      t.manda()  envia o valor se melhorou
   log: 1 pra números gigantes (o servidor só guarda até 100 milhões, então vai em potência de 10). */
(function () {
  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com', TETO = 100000000;
  function conta() { try { return (localStorage.getItem('cg_usuario') || '').trim(); } catch (e) { return ''; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function chama(b) { return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }); }
  function poe(a) { var v = Number(a.val()) || 0; if (!(v >= 1) || !isFinite(v)) return 0; return Math.min(TETO, a.log ? Math.round(Math.log(v) / Math.LN10 * 1e6) + 1 : Math.floor(v)); }
  function tira(a, p) { return a.log ? Math.pow(10, (p - 1) / 1e6) : p; }
  function ja(a, n) { try { var j = JSON.parse(localStorage.getItem('cg_topm_' + a.jogo) || '{}'); return j.n === n ? j.p || 0 : 0; } catch (e) { return 0; } }
  var CSS = '#tpm{position:fixed;inset:0;z-index:99990;background:#0d062ad8;display:none;align-items:center;justify-content:center;padding:12px;font-family:Arial,sans-serif;color:#fff;touch-action:auto}#tpm *{box-sizing:border-box}#tpm .cx{background:linear-gradient(#3b2a92,#241458);border:4px solid #ffd23a;border-radius:24px;width:min(480px,100%);max-height:94vh;max-height:94dvh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 20px 60px #000a}#tpm .tt{display:flex;align-items:center;gap:8px;padding:12px 14px;font:900 21px "Arial Black",Arial;color:#ffe04a}#tpm .tt span{flex:1}#tpm button{border:0;color:#fff;cursor:pointer;font:900 15px Arial}#tpm .fx{width:42px;height:42px;border-radius:13px;background:#e0404a;font-size:18px}#tpm .ab{display:flex;gap:8px;padding:0 14px 10px}#tpm .ab button{flex:1;padding:11px 4px;border-radius:13px;background:#ffffff22}#tpm .ab .on{background:linear-gradient(#ffc83a,#f0901a);color:#3a1a00}#tpm .ls{overflow-y:auto;padding:0 14px 14px;touch-action:pan-y;-webkit-overflow-scrolling:touch}#tpm .ln{display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:12px;background:#ffffff14;margin-bottom:6px;font:bold 16px Arial}#tpm .ln span{width:38px;font-size:18px}#tpm .ln b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#tpm .ln em{font-style:normal;color:#ffe04a;white-space:nowrap}#tpm .eu{background:#2fae5a;outline:2px solid #8affb0}#tpm p{text-align:center;padding:14px 6px;font:bold 15px/1.4 Arial;margin:0}';
  window.CgTopMundo = function (c) {
    var ultimo = {}, vez = 0;
    function manda1(a) {
      var n = conta(), p = poe(a), ag = Date.now(), an = ja(a, n);
      if (n.length < 2 || p < 1 || p <= an || ag - (ultimo[a.jogo] || 0) < 6000) return Promise.resolve();
      ultimo[a.jogo] = ag;
      return chama({ acao: 'ranking_enviar', jogo: a.jogo, nome: n, pontos: p }).then(function (r) { if (r && r.ok) try { localStorage.setItem('cg_topm_' + a.jogo, JSON.stringify({ n: n, p: p })); } catch (e) {} }).catch(function () {});
    }
    function manda() { return Promise.all(c.abas.map(manda1)); }
    var D = null;
    function cria() {
      var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
      D = document.createElement('div'); D.id = 'tpm';
      D.innerHTML = '<div class="cx"><div class="tt"><span>🏆 TOP DO MUNDO</span><button class="fx" aria-label="Fechar">✖</button></div><div class="ab">' + c.abas.map(function (a, i) { return '<button data-i="' + i + '">' + a.n + '</button>'; }).join('') + '</div><div class="ls"></div></div>';
      document.body.appendChild(D);
      ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend', 'wheel'].forEach(function (e) { D.addEventListener(e, function (x) { x.stopPropagation(); }, { passive: true }); });
      D.addEventListener('click', function (e) { e.stopPropagation(); if (e.target === D || e.target.closest('.fx')) return fecha(); var b = e.target.closest('[data-i]'); if (b) mostra(+b.dataset.i); });
      addEventListener('keydown', function (e) { if (D.style.display !== 'flex') return; e.stopImmediatePropagation(); if (e.code === 'Escape') fecha(); }, true);
    }
    function fecha() { D.style.display = 'none'; }
    function mostra(i) {
      var a = c.abas[i], n = conta(), v = ++vez, L = D.querySelector('.ls');
      [].forEach.call(D.querySelectorAll('.ab button'), function (b, k) { b.classList.toggle('on', k === i); });
      L.innerHTML = '<p>Carregando... ⏳</p>';
      manda1(a).then(function () { return chama({ acao: 'ranking_top', jogo: a.jogo }); }).then(function (r) {
        if (v !== vez) return; var l = (r && Array.isArray(r.top) ? r.top : []).slice(0, 50);
        L.innerHTML = (l.length ? l.map(function (x, k) { var eu = n && String(x.nome || '').toLowerCase() === n.toLowerCase(); return '<div class="ln' + (eu ? ' eu' : '') + '"><span>' + (['🥇', '🥈', '🥉'][k] || (k + 1) + 'º') + '</span><b>' + esc(x.nome) + '</b><em>' + esc(a.fmt(tira(a, Number(x.pontos) || 0))) + '</em></div>'; }).join('') : '<p>Ninguém ainda. Seja o primeiro! 🥇</p>') + (n ? '' : '<p>👤 Entre na sua conta do site pra aparecer no top!</p>');
      }).catch(function () { if (v === vez) L.innerHTML = '<p>Não consegui carregar. Tente de novo daqui a pouco! 📡</p>'; });
    }
    function abre(i) { if (!D) cria(); D.style.display = 'flex'; mostra(i || 0); }
    if (c.sozinho) { setTimeout(manda, 8000); setInterval(function () { if (!document.hidden) manda(); }, 90000); }
    return { abre: abre, manda: manda };
  };
})();
