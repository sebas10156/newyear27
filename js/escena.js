// El cielo: luces, pueblo, nieve, chispas, fuegos artificiales y campanadas.
const $ = s => document.querySelector(s);
export const calma = matchMedia('(prefers-reduced-motion:reduce)').matches;
const COL = ['#ffc83d', '#fff4f3', '#ff7a6b', '#7fd1c0'];

$('#stars').innerHTML = Array.from({ length: 46 }, (_, i) => `<circle class="${i % 3 ? '' : 'b'}" cx="${i * 137 % 1000}" cy="${i * i * 29 % 330 + 8}" r="${1.4 + i % 3 * .8}"/>`).join('');
$('#bulbs').innerHTML = [[285, 330], [258, 366], [312, 372], [240, 412], [288, 414], [334, 404], [215, 470], [355, 472], [208, 508], [252, 520], [300, 523], [350, 510], [172, 578], [228, 569], [290, 564], [345, 562], [400, 566]]
  .map((c, i) => `<circle class="b" cx="${c[0]}" cy="${c[1]}" r="8" fill="${COL[i % 4]}"/>`).join('');
$('#town').innerHTML = [[20, 70, 60], [96, 58, 84], [420, 62, 58], [486, 54, 82], [545, 70, 62], [620, 58, 90], [684, 74, 64], [830, 60, 80], [896, 80, 62]].map(([x, w, h], i) => {
  const y = 566 - h;
  return `<path fill="${['#f4a7a5', '#fff4f3', '#f2795a'][i % 3]}" d="M${x} ${y}h${w}v${h}h-${w}z"/><path fill="#5a1029" d="M${x - 7} ${y + 2}L${x + w / 2} ${y - 26}L${x + w + 7} ${y + 2}z"/><path fill="#ffc83d" d="M${x + 10} ${y + 14}h15v19h-15zM${x + w - 25} ${y + 14}h15v19h-15z"/>`;
}).join('');

// Enciende las figuras ganadas hasta ahora.
export function encender(lista) {
  document.querySelectorAll('.k').forEach(e => e.classList.toggle('on', lista.includes(e.dataset.k)));
  $('#doll').classList.toggle('off', lista.includes('fuego'));
}

const sky = $('#sky'), cv = $('#fx'), cx = cv.getContext('2d');
let W = 1, H = 1, P = [];
function medir() {
  const k = Math.min(devicePixelRatio || 1, 2);
  W = sky.clientWidth; H = sky.clientHeight;
  cv.width = W * k; cv.height = H * k; cx.setTransform(k, 0, 0, k, 0, 0);
}
new ResizeObserver(medir).observe(sky); medir();
const nieve = Array.from({ length: 42 }, () => ({ x: Math.random(), y: Math.random(), s: 1 + Math.random() * 2, v: .0004 + Math.random() * .0007 }));

export function chispa(x = .5, y = .4) {
  if (calma) return;
  const c = COL[Math.random() * 4 | 0];
  for (let i = 0; i < 56; i++) {
    const a = i / 56 * Math.PI * 2, v = (i % 2 ? 2.9 : 1.7) * (.85 + Math.random() * .3);
    P.push({ x: x * W, y: y * H, dx: Math.cos(a) * v, dy: Math.sin(a) * v, l: 1, f: .014, g: .028, c: i % 5 ? c : '#fff4f3', s: 2.3 });
  }
  if (P.length > 900) P.splice(0, P.length - 900);
}
export function rafaga() { for (let i = 0; i < 4; i++) setTimeout(chispa, i * 220, .15 + i * .23, .2 + i % 2 * .18); }
export function brasas(n = 120) {
  if (calma) return;
  const r = $('#fire').getBoundingClientRect(), o = sky.getBoundingClientRect();
  for (let i = 0; i < n; i++) P.push({
    x: r.left - o.left + r.width * (.25 + Math.random() * .5), y: r.top - o.top + r.height * (.4 + Math.random() * .5),
    dx: (Math.random() - .5) * 1.3, dy: -.6 - Math.random() * 2.4, l: 1 + Math.random(), f: .012, g: -.004, c: i % 3 ? '#ffc83d' : '#ff7a4a', s: 1.4 + Math.random() * 2
  });
}
let fiesta = 0;
export function fuegos(seguir) {
  if (fiesta || calma) return;
  let n = 0;
  fiesta = setInterval(() => {
    if (!seguir()) { clearInterval(fiesta); fiesta = 0; return; }
    if (!document.hidden && (n++ < 14 || n % 4 === 0)) chispa(.12 + Math.random() * .76, .12 + Math.random() * .34);
  }, 650);
}
sky.addEventListener('click', e => {
  if (e.target.closest('button')) return;
  const o = sky.getBoundingClientRect();
  chispa((e.clientX - o.left) / W, (e.clientY - o.top) / H);
});
function cuadro() {
  cx.clearRect(0, 0, W, H); cx.fillStyle = '#fff4f3'; cx.globalAlpha = .75;
  for (const f of nieve) {
    f.y += f.v; f.x += Math.sin(f.y * 9 + f.s) * .0003; if (f.y > 1.02) f.y = -.02;
    cx.beginPath(); cx.arc(f.x * W, f.y * H, f.s, 0, 7); cx.fill();
  }
  P = P.filter(p => p.l > 0);
  for (const p of P) {
    p.x += p.dx; p.y += p.dy; p.dx *= .985; p.dy = p.dy * .985 + p.g; p.l -= p.f;
    cx.globalAlpha = Math.max(0, Math.min(1, p.l)); cx.fillStyle = p.c;
    cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill();
  }
  cx.globalAlpha = 1; requestAnimationFrame(cuadro);
}
if (!calma) cuadro();

// Sonido: una campanada sintetizada, sin archivos.
let ac = null, mudo = false;
try { mudo = localStorage.getItem('ny27:mudo') === '1'; } catch (e) {}
const boton = $('#mute');
const rotulo = () => { boton.textContent = mudo ? 'Poner sonido' : 'Quitar sonido'; };
boton.addEventListener('click', () => { mudo = !mudo; rotulo(); try { localStorage.setItem('ny27:mudo', mudo ? '1' : '0'); } catch (e) {} if (!mudo) campana(); });
rotulo();
export function campana(tono = 523) {
  if (mudo) return;
  try {
    ac ??= new AudioContext(); ac.resume();
    [1, 2.01, 2.98].forEach((k, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.frequency.value = tono * k;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12 / (i + 1), t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + 1.3 / (i + 1));
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1.4);
    });
  } catch (e) {}
}
