/* === COGUMELO GAMES — painel ADM do Davi ===
   Só abre pelo botão "🛠️ Painel ADM" da tela Minha Conta, e só pras contas
   samuel9 e davi0 (conta/index.html já esconde o botão pros outros).
   Ele mexe só nas coisas DESTE aparelho (Cogu Coins e o save do jogo escolhido).
   Banir e dar coisas pra outros jogadores precisa do servidor (só o Julio mexe). */
(function () {
  if (window.cgAdm) return;
  var MAX = 1e12;
  var painel = null;

  // ---- histórico de quem abriu o painel (fica neste aparelho) ----
  var LOG_CHAVE = 'cg_adm_log';
  function registraAcesso() {
    try {
      var log = JSON.parse(localStorage.getItem(LOG_CHAVE) || '[]');
      if (!Array.isArray(log)) log = [];
      log.push({ t: Date.now(), u: (localStorage.getItem('cg_usuario') || '').trim() || null, jogo: location.pathname });
      if (log.length > 50) log = log.slice(-50);
      localStorage.setItem(LOG_CHAVE, JSON.stringify(log));
    } catch (e) {}
  }
  function leLog() {
    try { var l = JSON.parse(localStorage.getItem(LOG_CHAVE) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  function escapa(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---- IndexedDB com os vídeos que o Davi salvou neste aparelho (também usado em /videos/) ----
  function cgVidDB(cb) {
    try {
      var r = indexedDB.open('cg_videos_db', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('v', { keyPath: 'id', autoIncrement: true }); };
      r.onsuccess = function () { cb(r.result); };
      r.onerror = function () { cb(null); };
    } catch (e) { cb(null); }
  }
  function formataData(t) {
    var d = new Date(t);
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }

  // ---- acha o save do jogo que está aberto ----
  var NOMES_SAVE = ['save', 'SAVE', 'sv', 'estado', 'dados', 'progresso', 'jogador', 'player'];
  var NOMES_GRAVA = ['grava', 'salva', 'salvar', 'gravar', 'salvaJogo', 'saveGame', 'salvaLoja', 'salvaSave'];
  // win = janela onde procurar (a própria, ou de um <iframe> de OUTRO jogo aberto escondido)
  function globalEm(win, n) { try { return (0, win.eval)('typeof ' + n + '!=="undefined"?' + n + ':undefined'); } catch (e) { return undefined; } }
  function global(n) { return globalEm(window, n); }
  function achaSave(win) {
    win = win || window;
    if (win.cgAdmJogo && win.cgAdmJogo.save) return win.cgAdmJogo.save;
    for (var i = 0; i < NOMES_SAVE.length; i++) { var s = globalEm(win, NOMES_SAVE[i]); if (s && typeof s === 'object' && !Array.isArray(s)) return s; }
    return null;
  }
  function gravaJogo(win) {
    win = win || window;
    if (win.cgAdmJogo && typeof win.cgAdmJogo.grava === 'function') { try { win.cgAdmJogo.grava(); } catch (e) {} return true; }
    for (var i = 0; i < NOMES_GRAVA.length; i++) { var f = globalEm(win, NOMES_GRAVA[i]); if (typeof f === 'function') { try { f(); } catch (e) {} return true; } }
    return false;
  }
  function numeros(o, pre, out, prof) {
    for (var k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k) || k.charAt(0) === '_') continue;
      var v = o[k];
      if (typeof v === 'number' && isFinite(v)) out.push({ obj: o, k: k, nome: pre + k });
      else if (v && typeof v === 'object' && !Array.isArray(v) && prof < 1) numeros(v, pre + k + '.', out, prof + 1);
    }
    return out;
  }

  // ---- itens do jogo: liga cada lista do save com a lista de itens do jogo ----
  var CATS = ('SKINS TELAS CORES NIVEIS LEVELS ROUPAS PISTAS MELHORIAS MAPS UPS TEMAS ESPADAS CONQUISTAS COMIDAS CARS BOLAS WEAPONS VARAS TESOUROS SHOP ' +
    'PODERES PEIXES PACOTES NAVIOS MUNDOS MODELOS MOCHILAS MISSOES MINERIOS KARTS ITENS ISCAS INGREDIENTES ILHAS HABS FRUTAS FIGS DETECTORES DECORACOES ' +
    'COLECOES CHAPEUS BALAS ARMAS PICARETA PICARETAS PAS PRATOS REMEDIOS RESTAURANTES TOOLS FERRAMENTAS PETS ANIMAIS PERSONAGENS BRAWLERS CARROS ' +
    'ACESSORIOS MOVEIS SEMENTES PLANTAS POCOES BRINQUEDOS TRILHAS LOJA ITENS_LOJA UPGRADES CARTAS FIGURINHAS CHAMPIONS TROFEUS MASCARAS OCULOS ' +
    'CABELOS PERSONAGEM SKINS_ARMAS ESP_K').split(' ');
  function idDe(it) {
    if (typeof it === 'string') return it;
    if (it && typeof it === 'object') { if (it.id != null) return it.id; if (it.k != null) return it.k; if (it.key != null) return it.key; }
    return null;
  }
  function rotulo(it, i) {
    if (typeof it === 'string') return it;
    if (it && typeof it === 'object') return (it.ic ? it.ic + ' ' : '') + (it.n || it.nome || it.name || it.id || it.k || ('#' + i));
    return '#' + i;
  }
  function catalogos(win) {
    win = win || window;
    var out = [];
    var extra = (win.cgAdmJogo && win.cgAdmJogo.cats) || {};
    Object.keys(extra).forEach(function (n) { if (Array.isArray(extra[n]) && extra[n].length) out.push({ nome: n, arr: extra[n] }); });
    CATS.forEach(function (n) { if (extra[n]) return; var v = globalEm(win, n); if (Array.isArray(v) && v.length && v.length < 3000) out.push({ nome: n, arr: v }); });
    return out;
  }
  function parecido(campo, cat) {
    var a = campo.toLowerCase(), b = cat.toLowerCase();
    return a === b || b.indexOf(a) === 0 || a.indexOf(b) === 0 || (a.length > 3 && b.indexOf(a.slice(0, 4)) === 0);
  }
  function itensDoJogo(s, cx, win, refresh) {
    win = win || window; refresh = refresh || abre;
    var cats = catalogos(win); if (!cats.length) return;
    var achou = [];
    Object.keys(s).forEach(function (campo) {
      var v = s[campo];
      if (Array.isArray(v) && v.every(function (x) { return typeof x === 'string'; })) {
        var melhor = null;
        cats.forEach(function (c) {
          var ids = c.arr.map(idDe); if (ids.some(function (x) { return x == null; })) return;
          var dentro = v.every(function (x) { return ids.indexOf(x) >= 0; });
          if (!dentro) return;
          if (!v.length && !parecido(campo, c.nome)) return;
          var nota = (parecido(campo, c.nome) ? 100 : 0) + v.length;
          if (!melhor || nota > melhor.nota) melhor = { c: c, nota: nota };
        });
        if (melhor) achou.push({ campo: campo, tipo: 'lista', c: melhor.c });
      } else if (Array.isArray(v) && v.length && v.every(function (x) { return typeof x === 'number' && x >= 0 && x % 1 === 0; })) {
        var mx = Math.max.apply(null, v), m2 = null;
        cats.forEach(function (c) {
          if (c.arr.length <= mx || typeof c.arr[0] !== 'object' || idDe(c.arr[0]) != null) return;
          var nota = parecido(campo, c.nome) ? 100 : 1;
          if (!m2 || nota > m2.nota) m2 = { c: c, nota: nota };
        });
        if (m2 && m2.nota >= 100) achou.push({ campo: campo, tipo: 'indices', c: m2.c });
      } else if (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(function (k) { return typeof v[k] === 'number'; })) {
        var m3 = null;
        cats.forEach(function (c) {
          var ids = c.arr.map(idDe); if (ids.some(function (x) { return x == null || typeof x !== 'string'; })) return;
          if (!Object.keys(v).every(function (k) { return ids.indexOf(k) >= 0; })) return;
          var temMax = c.arr.every(function (it) { return it && typeof it === 'object' && typeof it.max === 'number'; });
          var nota = (parecido(campo, c.nome) ? 100 : 0) + (/^(up|ups|upgrades|melhorias|niveis|lv|nv)$/i.test(campo) && temMax ? 90 : 0) + Object.keys(v).length;
          if (nota < 5) return;
          if (!m3 || nota > m3.nota) m3 = { c: c, nota: nota, temMax: temMax };
        });
        if (m3) achou.push({ campo: campo, tipo: 'qtd', c: m3.c, temMax: m3.temMax });
      }
    });
    if (!achou.length) return;
    cx.appendChild(secao('🎁 Itens do jogo'));
    achou.forEach(function (a) {
      var arr = a.c.arr;
      cx.appendChild(el('div', 'font:bold 13px Arial;margin:10px 0 4px;color:#7dff6a', '📦 ' + a.campo + ' <span style="opacity:.6;font-weight:normal">(' + arr.length + ' itens)</span>'));
      if (a.tipo === 'lista' || a.tipo === 'indices') {
        var l = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
        var sel = el('select', IN + ';width:200px');
        arr.forEach(function (it, i) { var o = el('option', '', rotulo(it, i)); o.value = i; sel.appendChild(o); });
        var b1 = el('button', BT, '🎁 DAR');
        b1.onclick = function () { var i = +sel.value, val = a.tipo === 'lista' ? idDe(arr[i]) : i; if (s[a.campo].indexOf(val) < 0) s[a.campo].push(val); gravaJogo(win); b1.textContent = '✅'; setTimeout(function () { b1.textContent = '🎁 DAR'; }, 900); };
        var b2 = el('button', BT + ';background:#7dff6a', '🎁 DAR TODOS');
        b2.onclick = function () { arr.forEach(function (it, i) { var val = a.tipo === 'lista' ? idDe(it) : i; if (s[a.campo].indexOf(val) < 0) s[a.campo].push(val); }); gravaJogo(win); b2.textContent = '✅ TODOS!'; };
        l.appendChild(sel); l.appendChild(b1); l.appendChild(b2); cx.appendChild(l);
      } else {
        var box = el('div', 'max-height:260px;overflow-y:auto;border:1px solid #333;border-radius:8px;padding:4px');
        arr.forEach(function (it, i) {
          var k = idDe(it), li = el('div', 'display:flex;align-items:center;gap:6px;margin:2px 0;font-size:12px');
          li.appendChild(el('span', 'flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', rotulo(it, i) + (a.temMax ? ' <span style="opacity:.6">(máx ' + it.max + ')</span>' : '')));
          li.appendChild(el('span', 'opacity:.6;font-size:11px', 'quantidade:'));
          var inp = el('input', IN + ';width:80px'); inp.type = 'number'; inp.value = s[a.campo][k] || 0; li.appendChild(inp);
          var b = el('button', BT, 'OK');
          b.onclick = function () { var n = Math.max(0, Math.min(a.temMax ? it.max : MAX, Math.round(+inp.value || 0))); s[a.campo][k] = n; inp.value = n; gravaJogo(win); b.textContent = '✅'; setTimeout(function () { b.textContent = 'OK'; }, 900); };
          li.appendChild(b); box.appendChild(li);
        });
        cx.appendChild(box);
        var bm = el('button', BT + ';background:#7dff6a', a.temMax ? '⬆ TUDO NO MÁXIMO' : '🎁 +10 DE CADA');
        bm.onclick = function () { arr.forEach(function (it) { var k = idDe(it); s[a.campo][k] = a.temMax ? it.max : Math.min(MAX, (s[a.campo][k] || 0) + 10); }); gravaJogo(win); refresh(); };
        cx.appendChild(bm);
        if (!a.temMax) {
          var bt = el('button', BT + ';background:#7dff6a', '🎁 PEGAR TUDO (999 de cada)');
          bt.onclick = function () { arr.forEach(function (it) { s[a.campo][idDe(it)] = 999; }); gravaJogo(win); refresh(); };
          cx.appendChild(bt);
        }
      }
    });
    cx.appendChild(el('div', 'font-size:11px;opacity:.6;margin-top:4px', 'Se o item não aparecer no jogo na hora, saia e entre de novo.'));
  }

  // ---- jogos que escondem o save: mexe no que está guardado no aparelho e recarrega ----
  var chaveEscolhida = null;
  function guardados(cx) {
    var ks = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i); if (/^cg_/.test(k)) continue;
        var v = localStorage.getItem(k) || '';
        if (/^-?\d+(\.\d+)?$/.test(v)) { ks.push({ k: k, num: true }); continue; }
        if (v.charAt(0) !== '{') continue;
        try { var o = JSON.parse(v); if (o && typeof o === 'object' && !Array.isArray(o)) ks.push({ k: k }); } catch (e) {}
      }
    } catch (e) {}
    var jogo = (location.pathname.split('/')[1] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    var meu = function (x) { return jogo && x.k.toLowerCase().replace(/[^a-z0-9]/g, '').indexOf(jogo.slice(0, 5)) >= 0; };
    var desse = ks.filter(meu);
    if (!desse.length) { cx.appendChild(el('div', 'font-size:13px;opacity:.8', 'Não achei nada guardado desse jogo ainda. Jogue uma partida e abra o painel de novo!')); return; }
    if (!chaveEscolhida || !desse.some(function (x) { return x.k === chaveEscolhida; })) chaveEscolhida = desse[0].k;
    cx.appendChild(el('div', 'font-size:12px;opacity:.75;margin-bottom:6px', 'Esse jogo esconde o save, então eu mudo o que está guardado no aparelho e o jogo recarrega já com as mudanças.'));
    var sel = el('select', IN + ';width:240px');
    desse.forEach(function (x) { var op = el('option', '', '💾 ' + x.k); op.value = x.k; if (x.k === chaveEscolhida) op.selected = true; sel.appendChild(op); });
    sel.onchange = function () { chaveEscolhida = sel.value; abre(); };
    cx.appendChild(sel);
    var item = desse.filter(function (x) { return x.k === chaveEscolhida; })[0], copia, campos = [];
    var raw = localStorage.getItem(item.k);
    if (item.num) { copia = { valor: Number(raw) }; campos = [{ obj: copia, k: 'valor', nome: item.k }]; }
    else { try { copia = JSON.parse(raw); } catch (e) { copia = {}; } campos = numeros(copia, '', [], 0); }
    campos.forEach(function (c) {
      var l = el('div', 'display:flex;align-items:center;gap:6px;margin:3px 0;font-size:13px');
      l.appendChild(el('span', 'flex:1;overflow:hidden;text-overflow:ellipsis', c.nome));
      var i = el('input', IN); i.type = 'number'; i.value = c.obj[c.k];
      i.oninput = function () { var v = Number(i.value); if (isFinite(v)) c.obj[c.k] = Math.max(-MAX, Math.min(MAX, v)); };
      l.appendChild(i); cx.appendChild(l);
    });
    if (!campos.length) cx.appendChild(el('div', 'font-size:13px;opacity:.8', 'Esse save não tem números pra mudar.'));
    var b = el('button', BT + ';background:#7dff6a;margin-top:6px', '💾 APLICAR E RECARREGAR O JOGO');
    b.onclick = function () {
      var novo = item.num ? String(copia.valor) : JSON.stringify(copia);
      try { sessionStorage.setItem('cg_adm_aplicar', JSON.stringify({ k: item.k, v: novo })); localStorage.setItem(item.k, novo); } catch (e) {}
      location.reload();
    };
    cx.appendChild(b);
  }

  // ---- dar prêmio em OUTRO jogo: abre ele escondido numa <iframe> (mesmo site, mesmo localStorage) ----
  // e mexe nele igualzinho mexe no jogo que está na tela — sem precisar sair da Minha Conta.
  var jogosCache = null;
  function listaJogos(cb) {
    if (jogosCache) return cb(jogosCache);
    fetch('/').then(function (r) { return r.text(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var out = [];
      doc.querySelectorAll('a.game-card[href]').forEach(function (a) {
        var href = a.getAttribute('href');
        if (!/^\/[a-z0-9_-]+\/$/i.test(href)) return;
        var ic = a.querySelector('.game-icon'), nm = a.querySelector('.game-name');
        out.push({ href: href, nome: (ic ? ic.textContent + ' ' : '') + (nm ? nm.textContent : href) });
      });
      jogosCache = out; cb(out);
    }).catch(function () { cb([]); });
  }
  function montaPainelOutroJogo(ifr, nomeJogo, box) {
    var win = ifr.contentWindow;
    box.innerHTML = '';
    var fechar = function () { ifr.remove(); box.innerHTML = ''; };
    var head = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:6px;margin:4px 0');
    head.appendChild(el('span', 'font:bold 14px Arial;color:#7dff6a', '🎮 ' + nomeJogo));
    var bx = el('button', BT + ';background:#ff6b6b;padding:4px 10px', '✖ Fechar');
    bx.onclick = fechar;
    head.appendChild(bx); box.appendChild(head);

    var refresh = function () { montaPainelOutroJogo(ifr, nomeJogo, box); };
    var s = achaSave(win);
    if (!s) {
      box.appendChild(el('div', 'font-size:13px;opacity:.8', 'Esse jogo não achou um save pra mexer aqui (alguns escondem o save — abra ele de verdade e use o painel lá dentro).'));
      return;
    }
    var campos = numeros(s, '', [], 0);
    campos.forEach(function (c) {
      var l = el('div', 'display:flex;align-items:center;gap:6px;margin:3px 0;font-size:13px');
      l.appendChild(el('span', 'flex:1;overflow:hidden;text-overflow:ellipsis', c.nome));
      var i = el('input', IN); i.type = 'number'; i.value = c.obj[c.k]; l.appendChild(i);
      var b = el('button', BT, 'OK');
      b.onclick = function () { var v = Number(i.value); if (!isFinite(v)) return; c.obj[c.k] = Math.max(-MAX, Math.min(MAX, v)); gravaJogo(win); b.textContent = '✅'; setTimeout(function () { b.textContent = 'OK'; }, 900); };
      l.appendChild(b); box.appendChild(l);
    });
    if (!campos.length) box.appendChild(el('div', 'font-size:13px;opacity:.8', 'Esse save não tem números pra mudar.'));
    itensDoJogo(s, box, win, refresh);
  }
  function abreOutroJogo(href, nomeJogo, box) {
    if (!href) return;
    box.innerHTML = '';
    box.appendChild(el('div', 'font-size:13px;opacity:.8', '⏳ Abrindo ' + nomeJogo + '...'));
    var ifr = document.createElement('iframe');
    ifr.style.cssText = 'position:fixed;left:-9999px;top:-9999px;width:480px;height:360px;border:0';
    var pronto = false;
    ifr.onload = function () {
      if (pronto) return; pronto = true;
      setTimeout(function () { montaPainelOutroJogo(ifr, nomeJogo, box); }, 500);
    };
    setTimeout(function () {
      if (pronto) return; pronto = true;
      box.innerHTML = ''; box.appendChild(el('div', 'font-size:13px;color:#ff6b6b', '😕 Esse jogo demorou demais pra abrir. Tenta de novo!'));
      ifr.remove();
    }, 9000);
    ifr.src = href;
    document.body.appendChild(ifr);
  }

  // ---- tela ----
  function el(tag, css, html) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; }
  var BT = 'font:bold 13px Arial;border:2px solid #000;border-radius:8px;padding:6px 10px;cursor:pointer;background:#ffcc33;color:#000;margin:2px';
  var IN = 'font:14px Arial;width:120px;padding:5px;border-radius:6px;border:2px solid #555;background:#111;color:#fff';
  function secao(t) { return el('div', 'font:bold 15px Arial;color:#ffcc33;margin:14px 0 6px', t); }
  function fecha() { if (painel) { painel.remove(); painel = null; } }
  function abre() {
    fecha();
    painel = el('div', 'position:fixed;inset:0;z-index:2147483600;background:rgba(5,2,20,.88);overflow-y:auto;padding:16px;font-family:Arial,Helvetica,sans-serif;color:#fff');
    var cx = el('div', 'max-width:560px;margin:0 auto;background:#1a1530;border:3px solid #ffcc33;border-radius:16px;padding:14px');
    painel.appendChild(cx);
    cx.appendChild(el('div', 'font:bold 22px Arial;text-align:center;color:#ffcc33', '🛠️ PAINEL ADM'));
    cx.appendChild(el('div', 'font-size:12px;opacity:.75;text-align:center;margin-top:4px', 'Mexe só nas coisas deste aparelho • jogo: ' + (location.pathname || '/')));

    // quem já abriu o painel neste aparelho — só aparece aqui dentro, e só entra quem sabe o código secreto
    cx.appendChild(secao('📋 Quem já abriu esse painel'));
    var log = leLog();
    if (!log.length) cx.appendChild(el('div', 'font-size:13px;opacity:.8', 'Ainda não tem histórico neste aparelho.'));
    else {
      var boxLog = el('div', 'max-height:160px;overflow-y:auto;border:1px solid #333;border-radius:8px;padding:6px;font-size:12px');
      log.slice().reverse().forEach(function (it) {
        boxLog.appendChild(el('div', 'padding:2px 0;border-bottom:1px solid #2a2a2a',
          '🕒 ' + escapa(formataData(it.t)) + ' — ' + (it.u ? '👤 ' + escapa(it.u) : '❓ sem conta logada') +
          ' <span style="opacity:.6">(' + escapa(it.jogo) + ')</span>'));
      });
      cx.appendChild(boxLog);
      var bLimpa = el('button', BT + ';background:#ff6b6b;margin-top:6px', '🗑️ Limpar histórico');
      bLimpa.onclick = function () { try { localStorage.removeItem(LOG_CHAVE); } catch (e) {} abre(); };
      cx.appendChild(bLimpa);
    }

    // Cogu Coins
    cx.appendChild(secao('🍄 Cogu Coins'));
    var cc = window.CoguCoins;
    var lin = el('div', '');
    lin.appendChild(el('span', 'margin-right:8px', 'Você tem: <b>' + (cc ? (cc.saldo() >= 9e15 ? '∞' : cc.saldo().toLocaleString('pt-BR')) : '?') + '</b>'));
    var qc = el('input', IN); qc.type = 'number'; qc.value = '1000'; lin.appendChild(qc);
    var bc = el('button', BT, '➕ DAR');
    bc.onclick = function () { var n = Math.min(MAX, Math.max(0, Math.round(+qc.value || 0))); if (cc && n) { cc.ganha(n); try { if (window.cgNuvem) cgNuvem.salva(); } catch (e) {} } abre(); };
    lin.appendChild(bc); cx.appendChild(lin);

    // 🍬 Doces do Evento de Halloween (enquanto o evento estiver valendo)
    if (window.cgHalloween && window.cgHalloween.ativo()) {
      cx.appendChild(secao('🍬 Doces de Halloween'));
      var doces = function () { try { return Number(localStorage.getItem('halloween_doces')) || 0; } catch (e) { return 0; } };
      var poe = function (n) { try { localStorage.setItem('halloween_doces', String(Math.max(0, n))); if (window.cgNuvem) cgNuvem.salva(); } catch (e) {} };
      var ld = el('div', '');
      ld.appendChild(el('span', 'margin-right:8px', 'Você tem: <b>' + (doces() >= 1e15 ? '∞' : doces().toLocaleString('pt-BR')) + '</b>'));
      var qd = el('input', IN); qd.type = 'number'; qd.value = '1000'; ld.appendChild(qd);
      var bd = el('button', BT, '➕ DAR');
      bd.onclick = function () { var n = Math.min(MAX, Math.max(0, Math.round(+qd.value || 0))); if (n) poe(Math.min(9e15, doces() + n)); abre(); };
      ld.appendChild(bd);
      var bi = el('button', BT + ';background:#ff9a1a', '♾️ INFINITO');
      bi.onclick = function () { poe(9e15); abre(); };
      ld.appendChild(bi); cx.appendChild(ld);
    }

    // atalhos que o próprio jogo oferece (ex.: Arena 2 → dar todos os lutadores)
    var atalhos = window.cgAdmJogo && window.cgAdmJogo.botoes;
    if (Array.isArray(atalhos) && atalhos.length) {
      cx.appendChild(secao('⚡ Atalhos deste jogo'));
      atalhos.forEach(function (a) {
        var b = el('button', BT + ';background:#7dff6a', a.txt);
        b.onclick = function () { var r; try { r = a.fn(); } catch (e) { r = '❌ Deu erro'; } b.textContent = r || '✅ FEITO!'; };
        cx.appendChild(b);
      });
    }

    // save do jogo (a tela Minha Conta não é um jogo: só dá pra mexer clicando num jogo lá embaixo)
    var naContaPage = /^\/conta\/?$/.test(location.pathname);
    var s = naContaPage ? null : achaSave();
    if (naContaPage) {
      cx.appendChild(el('div', 'font-size:13px;opacity:.85;margin:4px 0', '👇 Clica num jogo lá embaixo pra mexer nele (dar itens, Cogu Coins, etc).'));
    } else {
      cx.appendChild(secao('🎮 Números do save deste jogo'));
      if (!s) guardados(cx);
      else {
        var campos = numeros(s, '', [], 0);
        if (!campos.length) cx.appendChild(el('div', 'font-size:13px;opacity:.8', 'Esse save não tem números pra mudar.'));
        campos.forEach(function (c) {
          var l = el('div', 'display:flex;align-items:center;gap:6px;margin:3px 0;font-size:13px');
          l.appendChild(el('span', 'flex:1;overflow:hidden;text-overflow:ellipsis', c.nome));
          var i = el('input', IN); i.type = 'number'; i.value = c.obj[c.k]; l.appendChild(i);
          var b = el('button', BT, 'OK');
          b.onclick = function () { var v = Number(i.value); if (!isFinite(v)) return; c.obj[c.k] = Math.max(-MAX, Math.min(MAX, v)); gravaJogo(); b.textContent = '✅'; setTimeout(function () { b.textContent = 'OK'; }, 900); };
          l.appendChild(b); cx.appendChild(l);
        });
        cx.appendChild(el('div', 'font-size:11px;opacity:.6;margin-top:4px', 'Mudou e o jogo não atualizou? Saia e entre de novo no jogo.'));
      }
    }

    // itens do jogo (acha sozinho as listas de itens de cada jogo)
    if (s) itensDoJogo(s, cx);

    // extras do Ovo de Dragão
    if (/^\/ovos/.test(location.pathname) && s && global('RAR') && global('ESP_K')) {
      var RAR = global('RAR'), ESP = global('ESP'), ESP_K = global('ESP_K'), MUT = global('MUT') || {};
      cx.appendChild(secao('🥚 Ovo de Dragão'));
      var sr = el('select', IN); RAR.forEach(function (r, i) { var o = el('option', '', r.n); o.value = i; sr.appendChild(o); });
      var sm = el('select', IN); [['', 'sem mutação']].concat(Object.keys(MUT).map(function (k) { return [k, MUT[k].n]; })).forEach(function (m) { var o = el('option', '', m[1]); o.value = m[0]; sm.appendChild(o); });
      var nv = el('input', IN); nv.type = 'number'; nv.value = '1'; nv.min = 1; nv.max = 40; nv.style.width = '60px';
      var l1 = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center'); l1.appendChild(sr); l1.appendChild(sm); cx.appendChild(l1);
      var l2 = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px');
      var bo = el('button', BT, '🥚 DAR OVO');
      bo.onclick = function () {
        if (s.ovos.length >= 6) return alert('A mochila já tem 6 ovos!');
        var r = +sr.value, ops = ESP_K.filter(function (k) { return ESP[k].r === r && k !== 'passarinho'; });
        s.ovos.push({ r: r, esp: ops[Math.floor(Math.random() * ops.length)], mut: sm.value || '' }); gravaJogo(); bo.textContent = '✅ OVO NA MOCHILA'; setTimeout(function () { bo.textContent = '🥚 DAR OVO'; }, 1200);
      };
      var bp = el('button', BT, '🐉 DAR PET (nível ↓)');
      bp.onclick = function () {
        if (s.pets.length >= 12) return alert('Você já tem 12 pets!');
        var r = +sr.value, ops = ESP_K.filter(function (k) { return ESP[k].r === r; }), esp = ops[Math.floor(Math.random() * ops.length)];
        var n = Math.max(1, Math.min(40, Math.round(+nv.value || 1)));
        s.pets.push({ id: 'adm' + Date.now().toString(36), esp: esp, r: r, nv: n, xp: 0, fome: 100, limpo: 100, alegria: 100, energia: 100, mut: sm.value || '' });
        if (s.indice) s.indice[esp] = 1;
        try { var mp = global('montaPetsMundo'); if (typeof mp === 'function') mp(); } catch (e) {}
        gravaJogo(); bp.textContent = '✅ ' + ESP[esp].n; setTimeout(function () { bp.textContent = '🐉 DAR PET (nível ↓)'; }, 1500);
      };
      l2.appendChild(bo); l2.appendChild(bp); l2.appendChild(el('span', 'font-size:12px', 'nível:')); l2.appendChild(nv); cx.appendChild(l2);
    }

    // vídeos/anúncios do site + atalho do jogo novo
    cx.appendChild(secao('🎬 Vídeos e jogo novo'));
    var tv = el('video', 'display:none;width:100%;max-height:52vh;background:#000;border-radius:10px;margin-bottom:6px'); tv.controls = true; tv.playsInline = true; tv.preload = 'none';
    var gv = el('div', 'display:flex;flex-wrap:wrap;gap:4px');
    [['site2', '🎰 Anúncio 2'], ['site1', '🍄 Anúncio 1'], ['sumo', '🥋 Cogu Sumô']].forEach(function (v) {
      ['', '-tiktok'].forEach(function (t) {
        var b = el('button', BT + (t ? ';background:#fe2c55;color:#fff' : ''), v[1] + (t ? ' 📱' : ' 🖥️'));
        b.onclick = function () { tv.style.display = 'block'; tv.src = '/videos/' + v[0] + t + '.mp4'; var p = tv.play(); if (p && p.catch) p.catch(function () {}); };
        gv.appendChild(b);
      });
    });
    [['🎬 Página dos vídeos', '/videos/'], ['⚔️ Abrir o Cogu Horda', '/horda/']].forEach(function (v) {
      var b = el('button', BT + ';background:#2ecc71', v[0]); b.onclick = function () { location.href = v[1]; }; gv.appendChild(b);
    });
    cx.appendChild(tv); cx.appendChild(gv);

    // 📼 salvar um vídeo seu (gravação do aparelho) pra ele aparecer na página de vídeos — guardado neste aparelho, no IndexedDB
    cx.appendChild(secao('📼 Salvar um vídeo seu na galeria'));
    cx.appendChild(el('div', 'font-size:12px;opacity:.75;margin-bottom:6px', 'Escolhe um vídeo do seu aparelho e ele aparece na página de vídeos (só neste aparelho).'));
    var linhaV = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
    var fi = el('input', ''); fi.type = 'file'; fi.accept = 'video/*';
    var ti = el('input', IN + ';width:170px'); ti.type = 'text'; ti.placeholder = 'Nome do vídeo'; ti.maxLength = 40;
    var bsv = el('button', BT + ';background:#7dff6a', '💾 SALVAR NA GALERIA');
    linhaV.appendChild(fi); linhaV.appendChild(ti); linhaV.appendChild(bsv);
    cx.appendChild(linhaV);
    var msgV = el('div', 'font-size:12px;margin-top:4px');
    cx.appendChild(msgV);
    var boxMeusV = el('div', 'margin-top:6px');
    cx.appendChild(boxMeusV);
    function listaMeusVideos() {
      boxMeusV.innerHTML = '';
      cgVidDB(function (db) {
        if (!db) return;
        var req = db.transaction('v', 'readonly').objectStore('v').getAll();
        req.onsuccess = function () {
          var lista = req.result || [];
          if (!lista.length) { boxMeusV.appendChild(el('div', 'font-size:12px;opacity:.7', 'Nenhum vídeo seu salvo ainda.')); return; }
          lista.slice().reverse().forEach(function (v) {
            var li = el('div', 'display:flex;align-items:center;gap:6px;margin:3px 0;font-size:12px');
            li.appendChild(el('span', 'flex:1;overflow:hidden;text-overflow:ellipsis', '📼 ' + escapa(v.titulo)));
            var br = el('button', BT + ';background:#ff6b6b;padding:4px 8px', '🗑️');
            br.onclick = function () {
              cgVidDB(function (db2) { if (!db2) return; db2.transaction('v', 'readwrite').objectStore('v').delete(v.id); setTimeout(listaMeusVideos, 150); });
            };
            li.appendChild(br); boxMeusV.appendChild(li);
          });
        };
      });
    }
    bsv.onclick = function () {
      var f = fi.files[0];
      if (!f) { msgV.textContent = '😕 Escolhe um vídeo primeiro!'; return; }
      if (f.size > 80 * 1024 * 1024) { msgV.textContent = '😕 Vídeo grande demais (máx 80MB).'; return; }
      var nome = (ti.value || 'Meu vídeo').trim().slice(0, 40);
      msgV.textContent = '⏳ Salvando...';
      cgVidDB(function (db) {
        if (!db) { msgV.textContent = '😕 Não consegui salvar nesse aparelho.'; return; }
        var tx = db.transaction('v', 'readwrite');
        tx.objectStore('v').add({ titulo: nome, blob: f, criado: Date.now() });
        tx.oncomplete = function () { msgV.textContent = '✅ Salvo! Abre a página de vídeos pra ver.'; fi.value = ''; ti.value = ''; listaMeusVideos(); };
        tx.onerror = function () { msgV.textContent = '😕 Deu erro ao salvar.'; };
      });
    };
    listaMeusVideos();

    cx.appendChild(secao('🌍 Dar prêmio em OUTRO jogo'));
    cx.appendChild(el('div', 'font-size:12px;opacity:.75;margin-bottom:6px', 'Escolhe um jogo da lista — eu abro ele escondidinho aqui atrás e você mexe nele sem sair da tela.'));
    var linhaJ = el('div', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center');
    var selJ = el('select', IN + ';width:220px');
    selJ.appendChild(el('option', '', '⏳ Carregando lista de jogos...'));
    var boxJ = el('div', 'margin-top:8px');
    listaJogos(function (lista) {
      selJ.innerHTML = '';
      if (!lista.length) { selJ.appendChild(el('option', '', '😕 Não consegui ler a lista')); return; }
      lista.forEach(function (j) { var o = el('option', '', j.nome); o.value = j.href; o.title = j.nome; selJ.appendChild(o); });
    });
    var btnJ = el('button', BT, '🔎 ABRIR ESSE JOGO AQUI');
    btnJ.onclick = function () { abreOutroJogo(selJ.value, selJ.options[selJ.selectedIndex] ? selJ.options[selJ.selectedIndex].text : '', boxJ); };
    linhaJ.appendChild(selJ); linhaJ.appendChild(btnJ);
    cx.appendChild(linhaJ); cx.appendChild(boxJ);

    cx.appendChild(secao('🚫 Banir / dar pra outros jogadores'));
    cx.appendChild(el('div', 'font-size:12px;opacity:.75;line-height:1.5', 'Isso precisa do servidor (só o seu pai mexe). Quando ele fizer, esse pedaço do painel vai funcionar aqui!'));
    var rod = el('div', 'text-align:center;margin-top:16px');
    var bf = el('button', BT, '✖ FECHAR'); bf.onclick = fecha; rod.appendChild(bf);
    var bs = el('button', BT + ';background:#ff6b6b', '🔒 SAIR DO MODO ADM'); bs.onclick = function () { try { sessionStorage.removeItem('cg_adm'); } catch (e) {} fecha(); };
    rod.appendChild(bs); cx.appendChild(rod);
    document.body.appendChild(painel);
  }

  // ---- única forma de abrir: botão "🛠️ Painel ADM" da Minha Conta ----
  window.cgAdm = {
    // a conta já provou quem é (login+senha) na tela Minha Conta antes de chamar isso
    abreDireto: function () { try { sessionStorage.setItem('cg_adm', '1'); } catch (e) {} registraAcesso(); abre(); }
  };
})();
