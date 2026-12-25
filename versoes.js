/* === 📜 TODAS AS ATUALIZAÇÕES (home) ===
   Clicar no selo da versão (#btVersoes) abre a lista com tudo que mudou no site.
   Lê o CHANGELOG.md, então versão nova aparece sozinha. Itens de bastidor (admin, servidor) não são mostrados. */
(function () {
  var bt = document.getElementById('btVersoes');
  if (!bt || window.__cgVersoes) return;
  window.__cgVersoes = true;
  var LOTE = 30, versoes = null, achadas = [], mostradas = 0, caixa, lista, busca, conta;
  var BASTIDOR = /painel adm|lambda|dynamo|api g(w|ateway)|\baws\b|sa-east|julio|telegram|hash|token|c[óo]digo secreto|escondid|\?[a-z]+=/i;

  function cria(tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; }
  function limpa(t) { return t.replace(/\s*\([^()]*\bDavi\b[^()]*\)/g, '').replace(/\bo Davi\b/g, 'o dono do site').replace(/\bDavi\b/g, 'dono do site').replace(/`/g, '').replace(/%%/g, '%'); }
  function semAcento(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  function le(md) {
    var vs = [], v = null, item = null;
    md.split(/\r?\n/).forEach(function (l) {
      var t = l.match(/^## +(\S+)(?: *\((\d{4})-(\d\d)-(\d\d)\))?/), p;
      if (t) { v = { nome: t[1], data: t[2] ? t[4] + '/' + t[3] + '/' + t[2] : '', itens: [] }; vs.push(v); item = null; return; }
      if (!v || !l.trim()) return;
      if ((p = l.match(/^[-*] +(.*)/))) { item = { t: p[1], subs: [] }; v.itens.push(item); }
      else if ((p = l.match(/^\s+[-*] +(.*)/)) && item) item.subs.push(p[1]);
      else if (item) { if (item.subs.length) item.subs[item.subs.length - 1] += ' ' + l.trim(); else item.t += ' ' + l.trim(); }
      else { item = { t: l.replace(/^#+ */, '').trim(), subs: [] }; v.itens.push(item); }
    });
    vs.forEach(function (x) {
      x.itens = x.itens.filter(function (i) { return !BASTIDOR.test(i.t); }).map(function (i) {
        return { t: limpa(i.t), subs: i.subs.filter(function (s) { return !BASTIDOR.test(s); }).map(limpa) };
      });
      if (!x.itens.length) x.itens = [{ t: '🔧 Arrumações por dentro do site.', subs: [] }];
      x.busca = semAcento(x.nome + ' ' + x.data + ' ' + x.itens.map(function (i) { return i.t + ' ' + i.subs.join(' '); }).join(' ').replace(/\*\*/g, ''));
    });
    return vs;
  }
  function texto(el, t) { t.split('**').forEach(function (p, i) { if (p) el.appendChild(i % 2 ? cria('b', '', p) : document.createTextNode(p)); }); return el; }
  function mais() {
    achadas.slice(mostradas, mostradas + LOTE).forEach(function (v) {
      var c = cria('div', 'cgv-v'), h = cria('div', 'cgv-h');
      h.appendChild(cria('span', 'cgv-n', v.nome)); h.appendChild(cria('span', 'cgv-d', v.data));
      if (v === versoes[0]) h.appendChild(cria('span', 'cgv-novo', 'NOVA!'));
      c.appendChild(h);
      var ul = cria('ul');
      v.itens.forEach(function (i) {
        var li = texto(cria('li'), i.t);
        if (i.subs.length) { var u2 = cria('ul'); i.subs.forEach(function (s) { u2.appendChild(texto(cria('li'), s)); }); li.appendChild(u2); }
        ul.appendChild(li);
      });
      c.appendChild(ul); lista.appendChild(c);
    });
    mostradas = Math.min(achadas.length, mostradas + LOTE);
  }
  function filtra() {
    var q = semAcento(busca.value.trim());
    achadas = q ? versoes.filter(function (v) { return v.busca.indexOf(q) >= 0; }) : versoes;
    lista.textContent = ''; lista.scrollTop = 0; mostradas = 0;
    conta.textContent = achadas.length + (achadas.length === 1 ? ' atualização' : ' atualizações');
    if (!achadas.length) lista.appendChild(cria('div', 'cgv-msg', '🔍 Não achei nada com esse nome.'));
    mais();
  }
  function carrega() {
    lista.textContent = ''; lista.appendChild(cria('div', 'cgv-msg', '⏳ Carregando...'));
    fetch('/CHANGELOG.md').then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (t) { versoes = le(t.replace(/<!--[\s\S]*?-->/g, '')); if (!versoes.length) throw 0; filtra(); })
      .catch(function () { versoes = null; lista.textContent = ''; lista.appendChild(cria('div', 'cgv-msg', '😢 Não consegui carregar. Feche e tente de novo!')); });
  }
  function fecha() { caixa.style.display = 'none'; document.body.style.overflow = ''; bt.focus(); }
  function monta() {
    var css = cria('style');
    css.textContent =
      '#cgVersoes{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(0,0,0,.75);font-family:Arial,Helvetica,sans-serif}' +
      '#cgVersoes *{box-sizing:border-box}' +
      '#cgVersoes .cgv-p{width:100%;max-width:720px;height:88vh;display:flex;flex-direction:column;gap:10px;padding:16px;border-radius:20px;background:#0d1430;border:2px solid #00ff88;color:#fff;text-align:left}' +
      '#cgVersoes .cgv-topo{display:flex;align-items:center;justify-content:space-between;gap:10px}' +
      '#cgVersoes h2{margin:0;font-size:22px;color:#00ff88}' +
      '#cgVersoes .cgv-x{width:44px;height:44px;flex:none;border-radius:12px;border:2px solid rgba(255,255,255,.4);background:rgba(255,255,255,.1);color:#fff;font-size:20px;cursor:pointer}' +
      '#cgVersoes input{width:100%;padding:12px;border-radius:12px;border:2px solid rgba(255,255,255,.3);background:rgba(0,0,0,.4);color:#fff;font-size:16px}' +
      '#cgVersoes .cgv-c{font-size:13px;color:#a9b6dd}' +
      '#cgVersoes .cgv-l{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}' +
      '#cgVersoes .cgv-v{padding:12px;margin:0 4px 10px 0;border-radius:14px;background:rgba(255,255,255,.06)}' +
      '#cgVersoes .cgv-h{display:flex;align-items:center;gap:10px;margin-bottom:6px}' +
      '#cgVersoes .cgv-n{font-weight:bold;font-size:18px;color:#ffdd33}#cgVersoes .cgv-d{font-size:13px;color:#a9b6dd}' +
      '#cgVersoes .cgv-novo{font-size:12px;font-weight:bold;color:#06240f;background:#00ff88;border-radius:8px;padding:2px 8px}' +
      '#cgVersoes ul{margin:0;padding-left:20px}#cgVersoes li{font-size:15px;line-height:1.5;margin:4px 0;overflow-wrap:anywhere}' +
      '#cgVersoes .cgv-msg{padding:40px 10px;text-align:center;font-size:17px}';
    document.head.appendChild(css);
    caixa = cria('div'); caixa.id = 'cgVersoes'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-label', 'Todas as atualizações');
    var p = cria('div', 'cgv-p'), topo = cria('div', 'cgv-topo'), x = cria('button', 'cgv-x', '✕');
    x.setAttribute('aria-label', 'Fechar'); x.onclick = fecha;
    topo.appendChild(cria('h2', '', '📜 Todas as atualizações')); topo.appendChild(x);
    busca = cria('input'); busca.type = 'search'; busca.placeholder = '🔍 Procurar jogo ou versão...'; busca.oninput = function () { if (versoes) filtra(); };
    conta = cria('div', 'cgv-c'); lista = cria('div', 'cgv-l');
    lista.addEventListener('scroll', function () { if (versoes && mostradas < achadas.length && lista.scrollTop + lista.clientHeight > lista.scrollHeight - 600) mais(); });
    p.appendChild(topo); p.appendChild(busca); p.appendChild(conta); p.appendChild(lista); caixa.appendChild(p);
    caixa.addEventListener('click', function (e) { if (e.target === caixa) fecha(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && caixa.style.display === 'flex') fecha(); });
    document.body.appendChild(caixa);
  }
  bt.addEventListener('click', function () {
    if (!caixa) monta();
    caixa.style.display = 'flex'; document.body.style.overflow = 'hidden';
    if (!versoes) carrega();
  });
})();
