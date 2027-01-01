// Salas en Firebase por su API REST, sin librerías.
// rooms/CÓDIGO/ g: sorpresa · p: avance de quien recibe · r: sus respuestas · m: su mensaje
import { DB } from './config.js?v=2';
import { RONDAS, REACCIONES } from './rondas.js?v=2';

export const conectado = /^https?:\/\//.test(DB);
export const CODIGO = /^[A-Z2-9]{6}$/;
const url = p => DB.replace(/\/+$/, '') + '/rooms/' + p + '.json';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const nuevoCodigo = () => Array.from(crypto.getRandomValues(new Uint32Array(6)), n => ABC[n % ABC.length]).join('');

export async function leer(codigo) {
  const r = await fetch(url(codigo), { cache: 'no-store' });
  if (!r.ok) throw Error(r.status);
  return await r.json() || {};
}
export async function escribir(codigo, campo, valor) {
  const r = await fetch(url(codigo + '/' + campo), { method: 'PUT', body: JSON.stringify(valor) });
  if (!r.ok) throw Error(r.status);
}
export function escuchar(codigo, avisar) {
  const es = new EventSource(url(codigo));
  es.addEventListener('put', avisar);
  es.addEventListener('patch', avisar);
  return () => es.close();
}

// Codificado para que no se lea a simple vista en la consola. No es cifrado.
const mezcla = b => b.map((x, i) => x ^ (37 + i * 11 & 255));
export const empacar = o => 'NY27' + btoa(String.fromCharCode(...mezcla(new TextEncoder().encode(JSON.stringify(o)))))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') + '.';

const indice = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
const VALIDA = {
  texto: x => typeof x === 'string',
  elige: (x, q) => Array.isArray(x) && x.length === 2 && x.every(v => indice(v, q.opciones.length)),
  quemar: x => x === 1 // solo la marca: el texto nunca sale del equipo de quien lo escribe
};
// Lo que llega de la base no es de fiar: se valida y se recorta. Devuelve null si no sirve.
export function desempacar(t) {
  const m = /^NY27([\w-]+)\.$/.exec(t || '');
  if (!m) return null;
  try {
    const bytes = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const o = JSON.parse(new TextDecoder().decode(mezcla(bytes)));
    const nombres = Array.isArray(o.n) && o.n.length === 2 && o.n.every(x => typeof x === 'string');
    if (!nombres || !Array.isArray(o.a) || o.a.length !== RONDAS.length || !o.a.every((x, i) => VALIDA[RONDAS[i].tipo](x, RONDAS[i]))) return null;
    return {
      i: String(o.i || ''), n: o.n.map(x => x.slice(0, 24)), t: String(o.t || '').slice(0, 1500), m: !!o.m,
      a: o.a.map(x => typeof x === 'string' ? x.slice(0, 280) : x),
      e: RONDAS.map((_, i) => indice(o.e?.[i], REACCIONES.length) ? o.e[i] : -1)
    };
  } catch (e) { return null; }
}
