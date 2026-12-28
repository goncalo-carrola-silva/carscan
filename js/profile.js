// Perfil: nome e avatar. Fica no telemóvel e vai na cópia de segurança.
import { conf } from './db.js';

const S = ['#f2c9a1', '#c98d5e', '#8a5534', '#e0ab7c'];
const body = (c) => `<path d="M12 100c2-20 16-28 38-28s36 8 38 28z" fill="${c}"/>`;
const head = (s) => `<path d="M41 58h18v17q-9 8-18 0z" fill="${s}"/><path d="M41 63q9 7 18 0v6q-9 6-18 0z" fill="#0003"/><rect x="30" y="24" width="40" height="43" rx="19" fill="${s}"/>`;
const eyes = '<circle cx="42" cy="46" r="2.6" fill="#2a0a10"/><circle cx="58" cy="46" r="2.6" fill="#2a0a10"/>';
const smile = '<path d="M43 56q7 6 14 0" fill="none" stroke="#2a0a10" stroke-width="2.4" stroke-linecap="round"/>';
const helmet = (c, stripe) => `<path d="M22 62V46a28 28 0 0 1 56 0v16q0 10-10 10H32q-10 0-10-10z" fill="${c}"/><path d="M45 18.500h10V38H45z" fill="${stripe}"/><path d="M27 41q23-8 46 0v13q-23 7-46 0z" fill="#17070c"/><path d="M32 43q9-3 17-3l-6 13q-6 0-11-1z" fill="#ffffff40"/>`;
const shades = '<path d="M31 42h38v4q0 8-8 8t-9-8h-4q-1 8-9 8t-8-8z" fill="#17070c"/>';
const cap = (c) => `<path d="M29 37a21 19 0 0 1 42 0z" fill="${c}"/><path d="M29 35h47q7 0 7 6H29z" fill="${c}"/><path d="M29 38h54v3H29z" fill="#0004"/>`;
export const AVATARS = [
  ['Orange helmet', '#5e1d1a', body('#e8602c') + helmet('#ff8a3c', '#fff7ee')],
  ['Green helmet', '#c98a2e', body('#17070c') + helmet('#1f7a5c', '#ffd27a')],
  ['Red cap', '#e0a040', body('#2f4a5e') + head(S[0]) + eyes + smile + cap('#a32a2c')],
  ['Sunglasses', '#a32a2c', body('#fff7ee') + head(S[1]) + '<path d="M29 42q-3-24 21-24t21 24q-5-10-12-12-14 3-22 0-5 4-8 12z" fill="#2a1410"/>' + shades + smile],
  ['Long hair', '#e8602c', '<path d="M24 74V42a26 25 0 0 1 52 0v32z" fill="#5a2a18"/>' + body('#43161d') + head(S[3]) + '<path d="M29 43q1-20 21-20t21 20q-14-2-22-13-7 11-20 13z" fill="#5a2a18"/>' + eyes + smile],
  ['Curly hair', '#2f4a5e', body('#ffc766') + '<g fill="#1f0f0c"><circle cx="30" cy="38" r="12"/><circle cx="70" cy="38" r="12"/><circle cx="37" cy="24" r="13"/><circle cx="63" cy="24" r="13"/><circle cx="50" cy="19" r="13"/></g>' + head(S[2]) + '<path d="M30 40q3-14 20-14t20 14q-10-7-20-7t-20 7z" fill="#1f0f0c"/>' + eyes + smile],
  ['Beard', '#7c5a3a', body('#1f7a5c') + head(S[0]) + '<path d="M29 40q0-22 21-22t21 22q-4-9-12-10-9 2-18 0-8 1-12 10z" fill="#8c3f1c"/><path d="M30 47q2 7 9 6 11-5 22 0 7 1 9-6v5q0 21-20 21T30 52z" fill="#8c3f1c"/>' + eyes + '<path d="M45 59q5 4 10 0" fill="none" stroke="#fff7ee" stroke-width="2.4" stroke-linecap="round"/>'],
  ['Bun and sunglasses', '#74281d', '<circle cx="50" cy="14" r="11" fill="#17070c"/>' + body('#ff8a3c') + head(S[1]) + '<path d="M29 41q0-22 21-22t21 22q-7-11-21-11t-21 11z" fill="#17070c"/>' + shades + smile],
];
const PHOTO = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]{100,400000}$/;
export function cleanProfile(x) {
  const name = typeof x?.name === 'string' ? x.name.replace(/\s+/g, ' ').trim().slice(0, 24) : '';
  if (!name) return null;
  const a = x.avatar;
  return { name, avatar: (Number.isInteger(a) && a >= 0 && a < AVATARS.length) || (typeof a === 'string' && PHOTO.test(a)) ? a : 0 };
}
export const getProfile = () => { try { return cleanProfile(JSON.parse(conf.get('profile'))); } catch { return null; } };
// Devolve falso se o telemóvel não conseguiu guardar
export const setProfile = (p) => { const v = JSON.stringify(cleanProfile(p)); conf.set('profile', v); return conf.get('profile') === v; };
export const avatar = (a, cls = '') => `<span class="ava ${cls}" aria-hidden="true">${typeof a === 'string' ? `<img src="${a}" alt="">` : `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${AVATARS[a][1]}"/>${AVATARS[a][2]}</svg>`}</span>`;

// Recorta a foto em quadrado, à volta da cara se houver uma
export async function portrait(file, findFaces) {
  const b = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(b.width, b.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(b.width * k), height: Math.round(b.height * k) });
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close();
  let s = Math.min(c.width, c.height), cx = c.width / 2, cy = c.height / 2;
  const f = (await Promise.race([findFaces(c).catch(() => []), new Promise((r) => setTimeout(r, 6000, []))])).sort((p, q) => q.w * q.h - p.w * p.h)[0];
  if (f) { s = Math.min(s, Math.max(f.w, f.h) * 2); cx = f.x + f.w / 2; cy = f.y + f.h / 2; }
  const x = Math.max(0, Math.min(c.width - s, cx - s / 2)), y = Math.max(0, Math.min(c.height - s, cy - s / 2));
  const o = Object.assign(document.createElement('canvas'), { width: 320, height: 320 }), g = o.getContext('2d');
  g.fillStyle = '#43161d'; g.fillRect(0, 0, 320, 320); g.drawImage(c, x, y, s, s, 0, 0, 320, 320);
  return o.toDataURL('image/jpeg', 0.85);
}
