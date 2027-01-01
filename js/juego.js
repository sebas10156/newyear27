// Ritual de fin de año: soltar (se quema), pedir (un farol) y recibir (una carta).
// La URL decide qué se ve:
//   (sin nada)     poner un código o crear una sala
//   #nueva         creando una sala
//   #CODIGO        quien recibe: vive el ritual
//   #CODIGO-mia    quien la creó: avance, deseo de la otra persona y edición
import { conectado, CODIGO, nuevoCodigo, leer, escribir, escuchar, empacar, desempacar } from './sala.js?v=6';
import { encender, mirar, chispa, rafaga, brasas, fuegos, festejo, campana, calma } from './escena.js?v=6';

const $ = s => document.querySelector(s), card = $('#card');
const ANO_NUEVO = new Date(2027, 0, 1).getTime();
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const get = k => { try { return localStorage.getItem('ny27:' + k); } catch (e) { return null; } };
const put = (k, v) => { try { localStorage.setItem('ny27:' + k, v); } catch (e) {} };

// S.n nombres y S.d deseos: 0 es el anfitrión, 1 quien recibe. S.t es la carta.
let regalo = null, sala = {}, codigo = '', mia = false, soltar = null, aviso = '';
const nuevo = () => ({
  v: 4, g: regalo ? regalo.i : '', stage: mia ? 'panel' : regalo ? 'hola' : 'inicio', sent: false,
  n: regalo ? [...regalo.n] : ['', ''], d: [regalo ? regalo.d : '', ''], t: regalo ? regalo.t : ''
});
let S = nuevo();
const clave = () => 'sala:' + (codigo ? codigo + (mia ? '-mia' : '') : 'nueva');
const guardar = () => put(clave(), JSON.stringify(S));
const recordar = () => { let o = null; try { o = JSON.parse(get(clave())); } catch (e) {} return o && o.v === 4 && V[o.stage] ? o : null; };
const ir = stage => { S.stage = stage; guardar(); pintar(); scrollTo(0, 0); };
const nm = p => esc(S.n[p]);
const link = () => location.href.split(/[?#]/)[0] + '#' + codigo;
// Sigue solo si nadie cambió de pantalla mientras tanto.
const luego = (ms, f) => { const s = S.stage, c = codigo; setTimeout(() => { if (S.stage === s && codigo === c) f(); }, ms); };
const farol = (p, extra = '') => `<div class="farol ${extra}"><p>${esc(S.d[p])}</p><small>${nm(p)}</small></div>`;

/* ---------- pantallas ---------- */
const V = {
  carga: () => `<h1 tabindex="-1">Abriendo la sala…</h1>`,
  inicio: () => `<h1 tabindex="-1">Nuestra última noche del año</h1><p>Un ritual para dos: soltar lo viejo, pedir un deseo y abrir una carta.</p>
    ${conectado ? '' : '<p class="err">Falta conectar Firebase: pega la URL de tu base en js/config.js.</p>'}
    <button class="go" data-do="preparar" ${conectado ? '' : 'disabled'}>Crear una sala</button>
    <label class="sep">¿Te pasaron un código?<input id="sala" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
    <label class="check"><input id="soyyo" type="checkbox">Yo creé esta sala</label>
    <button data-do="entrar" ${conectado ? '' : 'disabled'}>Entrar</button><p class="err" id="bad" role="alert">${esc(aviso)}</p>`,

  // Anfitrión
  nombres: () => `<h1 tabindex="-1">Prepara el ritual</h1><p>Vas a dejar un deseo y una carta. Lo demás pasa cuando abran tu link.</p>
    <label>Tu nombre<input data-k="n0" maxlength="24" autocomplete="off" value="${nm(0)}"></label>
    <label>¿Para quién es?<input data-k="n1" maxlength="24" autocomplete="off" value="${nm(1)}"></label>
    <button class="go" id="send" data-do="ir:miDeseo">Seguir</button>`,
  miDeseo: () => `<h1 tabindex="-1">¿Qué le pides al 2027?</h1><p>Tu farol sube primero y espera arriba el de ${nm(1)}.</p>
    <textarea data-k="d0" rows="3" maxlength="90" aria-label="Tu deseo">${esc(S.d[0])}</textarea>
    <button class="go" id="send" data-do="ir:miCarta">Encender mi farol</button>`,
  miCarta: () => `<h1 tabindex="-1">Tu carta para ${nm(1)}</h1><p>Le llega al final, caída del cielo.</p>
    <textarea data-k="t" rows="8" maxlength="1500" aria-label="Tu carta">${esc(S.t)}</textarea>
    <button class="go" id="send" data-do="crear">${codigo ? 'Guardar los cambios' : 'Crear la sala'}</button><p class="err" id="bad" role="alert"></p>`,
  panel() {
    const r = desempacar(sala.r), p = sala.p | 0;
    if (r) S.d[1] = r.d;
    return `<h1 tabindex="-1">${r ? `El deseo de ${nm(1)} ya subió` : p ? `${nm(1)} ya entró` : `La sala de ${nm(1)} está lista`}</h1>`
      + (r ? `<div class="par">${farol(0)}${farol(1)}</div>`
        : p ? `<p>${p > 1 ? 'Ya quemó lo que quería dejar atrás. Falta su farol.' : 'Está despidiendo el año viejo.'} Su deseo aparece aquí solo. La sala ya no se puede editar.</p>`
        : `<p>Mándale el link. Aquí vas a ver cuando entre.</p>`)
      + `<div class="code" aria-label="Código de la sala">${codigo}</div><div class="two"><button data-do="compartir">Copiar link</button><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${S.n[1]}, te dejé algo para despedir el año 💛 ${link()}`)}">WhatsApp</a></div><p class="err good" id="ok" role="status"></p>
      ${p || r ? '' : '<button class="link" data-do="ir:nombres">Editar mi deseo o mi carta</button>'}`;
  },

  // Quien recibe
  hola: () => `<h1 tabindex="-1">${nm(1)}, despidamos el año juntos</h1><p>Te dejé una notica con mucho amor 🫶🏼</p>
    <button class="go" data-do="comenzar">Empezar</button>`,
  soltar: () => `<h1 tabindex="-1">¿Qué quieres dejar atrás?</h1><p>Nadie más lo va a leer. Ni ${nm(0)}.</p>
    <textarea id="viejo" rows="3" maxlength="200" autocomplete="off" aria-label="Lo que quieres dejar atrás"></textarea>
    <button class="go" id="send" data-do="entregar">Dárselo al año viejo</button>`,
  quemar: () => `<h1 tabindex="-1">Ahora déjalo ir</h1><p>El año viejo ya lo tiene en el bolsillo.</p>
    <button class="go hold" id="quemar"><span>Mantén oprimido para quemarlo</span></button>`,
  deseo: () => `<h1 tabindex="-1">¿Qué le pides al 2027?</h1><p>Escríbelo en tu farol. ${nm(0)} también lo va a ver.</p>
    <textarea data-k="d1" rows="3" maxlength="90" aria-label="Tu deseo">${esc(S.d[1])}</textarea>
    <button class="go" id="send" data-do="ir:farol">Encender mi farol</button>`,
  farol: () => `<h1 tabindex="-1">Suéltalo al cielo</h1><p id="pista">Deslízalo hacia arriba.</p>
    <button class="farol vivo" id="farol" aria-label="Soltar el farol"><p>${esc(S.d[1])}</p></button><i class="flecha" aria-hidden="true"></i>`,
  encuentro: () => `<h1 tabindex="-1">No subió solo</h1><p>El deseo de ${nm(0)} lo estaba esperando.</p>
    <div class="par junta">${farol(0)}${farol(1)}</div><button class="go tarde" data-do="ir:sobre">Seguir</button>`,
  sobre: () => `<h1 tabindex="-1">Mira, algo cayó del cielo</h1><div class="cae"><i class="estrella"></i><button class="sobre" data-do="abrir"><span>Para ${nm(1)}</span></button></div><p class="tarde">Tócalo para abrirlo.</p>`,
  carta: () => `<div class="carta"><h1 tabindex="-1">Para ti</h1><p>${esc(S.t)}</p><b>${nm(0)}</b></div><button class="go" data-do="celebrar">Recibir el 2027</button>`,
  final: () => `<h1 tabindex="-1">¡Feliz año nuevo, ${nm(1)}!</h1>
    ${S.sent ? '' : `<p class="err" role="status">Tu deseo no le ha llegado a ${nm(0)}.</p><button data-do="reintentar">Enviarlo otra vez</button>`}
    <div class="par">${farol(0)}${farol(1)}</div><div class="carta"><p>${esc(S.t)}</p><b>${nm(0)}</b></div>
    <button data-do="celebrar">Celebrar otra vez</button><button class="link" data-do="ir:hola">Repetir el ritual</button>`
};
const ORDEN = ['hola', 'soltar', 'quemar', 'deseo', 'farol', 'encuentro', 'sobre', 'carta', 'final'];

function revisar() {
  const b = $('#send'); if (b) b.disabled = [...card.querySelectorAll('input,textarea')].some(x => !x.value.trim());
  const t = card.querySelector('textarea'), c = $('.letras');
  if (t) { c.textContent = `${t.value.length} de ${t.maxLength}`; c.classList.toggle('lleno', t.value.length >= t.maxLength); if (t.value.length >= t.maxLength) c.textContent += ', hasta aquí llega'; }
}
function pintar(foco = true) {
  card.innerHTML = V[S.stage]();
  document.body.dataset.stage = S.stage;
  card.querySelector('textarea')?.insertAdjacentHTML('afterend', '<small class="letras"></small>');
  revisar();
  const i = ORDEN.indexOf(S.stage);
  encender([i >= 3 && 'ceniza', (i >= 5 || (S.stage === 'panel' && sala.r)) && 'corazones', (i >= 5 || (S.stage === 'panel' && sala.r)) && 'complices'].filter(Boolean));
  mirar(['soltar', 'quemar'].includes(S.stage) ? 'fuego' : 'pareja');
  if (foco) $('#card h1').focus({ preventScroll: true });
  if (S.stage === 'final') fuegos(() => S.stage === 'final');
  if (S.stage === 'encuentro') luego(calma ? 0 : 2600, () => { campana(659); campana(988); chispa(.5, .35); });
  if (S.stage === 'sobre') luego(calma ? 0 : 1900, () => { campana(784); chispa(.5, .42); });
}

/* ---------- acciones ---------- */
async function copiar(t, msg) {
  const ok = $('#ok');
  try { await navigator.clipboard.writeText(t); ok.textContent = msg; }
  catch (e) { ok.textContent = 'Copia este link: ' + t; }
}
// Avisa por dónde va quien recibe (1 entró, 2 quemó). Si falla no pasa nada.
const marcar = n => { if (!S.sent && !sala.r) escribir(codigo, 'p', n).catch(() => {}); };
async function enviar() {
  if (S.sent || mia || !S.d[1].trim()) return;
  const c = codigo, s = S;
  try { await escribir(c, 'r', empacar({ v: 4, n: s.n, d: s.d[1].trim() })); s.sent = true; }
  catch (e) { if (e.message === '401') try { s.sent = !!(await leer(c)).r; } catch (e2) {} }
  if (c !== codigo || s !== S) return;
  guardar(); if (S.stage === 'final') pintar(false);
}
const HAZ = {
  preparar() { try { localStorage.removeItem('ny27:sala:nueva'); } catch (e) {} location.hash = 'nueva'; },
  entrar() {
    const c = $('#sala').value.trim().toUpperCase(), yo = $('#soyyo').checked;
    if (!CODIGO.test(c)) { $('#bad').textContent = 'El código tiene 6 letras o números.'; return; }
    if (yo) put('mia:' + c, '1');
    const h = '#' + c + (yo ? '-mia' : '');
    if (location.hash === h) arrancar(); else location.hash = h;
  },
  async crear() {
    const b = $('#send'), bad = $('#bad'), rotulo = b.textContent, antes = codigo;
    b.disabled = true; b.textContent = 'Guardando…'; bad.textContent = '';
    S.n = S.n.map(x => x.trim());
    const g = { v: 4, i: nuevoCodigo(), n: S.n, d: S.d[0].trim(), t: S.t.trim() };
    try {
      if (!codigo) { const c = nuevoCodigo(); if ((await leer(c)).g) throw Error('repetido'); codigo = c; }
      await escribir(codigo, 'g', empacar(g));
      regalo = g; sala = { g: empacar(g) }; mia = true; put('mia:' + codigo, '1'); history.replaceState(null, '', '#' + codigo + '-mia');
      if (!antes) try { localStorage.removeItem('ny27:sala:nueva'); } catch (e) {}
      S = nuevo(); vigilar(); ir('panel'); campana();
    } catch (e) {
      codigo = antes; b.disabled = false; b.textContent = rotulo;
      bad.textContent = e.message === '401' ? (antes ? 'Ya entraron a esta sala, así que no se puede cambiar.' : 'Firebase no dejó guardar. Revisa que publicaste las reglas de database.rules.json.') : 'No se pudo guardar. Revisa tu conexión e inténtalo otra vez; tu texto sigue aquí.';
    }
  },
  compartir: () => copiar(link(), 'Link copiado.'),
  comenzar() { marcar(1); campana(); ir('soltar'); },
  // El papel vuela al bolsillo del muñeco. Lo escrito no se guarda en ninguna parte.
  entregar() {
    const t = $('#viejo'), a = t.getBoundingClientRect(), b = $('#doll').getBoundingClientRect(), x = document.createElement('div');
    x.className = 'papelito'; x.textContent = t.value;
    Object.assign(x.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
    t.value = ''; t.blur(); document.body.append(x); card.classList.add('ido');
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height * .6 - a.top - a.height / 2;
    const ms = calma ? 0 : 1700;
    x.animate([{ transform: 'none' }, { transform: 'scale(.5,.6) rotate(-4deg)', offset: .35 }, { transform: 'translateY(-20px) scale(.24,.3) rotate(6deg)', offset: .55 }, { transform: `translate(${dx}px,${dy}px) scale(.06,.1) rotate(20deg)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    luego(ms, () => campana(330)); setTimeout(() => x.remove(), ms); luego(ms + 50, () => { card.classList.remove('ido'); ir('quemar'); });
  },
  abrir() { campana(659); ir('carta'); },
  celebrar() { ir('final'); enviar(); festejo(S.n[1]); },
  reintentar: () => enviar()
};
function quemar() {
  if ($('#quemar').disabled) return;
  $('#quemar').remove(); $('#card p').textContent = 'Lo que pesaba se vuelve ceniza.'; $('#card h1').textContent = 'Adiós, 2026';
  encender(['fuego']); campana(196); brasas(); marcar(2);
  const b = calma ? 0 : setInterval(brasas, 180, 24);
  setTimeout(() => clearInterval(b), 3800);
  luego(calma ? 1500 : 5200, () => ir('deseo'));
}
// Suelta el farol: sube hasta perderse y el deseo queda enviado.
let suelto = false;
function volar(y = 0) {
  const f = $('#farol'); if (!f || suelto) return;
  suelto = true; f.classList.remove('vivo'); f.style.pointerEvents = 'none'; $('.flecha').remove();
  $('#card h1').style.visibility = $('#pista').style.visibility = 'hidden';
  enviar(); [392, 523, 659].forEach((t, i) => setTimeout(campana, i * 350, t));
  // Se encoge hasta verse como una estrella más.
  const r = f.getBoundingClientRect(), sube = innerHeight * .2 - r.top - r.height / 2, ms = calma ? 300 : 4600;
  f.animate([{ transform: `translateY(${y}px)` }, { transform: `translate(30px,${y + sube * .45}px) scale(.55) rotate(4deg)`, offset: .45 }, { transform: `translate(-18px,${y + sube * .8}px) scale(.22) rotate(-3deg)`, offset: .78 }, { transform: `translate(0,${y + sube}px) scale(.05)` }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  setTimeout(() => { suelto = false; }, ms); luego(ms, () => ir('encuentro'));
}

card.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'quemar') { if (e.detail === 0) quemar(); } // teclado o lector de pantalla
  else if (b.id === 'farol') { if (e.detail === 0) volar(); else if (!movido) { b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); } }
  else if (b.dataset.do?.startsWith('ir:')) ir(b.dataset.do.slice(3));
  else if (b.dataset.do) HAZ[b.dataset.do]();
});
card.addEventListener('input', e => {
  const k = e.target.dataset.k, v = e.target.value;
  if (k === 't') S.t = v; else if (k) S[k[0]][+k[1]] = v;
  if (k) guardar();
  revisar();
});
// Quemar: mantener oprimido 1,4 s; si sueltas antes, se apaga.
let mecha = 0, soplo = 0;
const apagar = () => { clearTimeout(mecha); clearInterval(soplo); mecha = 0; $('#quemar')?.classList.remove('on'); };
// Farol: se arrastra con el dedo; suficiente impulso hacia arriba lo suelta.
let y0 = null, dy = 0, movido = false;
card.addEventListener('pointerdown', e => {
  const b = e.target.closest('#quemar'), f = e.target.closest('#farol');
  if (b && !mecha) { b.classList.add('on'); soplo = setInterval(brasas, 120, 8); mecha = setTimeout(() => { apagar(); quemar(); }, 1400); }
  if (f && !suelto) { y0 = e.clientY; dy = 0; movido = false; f.classList.add('asido'); }
});
addEventListener('pointermove', e => {
  if (y0 === null) return;
  dy = Math.min(24, e.clientY - y0); if (Math.abs(dy) > 8) movido = true;
  $('#farol').style.transform = `translateY(${dy}px)`;
});
function dejar() {
  apagar();
  if (y0 === null) return;
  const f = $('#farol'); y0 = null; if (!f) return;
  f.classList.remove('asido'); f.style.transform = '';
  if (dy < -60) volar(dy);
}
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, dejar);
card.addEventListener('contextmenu', e => { if (e.target.closest('#quemar,#farol')) e.preventDefault(); });

/* ---------- sala en vivo ---------- */
function salir() { soltar?.(); soltar = null; codigo = ''; mia = false; regalo = null; sala = {}; }
function vigilar() {
  soltar?.(); soltar = null;
  if (!mia) return;
  const c = codigo;
  soltar = escuchar(c, async () => {
    try {
      const x = await leer(c); if (c !== codigo) return;
      const antes = sala; sala = x;
      if (S.stage === 'panel' && (x.r !== antes.r || x.p !== antes.p)) { pintar(false); if (x.r && !antes.r) { rafaga(); campana(659); } }
    } catch (e) {}
  });
}
async function arrancar() {
  let h = ''; try { h = decodeURIComponent(location.hash.slice(1)).toUpperCase(); } catch (e) {}
  const [c, quien] = h.split('-');
  salir(); aviso = ''; y0 = null;
  const mostrar = () => { pintar(false); scrollTo(0, 0); };
  if (conectado && h === 'NUEVA') { S = Object.assign(nuevo(), { stage: 'nombres' }, recordar()); mostrar(); return; }
  if (!conectado || !CODIGO.test(c)) { S = nuevo(); mostrar(); return; }
  // Si alguien recibe por error el link de quien la creó, entra como invitado.
  const soy = quien === 'MIA' && get('mia:' + c) === '1';
  if (quien && !soy) history.replaceState(null, '', '#' + c);
  S.stage = 'carga'; mostrar();
  try {
    const x = await leer(c), g = desempacar(x.g);
    if (!g) aviso = x.g ? `La sala ${c} es de una versión anterior. Hay que crear una nueva.` : `No encontramos la sala ${c}. Revisa el código.`;
    else {
      codigo = c; mia = soy; sala = x; regalo = g; S = nuevo();
      const o = recordar();
      // Quien la creó vuelve siempre a su panel, salvo que estuviera editando.
      if (o && o.g === g.i && (!mia || (!x.p && !x.r && ['nombres', 'miDeseo', 'miCarta'].includes(o.stage)))) Object.assign(S, o);
      guardar(); mostrar(); vigilar();
      if (ORDEN.indexOf(S.stage) > 4) enviar();
      return;
    }
  } catch (e) { aviso = 'No pudimos abrir la sala. Revisa tu conexión.'; }
  S = nuevo(); mostrar();
}

let eraAntes = Date.now() < ANO_NUEVO;
function segundero() {
  const ms = ANO_NUEVO - Date.now(), s = Math.max(0, Math.ceil(ms / 1000)), m = Math.ceil(ms / 6e4), h = m / 60 | 0, dos = x => String(x).padStart(2, '0');
  $('#clock').textContent = ms <= 0 ? 'Ya es 2027' : ms < 6e5 ? `${dos(s / 60 | 0)}:${dos(s % 60)} para 2027` : h >= 48 ? `Faltan ${h / 24 | 0} días para 2027` : `Faltan ${h ? h + ' h ' : ''}${m % 60} min para 2027`;
  if (eraAntes && ms <= 0) { eraAntes = false; rafaga(); campana(); }
}
segundero(); setInterval(segundero, 1000);
addEventListener('hashchange', arrancar);
arrancar();
