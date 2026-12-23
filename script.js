window.onerror = function(msg, url, line) {
    console.error("Error en App:", msg, "Línea:", line);
    return false;
};

let scores = { local: 0, visitor: 0 };
let scoresC1 = { local: 0, visitor: 0 };
let setsC1 = { local: 0, visitor: 0 };
let saquesC1 = { local: { ef: 0, ma: 0 }, visitor: { ef: 0, ma: 0 } };
let sacadorC1 = 'local';
let ladoInvertido = false;
let historialSetsC1 = [];
let nombreLocalC1 = 'MI EQUIPO';
let nombreVisitorC1 = 'ENEMIGO';

let setsWon = { local: 0, visitor: 0 };
let timeouts = { local: 0, visitor: 0 };
let lastScorer = null;
let currentSet = 1;
let timeoutTimer = null;

// 9 zonas: 3 combinadas + 6 individuales
let zoneStats = { z45: 0, z36: 0, z21: 0, z4: 0, z3: 0, z2: 0, z5: 0, z6: 0, z1: 0 };

let bodegaEstadisticas = JSON.parse(localStorage.getItem('Espectros_Bodega_Stats')) || { set1:{}, set2:{}, set3:{}, set4:{}, set5:{} };
let historialPartidos = JSON.parse(localStorage.getItem('Espectros_Historial')) || [];
let historialSetsC2 = [];

let nombreDelTorneo = "";
let nombresEquipos = [];
let jornadaActual = 0;
let estadisticas = {};
let torneo = [];
let numEquipos = 0;
let enPlayOffs = false;
let faseNombre = "";
let equiposFaseActual = [];
let equiposEliminados = [];
let torneoEnCurso = false;
let idActual = null;
let c3TipoPuntuacion = 'sets';

let c4NombreTorneo = "";
let c4Equipos = [];
let c4GrupoA = [];
let c4GrupoB = [];
let c4CalendarioA = [];
let c4CalendarioB = [];
let c4JornadaA = 0; 
let c4JornadaB = 0;let c4StatsA = {};
let c4StatsB = {};
let c4NumEquipos = 8; 
let c4EnFaseFinal = false;
let c4FaseFinalSub = 'semis'; 
let c4FaseNombre = "";
let c4PartidosFinales = [];
let c4EnCurso = false;
let c4IdActual = null;
let c4TipoPuntuacion = 'puntos';
let c4Finalizado = false;
let c4AsignacionEquipos = []; 

let audioCtx = null;

function getAudioCtx() {
    try {
        if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch(e) { console.warn("AudioContext no soportado"); }
    return audioCtx;
}

function playClickSound() {
    try {
        const ctx = getAudioCtx();
        if(!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
        osc.connect(gain); 
        gain.connect(ctx.destination);
        osc.start(); 
        osc.stop(ctx.currentTime + 0.15);
    } catch(e) {}
}

function playSnd() { playClickSound(); }

document.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.classList.contains('tab-btn')) playClickSound();
});

function mostrarConfirm(mensaje, callbackOk) { 
    const modal = document.getElementById('modal-confirm');
    if(!modal) return;    document.getElementById('modal-confirm-msg').innerText = mensaje;
    modal.style.display = 'flex';
    const btnOk = document.getElementById('modal-confirm-ok');
    const newBtn = btnOk.cloneNode(true);
    btnOk.parentNode.replaceChild(newBtn, btnOk);
    newBtn.onclick = () => { cerrarConfirm(); if(callbackOk) callbackOk(); };
}

function cerrarConfirm() {
    const m = document.getElementById('modal-confirm');
    if(m) m.style.display = 'none';
}

let toastTimer = null;
function mostrarToast(mensaje, tipo = 'success') {
    const toast = document.getElementById('toast-notificacion');
    const msgEl = document.getElementById('toast-mensaje');
    if(!toast || !msgEl) return;
    msgEl.innerText = mensaje;
    toast.style.borderColor = tipo === 'error' ? 'rgba(200,80,80,0.8)' : 'var(--neon-yellow)';
    toast.style.color = tipo === 'error' ? '#ff9696' : 'var(--neon-yellow)';
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function irATorneo() {
    playSnd();
    const btnListo = document.getElementById('btn-listo');
    const containerCarga = document.getElementById('container-carga');
    if(btnListo) btnListo.style.display = 'none';
    if(containerCarga) containerCarga.style.display = 'block';
    
    let progreso = 0;
    const barra = document.getElementById('barra-progreso');
    const texto = document.getElementById('porcentaje');
    
    let ctx, oscCarga, gainCarga, lfo, lfoGain;
    try {
        ctx = getAudioCtx();
        if(ctx) {
            oscCarga = ctx.createOscillator();
            gainCarga = ctx.createGain();
            lfo = ctx.createOscillator();
            lfoGain = ctx.createGain();
            oscCarga.type = 'sine';
            oscCarga.frequency.setValueAtTime(300, ctx.currentTime);
            lfo.type = 'sine'; 
            lfo.frequency.setValueAtTime(6, ctx.currentTime);
            lfoGain.gain.setValueAtTime(18, ctx.currentTime);            lfo.connect(lfoGain); 
            lfoGain.connect(oscCarga.frequency);
            gainCarga.gain.setValueAtTime(0.35, ctx.currentTime);
            oscCarga.connect(gainCarga); 
            gainCarga.connect(ctx.destination);
            oscCarga.start(); 
            lfo.start();
        }
    } catch(e) { console.error("Audio error", e); }

    const intervalo = setInterval(() => {
        progreso++;
        if(barra) barra.style.width = progreso + '%';
        if(texto) texto.innerText = progreso;
        if(oscCarga && ctx) oscCarga.frequency.setValueAtTime(300 + (progreso * 2.5), ctx.currentTime);
        
        if (progreso >= 100) {
            clearInterval(intervalo);
            if(gainCarga && ctx) gainCarga.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
            setTimeout(() => { try { if(oscCarga) oscCarga.stop(); if(lfo) lfo.stop(); } catch(e){} }, 100);
            
            setTimeout(() => {
                try {
                    if(ctx) {
                        const oscFinal = ctx.createOscillator();
                        const gainFinal = ctx.createGain();
                        oscFinal.type = 'sine';
                        oscFinal.frequency.setValueAtTime(880, ctx.currentTime);
                        gainFinal.gain.setValueAtTime(0.2, ctx.currentTime);
                        gainFinal.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
                        oscFinal.connect(gainFinal); 
                        gainFinal.connect(ctx.destination);
                        oscFinal.start(); 
                        oscFinal.stop(ctx.currentTime + 0.4);
                    }
                } catch(e) {}
                
                if(containerCarga) containerCarga.style.display = 'none';
                ['btn-cancha1','btn-cancha2','btn-cancha3','btn-cancha4'].forEach(id => {
                    const el = document.getElementById(id);
                    if(el) el.style.display = 'block';
                });
            }, 200);
        }
    }, 50);
}

function ocultarTodas() {
    ['landing-screen','main-app-container','cancha-1-container','cancha-3-container','cancha-4-container'].forEach(id => {
        const el = document.getElementById(id);        if(el) el.style.display = 'none';
    });
    ['pantalla-celebracion','c4-pantalla-podio','c4-pantalla-celebracion'].forEach(id => {
        const el = document.getElementById(id);
        if(el) el.style.display = 'none';
    });
}

function goBack() {
    playSnd();
    ocultarTodas();
    const landing = document.getElementById('landing-screen');
    if(landing) landing.style.display = 'flex';
}

function abrirCancha1() {
    playSnd(); 
    ocultarTodas();
    const c = document.getElementById('cancha-1-container');
    if(c) c.style.display = 'flex'; 
    renderCancha1();
}

function renderHistorialSetsC1(equipoKey) {
    const esLocal = equipoKey === 'local';
    return `<div class="c1-sets-history">${[1, 2, 3].map(n => {
        const set = historialSetsC1[n - 1];
        let clases = 'c1-set-box';
        let scoreTexto = '- / -';
        if (set) {
            clases += ' jugado';
            const ptsEste = esLocal ? set.local : set.visitor;
            const ptsRival = esLocal ? set.visitor : set.local;
            scoreTexto = `${ptsEste} / ${ptsRival}`;
            clases += ptsEste > ptsRival ? ' ganado' : ' perdido';
        }
        return `<div class="${clases}"><span class="c1-set-box-title">SET ${n}</span><span class="c1-set-box-score">${scoreTexto}</span></div>`;
    }).join('')}</div>`;
}

function renderCancha1() {
    const contenedor = document.getElementById('c1-main-panel');
    if(!contenedor) return;
    
    const htmlLocal = `<div class="team-section">
        <div class="flex-center-wrapper">
            <span id="c1-label-local" class="team-label" contenteditable="true" style="font-size:20px;">${nombreLocalC1}</span>
            <span id="ball-c1-local" class="ball-indicator" onclick="setSacadorC1('local')">&#127952;</span>
        </div>
        <div style="margin-top:4px;"><span class="sets-won-sub" style="font-size:11px;">SETS: <span id="c1-sets-local">${setsC1.local}</span></span></div>        <div class="score-row" style="margin-top:6px; gap:12px;">
            <button class="btn-circle-sm c1-large-btn" onclick="changeScoreC1('local',1)">+</button>
            <span id="c1-score-local" class="score-number" style="font-size:60px; min-width:80px;">${scoresC1.local}</span>
            <button class="btn-circle-sm c1-large-btn" onclick="changeScoreC1('local',-1)">-</button>
        </div>
        <div class="saque-stats-container">
            <button class="btn-saque-stat" disabled>S.EF: <span id="c1-sef-local">${saquesC1.local.ef}</span></button>
            <button class="btn-saque-stat" disabled>S.MA: <span id="c1-sma-local">${saquesC1.local.ma}</span></button>
        </div></div>`;

    const htmlVisitor = `<div class="team-section">
        <div class="flex-center-wrapper">
            <span id="c1-label-visitor" class="team-label" contenteditable="true" style="color:var(--neon-yellow);font-size:20px;">${nombreVisitorC1}</span>
            <span id="ball-c1-visitor" class="ball-indicator" onclick="setSacadorC1('visitor')">&#127952;</span>
        </div>
        <div style="margin-top:4px;"><span class="sets-won-sub" style="color:var(--neon-yellow);font-size:11px;">SETS: <span id="c1-sets-visitor">${setsC1.visitor}</span></span></div>
        <div class="score-row" style="margin-top:6px; gap:12px;">
            <button class="btn-circle-sm c1-large-btn" style="border-color:var(--neon-yellow);color:var(--neon-yellow);" onclick="changeScoreC1('visitor',1)">+</button>
            <span id="c1-score-visitor" class="score-number" style="color:var(--neon-yellow);text-shadow:0 0 16px rgba(245,197,24,0.4);font-size:60px;min-width:80px;">${scoresC1.visitor}</span>
            <button class="btn-circle-sm c1-large-btn" style="border-color:var(--neon-yellow);color:var(--neon-yellow);" onclick="changeScoreC1('visitor',-1)">-</button>
        </div>
        <div class="saque-stats-container"> 
            <button class="btn-saque-stat" style="border-color:rgba(245,197,24,0.4);" disabled>S.EF: <span id="c1-sef-visitor">${saquesC1.visitor.ef}</span></button>
            <button class="btn-saque-stat" disabled>S.MA: <span id="c1-sma-visitor">${saquesC1.visitor.ma}</span></button>
        </div></div>`;

    const divisor = `<div style="width:95%;height:1px;background:linear-gradient(90deg,transparent,var(--neon-purple),transparent);margin:6px 0;"></div>`;
    if (!ladoInvertido) {
        contenedor.innerHTML = renderHistorialSetsC1('local') + htmlLocal + divisor + htmlVisitor + renderHistorialSetsC1('visitor');
    } else {
        contenedor.innerHTML = renderHistorialSetsC1('visitor') + htmlVisitor + divisor + htmlLocal + renderHistorialSetsC1('local');
    }
    actualizarBalonVisualC1();
}

function cambiarLadoC1() {
    playSnd();
    const elLocal = document.getElementById('c1-label-local');
    const elVisitor = document.getElementById('c1-label-visitor');
    if (elLocal) nombreLocalC1 = elLocal.innerText.trim() || 'MI EQUIPO';
    if (elVisitor) nombreVisitorC1 = elVisitor.innerText.trim() || 'ENEMIGO';
    ladoInvertido = !ladoInvertido;
    renderCancha1();
}

function setSacadorC1(team) { playSnd(); sacadorC1 = team; actualizarBalonVisualC1(); }

function actualizarBalonVisualC1() {
    const bLocal = document.getElementById('ball-c1-local');
    const bVisitor = document.getElementById('ball-c1-visitor');    if (!bLocal || !bVisitor) return;
    bLocal.className = 'ball-indicator'; bVisitor.className = 'ball-indicator';
    if (sacadorC1 === 'local') bLocal.classList.add('active-local');
    else bVisitor.classList.add('active-visitor');
}

function scoreBounce(el) {
    if (!el) return;
    el.classList.remove('score-bounce');
    void el.offsetWidth;
    el.classList.add('score-bounce');
    setTimeout(() => el.classList.remove('score-bounce'), 200);
}

function changeScoreC1(team, val) {
    playSnd();
    if (val > 0) {
        if (sacadorC1 === team) saquesC1[team].ef++;
        else { 
            const rival = (team === 'local') ? 'visitor' : 'local'; 
            saquesC1[rival].ma++; 
            sacadorC1 = team; 
        }
    }
    scoresC1[team] = Math.max(0, scoresC1[team] + val);
    const elScore = document.getElementById(`c1-score-${team}`); 
    if (elScore) { elScore.innerText = scoresC1[team]; if (val > 0) scoreBounce(elScore); }
    actualizarContadoresSaquesC1();
    actualizarBalonVisualC1();

    const loc = scoresC1.local; const vis = scoresC1.visitor;
    if ((loc >= 25 || vis >= 25) && Math.abs(loc - vis) >= 2) {
        const ganadorSet = loc > vis ? 'local' : 'visitor';
        const elL = document.getElementById('c1-label-local');
        const elV = document.getElementById('c1-label-visitor');
        if (elL) nombreLocalC1 = elL.innerText.trim() || 'MI EQUIPO';
        if (elV) nombreVisitorC1 = elV.innerText.trim() || 'ENEMIGO';
        if (historialSetsC1.length < 3) historialSetsC1.push({ local: loc, visitor: vis });
        setsC1[ganadorSet]++;
        scoresC1 = { local: 0, visitor: 0 };
        renderCancha1();
        if (setsC1[ganadorSet] >= 3) {
            const labelId = ganadorSet === 'local' ? 'c1-label-local' : 'c1-label-visitor';
            const el = document.getElementById(labelId);
            mostrarFelicitacionC1(el ? el.innerText : ganadorSet.toUpperCase());
        }
    }
}

function actualizarContadoresSaquesC1() {    ['local','visitor'].forEach(t => {
        const sef = document.getElementById(`c1-sef-${t}`);
        const sma = document.getElementById(`c1-sma-${t}`);
        if (sef) sef.innerText = saquesC1[t].ef;
        if (sma) sma.innerText = saquesC1[t].ma;
    });
}

function resetC1() {
    playSnd();
    mostrarConfirm('¿Reiniciar Cancha 1?', () => {
        scoresC1 = { local: 0, visitor: 0 }; setsC1 = { local: 0, visitor: 0 };
        saquesC1 = { local: { ef:0, ma:0 }, visitor: { ef:0, ma:0 } };
        sacadorC1 = 'local'; ladoInvertido = false; historialSetsC1 = [];
        nombreLocalC1 = 'MI EQUIPO'; nombreVisitorC1 = 'ENEMIGO';
        renderCancha1();
    });
}

function mostrarFelicitacionC1(nombreGanador) {
    const overlay = document.createElement('div');
    overlay.style.cssText = `position:absolute;top:0;left:0;width:100%;height:100%;background:rgba(6,0,15,0.96);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;box-sizing:border-box;border-radius:34px;`;
    overlay.innerHTML = `<div style="border:2px solid var(--neon-purple);padding:30px;border-radius:20px;background:rgba(18,5,40,0.98);box-shadow:0 0 32px rgba(124,58,237,0.4);max-width:280px;display:flex;flex-direction:column;align-items:center;">
        <div style="display:flex;gap:5px;margin-bottom:12px;"><div style="width:7px;height:7px;border-radius:50%;background:#f5c518;"></div><div style="width:7px;height:7px;border-radius:50%;background:#7C3AED;"></div><div style="width:7px;height:7px;border-radius:50%;background:#f5c518;"></div><div style="width:7px;height:7px;border-radius:50%;background:#d4a8ff;"></div><div style="width:7px;height:7px;border-radius:50%;background:#f5c518;"></div></div>
        <h1 style="font-family:'Bebas Neue',sans-serif;font-size:48px;font-weight:400;background:linear-gradient(180deg,#fff 0%,#f5c518 55%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;letter-spacing:3px;line-height:1;margin:0 0 10px;">¡GANADOR!</h1>
        <p style="font-family:'Bebas Neue',sans-serif;color:white;font-size:20px;font-weight:400;margin:0;text-transform:uppercase;letter-spacing:2px;">${nombreGanador}</p></div>`; 
    document.querySelector('.device-dome').appendChild(overlay);
    setTimeout(() => {
        overlay.remove();
        scoresC1 = { local: 0, visitor: 0 }; setsC1 = { local: 0, visitor: 0 };
        saquesC1 = { local: { ef:0, ma:0 }, visitor: { ef:0, ma:0 } };
        sacadorC1 = 'local'; ladoInvertido = false; historialSetsC1 = [];
        nombreLocalC1 = 'MI EQUIPO'; nombreVisitorC1 = 'ENEMIGO';
        renderCancha1();
    }, 4000);
}

function mostrarMarcador(cancha) {
    playSnd(); 
    ocultarTodas();
    const t = document.getElementById('titulo-dinamico');
    if(t) t.innerText = cancha;
    const m = document.getElementById('main-app-container');
    if(m) m.style.display = 'flex';
    renderCuadrosSetsC2();
}

// Función única para las 9 zonas
function addZonePoint(zone) {
    playSnd();    if (zoneStats.hasOwnProperty(zone)) {
        zoneStats[zone]++;
    }
    const el = document.getElementById(`count-${zone}`);
    if(el) {
        el.innerText = zoneStats[zone];
        el.style.transform = 'scale(1.4)';
        el.style.color = '#fff';
        setTimeout(() => {
            el.style.transform = 'scale(1)';
            el.style.color = 'var(--neon-yellow)';
        }, 200);
    }
}

function addServeStat(btn, type) {
    playSnd();
    const row = btn.closest('.srv-stat-item');
    if(!row) return;
    const valSpan = row.querySelector(type === 'ace' ? '.srv-ace-val' : '.srv-err-val');
    if(!valSpan) return;
    let current = parseInt(valSpan.innerText) || 0;
    valSpan.innerText = current + 1;
    
    const originalBg = btn.style.background;
    btn.style.background = type === 'ace' ? 'rgba(50,200,50,0.5)' : 'rgba(255,0,0,0.5)';
    setTimeout(() => btn.style.background = originalBg, 200);
}

function playerAction(btn, val) { 
    playSnd();
    const span = btn.parentElement.querySelector('.jug-val');
    if(!span) return;
    let currentVal = parseInt(span.innerText) || 0;
    let newVal = Math.max(0, currentVal + val);
    span.innerText = newVal;
    if (val > 0) changeScore('local', 1);
}

function changeScore(team, val) {
    playSnd();
    
    if (val > 0) {
        if (team === 'visitor') {
            if (lastScorer !== 'visitor') {
                rotateVoley('CW');
            }
        }
        lastScorer = team;
    }    
    scores[team] = Math.max(0, scores[team] + val);
    const loc = scores.local; const vis = scores.visitor;
    const puntosGanar = currentSet === 5 ? 15 : 25;
    const elLocal = document.getElementById('score-local');
    const elVisitor = document.getElementById('score-visitor');

    if ((loc >= puntosGanar || vis >= puntosGanar) && Math.abs(loc - vis) >= 2) {
        const ganador = loc > vis ? 'local' : 'visitor';
        historialSetsC2.push({ local: loc, visitor: vis });
        guardarEnBodegaC2();
        changeSets(ganador, 1);
        scores = { local: 0, visitor: 0 };
        if(elLocal) elLocal.innerText = '0'; 
        if(elVisitor) elVisitor.innerText = '0';
        currentSet++;
        const sn = document.getElementById('set-num');
        if(sn) sn.innerText = currentSet;
        document.querySelectorAll('.jug-val').forEach(v => v.innerText = '0');
        // Resetear TODAS las zonas al cambiar de set
        zoneStats = { z45: 0, z36: 0, z21: 0, z4: 0, z3: 0, z2: 0, z5: 0, z6: 0, z1: 0 };
        updateZoneDisplay();
        resetTimeoutDots();
        renderCuadrosSetsC2();
    } else {
        const el = document.getElementById(`score-${team}`);
        if (el) { el.innerText = scores[team]; if (val > 0) scoreBounce(el); }
    }
    actualizarEstadoGanando();
}

// Actualiza los 9 contadores de zona
function updateZoneDisplay() {
    Object.keys(zoneStats).forEach(z => {
        const el = document.getElementById(`count-${z}`);
        if(el) el.innerText = zoneStats[z];
    });
}

function actualizarEstadoGanando() {
    const cardLocal = document.getElementById('card-local');
    const cardVisitor = document.getElementById('card-visitor');
    const elLocal = document.getElementById('score-local');
    const elVisitor = document.getElementById('score-visitor');
    if (!cardLocal || !cardVisitor) return;
    const sLocal = parseInt(elLocal?.innerText || '0');
    const sVisitor = parseInt(elVisitor?.innerText || '0');
    cardLocal.classList.toggle('winning-card', sLocal > sVisitor);
    cardVisitor.classList.toggle('winning-card', sVisitor > sLocal);
    elLocal?.classList.toggle('winning-score', sLocal > sVisitor);    elVisitor?.classList.toggle('winning-score', sVisitor > sLocal);
}

function changeSets(team, val) {
    setsWon[team] = Math.max(0, setsWon[team] + val);
    const el = document.getElementById(`sets-${team}`);
    if(el) el.innerText = setsWon[team];
}

function resetTimeoutDots() {
    timeouts = { local: 0, visitor: 0 };
    document.querySelectorAll('.dot').forEach(d => d.classList.remove('active'));
}

function guardarEnBodegaC2() {
    const boxes = document.querySelectorAll('.player-box');
    const setKey = `set${currentSet}`;
    if (!bodegaEstadisticas[setKey]) bodegaEstadisticas[setKey] = {};
    const setIdx = currentSet - 1;
    const marcador = historialSetsC2[setIdx];
    if (marcador) bodegaEstadisticas[setKey]['__marcador__'] = `${marcador.local} - ${marcador.visitor}`;
    
    boxes.forEach(box => {
        const nombre = box.querySelector('span[contenteditable]').innerText.trim() || 'Jugador';
        const pts = box.querySelector('.jug-val').innerText;
        const se = box.querySelector('.srv-ace-val').innerText;
        const sm = box.querySelector('.srv-err-val').innerText;
        bodegaEstadisticas[setKey][nombre] = { pts: pts, se: se, sm: sm };
    });
    
    // Guardar las 9 zonas
    bodegaEstadisticas[setKey]['__zonas__'] = { ...zoneStats };
    
    localStorage.setItem('Espectros_Bodega_Stats', JSON.stringify(bodegaEstadisticas));
}

function renderCuadrosSetsC2() {
    const contenedor = document.getElementById('c2-sets-history');
    if (!contenedor) return;
    contenedor.innerHTML = [1, 2, 3, 4, 5].map(n => {
        const set = historialSetsC2[n - 1];
        let clases = 'c1-set-box'; let scoreTexto = '- / -';
        if (set) {
            clases += ' jugado'; scoreTexto = `${set.local} / ${set.visitor}`;
            clases += set.local > set.visitor ? ' ganado' : ' perdido';
        }
        return `<div class="${clases}"><span class="c1-set-box-title">SET ${n}</span><span class="c1-set-box-score">${scoreTexto}</span></div>`; 
    }).join('');
}
function verBodega() {
    playSnd();
    const bv = document.getElementById('btn-volver-historial');
    if(bv) bv.style.display = 'none';
    const bt = document.getElementById('bodega-titulo');
    if(bt) bt.innerText = 'ESTADÍSTICAS POR SET';
    renderizarDatosEstadisticos(bodegaEstadisticas, document.getElementById('bodega-datos'));
    const bs = document.getElementById('bodega-screen');
    if(bs) bs.style.display = 'flex';
}

function renderizarDatosEstadisticos(datos, contenedor) {
    if(!contenedor) return;
    contenedor.innerHTML = '';
    let hayDatos = false;
    for (let i = 1; i <= 5; i++) {
        const setKey = `set${i}`;
        if (datos[setKey] && Object.keys(datos[setKey]).length > 0) {
            hayDatos = true;
            const marcador = datos[setKey]['__marcador__'];
            const zonas = datos[setKey]['__zonas__'];
            let html = `<div class="bodega-set-row"><div class="bodega-set-title">SET ${i}${marcador ? `  ·  <span style="color:var(--neon-yellow);font-weight:900;">${marcador}</span>` : ''}</div>`;
            
            Object.keys(datos[setKey]).forEach(jug => {
                if (jug === '__marcador__' || jug === '__zonas__') return;
                const data = datos[setKey][jug];
                let ptsDisplay = 0, seDisplay = 0, smDisplay = 0;
                if (typeof data === 'object') { 
                    ptsDisplay = data.pts; 
                    seDisplay = data.se || 0; 
                    smDisplay = data.sm || 0; 
                } else { 
                    ptsDisplay = data; 
                }
                html += `<div class="bodega-player-line">
                    <span>${jug}</span>
                    <span style="display:flex; gap:6px;">
                        <span style="color:var(--neon-yellow)">${ptsDisplay} PTS</span>
                        <span style="color:rgba(100,255,100,0.9)">${seDisplay} SE</span>
                        <span style="color:rgba(255,150,150,0.9)">${smDisplay} SM</span>
                    </span>
                </div>`;
            });
            
            // Mostrar las 9 zonas guardadas
            if (zonas) {
                html += `<div style="margin-top:4px;padding-top:4px;border-top:1px dashed rgba(124,58,237,0.2);display:flex;flex-wrap:wrap;justify-content:space-around;font-size:8px;color:var(--neon-purple-light);gap:2px;">
                    <span>Z4-5:<b style="color:var(--neon-yellow)">${zonas.z45||0}</b></span>
                    <span>Z3-6:<b style="color:var(--neon-yellow)">${zonas.z36||0}</b></span>
                    <span>Z2-1:<b style="color:var(--neon-yellow)">${zonas.z21||0}</b></span>                    <span>Z4:<b style="color:var(--neon-pink)">${zonas.z4||0}</b></span>
                    <span>Z3:<b style="color:var(--neon-pink)">${zonas.z3||0}</b></span>
                    <span>Z2:<b style="color:var(--neon-pink)">${zonas.z2||0}</b></span>
                    <span>Z5:<b style="color:var(--neon-pink)">${zonas.z5||0}</b></span>
                    <span>Z6:<b style="color:var(--neon-pink)">${zonas.z6||0}</b></span>
                    <span>Z1:<b style="color:var(--neon-pink)">${zonas.z1||0}</b></span>
                </div>`;
            }
            
            html += '</div>';
            contenedor.innerHTML += html;
        }
    }
    if (!hayDatos) contenedor.innerHTML = "<p style='text-align:center;opacity:0.5;color:var(--neon-purple-light);width:100%;'>Sin datos registrados.</p>";
}

function verHistorialPartidos() {
    playSnd();
    const bv = document.getElementById('btn-volver-historial');
    if(bv) bv.style.display = 'none';
    const bt = document.getElementById('bodega-titulo');
    if(bt) bt.innerText = 'PARTIDOS ANTERIORES';
    const contenedor = document.getElementById('bodega-datos');
    if(!contenedor) return;
    contenedor.innerHTML = '';
    if (historialPartidos.length === 0) {
        contenedor.innerHTML = "<p style='text-align:center;opacity:0.5;'>No hay partidos guardados.</p>";
    } else {
        historialPartidos.slice().reverse().forEach((p, idx) => {
            const realIdx = historialPartidos.length - 1 - idx;
            contenedor.innerHTML += `<div class="bodega-set-row" style="border:1px solid rgba(124,58,237,0.35);padding:8px;border-radius:10px;margin-bottom:8px;">
                <div style="color:var(--neon-purple-light);font-size:10px;text-align:center;">${p.fecha}</div>
                <div style="font-weight:bold;margin:3px 0;color:white;text-align:center;">${p.equipos}</div>
                <div style="color:var(--neon-yellow);font-size:12px;text-align:center;letter-spacing:2px;">SETS: ${p.resultado}</div>
                <div class="hist-actions">
                    <button class="btn-hist btn-ver" onclick="verDetallePartido(${realIdx})">DETALLES</button>
                    <button class="btn-hist btn-elim" onclick="eliminarPartido(${realIdx})">ELIMINAR</button>
                </div></div>`; 
        });
    }
    const bs = document.getElementById('bodega-screen');
    if(bs) bs.style.display = 'flex';
}

function verDetallePartido(idx) {
    playSnd();
    const partido = historialPartidos[idx];
    if (!partido) return;
    const bt = document.getElementById('bodega-titulo');
    if(bt) bt.innerText = 'DETALLE: ' + partido.equipos;    renderizarDatosEstadisticos(partido.detalles, document.getElementById('bodega-datos'));
    const bv = document.getElementById('btn-volver-historial');
    if(bv) bv.style.display = 'block';
}

function eliminarPartido(idx) {
    playSnd();
    mostrarConfirm('¿Eliminar este partido?', () => {
        historialPartidos.splice(idx, 1);
        localStorage.setItem('Espectros_Historial', JSON.stringify(historialPartidos));
        verHistorialPartidos();
    });
}

function cerrarBodega() { playSnd(); const b = document.getElementById('bodega-screen'); if(b) b.style.display = 'none'; }

function rotateVoley(dir) {
    playSnd();
    const court = document.getElementById('court');
    if(!court) return;
    const boxes = Array.from(court.querySelectorAll('.player-box'));
    const orden = [4, 3, 2, 1, 6, 5];
    if (boxes.length === 0) return;
    let data = orden.map(posNum => {
        const box = boxes.find(b => parseInt(b.getAttribute('data-pos')) === posNum);
        if (!box) return { name: '', pts: '0', se: '0', sm: '0' };
        return { 
            name: box.querySelector('span[contenteditable]').innerText, 
            pts: box.querySelector('.jug-val').innerText,
            se: box.querySelector('.srv-ace-val').innerText,
            sm: box.querySelector('.srv-err-val').innerText
        };
    });
    if (dir === 'CW') data.unshift(data.pop()); else data.push(data.shift());
    boxes.forEach(b => b.classList.add('rotating-now'));
    setTimeout(() => {
        orden.forEach((posNum, i) => {
            const box = boxes.find(b => parseInt(b.getAttribute('data-pos')) === posNum);
            if (!box) return;
            box.querySelector('span[contenteditable]').innerText = data[i].name;
            box.querySelector('.jug-val').innerText = data[i].pts;
            box.querySelector('.srv-ace-val').innerText = data[i].se;
            box.querySelector('.srv-err-val').innerText = data[i].sm;
        });
        boxes.forEach(b => b.classList.remove('rotating-now'));
    }, 300);
}

function playTickSound(timeLeft) {
    try {        const ctx = getAudioCtx();
        if(!ctx) return;
        const osc = ctx.createOscillator(); const gain = ctx.createGain();
        const freq = timeLeft <= 5 ? 880 : timeLeft <= 10 ? 660 : 440;
        osc.type = 'sine'; osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(timeLeft <= 5 ? 0.25 : 0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.08);
    } catch(e) {}
}

function startTimeout(team) {
    if (timeouts[team] >= 2) return;
    playSnd();
    const card = document.getElementById(`card-${team}`);
    if(!card) return;
    const dots = card.querySelectorAll('.dot');
    dots[timeouts[team]].classList.add('active');
    timeouts[team]++;
    const overlay = document.getElementById('timeout-screen');
    const tn = document.getElementById('timeout-team-name');
    const lbl = document.getElementById(`label-${team}`);
    if(tn && lbl) tn.innerText = lbl.innerText;
    if(overlay) overlay.style.display = 'flex';
    let timeLeft = 30;
    const tNum = document.getElementById('timeout-number');
    if(tNum) tNum.innerText = timeLeft;
    if (timeoutTimer) clearInterval(timeoutTimer);
    timeoutTimer = setInterval(() => {
        timeLeft--;
        if(tNum) tNum.innerText = timeLeft;
        playTickSound(timeLeft);
        if (timeLeft <= 0) { clearInterval(timeoutTimer); timeoutTimer = null; if(overlay) overlay.style.display = 'none'; }
    }, 1000);
}

function guardarPartidoCompleto() {
    playSnd();
    mostrarConfirm('¿Guardar el partido completo?', () => {
        guardarEnBodegaC2();
        const ll = document.getElementById('label-local');
        const lv = document.getElementById('label-visitor');
        const info = {
            fecha: new Date().toLocaleString(),
            equipos: `${ll?ll.innerText:''} vs ${lv?lv.innerText:''}`,
            resultado: `${setsWon.local} - ${setsWon.visitor}`,
            detalles: JSON.parse(JSON.stringify(bodegaEstadisticas))
        };
        historialPartidos.push(info);        localStorage.setItem('Espectros_Historial', JSON.stringify(historialPartidos)); 
        resetGameSilencioso();
    });
}

function resetGameSilencioso() {
    scores = { local: 0, visitor: 0 }; setsWon = { local: 0, visitor: 0 };
    currentSet = 1; lastScorer = null; historialSetsC2 = [];
    // Resetear las 9 zonas
    zoneStats = { z45: 0, z36: 0, z21: 0, z4: 0, z3: 0, z2: 0, z5: 0, z6: 0, z1: 0 };
    updateZoneDisplay();
    resetTimeoutDots();
    bodegaEstadisticas = { set1:{}, set2:{}, set3:{}, set4:{}, set5:{} };
    localStorage.removeItem('Espectros_Bodega_Stats');
    const sl = document.getElementById('score-local'); if(sl) sl.innerText = '0';
    const sv = document.getElementById('score-visitor'); if(sv) sv.innerText = '0';
    const stl = document.getElementById('sets-local'); if(stl) stl.innerText = '0';
    const stv = document.getElementById('sets-visitor'); if(stv) stv.innerText = '0';
    const sn = document.getElementById('set-num'); if(sn) sn.innerText = '1';
    document.querySelectorAll('.jug-val').forEach(v => v.innerText = '0');
    document.querySelectorAll('.srv-ace-val').forEach(v => v.innerText = '0');
    document.querySelectorAll('.srv-err-val').forEach(v => v.innerText = '0');
    renderCuadrosSetsC2(); actualizarEstadoGanando();
}

function resetGame() { playSnd(); mostrarConfirm('¿Reiniciar el partido?', resetGameSilencioso); }

function generarCalendario(equipos) {
    let t = [...equipos];
    if (t.length % 2 !== 0) t.push('DESCANSO');
    const n = t.length;
    let calendario = [];
    for (let j = 0; j < n - 1; j++) {
        let jornada = [];
        for (let i = 0; i < n / 2; i++) {
            if (t[i] !== 'DESCANSO' && t[n - 1 - i] !== 'DESCANSO') {
                jornada.push({ e1: t[i], e2: t[n-1-i], ganador: null, marcadorSets: null, marcadorDetalle: null });
            }
        }
        calendario.push(jornada);
        t.splice(1, 0, t.pop());
    }
    return calendario;
}

function calcularGanadorRealPorSets(marcador) {
    const partes = marcador.split(' - ').map(s => parseInt(s));
    if (partes[0] > partes[1]) return 1;
    if (partes[1] > partes[0]) return 2;
    return null;}

function calcularGanadorRealPorPuntos(sets) {
    let setsE1 = 0, setsE2 = 0;
    sets.forEach(s => {
        if (s.e1 > s.e2) setsE1++;
        else if (s.e2 > s.e1) setsE2++;
    });
    if (setsE1 > setsE2) return 1;
    if (setsE2 > setsE1) return 2;
    return null;
}

let marcadorSetsCallback = null;
let marcadorPuntosCallback = null;

function abrirModalMarcadorSets(titulo, callback) {
    marcadorSetsCallback = callback;
    const mt = document.getElementById('modal-marcador-sets-titulo');
    if(mt) mt.innerText = titulo;
    const opciones = document.getElementById('opciones-sets');
    if(opciones) {
        opciones.innerHTML = '';
        ['3 - 0', '3 - 1', '3 - 2'].forEach(m => {
            const btn = document.createElement('button');
            btn.className = 'btn-win';
            btn.style.cssText = 'padding:10px;font-size:16px;height:45px;font-weight:900;margin-bottom:4px;width:90%;font-family:"Bebas Neue",sans-serif;letter-spacing:2px;';
            btn.innerText = m;
            btn.addEventListener('click', () => {
                const cb = marcadorSetsCallback;
                marcadorSetsCallback = null;
                const ms = document.getElementById('modal-marcador-sets');
                if(ms) ms.style.display = 'none';
                if (cb) cb(m);
            });
            opciones.appendChild(btn);
        });
    }
    const ms = document.getElementById('modal-marcador-sets');
    if(ms) ms.style.display = 'flex';
}

function cerrarModalMarcadorSets() {
    const ms = document.getElementById('modal-marcador-sets');
    if(ms) ms.style.display = 'none';
    marcadorSetsCallback = null;
}

function abrirModalMarcadorPuntos(titulo, partido, callback) {
    marcadorPuntosCallback = callback;    const mt = document.getElementById('modal-marcador-puntos-titulo');
    if(mt) mt.innerText = titulo;
    const container = document.getElementById('puntos-sets-inputs');
    if(container) {
        container.innerHTML = [1,2,3].map(n => ` <div class="mp-set-row">
                <span class="mp-set-label">SET ${n}</span>
                <div class="mp-input-wrapper">
                    <button type="button" class="mp-btn-mini" onclick="mpAjustar('mp-s${n}-e1', -1)">-</button>
                    <input id="mp-s${n}-e1" type="number" min="0" max="99" placeholder="0" class="mp-input-num">
                    <button type="button" class="mp-btn-mini" onclick="mpAjustar('mp-s${n}-e1', 1)">+</button>
                </div>
                <span class="mp-separator">-</span>
                <div class="mp-input-wrapper">
                    <button type="button" class="mp-btn-mini" onclick="mpAjustar('mp-s${n}-e2', -1)">-</button>
                    <input id="mp-s${n}-e2" type="number" min="0" max="99" placeholder="0" class="mp-input-num">
                    <button type="button" class="mp-btn-mini" onclick="mpAjustar('mp-s${n}-e2', 1)">+</button>
                </div>
            </div>`).join('');
    }

    if (partido && partido.marcadorDetalle) {
        partido.marcadorDetalle.forEach((s, idx) => {
            const n = idx + 1;
            const el1 = document.getElementById(`mp-s${n}-e1`);
            const el2 = document.getElementById(`mp-s${n}-e2`);
            if (el1) el1.value = s.e1;
            if (el2) el2.value = s.e2;
        });
    }

    const btnConfirm = document.getElementById('btn-confirmar-puntos');
    if(btnConfirm) {
        const newBtn = btnConfirm.cloneNode(true);
        btnConfirm.parentNode.replaceChild(newBtn, btnConfirm);
        newBtn.onclick = () => {
            const sets = [1,2,3].map(n => ({
                e1: parseInt(document.getElementById(`mp-s${n}-e1`).value) || 0,
                e2: parseInt(document.getElementById(`mp-s${n}-e2`).value) || 0
            }));
            const cb = marcadorPuntosCallback;
            marcadorPuntosCallback = null;
            const mp = document.getElementById('modal-marcador-puntos');
            if(mp) mp.style.display = 'none';
            if (cb) cb(sets);
        };
    }
    const mp = document.getElementById('modal-marcador-puntos');
    if(mp) mp.style.display = 'flex';
}
function mpAjustar(id, delta) {
    const el = document.getElementById(id);
    if (!el) return;
    let val = parseInt(el.value) || 0;
    val = Math.max(0, Math.min(99, val + delta));
    el.value = val;
}

function cerrarModalMarcadorPuntos() {
    const mp = document.getElementById('modal-marcador-puntos');
    if(mp) mp.style.display = 'none';
    marcadorPuntosCallback = null;
}

function obtenerMarcadorTexto(p) {
    if (p.marcadorSets) return p.marcadorSets;
    if (p.marcadorDetalle) return p.marcadorDetalle.map(s => `${s.e1}-${s.e2}`).join(' ');
    if (p._textoMarcador) return p._textoMarcador;
    return '';
}

window.addEventListener('load', actualizarVisibilidadBotonCargar);

function abrirCancha3() {
    playSnd(); ocultarTodas();
    const c = document.getElementById('cancha-3-container');
    if(c) c.style.display = 'flex';
}

function c3SetTipoPuntuacion(tipo) {
    playSnd();
    c3TipoPuntuacion = tipo;
    const bs = document.getElementById('c3-btn-pts-sets');
    const bp = document.getElementById('c3-btn-pts-puntos');
    if(bs) bs.classList.toggle('active', tipo === 'sets');
    if(bp) bp.classList.toggle('active', tipo === 'puntos');
}

function actualizarVisibilidadBotonCargar() {
    const boveda = JSON.parse(localStorage.getItem('espectros_boveda') || '[]');
    const btn = document.getElementById('btn-abrir-boveda');
    if (btn) btn.style.display = boveda.length > 0 ? 'block' : 'none';
}

function guardarEnBoveda() {
    let boveda = JSON.parse(localStorage.getItem('espectros_boveda') || '[]');
    const datos = {
        id: idActual || Date.now(), nombre: nombreDelTorneo || 'Torneo Sin Nombre',
        fecha: new Date().toLocaleString(), nombresEquipos, jornadaActual, estadisticas,
        torneo, numEquipos, enPlayOffs, faseNombre, equiposFaseActual, equiposEliminados,        torneoEnCurso, c3TipoPuntuacion
    };
    const index = boveda.findIndex(t => t.id === datos.id);
    if (index !== -1) boveda[index] = datos; else boveda.push(datos);
    idActual = datos.id;
    localStorage.setItem('espectros_boveda', JSON.stringify(boveda));
    actualizarVisibilidadBotonCargar();
}

function abrirBoveda() {
    playSnd();
    const boveda = JSON.parse(localStorage.getItem('espectros_boveda') || '[]');
    const contenedor = document.getElementById('lista-torneos-guardados'); 
    const pc = document.getElementById('pantalla-config');
    const pb = document.getElementById('pantalla-boveda');
    if(pc) pc.style.display = 'none';
    if(pb) pb.style.display = 'flex';
    if(!contenedor) return;
    if (boveda.length === 0) {
        contenedor.innerHTML = "<p style='text-align:center;opacity:0.5;padding:20px;'>No hay torneos guardados.</p>";
        return;
    }
    contenedor.innerHTML = boveda.map(t => `
        <div class="partido-row" style="flex-direction:column;align-items:center;gap:5px;text-align:center;">
            <div style="color:var(--neon-yellow);font-weight:900;font-size:13px;letter-spacing:1px;">${t.nombre}</div>
            <div style="font-size:10px;opacity:0.6;">${t.fecha} · ${t.numEquipos} equipos · ${t.c3TipoPuntuacion === 'puntos' ? 'PTS' : 'SETS'}</div>
            <div style="display:flex;gap:8px;width:100%;margin-top:5px;justify-content:center;">
                <button class="btn-win" style="flex:2;" onclick="cargarTorneoEspecifico(${t.id})">CARGAR</button>
                <button class="btn-win" style="flex:1;border-color:rgba(200,80,80,0.5);color:rgba(255,150,150,0.7);" onclick="eliminarDeBoveda(${t.id})">BORRAR</button>
            </div></div>`).join('');
}

function cargarTorneoEspecifico(id) {
    playSnd();
    const boveda = JSON.parse(localStorage.getItem('espectros_boveda') || '[]');
    const d = boveda.find(t => t.id === id);
    if (!d) return;
    idActual = d.id; nombreDelTorneo = d.nombre; nombresEquipos = d.nombresEquipos;
    jornadaActual = d.jornadaActual; estadisticas = d.estadisticas; torneo = d.torneo;
    numEquipos = d.numEquipos; enPlayOffs = d.enPlayOffs; faseNombre = d.faseNombre;
    equiposFaseActual = d.equiposFaseActual; equiposEliminados = d.equiposEliminados;
    torneoEnCurso = d.torneoEnCurso;
    c3TipoPuntuacion = d.c3TipoPuntuacion || 'sets';
    const pb = document.getElementById('pantalla-boveda'); if(pb) pb.style.display = 'none';
    const pp = document.getElementById('pantalla-principal'); if(pp) pp.style.display = 'flex';
    if (enPlayOffs) renderPlayOffs(); else renderJornada();
    actualizarTablaUI();
}

function eliminarDeBoveda(id) {    playSnd();
    mostrarConfirm('¿Borrar este torneo?', () => {
        let boveda = JSON.parse(localStorage.getItem('espectros_boveda') || '[]');
        boveda = boveda.filter(t => t.id !== id);
        localStorage.setItem('espectros_boveda', JSON.stringify(boveda));
        actualizarVisibilidadBotonCargar();
        if (boveda.length === 0) cerrarBoveda(); else abrirBoveda();
    });
}

function cerrarBoveda() {
    playSnd();
    const pb = document.getElementById('pantalla-boveda'); if(pb) pb.style.display = 'none';
    const pc = document.getElementById('pantalla-config'); if(pc) pc.style.display = 'flex';
}

function clicIniciarTorneoOAlerta() {
    if (numEquipos <= 0) { alert('Por favor selecciona una cantidad de equipos primero.'); return; }
    iniciarTorneo();
}

function iniciarTorneo() {
    playSnd();
    const inp = document.getElementById('input-nombre-torneo');
    nombreDelTorneo = inp ? (inp.value.trim() || 'TORNEO ESPECTRAL') : 'TORNEO ESPECTRAL';
    idActual = Date.now();
    nombresEquipos = []; enPlayOffs = false; equiposEliminados = [];
    for (let i = 1; i <= numEquipos; i++) {
        const eq = document.getElementById(`eq-${i}`);
        const val = eq ? eq.value.trim() : '';
        nombresEquipos.push(val || `EQUIPO ${i}`);
    }
    setupData();
    torneoEnCurso = true;
    const pc = document.getElementById('pantalla-config'); if(pc) pc.style.display = 'none';
    const pp = document.getElementById('pantalla-principal'); if(pp) pp.style.display = 'flex';
    renderJornada(); actualizarTablaUI(); guardarEnBoveda();
}

function setupData() {
    jornadaActual = 0; estadisticas = {};
    nombresEquipos.forEach(eq => { estadisticas[eq] = { pj:0, g:0, p:0, pts:0, sg:0, sp:0 }; });
    torneo = generarCalendario(nombresEquipos);
}

function renderJornada() {
    const lista = document.getElementById('lista-partidos');
    const titulo = document.getElementById('jornada-titulo');
    if (!torneo[jornadaActual] || !lista || !titulo) return;
    titulo.innerText = `JORNADA ${jornadaActual + 1} DE ${torneo.length}`;    lista.innerHTML = torneo[jornadaActual].map((p, i) => {
        const marcadorTexto = obtenerMarcadorTexto(p);
        return `<div class="partido-row">
            <button class="btn-win ${p.ganador === p.e1 ? 'selected' : ''}" onclick="c3MarcarGanador(${jornadaActual},${i},1)">GANAR</button>
            <div style="display:flex;flex-direction:column;align-items:center;flex:1;justify-content:center;">
                <div style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;">
                    <div class="equipo-nombre">${p.e1}</div>
                    <div class="vs">VS</div>
                    <div class="equipo-nombre">${p.e2}</div>
                </div>
                ${marcadorTexto ? `<div style="font-size:10px;color:var(--neon-yellow);margin-top:2px;font-weight:900;text-align:center;letter-spacing:1px;">${marcadorTexto}</div>` : ''}
            </div>
            <button class="btn-win ${p.ganador === p.e2 ? 'selected' : ''}" onclick="c3MarcarGanador(${jornadaActual},${i},2)">GANAR</button>
        </div>`;
    }).join('');
    const vp = document.getElementById('vista-partidos'); if(vp) vp.style.display = 'flex';
}

function c3MarcarGanador(jIdx, pIdx, ganadorNum) {
    playSnd();
    const partido = enPlayOffs ? equiposFaseActual[pIdx] : torneo[jIdx][pIdx];
    if (c3TipoPuntuacion === 'sets') {
        abrirModalMarcadorSets(`${partido.e1} VS ${partido.e2}`, (marcador) => {
            c3ConfirmarMarcador(jIdx, pIdx, ganadorNum, marcador, 'sets');
        });
    } else {
        abrirModalMarcadorPuntos(`${partido.e1} VS ${partido.e2}`, partido, (sets) => {
            c3ConfirmarMarcador(jIdx, pIdx, ganadorNum, sets, 'puntos');
        });
    }
}

function c3ConfirmarMarcador(jIdx, pIdx, ganadorNum, valor, tipo) {
    playSnd();
    aplicarMarcadorC3(jIdx, pIdx, ganadorNum, valor, tipo);
}

function aplicarMarcadorC3(jIdx, pIdx, ganadorNum, valor, tipo) {
    const partido = enPlayOffs ? equiposFaseActual[pIdx] : torneo[jIdx][pIdx];
    const equipoGanador = ganadorNum === 1 ? partido.e1 : partido.e2;
    const equipoPerdedor = ganadorNum === 1 ? partido.e2 : partido.e1;

    if (partido.ganador) {
        const antPerd = partido.ganador === partido.e1 ? partido.e2 : partido.e1;
        if (partido._tipo === 'sets') {
            const ptsGPrev = partido.marcadorSets === '3 - 2' ? 2 : 3;
            const ptsPPrev = partido.marcadorSets === '3 - 2' ? 1 : 0;
            estadisticas[partido.ganador].pts -= ptsGPrev;
            estadisticas[partido.ganador].g--;
            estadisticas[partido.ganador].pj--;            estadisticas[antPerd].pts -= ptsPPrev;
            estadisticas[antPerd].p--;
            estadisticas[antPerd].pj--;
        } else { 
            estadisticas[partido.ganador].pts -= (partido._difGanador || 3);
            estadisticas[partido.ganador].g--;
            estadisticas[partido.ganador].pj--;
            estadisticas[antPerd].pts -= (partido._difPerdedor || 0);
            estadisticas[antPerd].p--;
            estadisticas[antPerd].pj--;
        }
    }

    partido.ganador = equipoGanador;
    partido._tipo = tipo;

    if (tipo === 'sets') {
        const ptsG = valor === '3 - 2' ? 2 : 3;
        const ptsP = valor === '3 - 2' ? 1 : 0;
        partido.marcadorSets = valor;
        partido.marcadorDetalle = null;
        estadisticas[equipoGanador].g++;
        estadisticas[equipoGanador].pts += ptsG;
        estadisticas[equipoGanador].pj++;
        estadisticas[equipoPerdedor].p++;
        estadisticas[equipoPerdedor].pts += ptsP;
        estadisticas[equipoPerdedor].pj++;
    } else {
        let ptsE1 = 0, ptsE2 = 0;
        valor.forEach(s => { ptsE1 += s.e1; ptsE2 += s.e2; });
        const difGanador = (ganadorNum === 1 ? ptsE1 : ptsE2) - (ganadorNum === 1 ? ptsE2 : ptsE1);
        const difPerdedor = -difGanador;
        partido.marcadorSets = null;
        partido.marcadorDetalle = valor;
        partido._difGanador = difGanador;
        partido._difPerdedor = difPerdedor;
        partido._textoMarcador = valor.map(s => `${s.e1}-${s.e2}`).join(' ');
        estadisticas[equipoGanador].g++;
        estadisticas[equipoGanador].pts += difGanador;
        estadisticas[equipoGanador].pj++;
        estadisticas[equipoPerdedor].p++;
        estadisticas[equipoPerdedor].pts += difPerdedor;
        estadisticas[equipoPerdedor].pj++;
    }

    if (enPlayOffs) {
        if (!equiposEliminados.includes(equipoPerdedor)) equiposEliminados.push(equipoPerdedor);
        equiposEliminados = equiposEliminados.filter(e => e !== equipoGanador);
    }
    if (enPlayOffs) renderPlayOffs(); else renderJornada();
    actualizarTablaUI();
    guardarEnBoveda();
    mostrarToast('Marcador registrado');
}

function actualizarTablaUI() {
    const cuerpo = document.getElementById('cuerpo-tabla');
    if(!cuerpo) return;
    const ordenados = Object.keys(estadisticas).sort((a, b) => estadisticas[b].pts - estadisticas[a].pts);
    cuerpo.innerHTML = ordenados.map((eq, idx) => `
        <tr ${equiposEliminados.includes(eq) ? "class='eliminado-row'" : ''}>
            <td style="color:${idx === 0 ? 'var(--neon-yellow)' : 'var(--neon-purple-light)'};font-weight:bold;">${eq}</td>
            <td>${estadisticas[eq].pj}</td>
            <td style="color:var(--neon-yellow);">${estadisticas[eq].g}</td>
            <td>${estadisticas[eq].p}</td>
            <td style="font-weight:900;">${estadisticas[eq].pts}</td>
        </tr>`).join('');
}

function renderTablaFechasC3() {
    const contenedor = document.getElementById('fechas-contenido');
    if(!contenedor) return;
    let html = '';
    if (!enPlayOffs) {
        torneo.forEach((jornada, jIdx) => {
            const label = `JORNADA ${jIdx + 1}${jIdx === jornadaActual ? ' (REAL)' : ''}`;
            html += `<div class="fecha-bloque"><div class="fecha-bloque-titulo">${label}</div>`;
            jornada.forEach(p => {
                const jugado = p.ganador !== null;
                const marcadorTexto = obtenerMarcadorTexto(p);
                html += `<div class="fecha-partido-linea ${jugado ? 'jugado' : 'pendiente'}">
                    <div class="fecha-equipo ${p.ganador === p.e1 ? 'ganador-linea' : ''}">${p.e1}</div>
                    ${jugado ? `<div class="fecha-resultado">${marcadorTexto}</div>` : `<div class="fecha-pendiente-text">PENDIENTE</div>`}
                    <div class="fecha-equipo ${p.ganador === p.e2 ? 'ganador-linea' : ''}">${p.e2}</div>
                </div>`;
            });
            html += `</div>`;
        });
    } else {
        html += `<div class="fecha-bloque final-bloque"><div class="fecha-bloque-titulo">${faseNombre}</div>`;
        equiposFaseActual.forEach(p => {
            const jugado = p.ganador !== null;
            const marcadorTexto = obtenerMarcadorTexto(p);
            html += `<div class="fecha-partido-linea ${jugado ? 'jugado' : 'pendiente'}">
                <div class="fecha-equipo ${p.ganador === p.e1 ? 'ganador-linea' : ''}">${p.e1}</div>
                ${jugado ? `<div class="fecha-resultado">${marcadorTexto || 'WO'}</div>` : `<div class="fecha-pendiente-text">PENDIENTE</div>`}
                <div class="fecha-equipo ${p.ganador === p.e2 ? 'ganador-linea' : ''}">${p.e2}</div>
            </div>`;
        });        html += `</div>`;
    }
    contenedor.innerHTML = html || "<p style='text-align:center;opacity:0.5;padding:20px;'>Sin partidos registrados.</p>";
}

function iniciarPlayOffs() { 
    enPlayOffs = true;
    const clasificados = Object.keys(estadisticas).sort((a, b) => estadisticas[b].pts - estadisticas[a].pts);
    if (numEquipos > 8) faseNombre = 'OCTAVOS';
    else if (numEquipos > 4) faseNombre = 'CUARTOS';
    else if (numEquipos > 2) faseNombre = 'SEMIFINAL';
    else faseNombre = 'GRAN FINAL';
    const slots = { 'OCTAVOS':16, 'CUARTOS':8, 'SEMIFINAL':4, 'GRAN FINAL':2 }[faseNombre];
    equiposFaseActual = [];
    for (let i = 0; i < slots / 2; i++) {
        const e1 = clasificados[i];
        const e2 = clasificados[slots - 1 - i] || 'BYE';
        equiposFaseActual.push({
            e1, e2, ganador: e2 === 'BYE' ? e1 : null,
            marcadorSets: e2 === 'BYE' ? 'WO' : null, marcadorDetalle: null, _tipo: 'sets'
        });
    }
    renderPlayOffs(); actualizarTablaUI(); guardarEnBoveda();
}

function renderPlayOffs() {
    const lista = document.getElementById('lista-partidos');
    const jt = document.getElementById('jornada-titulo');
    if(!lista || !jt) return;
    jt.innerText = faseNombre;
    lista.innerHTML = equiposFaseActual.map((p, i) => {
        const marcadorTexto = obtenerMarcadorTexto(p);
        return `<div class="partido-row eliminatoria">
            <button class="btn-win ${p.ganador === p.e1 ? 'selected' : ''}" onclick="c3MarcarGanador(0,${i},1)">GANAR</button>
            <div style="display:flex;flex-direction:column;align-items:center;flex:1;justify-content:center;">
                <div style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;">
                    <div class="equipo-nombre">${p.e1}</div>
                    <div class="vs">VS</div>
                    <div class="equipo-nombre">${p.e2}</div>
                </div>
                ${marcadorTexto ? `<div style="font-size:10px;color:var(--neon-yellow);margin-top:2px;font-weight:900;text-align:center;letter-spacing:1px;">${marcadorTexto}</div>` : ''}
            </div>
            <button class="btn-win ${p.ganador === p.e2 ? 'selected' : ''}" onclick="c3MarcarGanador(0,${i},2)"
                    ${p.e2 === 'BYE' ? "style='display:none'" : ''}>GANAR</button>
        </div>`;
    }).join('');
}

function avanzarFasePlayOffs() {
    const gans = equiposFaseActual.map(p => p.ganador);    if (gans.includes(null)) { alert('Faltan resultados en esta fase.'); return; }
    if (faseNombre === 'OCTAVOS') faseNombre = 'CUARTOS';
    else if (faseNombre === 'CUARTOS') faseNombre = 'SEMIFINAL';
    else if (faseNombre === 'SEMIFINAL') faseNombre = 'GRAN FINAL';
    else { mostrarCelebracion(gans[0]); return; }
    equiposFaseActual = [];
    for (let i = 0; i < gans.length; i += 2) {
        const e1 = gans[i]; const e2 = gans[i+1] || 'BYE';
        equiposFaseActual.push({ e1, e2, ganador: e2 === 'BYE' ? e1 : null, marcadorSets: e2 === 'BYE' ? 'WO' : null, marcadorDetalle: null, _tipo: 'sets' });
    }
    renderPlayOffs(); actualizarTablaUI(); guardarEnBoveda();
}

function mostrarCelebracion(campeon) {
    torneoEnCurso = false;
    const pp = document.getElementById('pantalla-principal'); if(pp) pp.style.display = 'none';
    const celebScreen = document.getElementById('pantalla-celebracion');
    if(celebScreen) celebScreen.style.display = 'flex'; 
    const nc = document.getElementById('nombre-campeon'); if(nc) nc.innerText = campeon;
    eliminarTorneoFinalizado(idActual);
}

function eliminarTorneoFinalizado(id) {
    let boveda = JSON.parse(localStorage.getItem('espectros_boveda') || '[]');
    boveda = boveda.filter(t => t.id !== id);
    localStorage.setItem('espectros_boveda', JSON.stringify(boveda));
    actualizarVisibilidadBotonCargar();
}

function prepararRegistro(cantidad) {
    playSnd();
    numEquipos = parseInt(cantidad);
    const lista = document.getElementById('lista-inputs');
    if(!lista) return;
    lista.innerHTML = '';
    for (let i = 1; i <= cantidad; i++) {
        lista.innerHTML += `<input type="text" class="input-nombre" placeholder="Equipo ${i}" id="eq-${i}">`;
    }
    const rn = document.getElementById('registro-nombres'); if(rn) rn.style.display = 'flex';
    const bi = document.getElementById('btn-iniciar'); if(bi) bi.style.display = 'block';
}

function siguienteJornada() {
    playSnd();
    if (enPlayOffs) { avanzarFasePlayOffs(); return; }
    if (jornadaActual < torneo.length - 1) {
        jornadaActual++; renderJornada(); guardarEnBoveda();
    } else {
        mostrarConfirm('¿Pasar a Play-offs?', iniciarPlayOffs);
    }}

function reinicioSuave() {
    playSnd();
    mostrarConfirm('¿Reiniciar torneo actual?', () => {
        setupData(); enPlayOffs = false; equiposEliminados = [];
        renderJornada(); actualizarTablaUI(); guardarEnBoveda();
    });
}

function regresarAConfigDirecto(borrar = false) {
    const pc = document.getElementById('pantalla-celebracion'); if(pc) pc.style.display = 'none';
    const pp = document.getElementById('pantalla-principal'); if(pp) pp.style.display = 'none';
    const pconf = document.getElementById('pantalla-config'); if(pconf) pconf.style.display = 'flex';
    const rn = document.getElementById('registro-nombres'); if(rn) rn.style.display = 'none';
    const bi = document.getElementById('btn-iniciar'); if(bi) bi.style.display = 'none';
    const bc = document.getElementById('btn-continuar');
    if (borrar) {
        torneoEnCurso = false;
        if(bc) bc.style.display = 'none';
    } else {
        if(bc) bc.style.display = torneoEnCurso ? 'block' : 'none';
    }
}

function cambiarVista(v) {
    playSnd();
    const vp = document.getElementById('vista-partidos');
    const vt = document.getElementById('vista-tabla');
    const vf = document.getElementById('vista-fechas');
    if(vp) vp.style.display = v === 'partidos' ? 'flex' : 'none';
    if(vt) vt.style.display = v === 'tabla' ? 'flex' : 'none';
    if(vf) vf.style.display = v === 'fechas' ? 'flex' : 'none';
    
    const tp = document.getElementById('btn-tab-partidos');
    const tt = document.getElementById('btn-tab-tabla');
    const tf = document.getElementById('btn-tab-fechas');
    if(tp) tp.classList.toggle('active', v === 'partidos');
    if(tt) tt.classList.toggle('active', v === 'tabla');
    if(tf) tf.classList.toggle('active', v === 'fechas');
    if (v === 'fechas') renderTablaFechasC3();
}

function regresarAConfig() { playSnd(); regresarAConfigDirecto(false); }
function volverAlTorneo() { playSnd(); const pc=document.getElementById('pantalla-config'); if(pc) pc.style.display='none'; const pp=document.getElementById('pantalla-principal'); if(pp) pp.style.display='flex'; }

function toggleEquipos() {
    playSnd();
    const p = document.getElementById('grid-pares');
    const i = document.getElementById('grid-impares');    const b = document.getElementById('btn-toggle-equipos');
    if(!p || !i || !b) return;
    if (p.style.display === 'none') {
        p.style.display = 'grid'; i.style.display = 'none'; b.innerText = 'OTROS EQUIPOS';
    } else {
        p.style.display = 'none'; i.style.display = 'grid'; b.innerText = 'EQUIPOS ANTERIORES';
    }
}

function abrirCancha4() {
    playSnd(); ocultarTodas();
    const c = document.getElementById('cancha-4-container'); if(c) c.style.display = 'flex';
    c4ActualizarBoveda();
    const nv = document.getElementById('c4-num-valor'); if(nv) nv.innerText = c4NumEquipos;
}

function c4SetTipoPuntuacion(tipo) {
    playSnd();
    c4TipoPuntuacion = tipo;
    const bs = document.getElementById('c4-btn-pts-sets');
    const bp = document.getElementById('c4-btn-pts-puntos');
    if(bs) bs.classList.toggle('active', tipo === 'sets');
    if(bp) bp.classList.toggle('active', tipo === 'puntos');
}

function c4AjustarCantidad(delta) {
    playSnd();
    c4NumEquipos = Math.max(4, Math.min(24, c4NumEquipos + delta));
    if (c4NumEquipos % 2 !== 0) c4NumEquipos += delta > 0 ? 1 : -1;
    c4NumEquipos = Math.max(4, Math.min(24, c4NumEquipos));
    const el = document.getElementById('c4-num-valor');
    if(el) {
        el.innerText = c4NumEquipos;
        el.style.transform = 'scale(1.2)';
        setTimeout(() => el.style.transform = 'scale(1)', 150);
    }
}

function c4IrARegistroNombres() {
    playSnd();
    const lista = document.getElementById('c4-lista-inputs');
    if(!lista) return;
    lista.innerHTML = '';
    for (let i = 1; i <= c4NumEquipos; i++) {
        lista.innerHTML += `<input type="text" class="input-nombre" placeholder="Equipo ${i}" id="c4-eq-${i}">`;
    }
    const rn = document.getElementById('c4-registro-nombres'); if(rn) rn.style.display = 'flex';
    setTimeout(() => { if(rn) rn.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
}
function c4IrAAsignacionGrupos() {
    playSnd();
    c4Equipos = [];
    for (let i = 1; i <= c4NumEquipos; i++) {
        const eq = document.getElementById(`c4-eq-${i}`);
        const val = eq ? eq.value.trim() : '';
        c4Equipos.push(val || `EQUIPO ${i}`);
    }
    c4AsignacionEquipos = c4Equipos.map(n => ({ nombre: n, grupo: null }));
    c4MostrarSub('c4-pantalla-asignacion');
    c4RenderAsignacion();
}

function c4VolverARegistro() { playSnd(); c4MostrarSub('c4-pantalla-config'); }

function c4RenderAsignacion() {
    const lista = document.getElementById('c4-lista-asignacion');
    if(!lista) return;
    const mitad = c4Equipos.length / 2;
    const countA = c4AsignacionEquipos.filter(e => e.grupo === 'A').length;
    const countB = c4AsignacionEquipos.filter(e => e.grupo === 'B').length;

    const ca = document.getElementById('c4-count-a'); if(ca) ca.innerText = `${countA}/${mitad}`;
    const cb = document.getElementById('c4-count-b'); if(cb) cb.innerText = `${countB}/${mitad}`;

    const gam = document.getElementById('c4-count-a')?.parentElement;
    const gbm = document.getElementById('c4-count-b')?.parentElement;
    if(gam) gam.classList.toggle('lleno', countA >= mitad);
    if(gbm) gbm.classList.toggle('lleno', countB >= mitad);

    lista.innerHTML = c4AsignacionEquipos.map((eq, idx) => {
        const clase = eq.grupo === 'A' ? 'asignado-a' : eq.grupo === 'B' ? 'asignado-b' : '';
        const badge = eq.grupo === 'A' ? '<span class="c4-asignacion-badge badge-a">A</span>' :
                      eq.grupo === 'B' ? '<span class="c4-asignacion-badge badge-b">B</span>' :
                      '<span class="c4-asignacion-badge badge-none">?</span>';
        return `<div class="c4-asignacion-item ${clase}" style="animation-delay:${idx * 0.03}s;">
            ${badge}
            <div class="c4-asignacion-nombre">${eq.nombre}</div>
            <div class="c4-asignacion-btns">
                <button class="c4-asignacion-btn btn-a ${eq.grupo === 'A' ? 'active' : ''}" onclick="c4AsignarEquipo(${idx},'A')">A</button>
                <button class="c4-asignacion-btn btn-b ${eq.grupo === 'B' ? 'active' : ''}" onclick="c4AsignarEquipo(${idx},'B')">B</button>
            </div>
        </div>`;
    }).join('');

    const btnIniciar = document.getElementById('c4-btn-iniciar-torneo');
    const todosAsignados = countA === mitad && countB === mitad;
    if(btnIniciar) {
        btnIniciar.style.opacity = todosAsignados ? '1' : '0.4';
        btnIniciar.style.pointerEvents = todosAsignados ? 'auto' : 'none';    }
}

function c4AsignarEquipo(idx, grupo) {
    playSnd();
    const mitad = c4Equipos.length / 2;
    const countA = c4AsignacionEquipos.filter(e => e.grupo === 'A').length;
    const countB = c4AsignacionEquipos.filter(e => e.grupo === 'B').length;
    const actual = c4AsignacionEquipos[idx].grupo;
    if (actual === grupo) {
        c4AsignacionEquipos[idx].grupo = null;
    } else {
        if (grupo === 'A' && countA >= mitad && actual !== 'A') { mostrarToast('Grupo A lleno', 'error'); return; }
        if (grupo === 'B' && countB >= mitad && actual !== 'B') { mostrarToast('Grupo B lleno', 'error'); return; }
        c4AsignacionEquipos[idx].grupo = grupo;
    }
    c4RenderAsignacion();
}

function c4SortearGrupos() {
    playSnd();
    const mitad = c4Equipos.length / 2;
    const shuffled = [...c4AsignacionEquipos].sort(() => Math.random() - 0.5);
    c4AsignacionEquipos = shuffled.map((eq, idx) => ({ nombre: eq.nombre, grupo: idx < mitad ? 'A' : 'B' }));
    c4RenderAsignacion();
    mostrarToast('Grupos sorteados');
}

function c4MostrarSub(id) {
    ['c4-pantalla-config','c4-pantalla-asignacion','c4-pantalla-principal','c4-pantalla-boveda','c4-pantalla-celebracion','c4-pantalla-podio']
        .forEach(s => { const el = document.getElementById(s); if (el) el.style.display = 'none'; });
    const target = document.getElementById(id); if(target) target.style.display = 'flex';
}

function c4RegresarAConfig() { playSnd(); c4RegresarAConfigDirecto(false); }
function c4VolverAlTorneo() { playSnd(); c4MostrarSub('c4-pantalla-principal'); }

function c4RegresarAConfigDirecto(borrar = false) {
    c4MostrarSub('c4-pantalla-config');
    const rn = document.getElementById('c4-registro-nombres'); if(rn) rn.style.display = 'none';
    const bc = document.getElementById('c4-btn-continuar');
    if (borrar) {
        c4EnCurso = false; c4Finalizado = false;
        if(bc) bc.style.display = 'none';
    } else {
        if(bc) bc.style.display = c4EnCurso ? 'block' : 'none';
    }
}

function c4ActualizarBoveda() {    const boveda = JSON.parse(localStorage.getItem('espectros_boveda_c4') || '[]');
    const btn = document.getElementById('c4-btn-abrir-boveda');
    if (btn) btn.style.display = boveda.length > 0 ? 'block' : 'none';
}

function c4GuardarEnBoveda() {
    let boveda = JSON.parse(localStorage.getItem('espectros_boveda_c4') || '[]');
    const datos = {
        id: c4IdActual || Date.now(), nombre: c4NombreTorneo || 'Torneo Sin Nombre',
        fecha: new Date().toLocaleString(), c4Equipos, c4GrupoA, c4GrupoB, c4CalendarioA, c4CalendarioB,
        c4JornadaA, c4JornadaB, c4StatsA, c4StatsB, c4NumEquipos,
        c4EnFaseFinal, c4FaseFinalSub, c4FaseNombre, c4PartidosFinales, c4EnCurso, c4TipoPuntuacion, c4Finalizado
    };
    const idx = boveda.findIndex(t => t.id === datos.id);
    if (idx !== -1) boveda[idx] = datos; else boveda.push(datos);
    c4IdActual = datos.id;
    localStorage.setItem('espectros_boveda_c4', JSON.stringify(boveda));
    c4ActualizarBoveda();
}

function c4AbrirBoveda() {
    playSnd();
    const boveda = JSON.parse(localStorage.getItem('espectros_boveda_c4') || '[]');
    const contenedor = document.getElementById('c4-lista-torneos-guardados');
    c4MostrarSub('c4-pantalla-boveda');
    if(!contenedor) return;
    if (boveda.length === 0) {
        contenedor.innerHTML = "<p style='text-align:center;opacity:0.5;padding:20px;'>No hay torneos guardados.</p>";
        return;
    }
    contenedor.innerHTML = boveda.map(t => `
        <div class="partido-row" style="flex-direction:column;align-items:center;gap:5px;text-align:center;">
            <div style="color:var(--neon-yellow);font-weight:900;font-size:13px;letter-spacing:1px;">${t.nombre}
                ${t.c4Finalizado ? '<span class="readonly-badge">FINALIZADO</span>' : ''}
            </div>
            <div style="font-size:10px;opacity:0.6;">${t.fecha} · ${t.c4NumEquipos} equipos · ${t.c4TipoPuntuacion === 'puntos' ? 'PTS' : 'SETS'}</div>
            <div style="display:flex;gap:8px;width:100%;margin-top:5px;justify-content:center;">
                <button class="btn-win" style="flex:2;border-color:var(--neon-yellow);color:var(--neon-yellow);" onclick="c4CargarTorneo(${t.id})">CARGAR</button>
                <button class="btn-win" style="flex:1;border-color:rgba(200,80,80,0.5);color:rgba(255,150,150,0.7);" onclick="c4EliminarDeBoveda(${t.id})">BORRAR</button>
            </div></div>`).join('');
}

function c4CargarTorneo(id) {
    playSnd();
    const boveda = JSON.parse(localStorage.getItem('espectros_boveda_c4') || '[]');
    const d = boveda.find(t => t.id === id);
    if (!d) return;
    c4IdActual = d.id; c4NombreTorneo = d.nombre; c4Equipos = d.c4Equipos; c4GrupoA = d.c4GrupoA || []; c4GrupoB = d.c4GrupoB || [];
    c4CalendarioA = d.c4CalendarioA || []; c4CalendarioB = d.c4CalendarioB || [];
    c4JornadaA = d.c4JornadaA || 0; c4JornadaB = d.c4JornadaB || 0;    c4StatsA = d.c4StatsA || {}; c4StatsB = d.c4StatsB || {};
    c4NumEquipos = d.c4NumEquipos; c4EnFaseFinal = d.c4EnFaseFinal || false;
    c4FaseFinalSub = d.c4FaseFinalSub || 'semis';
    c4FaseNombre = d.c4FaseNombre || ''; c4PartidosFinales = d.c4PartidosFinales || [];
    c4EnCurso = d.c4EnCurso; c4TipoPuntuacion = d.c4TipoPuntuacion || 'puntos';
    c4Finalizado = d.c4Finalizado || false;
    c4MostrarSub('c4-pantalla-principal');
    if (c4EnFaseFinal) c4RenderFaseActual(); else c4RenderPartidosCompletos();
    c4ActualizarTablas();
    c4ActualizarBarraProgreso();
}

function c4EliminarDeBoveda(id) {
    playSnd();
    mostrarConfirm('¿Borrar este torneo?', () => {
        let boveda = JSON.parse(localStorage.getItem('espectros_boveda_c4') || '[]');
        boveda = boveda.filter(t => t.id !== id);
        localStorage.setItem('espectros_boveda_c4', JSON.stringify(boveda));
        c4ActualizarBoveda();
        if (boveda.length === 0) c4CerrarBoveda(); else c4AbrirBoveda();
    });
}

function c4CerrarBoveda() { playSnd(); c4MostrarSub('c4-pantalla-config'); }

function c4IniciarTorneo() {
    playSnd();
    const inp = document.getElementById('c4-input-nombre-torneo');
    c4NombreTorneo = inp ? (inp.value.trim() || 'TORNEO ESPECTRAL') : 'TORNEO ESPECTRAL';
    c4IdActual = Date.now();
    c4EnFaseFinal = false; c4PartidosFinales = []; c4Finalizado = false;
    c4FaseFinalSub = 'semis';

    c4GrupoA = c4AsignacionEquipos.filter(e => e.grupo === 'A').map(e => e.nombre);
    c4GrupoB = c4AsignacionEquipos.filter(e => e.grupo === 'B').map(e => e.nombre);

    c4SetupData();
    c4EnCurso = true;
    c4MostrarSub('c4-pantalla-principal');
    c4RenderPartidosCompletos();
    c4ActualizarTablas();
    c4ActualizarBarraProgreso();
    c4GuardarEnBoveda();
    mostrarToast('Torneo iniciado');
}

function c4SetupData() {
    c4JornadaA = 0; c4JornadaB = 0;
    c4StatsA = {}; c4StatsB = {};
    c4GrupoA.forEach(eq => { c4StatsA[eq] = { pj:0, g:0, p:0, pts:0, sg:0, sp:0 }; });    c4GrupoB.forEach(eq => { c4StatsB[eq] = { pj:0, g:0, p:0, pts:0, sg:0, sp:0 }; });
    c4CalendarioA = generarCalendario(c4GrupoA);
    c4CalendarioB = generarCalendario(c4GrupoB);
}

function c4RenderPartidosCompletos() {
    const contenedor = document.getElementById('c4-lista-partidos-completa');
    if(!contenedor) return;
    let html = '';

    if (c4EnFaseFinal) {
        html += `<div class="c4-fase-indicator">FASE: ${c4FaseNombre.toUpperCase()}</div>`;
    }

    html += `<div class="grupo-divider divider-a">GRUPO A · JORNADA ${c4JornadaA + 1} / ${c4CalendarioA.length}</div>`;
    if (c4CalendarioA[c4JornadaA]) {
        html += c4CalendarioA[c4JornadaA].map((p, i) => c4RenderPartidoRow(p, 'A', c4JornadaA, i)).join('');
    } else {
        html += `<p style="text-align:center;opacity:0.5;padding:10px;font-size:11px;">Grupo A completado</p>`;
    }

    html += `<div class="grupo-divider divider-b">GRUPO B · JORNADA ${c4JornadaB + 1} / ${c4CalendarioB.length}</div>`;
    if (c4CalendarioB[c4JornadaB]) {
        html += c4CalendarioB[c4JornadaB].map((p, i) => c4RenderPartidoRow(p, 'B', c4JornadaB, i)).join('');
    } else {
        html += `<p style="text-align:center;opacity:0.5;padding:10px;font-size:11px;">Grupo B completado</p>`;
    }

    contenedor.innerHTML = html;
    const vp = document.getElementById('c4-vista-partidos'); if(vp) vp.style.display = 'flex';
}

function c4RenderPartidoRow(p, grupo, jIdx, pIdx) {
    const marcadorTexto = obtenerMarcadorTexto(p);
    const readonlyClass = c4Finalizado ? 'readonly' : '';
    return `<div class="partido-row">
        <button class="btn-win ${p.ganador === p.e1 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarGanador('${grupo}',${jIdx},${pIdx},1)">GANAR</button>
        <div style="display:flex;flex-direction:column;align-items:center;flex:1;justify-content:center;">
            <div style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;">
                <div class="equipo-nombre">${p.e1}</div>
                <div class="vs">VS</div>
                <div class="equipo-nombre">${p.e2}</div>
            </div>
            ${marcadorTexto ? `<div style="font-size:10px;color:var(--neon-yellow);margin-top:2px;font-weight:900;text-align:center;letter-spacing:1px;">${marcadorTexto}</div>` : ''} 
        </div>
        <button class="btn-win ${p.ganador === p.e2 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarGanador('${grupo}',${jIdx},${pIdx},2)">GANAR</button>
    </div>`;
}

function c4ActualizarBarraProgreso() {    const totalPartidos = c4CalendarioA.reduce((s, j) => s + j.length, 0) + c4CalendarioB.reduce((s, j) => s + j.length, 0);
    let jugados = 0;
    c4CalendarioA.forEach(j => j.forEach(p => { if (p.ganador) jugados++; }));
    c4CalendarioB.forEach(j => j.forEach(p => { if (p.ganador) jugados++; }));

    let totalFinal = totalPartidos;
    let jugadosFinal = jugados;
    if (c4EnFaseFinal) {
        totalFinal += c4PartidosFinales.length;
        c4PartidosFinales.forEach(p => { if (p.ganador) jugadosFinal++; });
    }

    const pct = totalFinal > 0 ? Math.round((jugadosFinal / totalFinal) * 100) : 0;
    const fill = document.getElementById('c4-barra-progreso-fill');
    const texto = document.getElementById('c4-barra-progreso-texto');
    if (fill) fill.style.width = pct + '%';
    if (texto) texto.innerText = `${pct}% · ${jugadosFinal}/${totalFinal} partidos`;
}

function c4ActualizarTablas() {
    const renderTabla = (stats, cuerpoId) => {
        const cuerpo = document.getElementById(cuerpoId);
        if(!cuerpo) return;
        const ordenados = Object.keys(stats).sort((a, b) => {
            if (stats[b].pts !== stats[a].pts) return stats[b].pts - stats[a].pts;
            const ratioA = stats[a].sp > 0 ? stats[a].sg / stats[a].sp : stats[a].sg;
            const ratioB = stats[b].sp > 0 ? stats[b].sg / stats[b].sp : stats[b].sg;
            if (ratioB !== ratioA) return ratioB - ratioA;
            return (stats[b].sg - stats[b].sp) - (stats[a].sg - stats[a].sp);
        });
        cuerpo.innerHTML = ordenados.map((eq, idx) => {
            const clasifica = idx < 2;
            return `<tr class="${clasifica ? 'clasifica-row' : ''}">
                <td>${eq}</td>
                <td>${stats[eq].pj}</td>
                <td style="color:var(--neon-yellow);">${stats[eq].g}</td>
                <td>${stats[eq].p}</td>
                <td>${stats[eq].sg}</td>
                <td>${stats[eq].sp}</td>
                <td style="font-weight:900;">${stats[eq].pts}</td>
            </tr>`;
        }).join('');
    };
    renderTabla(c4StatsA, 'c4-cuerpo-tabla-a');
    renderTabla(c4StatsB, 'c4-cuerpo-tabla-b');
}

function c4MarcarGanador(grupo, jIdx, pIdx, ganadorNum) {
    if (c4Finalizado) { mostrarToast('Torneo finalizado', 'error'); return; }
    playSnd();    const calendario = grupo === 'A' ? c4CalendarioA : c4CalendarioB;
    const partido = calendario[jIdx][pIdx];
    if (c4TipoPuntuacion === 'sets') {
        abrirModalMarcadorSets(`${partido.e1} VS ${partido.e2}`, (marcador) => {
            c4ConfirmarMarcador(grupo, jIdx, pIdx, ganadorNum, marcador, 'sets');
        });
    } else {
        abrirModalMarcadorPuntos(`${partido.e1} VS ${partido.e2}`, partido, (sets) => {
            c4ConfirmarMarcador(grupo, jIdx, pIdx, ganadorNum, sets, 'puntos');
        });
    }
}

function c4ConfirmarMarcador(grupo, jIdx, pIdx, ganadorNum, valor, tipo) {
    aplicarMarcadorC4(grupo, jIdx, pIdx, ganadorNum, valor, tipo);
}

function aplicarMarcadorC4(grupo, jIdx, pIdx, ganadorNum, valor, tipo) {
    playSnd();
    const calendario = grupo === 'A' ? c4CalendarioA : c4CalendarioB;
    const stats = grupo === 'A' ? c4StatsA : c4StatsB;
    const partido = calendario[jIdx][pIdx];
    const equipoGanador = ganadorNum === 1 ? partido.e1 : partido.e2;
    const equipoPerdedor = ganadorNum === 1 ? partido.e2 : partido.e1;

    if (partido.ganador) {
        const antPerd = partido.ganador === partido.e1 ? partido.e2 : partido.e1;
        if (partido._tipo === 'sets') {
            const ptsGPrev = partido.marcadorSets === '3 - 2' ? 2 : 3;
            const ptsPPrev = partido.marcadorSets === '3 - 2' ? 1 : 0; 
            stats[partido.ganador].pts -= ptsGPrev;
            stats[partido.ganador].g--;
            stats[partido.ganador].pj--;
            stats[antPerd].pts -= ptsPPrev;
            stats[antPerd].p--;
            stats[antPerd].pj--;
        } else {
            stats[partido.ganador].pts -= (partido._difGanador || 3);
            stats[partido.ganador].g--;
            stats[partido.ganador].pj--;
            stats[antPerd].pts -= (partido._difPerdedor || 0);
            stats[antPerd].p--;
            stats[antPerd].pj--;
        }
    }

    partido.ganador = equipoGanador;
    partido._tipo = tipo;

    if (tipo === 'sets') {        const ptsG = valor === '3 - 2' ? 2 : 3;
        const ptsP = valor === '3 - 2' ? 1 : 0;
        partido.marcadorSets = valor;
        partido.marcadorDetalle = null;
        stats[equipoGanador].g++;
        stats[equipoGanador].pts += ptsG;
        stats[equipoGanador].pj++;
        stats[equipoPerdedor].p++;
        stats[equipoPerdedor].pts += ptsP;
        stats[equipoPerdedor].pj++;
    } else {
        let ptsE1 = 0, ptsE2 = 0;
        valor.forEach(s => { ptsE1 += s.e1; ptsE2 += s.e2; });
        const difGanador = (ganadorNum === 1 ? ptsE1 : ptsE2) - (ganadorNum === 1 ? ptsE2 : ptsE1);
        const difPerdedor = -difGanador;
        partido.marcadorSets = null;
        partido.marcadorDetalle = valor;
        partido._difGanador = difGanador;
        partido._difPerdedor = difPerdedor;
        partido._textoMarcador = valor.map(s => `${s.e1}-${s.e2}`).join(' ');
        stats[equipoGanador].g++;
        stats[equipoGanador].pts += difGanador;
        stats[equipoGanador].pj++;
        stats[equipoPerdedor].p++;
        stats[equipoPerdedor].pts += difPerdedor;
        stats[equipoPerdedor].pj++;
    }

    c4RenderPartidosCompletos();
    c4ActualizarTablas(); 
    c4ActualizarBarraProgreso();
    c4GuardarEnBoveda();
    mostrarToast('Marcador registrado');
}

function c4IniciarFaseFinal() {
    c4EnFaseFinal = true;
    c4FaseFinalSub = 'semis'; 
    c4FaseNombre = 'SEMIFINALES';
    const ordA = Object.keys(c4StatsA).sort((a, b) => c4StatsA[b].pts - c4StatsA[a].pts);
    const ordB = Object.keys(c4StatsB).sort((a, b) => c4StatsB[b].pts - c4StatsB[a].pts);
    const a1 = ordA[0], a2 = ordA[1] || 'BYE';
    const b1 = ordB[0], b2 = ordB[1] || 'BYE';

    c4PartidosFinales = [
        { e1: a1, e2: b2, ganador: b2 === 'BYE' ? a1 : null, marcadorSets: b2 === 'BYE' ? 'WO' : null, marcadorDetalle: null, _tipo: 'sets', tipo: 'semi' },
        { e1: b1, e2: a2, ganador: a2 === 'BYE' ? b1 : null, marcadorSets: a2 === 'BYE' ? 'WO' : null, marcadorDetalle: null, _tipo: 'sets', tipo: 'semi' }
    ];

    c4RenderFaseActual();    c4ActualizarBarraProgreso();
    c4GuardarEnBoveda();
    mostrarToast('Semifinales iniciadas');
}

function c4RenderFaseActual() {
    if (c4FaseFinalSub === 'semis') c4RenderSemifinales();
    else if (c4FaseFinalSub === 'tercero') c4RenderTercerPuesto();
    else if (c4FaseFinalSub === 'final') c4RenderGranFinal();
}

function c4RenderSemifinales() {
    const contenedor = document.getElementById('c4-lista-partidos-completa');
    if(!contenedor) return;
    let html = `<div class="grupo-divider divider-final">SEMIFINALES</div>`;
    c4PartidosFinales.forEach((p, i) => {
        const marcadorTexto = obtenerMarcadorTexto(p);
        const readonlyClass = c4Finalizado ? 'readonly' : '';
        html += `<div class="partido-row semifinal">
            <button class="btn-win ${p.ganador === p.e1 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarSemiGanador(${i},1)">GANAR</button>
            <div style="display:flex;flex-direction:column;align-items:center;flex:1;justify-content:center;">
                <div style="font-size:9px;color:var(--neon-pink);letter-spacing:1.5px;margin-bottom:2px;font-weight:900;">SEMIFINAL ${i+1}</div> 
                <div style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;">
                    <div class="equipo-nombre">${p.e1}</div>
                    <div class="vs">VS</div>
                    <div class="equipo-nombre">${p.e2}</div>
                </div>
                ${marcadorTexto ? `<div style="font-size:10px;color:var(--neon-yellow);margin-top:2px;font-weight:900;text-align:center;letter-spacing:1px;">${marcadorTexto}</div>` : ''}
            </div>
            <button class="btn-win ${p.ganador === p.e2 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarSemiGanador(${i},2)">GANAR</button>
        </div>`;
    });
    contenedor.innerHTML = html;
}

function c4MarcarSemiGanador(idx, ganadorNum) {
    if (c4Finalizado) { mostrarToast('Torneo finalizado', 'error'); return; }
    playSnd();
    const partido = c4PartidosFinales[idx];
    if (c4TipoPuntuacion === 'sets') {
        abrirModalMarcadorSets(`${partido.e1} VS ${partido.e2}`, (marcador) => { c4ConfirmarSemi(idx, ganadorNum, marcador, 'sets'); });
    } else {
        abrirModalMarcadorPuntos(`${partido.e1} VS ${partido.e2}`, partido, (sets) => { c4ConfirmarSemi(idx, ganadorNum, sets, 'puntos'); });
    }
}

function c4ConfirmarSemi(idx, ganadorNum, valor, tipo) { aplicarSemiC4(idx, ganadorNum, valor, tipo); }

function aplicarSemiC4(idx, ganadorNum, valor, tipo) {
    playSnd();    const partido = c4PartidosFinales[idx];
    partido.ganador = ganadorNum === 1 ? partido.e1 : partido.e2; 
    partido._tipo = tipo;
    if (tipo === 'sets') { partido.marcadorSets = valor; partido.marcadorDetalle = null; }
    else { partido.marcadorSets = null; partido.marcadorDetalle = valor; partido._textoMarcador = valor.map(s => `${s.e1}-${s.e2}`).join(' '); }

    const semisCompletas = c4PartidosFinales.every(p => p.ganador);
    if (semisCompletas) setTimeout(() => c4PrepararTercerPuesto(), 600);
    else { c4RenderSemifinales(); c4ActualizarBarraProgreso(); c4GuardarEnBoveda(); mostrarToast('Marcador registrado'); }
}

function c4PrepararTercerPuesto() {
    c4FaseFinalSub = 'tercero';
    c4FaseNombre = '3ER PUESTO';
    const semi0 = c4PartidosFinales[0];
    const semi1 = c4PartidosFinales[1];
    const perdedor1 = semi0.ganador === semi0.e1 ? semi0.e2 : semi0.e1;
    const perdedor2 = semi1.ganador === semi1.e1 ? semi1.e2 : semi1.e1;
    c4PartidosFinales = [{ e1: perdedor1, e2: perdedor2, ganador: null, marcadorSets: null, marcadorDetalle: null, _tipo: 'sets', tipo: 'tercero', _ganadoresSemis: [semi0.ganador, semi1.ganador] }];
    c4RenderTercerPuesto(); c4ActualizarBarraProgreso(); c4GuardarEnBoveda(); mostrarToast('Partido por el 3er puesto');
}

function c4RenderTercerPuesto() {
    const contenedor = document.getElementById('c4-lista-partidos-completa');
    if(!contenedor) return;
    const p = c4PartidosFinales[0];
    const marcadorTexto = obtenerMarcadorTexto(p);
    const readonlyClass = c4Finalizado ? 'readonly' : '';
    let html = `<div class="grupo-divider divider-final" style="border-color:var(--neon-pink);color:var(--neon-pink);">PARTIDO POR EL 3ER PUESTO</div>`;
    html += `<div class="partido-row tercer-lugar">
        <button class="btn-win ${p.ganador === p.e1 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarTerceroGanador(1)">GANAR</button>
        <div style="display:flex;flex-direction:column;align-items:center;flex:1;justify-content:center;">
            <div style="font-size:10px;color:var(--neon-pink);letter-spacing:1.5px;margin-bottom:2px;font-weight:900;">3ER PUESTO</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;">
                <div class="equipo-nombre">${p.e1}</div><div class="vs">VS</div><div class="equipo-nombre">${p.e2}</div>
            </div>
            ${marcadorTexto ? `<div style="font-size:10px;color:var(--neon-yellow);margin-top:2px;font-weight:900;text-align:center;letter-spacing:1px;">${marcadorTexto}</div>` : ''}
        </div>
        <button class="btn-win ${p.ganador === p.e2 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarTerceroGanador(2)">GANAR</button>
    </div>`;
    contenedor.innerHTML = html;
}

function c4MarcarTerceroGanador(ganadorNum) {
    if (c4Finalizado) { mostrarToast('Torneo finalizado', 'error'); return; }
    playSnd();
    const partido = c4PartidosFinales[0];
    if (c4TipoPuntuacion === 'sets') abrirModalMarcadorSets(`${partido.e1} VS ${partido.e2}`, (m) => c4ConfirmarTercero(ganadorNum, m, 'sets'));
    else abrirModalMarcadorPuntos(`${partido.e1} VS ${partido.e2}`, partido, (s) => c4ConfirmarTercero(ganadorNum, s, 'puntos'));
}
function c4ConfirmarTercero(ganadorNum, valor, tipo) { aplicarTerceroC4(ganadorNum, valor, tipo); }

function aplicarTerceroC4(ganadorNum, valor, tipo) {
    playSnd();
    const partido = c4PartidosFinales[0];
    partido.ganador = ganadorNum === 1 ? partido.e1 : partido.e2;
    partido._tipo = tipo;
    if (tipo === 'sets') { partido.marcadorSets = valor; partido.marcadorDetalle = null; }
    else { partido.marcadorSets = null; partido.marcadorDetalle = valor; partido._textoMarcador = valor.map(s => `${s.e1}-${s.e2}`).join(' '); }
    setTimeout(() => c4PrepararGranFinal(), 600);
}

function c4PrepararGranFinal() {
    c4FaseFinalSub = 'final';
    c4FaseNombre = 'GRAN FINAL';
    const tercero = c4PartidosFinales[0];
    const ganadoresSemis = tercero._ganadoresSemis;
    c4PartidosFinales = [{ e1: ganadoresSemis[0], e2: ganadoresSemis[1], ganador: null, marcadorSets: null, marcadorDetalle: null, _tipo: 'sets', tipo: 'final', _tercerPuesto: tercero.ganador }];
    c4RenderGranFinal(); c4ActualizarBarraProgreso(); c4GuardarEnBoveda(); mostrarToast('GRAN FINAL');
}

function c4RenderGranFinal() {
    const contenedor = document.getElementById('c4-lista-partidos-completa');
    if(!contenedor) return;
    const p = c4PartidosFinales[0];
    const marcadorTexto = obtenerMarcadorTexto(p);
    const readonlyClass = c4Finalizado ? 'readonly' : '';
    let html = `<div class="grupo-divider divider-final">GRAN FINAL</div>`;
    html += `<div class="partido-row gran-final">
        <button class="btn-win ${p.ganador === p.e1 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarFinalGanador(1)">GANAR</button>
        <div style="display:flex;flex-direction:column;align-items:center;flex:1;justify-content:center;"> 
            <div style="font-size:12px;color:var(--neon-yellow);letter-spacing:2px;margin-bottom:2px;font-weight:900;">GRAN FINAL</div>
            <div style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;">
                <div class="equipo-nombre">${p.e1}</div><div class="vs">VS</div><div class="equipo-nombre">${p.e2}</div>
            </div>
            ${marcadorTexto ? `<div style="font-size:11px;color:var(--neon-yellow);margin-top:2px;font-weight:900;text-align:center;letter-spacing:1px;">${marcadorTexto}</div>` : ''}
        </div>
        <button class="btn-win ${p.ganador === p.e2 ? 'selected' : ''} ${readonlyClass}" onclick="c4MarcarFinalGanador(2)">GANAR</button>
    </div>`;
    contenedor.innerHTML = html;
}

function c4MarcarFinalGanador(ganadorNum) {
    if (c4Finalizado) { mostrarToast('Torneo finalizado', 'error'); return; }
    playSnd();
    const partido = c4PartidosFinales[0];
    if (c4TipoPuntuacion === 'sets') abrirModalMarcadorSets(`${partido.e1} VS ${partido.e2}`, (m) => c4ConfirmarFinal(ganadorNum, m, 'sets'));
    else abrirModalMarcadorPuntos(`${partido.e1} VS ${partido.e2}`, partido, (s) => c4ConfirmarFinal(ganadorNum, s, 'puntos'));
}
function c4ConfirmarFinal(ganadorNum, valor, tipo) { aplicarFinalC4(ganadorNum, valor, tipo); }

function aplicarFinalC4(ganadorNum, valor, tipo) {
    playSnd();
    const partido = c4PartidosFinales[0];
    partido.ganador = ganadorNum === 1 ? partido.e1 : partido.e2; 
    partido._tipo = tipo;
    if (tipo === 'sets') { partido.marcadorSets = valor; partido.marcadorDetalle = null; }
    else { partido.marcadorSets = null; partido.marcadorDetalle = valor; partido._textoMarcador = valor.map(s => `${s.e1}-${s.e2}`).join(' '); }
    c4FaseFinalSub = 'completado';
    c4ActualizarBarraProgreso(); c4GuardarEnBoveda();
    setTimeout(() => c4MostrarPodio(), 600);
}

function c4MostrarPodio() {
    const final = c4PartidosFinales[0];
    const campeon = final.ganador;
    const subcampeon = final.ganador === final.e1 ? final.e2 : final.e1;
    const tercero = final._tercerPuesto;
    const p1 = document.getElementById('c4-podio-1ro'); if(p1) p1.innerText = campeon;
    const p2 = document.getElementById('c4-podio-2do'); if(p2) p2.innerText = subcampeon;
    const p3 = document.getElementById('c4-podio-3ro'); if(p3) p3.innerText = tercero;
    c4Finalizado = true; c4EnCurso = false;
    c4MostrarSub('c4-pantalla-podio'); 
    c4GuardarEnBoveda();
}

function c4RenderTablaFechas() {
    const contenedor = document.getElementById('c4-fechas-contenido');
    if(!contenedor) return;
    let html = '';
    if (!c4EnFaseFinal) {
        html += `<div class="fecha-bloque grupo-a-bloque"><div class="fecha-bloque-titulo" style="color:var(--neon-purple-light);">GRUPO A</div>`;
        c4CalendarioA.forEach((jornada, jIdx) => {
            html += `<div style="font-size:9px;color:var(--neon-purple-light);letter-spacing:1.5px;margin:6px 0 2px 4px;opacity:0.7;">JORNADA ${jIdx + 1}${jIdx === c4JornadaA ? ' · ACTUAL' : ''}</div>`;
            jornada.forEach((p) => {
                const jugado = p.ganador !== null;
                const marcadorTexto = obtenerMarcadorTexto(p);
                html += `<div class="fecha-partido-linea ${jugado ? 'jugado' : 'pendiente'}">
                    <div class="fecha-equipo ${p.ganador === p.e1 ? 'ganador-linea' : ''}">${p.e1}</div>
                    ${jugado ? `<div class="fecha-resultado">${marcadorTexto}</div>` : `<div class="fecha-pendiente-text">PENDIENTE</div>`}
                    <div class="fecha-equipo ${p.ganador === p.e2 ? 'ganador-linea' : ''}">${p.e2}</div> 
                </div>`;
            });
        });
        html += `</div>`;
        html += `<div class="fecha-bloque grupo-b-bloque"><div class="fecha-bloque-titulo" style="color:var(--neon-yellow);">GRUPO B</div>`;
        c4CalendarioB.forEach((jornada, jIdx) => {
            html += `<div style="font-size:9px;color:var(--neon-yellow);letter-spacing:1.5px;margin:6px 0 2px 4px;opacity:0.7;">JORNADA ${jIdx + 1}${jIdx === c4JornadaB ? ' · ACTUAL' : ''}</div>`;            jornada.forEach((p) => {
                const jugado = p.ganador !== null;
                const marcadorTexto = obtenerMarcadorTexto(p);
                html += `<div class="fecha-partido-linea ${jugado ? 'jugado' : 'pendiente'}">
                    <div class="fecha-equipo ${p.ganador === p.e1 ? 'ganador-linea' : ''}">${p.e1}</div>
                    ${jugado ? `<div class="fecha-resultado">${marcadorTexto}</div>` : `<div class="fecha-pendiente-text">PENDIENTE</div>`}
                    <div class="fecha-equipo ${p.ganador === p.e2 ? 'ganador-linea' : ''}">${p.e2}</div>
                </div>`;
            });
        });
        html += `</div>`;
    } else {
        html += `<div class="fecha-bloque final-bloque"><div class="fecha-bloque-titulo">FASE FINAL</div>`;
        const campeon = c4PartidosFinales[0].ganador;
        const tercero = c4PartidosFinales[0]._tercerPuesto;
        const ganadoresSemis = c4PartidosFinales[0]._ganadoresSemis;
        if (ganadoresSemis) {
            html += `<div style="font-size:9px;color:var(--neon-pink);letter-spacing:1.5px;margin:6px 0 2px 4px;opacity:0.8;">SEMIFINALES</div>`;
            html += `<div class="fecha-partido-linea jugado final-linea"><div class="fecha-equipo ganador-linea">${ganadoresSemis[0]}</div><div class="fecha-resultado">CLASIFICACIÓN</div><div class="fecha-equipo">...</div></div>`;
            html += `<div class="fecha-partido-linea jugado final-linea"><div class="fecha-equipo ganador-linea">${ganadoresSemis[1]}</div><div class="fecha-resultado">CLASIFICACIÓN</div><div class="fecha-equipo">...</div></div>`;
        }
        if (tercero) {
            html += `<div style="font-size:9px;color:var(--neon-pink);letter-spacing:1.5px;margin:6px 0 2px 4px;opacity:0.8;">3ER PUESTO</div>`;
            html += `<div class="fecha-partido-linea jugado final-linea"><div class="fecha-equipo ganador-linea">${tercero}</div><div class="fecha-resultado">3ER LUGAR</div><div class="fecha-equipo">...</div></div>`;
        }
        html += `<div style="font-size:9px;color:var(--neon-yellow);letter-spacing:1.5px;margin:6px 0 2px 4px;opacity:0.9;font-weight:900;">GRAN FINAL</div>`;
        const marcadorTexto = obtenerMarcadorTexto(c4PartidosFinales[0]);
        html += `<div class="fecha-partido-linea jugado final-linea">
            <div class="fecha-equipo ${campeon === c4PartidosFinales[0].e1 ? 'ganador-linea' : ''}">${c4PartidosFinales[0].e1}</div>
            <div class="fecha-resultado">FINAL ${marcadorTexto}</div>
            <div class="fecha-equipo ${campeon === c4PartidosFinales[0].e2 ? 'ganador-linea' : ''}">${c4PartidosFinales[0].e2}</div>
        </div>`;
        html += `</div>`;
    }
    contenedor.innerHTML = html || "<p style='text-align:center;opacity:0.5;padding:20px;'>Sin partidos registrados.</p>";
}

function c4SiguienteJornada() {
    if (c4Finalizado) { mostrarToast('Torneo finalizado', 'error'); return; }
    playSnd();
    if (c4EnFaseFinal) return;
    const aCompleto = c4JornadaA >= c4CalendarioA.length - 1;
    const bCompleto = c4JornadaB >= c4CalendarioB.length - 1;
    if (aCompleto && bCompleto) { mostrarConfirm('Ambos grupos completados. ¿Iniciar Semifinales?', c4IniciarFaseFinal); return; }
    if (!aCompleto) c4JornadaA++;
    if (!bCompleto) c4JornadaB++;
    c4RenderPartidosCompletos(); c4GuardarEnBoveda();
    if (aCompleto && !bCompleto) mostrarToast('Grupo A completado');
    else if (bCompleto && !aCompleto) mostrarToast('Grupo B completado');
}
function c4MostrarCelebracion(campeon) {
    c4EnCurso = false;
    c4MostrarSub('c4-pantalla-celebracion');
    const nc = document.getElementById('c4-nombre-campeon'); if(nc) nc.innerText = campeon;
    let boveda = JSON.parse(localStorage.getItem('espectros_boveda_c4') || '[]');
    boveda = boveda.filter(t => t.id !== c4IdActual); 
    localStorage.setItem('espectros_boveda_c4', JSON.stringify(boveda));
    c4ActualizarBoveda();
}

function c4ReinicioSuave() {
    playSnd();
    if (c4Finalizado) {
        mostrarConfirm('¿Reiniciar torneo finalizado? Se perderán los datos.', () => {
            c4SetupData(); c4EnFaseFinal = false; c4PartidosFinales = []; c4Finalizado = false; c4FaseFinalSub = 'semis';
            c4RenderPartidosCompletos(); c4ActualizarTablas(); c4ActualizarBarraProgreso(); c4GuardarEnBoveda();
        });
    } else {
        mostrarConfirm('¿Reiniciar torneo actual?', () => {
            c4SetupData(); c4EnFaseFinal = false; c4PartidosFinales = []; c4FaseFinalSub = 'semis';
            c4RenderPartidosCompletos(); c4ActualizarTablas(); c4ActualizarBarraProgreso(); c4GuardarEnBoveda();
        });
    }
}

function c4CambiarVista(v) {
    playSnd();
    const vp = document.getElementById('c4-vista-partidos');
    const vt = document.getElementById('c4-vista-tablas');
    const vf = document.getElementById('c4-vista-fechas');
    if(vp) vp.style.display = v === 'partidos' ? 'flex' : 'none';
    if(vt) vt.style.display = v === 'tablas' ? 'flex' : 'none';
    if(vf) vf.style.display = v === 'fechas' ? 'flex' : 'none';
    
    const tp = document.getElementById('c4-btn-tab-partidos');
    const tt = document.getElementById('c4-btn-tab-tablas');
    const tf = document.getElementById('c4-btn-tab-fechas');
    if(tp) tp.classList.toggle('active', v === 'partidos');
    if(tt) tt.classList.toggle('active', v === 'tablas');
    if(tf) tf.classList.toggle('active', v === 'fechas');
    
    if (v === 'tablas') c4ActualizarTablas();
    if (v === 'fechas') c4RenderTablaFechas();
    if (v === 'partidos') {
        if (c4EnFaseFinal) c4RenderFaseActual();
        else c4RenderPartidosCompletos();
    }
}
window.addEventListener('load', c4ActualizarBoveda);