/* === 💬 CHAT DE AMIGOS — ideia do Davi (v720) ===
   - No perfil, no menu de cada amigo (junto com Ver perfil / Remover amizade / Bloquear) aparece "💬 Conversar".
   - Clicando abre uma janelinha de conversa. Se o amigo está com o chat aberto, a mensagem só aparece lá.
   - Se ele está online no site (em outra página), aparece uma notificação em cima.
   - Se ele está offline, a mensagem fica guardada e aparece quando ele entrar de novo.
   ⚠️ Precisa do SERVIDOR (ações msg_enviar / msg_listar / msg_novas / msg_lidas / msg_denunciar — ver PEDIDO-CHAT-PAPAI.md).
   Enquanto o servidor não tiver essas ações, o chat fica ESCONDIDO sozinho (ele testa 'msg_novas' 1x por sessão).
   Modo demonstração (sem servidor, só pra ver a tela): abrir a página com ?chatdemo
*/
(function () {
  var API = 'https://y67msybrr8.execute-api.sa-east-1.amazonaws.com';
  var DEMO = /chatdemo/.test(location.search);
  var LIGADO = false;
  var MAX = 200;                       // tamanho máximo de uma mensagem
  var aberto = null;                    // nome do amigo com o chat aberto
  var msgs = [];                        // mensagens da conversa aberta
  var naoLidas = {};                    // { nome: quantas }
  var ultimoVisto = Number(sessionStorage.getItem('cg_chat_visto') || 0);
  var timerConversa = null;

  function eu() { return localStorage.getItem('cg_usuario') || ''; }
  function senha() { return localStorage.getItem('cg_senhaHash') || ''; }
  function api(corpo) {
    corpo.nome = eu(); corpo.senhaHash = senha();
    return fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corpo) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.erro) throw new Error(j.erro || 'erro'); return j; }); });
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hora(ts) { var d = new Date(ts); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }

  // ---- 🛡️ proteções (o servidor também confere tudo isso) ----
  var FEIAS = ['porra', 'caralho', 'merda', 'puta', 'fdp', 'vsf', 'vtnc', 'buceta', 'cacete', 'arrombad', 'viad', 'otario', 'otário', 'desgraça', 'foder', 'fuder'];
  function limpa(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, MAX);
    FEIAS.forEach(function (p) { t = t.replace(new RegExp(p, 'gi'), function (m) { return m[0] + '*'.repeat(m.length - 1); }); });
    return t;
  }
  function proibido(t) { // nada de telefone, e-mail, endereço ou link (segurança de criança!)
    if (/(\d[\s.-]?){8,}/.test(t)) return '📵 Não pode mandar número de telefone.';
    if (/@[a-z0-9-]+\.[a-z]/i.test(t)) return '📧 Não pode mandar e-mail.';
    if (/(https?:\/\/|www\.|\.com\b|\.br\b|\.net\b)/i.test(t)) return '🔗 Não pode mandar link.';
    if (/\b(rua|avenida|av\.|bairro|cep)\b/i.test(t)) return '🏠 Não pode mandar endereço.';
    return '';
  }

  // ---- modo demonstração (guarda só neste aparelho e o "amigo" responde sozinho) ----
  var RESP = ['kkkkk 😂', 'bora jogar Cogumelo Armas? 🔫', 'eu tô na rodada 12!! 😎', 'tacaram cocô em mim 💩🤢', 'GG!', 'vou entrar no Cogu Tombo 🍄', 'blz 👍', 'olha minha skin nova ✨'];
  function demoLe(com) { try { return (JSON.parse(localStorage.getItem('cg_chat_demo') || '{}')[com]) || []; } catch (e) { return []; } }
  function demoGrava(com, lista) { try { var t = JSON.parse(localStorage.getItem('cg_chat_demo') || '{}'); t[com] = lista.slice(-50); localStorage.setItem('cg_chat_demo', JSON.stringify(t)); } catch (e) {} }
  function demoChega(com, texto) {
    var l = demoLe(com); var m = { id: 'd' + Date.now(), de: com, para: eu(), texto: texto, ts: Date.now() }; l.push(m); demoGrava(com, l);
    if (aberto === com) { msgs = l; desenha(); som(); }
    else { naoLidas[com] = (naoLidas[com] || 0) + 1; notifica(m); atualizaBolinhas(); }
  }

  // ---- servidor ----
  function enviar(com, texto) {
    if (DEMO) {
      var l = demoLe(com); l.push({ id: 'd' + Date.now(), de: eu() || 'você', para: com, texto: texto, ts: Date.now() }); demoGrava(com, l);
      setTimeout(function () { demoChega(com, RESP[Math.floor(Math.random() * RESP.length)]); }, 1500 + Math.random() * 1500);
      return Promise.resolve(l);
    }
    return api({ acao: 'msg_enviar', para: com, texto: texto }).then(function () { return listar(com); });
  }
  function listar(com) {
    if (DEMO) return Promise.resolve(demoLe(com));
    return api({ acao: 'msg_listar', com: com }).then(function (r) { return r.msgs || []; });
  }
  function marcaLidas(com) {
    naoLidas[com] = 0; atualizaBolinhas();
    if (!DEMO && LIGADO) api({ acao: 'msg_lidas', com: com }).catch(function () {});
  }
  function verNovas() { // de 20 em 20 segundos: tem mensagem nova pra mim?
    if (DEMO || !LIGADO || !eu()) return;
    api({ acao: 'msg_novas' }).then(function (r) {
      naoLidas = r.naoLidas || {};
      if (aberto) naoLidas[aberto] = 0;
      (r.recentes || []).forEach(function (m) {
        if (m.ts > ultimoVisto && m.de !== aberto) notifica(m);
        ultimoVisto = Math.max(ultimoVisto, m.ts);
      });
      sessionStorage.setItem('cg_chat_visto', String(ultimoVisto));
      atualizaBolinhas();
    }).catch(function () {});
  }

  // ---- tela ----
  var css = document.createElement('style');
  css.textContent =
    '#cgChat button{width:auto!important;margin:0!important;min-width:0!important;box-shadow:none!important;transform:none!important;line-height:1.2!important;font-family:inherit}#cgChat input{width:auto!important;margin:0!important;min-width:0!important}' +
    '#cgChat{position:fixed;right:16px;bottom:16px;width:340px;max-width:calc(100vw - 20px);height:460px;max-height:calc(100vh - 90px);z-index:2147483000;display:none;flex-direction:column;' +
    'background:linear-gradient(180deg,#1f1640,#120c26);border:2px solid #8a6cff;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.6);font-family:inherit;color:#fff;overflow:hidden}' +
    '#cgChat .topo{display:flex;align-items:center;gap:8px;padding:10px 12px;background:rgba(138,108,255,.25);font-weight:bold}' +
    '#cgChat .topo .bola{width:10px;height:10px;border-radius:50%;background:#777}#cgChat .topo .bola.on{background:#3ddc84;box-shadow:0 0 6px #3ddc84}' +
    '#cgChat .topo .x{margin-left:auto!important;background:none!important;border:none!important;color:#fff!important;font-size:20px!important;padding:0 4px!important;cursor:pointer}' +
    '#cgChat .lista{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:6px}' +
    '#cgChat .m{max-width:78%;padding:7px 10px;border-radius:14px;font-size:14px;line-height:1.3;word-wrap:break-word;position:relative}' +
    '#cgChat .m small{display:block;font-size:10px;opacity:.6;margin-top:2px;text-align:right}' +
    '#cgChat .m.eu{align-self:flex-end;background:#2ea55a;border-bottom-right-radius:4px}' +
    '#cgChat .m.ele{align-self:flex-start;background:#3a3358;border-bottom-left-radius:4px}' +
    '#cgChat .m .den{position:absolute;right:-24px;top:4px;background:none!important;border:none!important;padding:0!important;cursor:pointer;opacity:.35;font-size:13px}#cgChat .m .den:hover{opacity:1}' +
    '#cgChat .rapidos{display:flex;gap:4px;padding:4px 8px;overflow-x:auto;scrollbar-width:none}#cgChat .rapidos::-webkit-scrollbar{display:none}#cgChat .rapidos button{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.15)!important;border-radius:10px!important;color:#fff!important;font-size:15px!important;padding:3px 7px!important;cursor:pointer;flex:0 0 auto}' +
    '#cgChat form{display:flex;gap:6px;padding:8px;border-top:1px solid rgba(255,255,255,.1)}' +
    '#cgChat form input{flex:1;text-align:left!important;border-radius:12px!important;border:1px solid #5a4aa0!important;background:#0d0820!important;color:#fff!important;padding:9px 10px!important;font-size:15px!important;outline:none}' +
    '#cgChat form button{border:none!important;border-radius:12px!important;background:#8a6cff!important;color:#fff!important;font-weight:bold;padding:0 14px!important;font-size:18px!important;cursor:pointer}' +
    '#cgChat .aviso{font-size:11px;text-align:center;color:#ffcc66;padding:2px 8px;min-height:15px}' +
    '#cgChat .vazio{margin:auto;text-align:center;opacity:.6;font-size:13px}' +
    '#cgChatNotif{position:fixed;top:12px;left:50%;transform:translate(-50%,-140%);z-index:2147483001;background:#1f1640;border:2px solid #8a6cff;border-radius:16px;padding:10px 16px;' +
    'color:#fff;font-weight:bold;box-shadow:0 8px 30px rgba(0,0,0,.5);transition:transform .35s;cursor:pointer;max-width:90vw;font-family:inherit}' +
    '#cgChatNotif.on{transform:translate(-50%,0)}#cgChatNotif span{font-weight:normal;opacity:.85}' +
    '.cgChatBolinha{display:inline-block;background:#ff3355;color:#fff;border-radius:10px;font-size:11px;padding:1px 6px;margin-left:4px;font-weight:bold}' +
    '@media(max-width:600px){#cgChat{right:0;bottom:0;left:0;width:auto;max-width:none;height:75vh;border-radius:18px 18px 0 0}}';
  document.head.appendChild(css);
  var caixa = document.createElement('div'); caixa.id = 'cgChat';
  caixa.innerHTML = '<div class="topo"><span class="bola"></span><span class="nm"></span><button class="x" title="Fechar">✖</button></div>' +
    '<div class="lista"></div><div class="aviso"></div>' +
    '<div class="rapidos">' + ['👋', '😂', '👍', '🔥', '🍄', '💩', 'GG', 'bora jogar?'].map(function (e) { return '<button type="button">' + e + '</button>'; }).join('') + '</div>' +
    '<form><input maxlength="' + MAX + '" placeholder="Escreva uma mensagem..." autocomplete="off"><button>➤</button></form>';
  var notif = document.createElement('div'); notif.id = 'cgChatNotif';
  function monta() { if (!caixa.parentNode) { document.body.appendChild(caixa); document.body.appendChild(notif); } }
  var lista = caixa.querySelector('.lista'), input = caixa.querySelector('input'), avisoEl = caixa.querySelector('.aviso');

  function desenha() {
    if (!msgs.length) { lista.innerHTML = '<div class="vazio">Nenhuma mensagem ainda.<br>Diga oi pro ' + esc(aberto) + '! 👋</div>'; return; }
    var euNome = eu() || 'você';
    lista.innerHTML = msgs.map(function (m) {
      var meu = m.de === euNome || (DEMO && m.de !== aberto);
      return '<div class="m ' + (meu ? 'eu' : 'ele') + '">' + esc(m.texto) + '<small>' + hora(m.ts) + '</small>' +
        (meu ? '' : '<button class="den" data-id="' + esc(m.id) + '" title="Denunciar mensagem">🚩</button>') + '</div>';
    }).join('');
    lista.scrollTop = lista.scrollHeight;
  }
  function aviso(t) { avisoEl.textContent = t || ''; if (t) setTimeout(function () { if (avisoEl.textContent === t) avisoEl.textContent = ''; }, 3000); }
  function som() {
    try { var ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(880, ac.currentTime); o.frequency.setValueAtTime(1320, ac.currentTime + .08);
      g.gain.setValueAtTime(.08, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .25);
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + .26); } catch (e) {}
  }
  function abrir(com) {
    if (!ativo()) return;
    monta(); aberto = com; msgs = [];
    caixa.querySelector('.nm').textContent = '💬 ' + com;
    var on = window.onlineCache && window.onlineCache[com];
    caixa.querySelector('.bola').className = 'bola' + (on || DEMO ? ' on' : '');
    caixa.style.display = 'flex'; lista.innerHTML = '<div class="vazio">Carregando... ⏳</div>';
    marcaLidas(com);
    listar(com).then(function (l) { if (aberto !== com) return; msgs = l; desenha(); }).catch(function () { lista.innerHTML = '<div class="vazio">😕 Não deu pra carregar.</div>'; });
    clearInterval(timerConversa);
    timerConversa = setInterval(function () { // com o chat aberto, as mensagens aparecem aqui mesmo
      if (!aberto || DEMO) return;
      listar(aberto).then(function (l) { if (l.length !== msgs.length) { var veio = l.length > msgs.length; msgs = l; desenha(); if (veio) som(); marcaLidas(aberto); } }).catch(function () {});
    }, 4000);
    setTimeout(function () { input.focus(); }, 50);
  }
  function fechar() { aberto = null; caixa.style.display = 'none'; clearInterval(timerConversa); }
  caixa.querySelector('.x').onclick = fechar;
  caixa.querySelector('.rapidos').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; input.value = (input.value + ' ' + b.textContent).trim().slice(0, MAX); input.focus(); };
  lista.onclick = function (e) {
    var b = e.target.closest('.den'); if (!b) return;
    if (!confirm('Denunciar esta mensagem? O papai do Cogumelo Games vai ver.')) return;
    if (!DEMO) api({ acao: 'msg_denunciar', com: aberto, id: b.dataset.id }).catch(function () {});
    aviso('🚩 Denúncia enviada. Obrigado!');
  };
  caixa.querySelector('form').onsubmit = function (e) {
    e.preventDefault();
    var t = limpa(input.value); if (!t || !aberto) return;
    var p = proibido(t); if (p) { aviso(p); return; }
    input.value = '';
    var com = aberto;
    msgs.push({ id: 'tmp', de: eu() || 'você', para: com, texto: t, ts: Date.now() }); desenha();
    enviar(com, t).then(function (l) { if (aberto === com) { msgs = l; desenha(); } })
      .catch(function (err) { aviso('😕 Não enviou: ' + err.message); });
  };
  // notificação em cima (quando a mensagem chega e o chat dessa pessoa não está aberto)
  function notifica(m) {
    monta();
    notif.innerHTML = '💬 ' + esc(m.de) + ': <span>' + esc(String(m.texto).slice(0, 60)) + '</span>';
    notif.classList.add('on'); som();
    notif.onclick = function () { notif.classList.remove('on'); if (location.pathname.indexOf('/conta') === 0 || DEMO) abrir(m.de); else location.href = '/conta/?chat=' + encodeURIComponent(m.de); };
    clearTimeout(notifica.t); notifica.t = setTimeout(function () { notif.classList.remove('on'); }, 5000);
  }
  // bolinha vermelha de mensagens não lidas (o perfil chama isso)
  function atualizaBolinhas() { try { window.dispatchEvent(new CustomEvent('cgchat', { detail: naoLidas })); } catch (e) {} }
  function ativo() { return (LIGADO || DEMO) && !!(eu() || DEMO); }

  // ---- liga sozinho quando o servidor tiver as ações do chat ----
  function testaServidor() {
    if (DEMO) { LIGADO = false; setTimeout(function () { demoChega('Cogu Amigo', 'oi!! isso é a demonstração do chat 😄'); }, 2500); atualizaBolinhas(); return; }
    if (!eu() || !senha()) return;
    var memo = sessionStorage.getItem('cg_chat_ok');
    if (memo === '0') return;
    api({ acao: 'msg_novas' }).then(function (r) {
      LIGADO = true; sessionStorage.setItem('cg_chat_ok', '1');
      naoLidas = r.naoLidas || {}; atualizaBolinhas(); verNovas();
      setInterval(verNovas, 20000);
      var q = location.search.match(/[?&]chat=([^&]+)/); if (q) abrir(decodeURIComponent(q[1]));
    }).catch(function () { sessionStorage.setItem('cg_chat_ok', '0'); }); // servidor ainda não tem chat: fica escondido
  }
  window.CgChat = { abrir: abrir, fechar: fechar, ativo: ativo, naoLidas: function (n) { return naoLidas[n] || 0; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', testaServidor); else testaServidor();
})();
