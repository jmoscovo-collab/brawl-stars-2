/* === CURTIDAS DOS JOGOS (home) ===
   Cada jogo tem 👍 e 👎 (aparecem passando o mouse por cima; no celular, segurando o dedo no jogo). Aparece só o número de curtidas; o 👎 tira uma curtida do jogo sem mostrar nada.
   Os jogos com mais curtidas sobem na lista (os favoritos ❤️ de cada um continuam em primeiro).
   Precisa estar logado na conta pra votar: 1 voto por conta em cada jogo. Quem guarda a conta é o servidor
   (Lambda cogumelo-contas: ações "curtidas" e "curtir").
   Tem que carregar ANTES do favoritos.js, pra lembrar a ordem original dos jogos. */
(function () {
  if (window.__cgCurtidas) return;
  window.__cgCurtidas = true;

  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com';
  var CACHE = 'cg_curtidas_cache';
  var FIXOS = { cogucoins: 1, comunidade: 1, sugestoes: 1 };   // não são jogos: sem curtida e sempre no começo
  var grade = document.querySelector('.games-grid');
  if (!grade) return;

  function le(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function leJ(k) { try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; } }
  function gravaJ(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function pastaDe(a) { var m = (a.getAttribute('href') || '').match(/^\/([a-z0-9-]+)\/$/); return m ? m[1] : ''; }

  // ordem original (do HTML), antes de qualquer reordenação
  var cards = Array.prototype.slice.call(grade.querySelectorAll('a.game-card'));
  cards.forEach(function (a, i) { a._cgOrdem = i; });

  var guardado = leJ(CACHE);
  var totais = guardado.totais || {};   // pasta -> curtidas menos descurtidas
  var meus = guardado.meus || {};       // pasta -> 1 (curti) | -1 (descurti)
  if (!le('cg_usuario')) meus = {};

  var css = document.createElement('style');
  css.textContent =
    '.cg-curt{position:relative; z-index:5; display:inline-flex; align-self:center; align-items:center; gap:2px; margin-top:8px;' +
    ' background:rgba(8,8,24,.78); border-radius:14px; padding:2px 4px; font-family:Arial,Helvetica,sans-serif;' +
    ' opacity:0; pointer-events:none; transform:scale(.8); transition:opacity .16s, transform .16s;}' +
    // só aparece passando o mouse (PC) ou segurando o dedo no jogo (celular: a classe cg-revela vem do favoritos.js)
    '.game-card.cg-revela .cg-curt{opacity:1; pointer-events:auto; transform:scale(1);}' +
    '@media (hover:hover){ .game-card:hover .cg-curt{opacity:1; pointer-events:auto; transform:scale(1);} }' +
    '.cg-curt button{border:none; background:transparent; color:#fff; cursor:pointer; font-size:13px; font-weight:bold;' +
    ' padding:3px 5px; border-radius:10px; line-height:1; display:flex; align-items:center; gap:4px; font-family:inherit; opacity:.75;}' +
    '.cg-curt button:active{transform:scale(1.2);}' +
    '.cg-curt button.on{opacity:1; background:rgba(61,220,106,.35);}' +
    '.cg-curt button.cg-nao.on{background:rgba(255,80,80,.4);}' +
    '.cg-curt .cg-n{font-variant-numeric:tabular-nums; min-width:8px; text-align:left;}' +
    '#cgCurtAviso{position:fixed; left:50%; bottom:76px; transform:translateX(-50%); z-index:9999; background:rgba(10,12,30,.96);' +
    ' color:#fff; border:2px solid #ffcc33; border-radius:14px; padding:10px 16px; font:bold 14px Arial,Helvetica,sans-serif;' +
    ' text-align:center; max-width:88vw; box-shadow:0 6px 24px rgba(0,0,0,.5);}' +
    '#cgCurtAviso a{color:#ffcc33;}';
  document.head.appendChild(css);

  var tAviso = null;
  function aviso(html) {
    var d = document.getElementById('cgCurtAviso');
    if (!d) { d = document.createElement('div'); d.id = 'cgCurtAviso'; document.body.appendChild(d); }
    d.innerHTML = html; d.style.display = 'block';
    clearTimeout(tAviso); tAviso = setTimeout(function () { d.style.display = 'none'; }, 3500);
  }

  function chama(corpo) {
    return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.erro || 'erro'); return j; }); });
  }

  var pintores = {};
  function pintaTudo() { for (var k in pintores) pintores[k](); }

  cards.forEach(function (a) {
    var pasta = pastaDe(a);
    if (!pasta || FIXOS[pasta]) return;
    var caixa = document.createElement('span'); caixa.className = 'cg-curt';
    var sim = document.createElement('button'); sim.type = 'button'; sim.className = 'cg-sim'; sim.setAttribute('aria-label', 'Curtir');
    var num = document.createElement('span'); num.className = 'cg-n';
    sim.appendChild(document.createTextNode('👍')); sim.appendChild(num);
    var nao = document.createElement('button'); nao.type = 'button'; nao.className = 'cg-nao'; nao.setAttribute('aria-label', 'Não curti'); nao.textContent = '👎';
    caixa.appendChild(sim); caixa.appendChild(nao); a.appendChild(caixa);

    pintores[pasta] = function () {
      var v = meus[pasta] || 0;
      num.textContent = Math.max(0, totais[pasta] || 0);
      sim.classList.toggle('on', v === 1); nao.classList.toggle('on', v === -1);
      sim.title = v === 1 ? 'Tirar a curtida' : 'Curtir'; nao.title = v === -1 ? 'Tirar o não curti' : 'Não curti';
    };
    pintores[pasta]();

    function vota(novo) {
      var nome = le('cg_usuario'), hash = le('cg_senhaHash');
      if (!nome || !hash) { aviso('👤 Entre na sua conta pra curtir os jogos! <a href="/conta/">Entrar</a>'); return; }
      var antigo = meus[pasta] || 0;
      if (novo === antigo) novo = 0;                      // clicou de novo no mesmo: tira o voto
      totais[pasta] = (totais[pasta] || 0) + (novo - antigo);
      if (novo) meus[pasta] = novo; else delete meus[pasta];
      pintaTudo();
      chama({ acao: 'curtir', nome: nome, senhaHash: hash, jogo: pasta, voto: novo })
        .then(function (r) {
          if (typeof r.total === 'number') totais[pasta] = r.total;
          if (r.meus) meus = r.meus;
          gravaJ(CACHE, { totais: totais, meus: meus }); pintaTudo(); ordena();
        })
        .catch(function (e) {
          totais[pasta] = (totais[pasta] || 0) - (novo - antigo);
          if (antigo) meus[pasta] = antigo; else delete meus[pasta];
          pintaTudo(); aviso('😕 Não consegui guardar seu voto agora. Tente de novo!');
        });
    }
    [[sim, 1], [nao, -1]].forEach(function (par) {
      par[0].addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); vota(par[1]); });
      par[0].addEventListener('mousedown', function (e) { e.stopPropagation(); });
      par[0].addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    });
  });

  // mais curtidos em cima; empate = ordem original; favoritos de cada um continuam em primeiro
  function ordena() {
    var lista = cards.slice().sort(function (x, y) {
      var px = pastaDe(x), py = pastaDe(y);
      var cx = FIXOS[px] ? 1e9 : Math.max(0, totais[px] || 0), cy = FIXOS[py] ? 1e9 : Math.max(0, totais[py] || 0);
      return (cy - cx) || (x._cgOrdem - y._cgOrdem);
    });
    lista.forEach(function (a) { grade.appendChild(a); });
    var favs = [];
    try { favs = (JSON.parse(localStorage.getItem('cg_favoritos') || '[]') || []).map(function (f) { return f.href; }); } catch (e) {}
    for (var i = favs.length - 1; i >= 0; i--) {
      var a = grade.querySelector('a.game-card[href="' + String(favs[i]).replace(/"/g, '') + '"]');
      if (a) grade.insertBefore(a, grade.firstChild);
    }
  }
  ordena();

  var corpo = { acao: 'curtidas' };
  if (le('cg_usuario') && le('cg_senhaHash')) { corpo.nome = le('cg_usuario'); corpo.senhaHash = le('cg_senhaHash'); }
  chama(corpo).then(function (r) {
    if (!r || !r.curtidas) return;
    totais = r.curtidas; meus = r.meus || {};
    gravaJ(CACHE, { totais: totais, meus: meus }); pintaTudo(); ordena();
  }).catch(function () {});

  window.cgCurtidas = { totais: function () { return totais; }, meus: function () { return meus; }, ordena: ordena };
})();
