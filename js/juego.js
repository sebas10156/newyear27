// El juego. Persona 0 prepara la sorpresa; persona 1 la recibe con el código de la sala.
// La URL decide qué se ve:
//   (sin nada)     poner un código o crear una sala
//   #nueva         creando una sala
//   #CODIGO        quien recibe: saluda por su nombre y empieza
//   #CODIGO-mia    quien la creó: avance, respuestas y edición
import { RONDAS, VIAJES, QUIEN, REACCIONES } from './rondas.js';
import { conectado, CODIGO, nuevoCodigo, leer, escribir, escuchar, empacar, desempacar } from './sala.js';
import { encender, chispa, rafaga, brasas, fuegos, campana, calma } from './escena.js';

const $ = s => document.querySelector(s), card = $('#card');
const N = RONDAS.length, PUNTOS = QUIEN.length + 2;
const ANO_NUEVO = new Date(2027, 0, 1).getTime();
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const get = k => { try { return localStorage.getItem('ny27:' + k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem('ny27:' + k, v); } catch (e) {} };

let regalo = null, sala = {}, codigo = '', mia = false, soltar = null, aviso = '';
const limpio = () => ({ d: '', par: [-1, -1], qq: [], open: [0, 0], quemado: 0, uvas: [] });
const nuevo = () => ({
  v: 2, g: regalo ? regalo.i : '', sent: false, sentM: false, stage: mia ? 'panel' : regalo ? 'hola' : 'inicio',
  names: regalo ? [...regalo.n] : ['', ''], r: 0, p: regalo && !mia ? 1 : 0, a: [regalo ? regalo.a : [], []],
  t: [regalo ? regalo.t : '', ''], media: regalo ? regalo.m : false, e: Array(N).fill(-1), ...limpio()
});
let S = nuevo();
const clave = () => 'sala:' + (codigo ? codigo + (mia ? '-mia' : '') : 'nueva');
const guardar = () => put(clave(), JSON.stringify(S));
const recordar = () => { let o = null; try { o = JSON.parse(get(clave())); } catch (e) {} return o && o.v === 2 && V[o.stage] ? o : null; };
const ir = o => { Object.assign(S, o); guardar(); pintar(); scrollTo(0, 0); };
const nm = p => esc(S.names[p]);
const link = () => location.href.split('#')[0] + '#' + codigo;

function puntaje() {
  const [a, b] = S.a, q = RONDAS.findIndex(x => x.tipo === 'quien'), v = RONDAS.findIndex(x => x.tipo === 'viaje');
  return a[q].filter((x, i) => x === b[q][i]).length + (a[v][1] === b[v][0]) + (b[v][1] === a[v][0]);
}
const veredicto = n => n === PUNTOS ? 'Una sola cabeza con dos gorros.' : n >= PUNTOS * .7 ? 'Se conocen de memoria.' : n >= PUNTOS * .4 ? 'Se conocen bien y todavía se sorprenden.' : 'Tienen todo 2027 para conocerse mejor.';

/* ---------- piezas ---------- */
const avance = () => `<div class="dots" role="img" aria-label="Ronda ${S.r + 1} de ${N}">${RONDAS.map((_, i) => `<i class="${i <= S.r ? 'on' : ''}"></i>`).join('')}</div>`;
const destinos = w => `<div class="picks">${VIAJES.map((t, i) => `<button data-par="${w},${i}" aria-pressed="${S.par[w] === i}">${t}</button>`).join('')}</div>`;
const resumen = () => `<h2>Lo que se llevan a 2027</h2><dl>${RONDAS.map((q, i) => !q.resumen ? '' : `<dt>${q.resumen}</dt>` + [0, 1].map(p => `<dd><b>${nm(p)}:</b> ${q.tipo === 'viaje' ? VIAJES[S.a[p][i][0]] : esc(S.a[p][i])}</dd>`).join('')).join('')}</dl>`;
const marcador = () => { const n = puntaje(); return `<p class="score">${n} de ${PUNTOS}<small>aciertos entre los dos. ${veredicto(n)}</small></p>`; };
const reloj = () => { const s = Math.max(0, Math.ceil((ANO_NUEVO - Date.now()) / 1000)); return [s / 3600 | 0, (s / 60 | 0) % 60, s % 60].map(x => String(x).padStart(2, '0')).join(':'); };

function nota(p) {
  const q = RONDAS[S.r], x = S.a[p][S.r], yo = p === S.p;
  const texto = q.tipo === 'viaje' ? `${VIAJES[x[0]]}<br><small>${yo ? 'Creías' : 'Pensó'} que ${yo ? 'diría' : 'dirías'}: ${VIAJES[x[1]]}</small>` : esc(x);
  const r = S.p === 0 && yo && S.e[S.r] >= 0 ? `<br><small>${nm(1)} reaccionó ${REACCIONES[S.e[S.r]][0]}</small>` : '';
  return `<div class="note open"><b>${yo ? 'Tú' : nm(p)}</b>${texto}${r}</div>`;
}
function descubrir() {
  const q = RONDAS[S.r], o = 1 - S.p;
  if (q.tipo === 'quien') {
    if (!S.open[o]) return `<button class="note shut big" data-abrir>Ver en cuántas coincidieron</button>`;
    const quien = v => v === S.p ? 'tú' : nm(v);
    return `<ul class="match">${QUIEN.map((t, i) => { const a = S.a[S.p][S.r][i], b = S.a[o][S.r][i]; return `<li style="animation-delay:${i * .18}s"><span>${t}</span><span class="${a === b ? 'si' : 'no'}">${a === b ? 'Coinciden' : 'No coinciden'}</span><small>Dijiste: ${quien(a)}. ${nm(o)} dijo: ${quien(b)}.</small></li>`; }).join('')}</ul>`;
  }
  if (q.abre === 'uvas' && !S.open[o]) return `<p>Cómete las doce uvas, una por campanada, para ver el de ${nm(o)}.</p>
    <div class="reloj">${Array.from({ length: 12 }, (_, i) => { const a = (i + 1) / 12 * Math.PI * 2; return `<button data-uva="${i}" aria-label="Uva ${i + 1}" ${S.uvas.includes(i) ? 'disabled' : ''} style="left:${(136 + Math.sin(a) * 104).toFixed(1)}px;top:${(136 - Math.cos(a) * 104).toFixed(1)}px"></button>`; }).join('')}<p><span id="van">${S.uvas.length}</span><small>de 12</small></p></div>`;
  if (q.abre === 'fuego' && S.quemado) return '';
  return `<div class="pair">${S.open[o] ? nota(o) : `<button class="note shut" data-abrir>Abrir lo de ${nm(o)}</button>`}${nota(S.p)}</div>`;
}
function remate() {
  const q = RONDAS[S.r];
  if (q.tipo === 'quien') { const n = S.a[0][S.r].filter((x, i) => x === S.a[1][S.r][i]).length; return `${n} de ${QUIEN.length}. ${n === QUIEN.length ? '¡Piensan igualito!' : n > 2 ? 'Nada mal.' : 'Aquí hay tema para la cena.'}`; }
  if (q.tipo === 'viaje') {
    const n = [0, 1].filter(p => S.a[p][S.r][1] === S.a[1 - p][S.r][0]);
    return n.length === 2 ? '¡Los dos adivinaron! Se leen la mente.' : n.length ? (n[0] === S.p ? 'Adivinaste. Escoges' : nm(n[0]) + ' adivinó. Escoge') + ' la primera canción del año.' : 'Nadie adivinó. Toca hablarlo con un beso.';
  }
  return q.fin;
}

/* ---------- pantallas ---------- */
const V = {
  carga: () => `<h1 tabindex="-1">Abriendo la sala…</h1>`,
  inicio: () => `<h1 tabindex="-1">Nuestra última noche del año</h1><p>Uno prepara la sorpresa y el otro la descubre con el código de la sala, cada quien cuando pueda.</p>
    ${conectado ? '' : '<p class="err">Falta conectar Firebase: pega la URL de tu base en js/config.js.</p>'}
    <label>¿Te pasaron un código?<input id="sala" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <label class="check"><input id="soyyo" type="checkbox">Yo creé esta sala</label>
    <button class="go" data-do="entrar" ${conectado ? '' : 'disabled'}>Entrar</button><p class="err" id="bad" role="alert">${esc(aviso)}</p>
    <p class="o">o</p><button data-do="preparar" ${conectado ? '' : 'disabled'}>Crear una sala nueva</button>`,
  nombres: () => `<h1 tabindex="-1">Prepara tu sorpresa de año nuevo</h1><p>Juegas seis rondas cortas y escribes una carta. Quien entre a la sala juega lo mismo y va descubriendo lo tuyo.</p>
    <label>Tu nombre<input id="n0" maxlength="24" autocomplete="off" value="${nm(0)}"></label>
    <label>¿Para quién es?<input id="n1" maxlength="24" autocomplete="off" value="${nm(1)}"></label>
    <button class="go" id="send" data-do="empezar">Empezar</button>`,
  jugar() {
    const q = RONDAS[S.r], cab = avance() + `<p class="who">${S.p ? `${nm(0)} ya respondió. Te toca` : 'Tu respuesta, en secreto'}</p>`;
    if (q.tipo === 'quien') {
      const i = Math.min(S.qq.length, QUIEN.length - 1);
      return cab + `<p>${q.h} ${i + 1} de ${QUIEN.length}</p><div class="slide"><h1 tabindex="-1">${QUIEN[i]}</h1><div class="duo"><button data-quien="${S.p}">Yo</button><button data-quien="${1 - S.p}">${nm(1 - S.p)}</button></div></div>${i ? '<button class="link" data-do="atras">Cambiar la anterior</button>' : ''}`;
    }
    return cab + `<h1 tabindex="-1">${q.h}</h1><p>${q.q}</p>` + (q.tipo === 'viaje'
      ? destinos(0) + `<p>¿Y qué crees que escoge ${nm(1 - S.p)}?</p>` + destinos(1)
      : `<div class="chips">${q.ideas.map(c => `<button data-idea>${c}</button>`).join('')}</div><label>Escribe o toca una idea<textarea id="ans" rows="2" maxlength="140">${esc(S.d)}</textarea></label>`)
      + `<button class="go" id="send" data-do="responder">${S.p ? `Ver qué dijo ${nm(0)}` : 'Siguiente'}</button>`;
  },
  carta: () => `<h1 tabindex="-1">Tu carta para ${nm(1)}</h1><p>Aparece al final, con los fuegos artificiales.</p>
    <label>Escríbela con tus palabras<textarea id="let" rows="7" maxlength="1500" placeholder="Feliz año nuevo…">${esc(S.t[0])}</textarea></label>
    <fieldset><legend>¿Cuándo se puede abrir?</legend><div class="when"><button data-media="0" aria-pressed="${!S.media}">Apenas termine</button><button data-media="1" aria-pressed="${S.media}">A medianoche</button></div></fieldset>
    <button class="go" id="send" data-do="crear">${codigo ? 'Guardar los cambios' : 'Crear la sala'}</button><p class="err" id="bad" role="alert"></p>`,
  panel() {
    const r = desempacar(sala.r), p = Math.min(N, Math.max(0, (sala.p | 0) - 1)), entro = sala.p > 0;
    return `<h1 tabindex="-1">${r ? `¡${nm(1)} ya terminó!` : entro ? `${nm(1)} está jugando` : `La sala de ${nm(1)} está lista`}</h1>`
      + (r ? `<p>${puntaje2(r)} Ábrelas una por una.</p><button class="go" data-do="ver" style="margin-bottom:22px">Ver sus respuestas</button>`
        : entro ? `<div class="track"><i style="width:${p / N * 100}%"></i></div><p>Lleva ${p} de ${N} rondas. Cuando termine, sus respuestas aparecen aquí solas. Como ya empezó, la sala no se puede editar.</p>`
        : `<p>Mándale el link o el código. Aquí vas a ver cuando entre y por dónde va.</p>`)
      + `<div class="code" aria-label="Código de la sala">${codigo}</div><div class="two"><button data-do="compartir">Copiar link</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${S.names[1]}, te dejé una sorpresa de año nuevo 💛 ${link()}`)}">WhatsApp</a></div><p class="err good" id="ok" role="status"></p>
      ${entro || r ? '' : '<button class="link" data-do="editar">Editar mis respuestas o mi carta</button>'}`;
  },
  hola: () => `<h1 tabindex="-1">${nm(1)}, ${nm(0)} te dejó una sorpresa</h1><p>Son seis rondas para despedir el año. En cada una respondes y descubres lo que dijo ${nm(0)}. Al final te espera una carta, y ${nm(0)} recibe tus respuestas.</p>
    <button class="go" data-do="jugar">Empezar</button>`,
  abrir() {
    const q = RONDAS[S.r], o = 1 - S.p, ya = S.open[o], fuego = q.abre === 'fuego';
    const cola = !ya ? '' : fuego && !S.quemado
      ? `<button class="go hold" id="quemar"><span>Mantén oprimido para quemarlo</span></button>`
      : `<p class="say" role="status">${remate()}</p><button class="go" data-do="seguir">${S.r < N - 1 ? 'Siguiente' : S.t[o] ? 'Falta la carta' : 'Despedir el año'}</button>`;
    const react = ya && S.p && q.tipo === 'texto' && !(fuego && S.quemado) ? `<div class="react" role="group" aria-label="Reacciona a lo de ${nm(o)}">${REACCIONES.map(([c, t], i) => `<button data-react="${i}" aria-label="${t}" aria-pressed="${S.e[S.r] === i}">${c}</button>`).join('')}</div>` : '';
    return avance() + `<h1 tabindex="-1">${q.h}</h1>${descubrir()}${react}${cola}`;
  },
  sobre() {
    const o = 1 - S.p, cerrada = S.p === 1 && S.media && Date.now() < ANO_NUEVO;
    return cerrada
      ? `<h1 tabindex="-1">La carta se abre a medianoche</h1><div class="code" id="falta" role="timer">${reloj()}</div><p>${nm(o)} quiso que fuera lo primero que leas en 2027. Puedes cerrar y volver con el mismo link.</p>${marcador()}${resumen()}`
      : `<h1 tabindex="-1">Una última cosa</h1><p>${nm(o)} te escribió esto.</p><button class="note shut big" data-do="leer">Abrir la carta de ${nm(o)}</button>`;
  },
  final() {
    const o = 1 - S.p;
    return `<h1 tabindex="-1">Feliz 2027, ${nm(S.p)}</h1>` + (S.t[o] ? `<div class="letter"><p>${esc(S.t[o])}</p><b>${nm(o)}</b></div>` : '') + marcador()
      + (S.p ? `<p class="err ${S.sent ? 'good' : ''}" role="status">${S.sent ? `Tus respuestas ya le llegaron a ${nm(0)}.` : 'Tus respuestas no se han enviado.'}</p>${S.sent ? '' : '<button data-do="reintentar" style="margin-bottom:18px">Enviarlas otra vez</button>'}`
        + (S.sentM ? '<p class="err good">Tu mensaje también le llegó.</p>' : `<label>¿Le respondes algo?<textarea id="rep" rows="3" maxlength="600">${esc(S.t[1])}</textarea></label><button class="go" data-do="contestar">Enviar a ${nm(0)}</button><p class="err" id="bad" role="alert"></p>`) : '')
      + resumen() + `<p>Toca el cielo para lanzar fuegos artificiales.</p>`;
  }
};
function puntaje2(r) { const a = S.a; S.a = [regalo.a, r.a]; const n = puntaje(); S.a = a; return `Sacaron ${n} de ${PUNTOS} en aciertos.`; }

function revisar() {
  const b = $('#send'); if (!b) return;
  b.disabled = S.stage === 'nombres' ? !S.names.every(n => n.trim()) : S.stage === 'carta' ? !S.t[0].trim() : RONDAS[S.r].tipo === 'viaje' ? S.par.includes(-1) : !S.d.trim();
}
function pintar(foco = true) {
  card.innerHTML = V[S.stage]();
  revisar();
  const todo = ['final', 'sobre', 'panel'].includes(S.stage);
  const lista = S.stage === 'abrir' && S.open[1 - S.p] && (RONDAS[S.r].abre !== 'fuego' || S.quemado);
  const hechas = todo ? N : S.stage === 'abrir' ? S.r + (lista ? 1 : 0) : S.stage === 'jugar' && S.p ? S.r : 0;
  encender(RONDAS.slice(0, hechas).map(q => q.escena));
  if (foco) $('#card h1').focus({ preventScroll: true });
  if (S.stage === 'final') fuegos(() => S.stage === 'final');
}

/* ---------- acciones ---------- */
async function copiar(t, msg) {
  const ok = $('#ok');
  try { await navigator.clipboard.writeText(t); ok.textContent = msg; }
  catch (e) { ok.textContent = 'Copia este link: ' + t; }
}
const previo = () => {
  const x = S.p === 0 ? S.a[0][S.r] : undefined, t = RONDAS[S.r].tipo;
  return { ...limpio(), d: t === 'texto' && x ? x : '', par: t === 'viaje' && x ? [...x] : [-1, -1] };
};
// Avisa por dónde va quien recibe (1 = entró). Si falla no pasa nada.
const marcar = n => { if (!S.sent) escribir(codigo, 'p', n).catch(() => {}); };
async function enviar(redibujar = true) {
  if (S.sent || S.p !== 1) return;
  try { await escribir(codigo, 'r', empacar({ n: S.names, a: S.a[1], e: S.e })); S.sent = true; }
  catch (e) { if (e.message === '401') try { S.sent = !!(await leer(codigo)).r; } catch (e2) {} }
  guardar();
  if (redibujar && S.stage === 'final') { const r = $('#rep'); if (!r || document.activeElement !== r) pintar(false); }
}
function responder(valor) {
  S.a[S.p][S.r] = valor;
  if (S.p) { marcar(S.r + 2); ir({ ...limpio(), stage: 'abrir' }); }
  else if (S.r < N - 1) { S.r++; ir({ stage: 'jugar', ...previo() }); }
  else ir({ ...limpio(), stage: 'carta' });
}
const quemar = () => {
  $('.pair').classList.add('burn'); encender(RONDAS.slice(0, S.r + 1).map(q => q.escena)); brasas(); campana(196);
  const r = S.r; $('#quemar').disabled = true;
  setTimeout(() => S.stage === 'abrir' && S.r === r && ir({ quemado: 1 }), calma ? 200 : 1800);
};
const HAZ = {
  preparar() { try { localStorage.removeItem('ny27:sala:nueva'); } catch (e) {} location.hash = 'nueva'; },
  entrar() {
    const c = $('#sala').value.trim().toUpperCase(), yo = $('#soyyo').checked;
    if (!CODIGO.test(c)) { $('#bad').textContent = 'El código tiene 6 letras o números.'; return; }
    if (yo) put('mia:' + c, '1');
    const h = '#' + c + (yo ? '-mia' : '');
    if (location.hash === h) arrancar(); else location.hash = h;
  },
  empezar() { S.names = S.names.map(n => n.trim()); S.p = 0; S.r = 0; ir({ stage: 'jugar', ...previo() }); },
  atras() { S.qq.pop(); ir({}); },
  responder() { responder(RONDAS[S.r].tipo === 'viaje' ? [...S.par] : S.d.trim()); },
  async crear() {
    const b = $('#send'), bad = $('#bad'), rotulo = b.textContent, antes = codigo;
    b.disabled = true; b.textContent = 'Guardando…'; bad.textContent = '';
    const g = { i: nuevoCodigo(), n: S.names, a: S.a[0], t: S.t[0].trim(), m: S.media };
    try {
      if (!codigo) { const c = nuevoCodigo(); if ((await leer(c)).g) throw Error('repetido'); codigo = c; }
      await escribir(codigo, 'g', empacar(g));
      regalo = g; sala = { g: empacar(g) }; mia = true; put('mia:' + codigo, '1'); history.replaceState(null, '', '#' + codigo + '-mia');
      if (!antes) try { localStorage.removeItem('ny27:sala:nueva'); } catch (e) {}
      S.g = g.i; vigilar(); HAZ.panel(); campana();
    } catch (e) {
      codigo = antes; b.disabled = false; b.textContent = rotulo;
      bad.textContent = e.message === '401' ? (antes ? 'Ya respondieron en esta sala, así que no se puede cambiar.' : 'Firebase no dejó guardar. Revisa que publicaste las reglas de database.rules.json.') : 'No se pudo guardar. Revisa tu conexión e inténtalo otra vez; tu texto sigue aquí.';
    }
  },
  panel: () => ir({ ...limpio(), stage: 'panel', p: 0, a: [regalo.a, []], t: [regalo.t, ''], media: regalo.m, names: [...regalo.n], e: Array(N).fill(-1) }),
  editar: () => ir({ stage: 'nombres', p: 0 }),
  compartir: () => copiar(link(), 'Link copiado.'),
  ver() { const o = desempacar(sala.r); ir({ ...limpio(), p: 0, a: [regalo.a, o.a], e: o.e, t: [regalo.t, String(sala.m || '').slice(0, 600)], r: 0, stage: 'abrir' }); },
  jugar() { marcar(1); campana(); ir({ ...limpio(), stage: 'jugar', p: 1, r: 0 }); },
  seguir() {
    if (S.r < N - 1) { ir({ ...limpio(), r: S.r + 1, stage: S.p ? 'jugar' : 'abrir' }); return; }
    ir({ stage: S.t[1 - S.p] ? 'sobre' : 'final' }); enviar();
  },
  leer() { ir({ stage: 'final' }); rafaga(); campana(659); },
  reintentar: () => enviar(),
  async contestar() {
    const t = $('#rep').value.trim(), b = $('[data-do=contestar]');
    if (!t) { $('#bad').textContent = 'Escribe algo primero.'; return; }
    b.disabled = true;
    try { await enviar(false); await escribir(codigo, 'm', t); ir({ sentM: true }); }
    catch (e) { b.disabled = false; $('#bad').textContent = 'No se envió. Inténtalo otra vez.'; }
  }
};

card.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (b.id === 'quemar') { if (e.detail === 0) quemar(); } // teclado o lector de pantalla
  else if (d.do) HAZ[d.do]();
  else if ('idea' in d) { S.d = $('#ans').value = b.textContent; guardar(); revisar(); }
  else if (d.par) {
    const [w, i] = d.par.split(',').map(Number); S.par[w] = i; guardar();
    b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); revisar();
  }
  else if (d.quien) { S.qq.push(+d.quien); if (S.qq.length >= QUIEN.length) responder(S.qq.slice(0, QUIEN.length)); else ir({}); }
  else if (d.media) { S.media = d.media === '1'; guardar(); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  else if (d.react) { const i = +d.react; S.e[S.r] = S.e[S.r] === i ? -1 : i; guardar(); b.parentNode.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', j === S.e[S.r])); }
  else if ('abrir' in d) { S.open[1 - S.p] = 1; guardar(); pintar(); campana(587); if (RONDAS[S.r].abre !== 'fuego') chispa(.5, .45); }
  else if (d.uva) {
    if (S.uvas.includes(+d.uva)) return;
    S.uvas.push(+d.uva); b.disabled = true; $('#van').textContent = S.uvas.length; campana(392 + S.uvas.length * 24); guardar();
    if (S.uvas.length === 12) { const r = S.r; setTimeout(() => { if (S.stage === 'abrir' && S.r === r) { S.open[1 - S.p] = 1; guardar(); pintar(); rafaga(); } }, 450); }
    else card.querySelector('[data-uva]:not(:disabled)').focus({ preventScroll: true });
  }
});
card.addEventListener('input', e => {
  const i = e.target.id, v = e.target.value;
  if (i === 'ans') S.d = v; else if (i === 'n0') S.names[0] = v; else if (i === 'n1') S.names[1] = v; else if (i === 'let') S.t[0] = v; else if (i === 'rep') S.t[1] = v; else return;
  guardar(); revisar();
});
// Quemar: mantener oprimido 1,3 s; si sueltas antes, se apaga.
let mecha = 0, soplo = 0;
const apagar = () => { clearTimeout(mecha); clearInterval(soplo); mecha = 0; $('#quemar')?.classList.remove('on'); };
card.addEventListener('pointerdown', e => {
  const b = e.target.closest('#quemar'); if (!b || b.disabled || mecha) return;
  b.classList.add('on'); soplo = setInterval(brasas, 120, 8);
  mecha = setTimeout(() => { apagar(); quemar(); }, 1300);
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, apagar);
card.addEventListener('contextmenu', e => { if (e.target.closest('#quemar')) e.preventDefault(); });

/* ---------- sala en vivo ---------- */
function salir() { soltar?.(); soltar = null; codigo = ''; mia = false; regalo = null; sala = {}; }
function vigilar() {
  soltar?.();
  const c = codigo;
  soltar = escuchar(c, async () => {
    try {
      const x = await leer(c); if (c !== codigo) return;
      const antes = sala; sala = x;
      if (S.stage === 'panel' && (x.r !== antes.r || x.p !== antes.p)) { pintar(false); if (x.r && !antes.r) { rafaga(); campana(659); } }
      else if (S.stage === 'final' && !S.p && x.m && !S.t[1]) { S.t[1] = String(x.m).slice(0, 600); guardar(); pintar(false); rafaga(); }
    } catch (e) {}
  });
}
async function arrancar() {
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)).toUpperCase(); } catch (e) {}
  const [c, quien] = h.split('-');
  salir(); aviso = '';
  const mostrar = () => { pintar(false); scrollTo(0, 0); };
  if (conectado && h === 'NUEVA') { S = Object.assign(nuevo(), { stage: 'nombres' }, recordar()); mostrar(); return; }
  if (!conectado || !CODIGO.test(c)) { S = nuevo(); mostrar(); return; }
  // Si alguien recibe por error el link de quien la creó, entra como invitado.
  const soy = quien === 'MIA' && get('mia:' + c) === '1';
  if (quien && !soy) history.replaceState(null, '', '#' + c);
  S.stage = 'carga'; mostrar();
  try {
    const x = await leer(c), g = desempacar(x.g);
    if (!g) aviso = `No encontramos la sala ${c}. Revisa el código.`;
    else {
      codigo = c; mia = soy; sala = x; regalo = g; S = nuevo();
      const o = recordar();
      // Quien la creó vuelve siempre a su avance, salvo que estuviera editando.
      if (o && o.g === g.i && (!mia || (!x.r && ['nombres', 'jugar', 'carta'].includes(o.stage)))) Object.assign(S, o);
      guardar(); mostrar(); vigilar();
      if (['sobre', 'final'].includes(S.stage)) enviar();
      return;
    }
  } catch (e) { aviso = 'No pudimos abrir la sala. Revisa tu conexión.'; }
  S = nuevo(); mostrar();
}

let eraAntes = Date.now() < ANO_NUEVO;
function segundero() {
  const ms = ANO_NUEVO - Date.now(), m = Math.ceil(ms / 6e4), h = m / 60 | 0;
  $('#clock').textContent = ms <= 0 ? 'Ya es 2027' : ms < 6e5 ? `${reloj().slice(3)} para 2027` : h >= 48 ? `Faltan ${h / 24 | 0} días para 2027` : `Faltan ${h ? h + ' h ' : ''}${m % 60} min para 2027`;
  const f = $('#falta'); if (f) f.textContent = reloj();
  if (eraAntes && ms <= 0) { eraAntes = false; rafaga(); campana(); if (S.stage === 'sobre') pintar(); }
}
segundero(); setInterval(segundero, 1000);
addEventListener('hashchange', arrancar);
arrancar();
