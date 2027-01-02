// === COGUMELO GAMES — suporte a CONTROLE (PS5 DualSense, PS4, Xbox) ===
// Traduz o controle pra teclas do teclado, então todo jogo de teclado funciona no PS5!
(function(){
    var apertadas = {}; // o que o controle está segurando agora
    var avisou = false;

    function manda(tipo, key, code){
        try {
            var ev = new KeyboardEvent(tipo, { key: key, code: code, bubbles: true, cancelable: true });
            // uma vez só: do document ele sobe sozinho pro window (mandar nos dois contava cada toque em dobro)
            window.cgPad = 1;
            (document.body || document).dispatchEvent(ev);
        } catch(e){}
        window.cgPad = 0;
    }
    function tecla(nome, key, code, ativa){
        if(ativa && !apertadas[nome]){ apertadas[nome] = true; manda('keydown', key, code); }
        else if(!ativa && apertadas[nome]){ apertadas[nome] = false; manda('keyup', key, code); }
    }
    // botões próprios de um jogo: window.CG_PAD = function(){ return null (menu, botões normais) ou { 0:['ArrowUp','ArrowUp'], ... } }
    // 0=❌ 1=⭕ 2=⬜ 3=🔺. Com mapa, o analógico só anda pros lados.
    var NB = [0,1,2,3], tinhaMapa = false, trava = {}, ultMapa = {};
    function mapaDoJogo(){ try { return (window.CG_PAD && window.CG_PAD()) || null; } catch(e){ return null; } }
    function mostraAviso(){
        if(avisou) return;
        try{ if(localStorage.getItem('cg_ps5')==='1') { avisou = true; return; } }catch(e){}
        avisou = true;
        var d = document.createElement('div');
        d.textContent = '🎮';
        d.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);font-size:40px;z-index:99999;pointer-events:none;transition:opacity 1s;';
        document.body.appendChild(d);
        setTimeout(function(){ d.style.opacity = '0'; }, 2000);
        setTimeout(function(){ d.remove(); }, 3200);
    }

    function loop(){
        var pads = navigator.getGamepads ? navigator.getGamepads() : [];
        var p = null;
        for(var i=0;i<pads.length;i++) if(pads[i] && pads[i].connected){ p = pads[i]; break; }
        if(p){
            mostraAviso();
            var ax = p.axes[0] || 0, ay = p.axes[1] || 0;
            var cru = function(i){ return !!(p.buttons[i] && p.buttons[i].pressed); };
            var M = mapaDoJogo();
            if(!!M !== tinhaMapa){ tinhaMapa = !!M; NB.forEach(function(i){ trava[i] = cru(i); }); } // trocou menu/jogo: solta antes de valer de novo
            NB.forEach(function(i){ if(!cru(i)) trava[i] = false; });
            var b = function(i){ return cru(i) && !trava[i]; };
            if(M) NB.forEach(function(i){ if(M[i]) ultMapa[i] = M[i]; });
            NB.forEach(function(i){ var m = ultMapa[i]; if(m) tecla('m'+i, m[0], m[1], !!(M && M[i]) && b(i)); });
            var nm = function(i){ return !M && b(i); };
            // direcional + analógico esquerdo = setas
            tecla('esq',  'ArrowLeft',  'ArrowLeft',  b(14) || ax < (apertadas.esq ? -0.25 : -0.4));
            tecla('dir',  'ArrowRight', 'ArrowRight', b(15) || ax > (apertadas.dir ? 0.25 : 0.4));
            tecla('cima', 'ArrowUp',    'ArrowUp',    !M && (b(12) || ay < -0.5));
            tecla('baixo','ArrowDown',  'ArrowDown',  !M && (b(13) || ay >  0.5));
            // ❌ = AVANÇAR sempre (pula, confirma, começa)
            tecla('pulo',  ' ',     'Space', nm(0));
            tecla('enter', 'Enter', 'Enter', nm(0) || nm(1) || (!M && b(9)));
            // ⬜ = E (ataque) | R2/L2 também atacam
            tecla('ataque', 'e', 'KeyE', nm(2));
            tecla('atq2',   'j', 'KeyJ', b(7) || b(6));
            // 🕹️ analógico DIREITO = girar a câmera (jogos 3D)
            var rx = p.axes[2] || 0, ry = p.axes[3] || 0;
            if(Math.abs(rx) > 0.25 || Math.abs(ry) > 0.25){
                try {
                    var mv = new MouseEvent('mousemove', { bubbles:true, movementX: rx*14, movementY: ry*14,
                        clientX: innerWidth/2, clientY: innerHeight/2 });
                    Object.defineProperty(mv, 'movementX', { value: rx*14 });
                    Object.defineProperty(mv, 'movementY', { value: ry*14 });
                    (document.querySelector('canvas') || document).dispatchEvent(mv);
                    document.dispatchEvent(mv);
                } catch(e){}
            }
        }
        requestAnimationFrame(loop);
    }
    addEventListener('gamepadconnected', mostraAviso);
    requestAnimationFrame(loop);
})();
