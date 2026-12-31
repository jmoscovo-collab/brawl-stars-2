/* === 💌 MANDAR SUGESTÃO (home, lá embaixo) ===
   Cada conta manda 1 sugestão por vez (quem já tinha mandado 2 continua vendo as duas). As sugestões vão pro servidor (Lambda cogumelo-contas:
   ações "sugestoes", "sugestao_enviar", "sugestao_apagar").
   Só as contas com o VERIFICADO veem o botão "📬 Sugestões recebidas", com quem mandou e o que mandou.
   Quando um verificado apaga a sugestão (já leu), o espaço de quem mandou fica livre de novo. */
(function () {
  if (window.__cgSugestoes) return;
  window.__cgSugestoes = true;

  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com';
  var SLOTS = 1, MAX = 300;
  var ancora = document.getElementById('redes') || document.querySelector('.footer');
  if (!ancora) return;

  function le(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function logado() { return !!(le('cg_usuario') && le('cg_senhaHash')); }
  function chama(corpo) {
    corpo.nome = le('cg_usuario'); corpo.senhaHash = le('cg_senhaHash');
    return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.erro || 'erro no servidor'); return j; }); });
  }
  function cria(tag, classe, texto) { var e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e; }
  function quando(ts) { try { return ts ? new Date(ts).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : ''; } catch (e) { return ''; } }

  var css = document.createElement('style');
  css.textContent =
    '#cgSug{max-width:820px; margin:34px auto 6px; padding:18px 14px; border-radius:20px; text-align:center; font-family:Arial,Helvetica,sans-serif;' +
    ' background:rgba(50,0,40,.72); border:2px solid #ff66cc; box-shadow:0 0 22px rgba(255,102,204,.35); color:#fff;}' +
    '#cgSug h3{font-size:22px; margin:0 0 4px; color:#ff9adf;}' +
    '#cgSug .cgs-sub{font-size:13px; color:#e8c6e0; margin-bottom:12px; line-height:1.5;}' +
    '#cgSug .cgs-grade{display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:12px; text-align:left;}' +
    '#cgSug .cgs-slot{background:rgba(10,6,30,.7); border:2px dashed rgba(255,102,204,.5); border-radius:16px; padding:12px; display:flex; flex-direction:column; gap:8px; min-height:150px;}' +
    '#cgSug .cgs-slot.cheio{border-style:solid; border-color:#3ddc6a;}' +
    '#cgSug .cgs-rot{font-size:12px; font-weight:bold; color:#ff9adf; display:flex; justify-content:space-between; gap:8px;}' +
    '#cgSug textarea{flex:1; min-height:72px; resize:vertical; border-radius:12px; border:2px solid rgba(255,255,255,.2); background:rgba(0,0,0,.35); color:#fff; padding:9px; font:14px Arial,Helvetica,sans-serif;}' +
    '#cgSug .cgs-texto{flex:1; font-size:14px; line-height:1.45; overflow-wrap:anywhere;}' +
    '#cgSug button{border:none; border-radius:12px; padding:9px 14px; font:bold 14px Arial,Helvetica,sans-serif; cursor:pointer; color:#fff; background:linear-gradient(135deg,#ff3399,#ff66cc);}' +
    '#cgSug button.cinza{background:rgba(255,255,255,.14);}' +
    '#cgSug button:disabled{opacity:.5; cursor:default;}' +
    '#cgSug .cgs-msg{min-height:18px; font-size:13px; font-weight:bold; margin-top:10px; color:#ffd23a;}' +
    '#cgSug a{color:#ffd23a; font-weight:bold;}' +
    '#cgSugVer{margin-top:14px; background:linear-gradient(135deg,#2f9bff,#1b5fd0) !important; font-size:16px !important; padding:12px 22px !important;}' +
    '#cgSugPainel{position:fixed; inset:0; z-index:10000; background:rgba(4,4,16,.86); display:flex; align-items:center; justify-content:center; padding:14px; font-family:Arial,Helvetica,sans-serif;}' +
    '#cgSugPainel .cgs-caixa{background:#14142c; border:2px solid #2f9bff; border-radius:20px; width:100%; max-width:560px; max-height:86vh; display:flex; flex-direction:column; color:#fff; box-shadow:0 10px 40px rgba(0,0,0,.6);}' +
    '#cgSugPainel h3{margin:0; padding:16px 16px 6px; font-size:20px; color:#8cc8ff; text-align:center;}' +
    '#cgSugPainel .cgs-lista{overflow-y:auto; padding:8px 14px; display:flex; flex-direction:column; gap:9px;}' +
    '#cgSugPainel .cgs-item{background:rgba(255,255,255,.07); border-radius:14px; padding:10px 12px;}' +
    '#cgSugPainel .cgs-de{font-weight:bold; color:#ffd23a; font-size:14px; display:flex; justify-content:space-between; gap:8px;}' +
    '#cgSugPainel .cgs-de span{color:#99a; font-weight:normal; font-size:12px;}' +
    '#cgSugPainel .cgs-oq{font-size:15px; line-height:1.45; margin:6px 0 8px; overflow-wrap:anywhere;}' +
    '#cgSugPainel button{border:none; border-radius:10px; padding:7px 12px; font:bold 13px Arial,Helvetica,sans-serif; cursor:pointer; color:#fff; background:#3a3a5c;}' +
    '#cgSugPainel .cgs-fecha{margin:10px 14px 14px; padding:11px; background:#2f9bff; font-size:15px;}';
  document.head.appendChild(css);

  var caixa = cria('div'); caixa.id = 'cgSug';
  ancora.parentNode.insertBefore(caixa, ancora);

  var minhas = [], todas = null, cert = false, msg = '';

  function monta() {
    caixa.textContent = '';
    caixa.appendChild(cria('h3', '', '💌 Mandar sugestão'));
    if (!logado()) {
      var s = cria('div', 'cgs-sub');
      s.appendChild(document.createTextNode('Tem uma ideia de jogo ou quer que mude alguma coisa? Entre na sua conta pra mandar! '));
      var a = cria('a', '', '👤 Entrar'); a.href = '/conta/'; s.appendChild(a);
      caixa.appendChild(s);
      return;
    }
    caixa.appendChild(cria('div', 'cgs-sub', 'Tem uma ideia de jogo ou quer que mude alguma coisa? Mande uma por vez: quando lerem a sua, dá pra mandar outra.'));
    var grade = cria('div', 'cgs-grade');
    for (var i = 0; i < Math.max(SLOTS, minhas.length); i++) grade.appendChild(montaSlot(i, minhas[i]));
    caixa.appendChild(grade);
    caixa.appendChild(cria('div', 'cgs-msg', msg));
    if (cert) {
      var b = cria('button', '', '📬 Sugestões recebidas' + (todas ? ' (' + todas.length + ')' : ''));
      b.id = 'cgSugVer'; b.type = 'button'; b.onclick = abrePainel;
      caixa.appendChild(b);
    }
  }
  function montaSlot(i, sug) {
    var d = cria('div', 'cgs-slot' + (sug ? ' cheio' : ''));
    var rot = cria('div', 'cgs-rot');
    rot.appendChild(cria('span', '', 'Sua sugestão'));
    d.appendChild(rot);
    if (sug) {
      rot.appendChild(cria('span', '', '✅ enviada ' + quando(sug.ts)));
      d.appendChild(cria('div', 'cgs-texto', sug.texto));
      var ap = cria('button', 'cinza', '🗑️ Apagar e mandar outra'); ap.type = 'button';
      ap.onclick = function () { ap.disabled = true; acao({ acao: 'sugestao_apagar', id: sug.id }, 'Sugestão apagada. Pode mandar outra!'); };
      d.appendChild(ap);
    } else {
      var cont = cria('span', '', '0/' + MAX); rot.appendChild(cont);
      var ta = cria('textarea'); ta.maxLength = MAX; ta.placeholder = 'Escreva sua sugestão aqui...';
      ta.addEventListener('input', function () { cont.textContent = ta.value.length + '/' + MAX; });
      d.appendChild(ta);
      var en = cria('button', '', '📨 Enviar'); en.type = 'button';
      en.onclick = function () {
        var t = ta.value.trim();
        if (t.length < 3) { msg = 'Escreva um pouco mais! ✏️'; caixa.querySelector('.cgs-msg').textContent = msg; return; }
        en.disabled = true;
        acao({ acao: 'sugestao_enviar', texto: t }, '🎉 Sugestão enviada! Obrigado!');
      };
      d.appendChild(en);
    }
    return d;
  }
  function recebe(r) {
    minhas = r.minhas || []; cert = !!r.cert; todas = r.todas || null;
  }
  function acao(corpo, bom) {
    chama(corpo).then(function (r) { recebe(r); msg = bom; monta(); if (document.getElementById('cgSugPainel')) abrePainel(); })
      .catch(function (e) { msg = '😕 ' + e.message; monta(); });
  }
  function carrega() {
    if (!logado()) { monta(); return; }
    chama({ acao: 'sugestoes' }).then(function (r) { recebe(r); monta(); }).catch(function () { monta(); });
  }

  // ---- painel só de quem tem o verificado ----
  function abrePainel() {
    var velho = document.getElementById('cgSugPainel'); if (velho) velho.remove();
    var p = cria('div'); p.id = 'cgSugPainel';
    var cx = cria('div', 'cgs-caixa');
    cx.appendChild(cria('h3', '', '📬 Sugestões recebidas (' + (todas ? todas.length : 0) + ')'));
    var lista = cria('div', 'cgs-lista');
    if (!todas || !todas.length) lista.appendChild(cria('div', 'cgs-item', 'Nenhuma sugestão por enquanto. 📭'));
    else todas.slice().reverse().forEach(function (s) {
      var it = cria('div', 'cgs-item');
      var de = cria('div', 'cgs-de'); de.appendChild(document.createTextNode('👤 ' + s.de)); de.appendChild(cria('span', '', quando(s.ts)));
      it.appendChild(de);
      it.appendChild(cria('div', 'cgs-oq', s.texto));
      var b = cria('button', '', '✅ Já li (apagar)'); b.type = 'button';
      b.onclick = function () { b.disabled = true; acao({ acao: 'sugestao_apagar', id: s.id }, ''); };
      it.appendChild(b);
      lista.appendChild(it);
    });
    cx.appendChild(lista);
    var f = cria('button', 'cgs-fecha', 'Fechar'); f.type = 'button'; f.onclick = function () { p.remove(); };
    cx.appendChild(f);
    p.appendChild(cx);
    p.addEventListener('click', function (e) { if (e.target === p) p.remove(); });
    document.body.appendChild(p);
  }

  monta();
  carrega();
})();
