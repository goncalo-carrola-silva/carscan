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
const glasses = '<g fill="#ffffff30" stroke="#17070c" stroke-width="2.6"><circle cx="41" cy="46" r="7"/><circle cx="59" cy="46" r="7"/><path d="M48 45q2-2 4 0" fill="none"/></g>';
// Carros: desenhos genéricos, sem marca
const tyre = (x, y = 67, r = 9.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#17070c"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="#d5dde4"/>`;
const road = '<path d="M0 74h100v26H0z" fill="#0004"/>';
const side = (c, hull, glass, extra = '', wheels = [29, 72]) => `${road}<path d="${hull}" fill="${c}"/><path d="${glass}" fill="#17303f"/>${extra}${wheels.map((x) => tyre(x)).join('')}`;
const front = (c, roof, w, extra = '') => `${road}<path d="M${50 - w + 4} 66h12v14h-12zM${50 + w - 16} 66h12v14h-12z" fill="#17070c"/><path d="${roof}" fill="${c}"/><rect x="${50 - w}" y="46" width="${w * 2}" height="27" rx="8" fill="${c}"/>${extra}`;
const lamps = (x, y = 56, q = 5) => `<circle cx="${50 - x}" cy="${y}" r="${q}" fill="#fff3c4"/><circle cx="${50 + x}" cy="${y}" r="${q}" fill="#fff3c4"/>`;
export const AVATARS = [
  ['Orange helmet', '#5e1d1a', body('#e8602c') + helmet('#ff8a3c', '#fff7ee')],
  ['Green helmet', '#c98a2e', body('#17070c') + helmet('#1f7a5c', '#ffd27a')],
  ['Red cap', '#e0a040', body('#2f4a5e') + head(S[0]) + eyes + smile + cap('#a32a2c')],
  ['Sunglasses', '#a32a2c', body('#fff7ee') + head(S[1]) + '<path d="M29 42q-3-24 21-24t21 24q-5-10-12-12-14 3-22 0-5 4-8 12z" fill="#2a1410"/>' + shades + smile],
  ['Long hair', '#e8602c', '<path d="M24 74V42a26 25 0 0 1 52 0v32z" fill="#5a2a18"/>' + body('#43161d') + head(S[3]) + '<path d="M29 43q1-20 21-20t21 20q-14-2-22-13-7 11-20 13z" fill="#5a2a18"/>' + eyes + smile],
  ['Curly hair', '#2f4a5e', body('#ffc766') + '<g fill="#1f0f0c"><circle cx="30" cy="38" r="12"/><circle cx="70" cy="38" r="12"/><circle cx="37" cy="24" r="13"/><circle cx="63" cy="24" r="13"/><circle cx="50" cy="19" r="13"/></g>' + head(S[2]) + '<path d="M30 40q3-14 20-14t20 14q-10-7-20-7t-20 7z" fill="#1f0f0c"/>' + eyes + smile],
  ['Beard', '#7c5a3a', body('#1f7a5c') + head(S[0]) + '<path d="M29 40q0-22 21-22t21 22q-4-9-12-10-9 2-18 0-8 1-12 10z" fill="#8c3f1c"/><path d="M30 47q2 7 9 6 11-5 22 0 7 1 9-6v5q0 21-20 21T30 52z" fill="#8c3f1c"/>' + eyes + '<path d="M45 59q5 4 10 0" fill="none" stroke="#fff7ee" stroke-width="2.4" stroke-linecap="round"/>'],
  ['Bun and sunglasses', '#74281d', '<circle cx="50" cy="14" r="11" fill="#17070c"/>' + body('#ff8a3c') + head(S[1]) + '<path d="M29 41q0-22 21-22t21 22q-7-11-21-11t-21 11z" fill="#17070c"/>' + shades + smile],
  // Novos sempre no fim: o perfil guarda o número do avatar
  ['Blue helmet', '#d9a441', body('#1d3f8f') + helmet('#2f6fd0', '#fff7ee')],
  ['Pink helmet', '#3a2a5e', body('#17070c') + helmet('#e0559a', '#ffe9a8')],
  ['Vintage racer', '#4f7a6a', body('#7a4a24') + head(S[0]) + '<path d="M28 62V42a22 22 0 0 1 44 0v20l-5-2V41H33v19z" fill="#6b3b1c"/><path d="M29 34h42v5H29z" fill="#2a1410"/><g fill="#a9d6e5" stroke="#2a1410" stroke-width="3"><rect x="32" y="28" width="16" height="12" rx="6"/><rect x="52" y="28" width="16" height="12" rx="6"/></g>' + eyes + '<path d="M41 57q5-4 9 0 4-4 9 0-4 5-9 2-5 3-9-2z" fill="#4a2414"/>'],
  ['Beanie', '#8a4a3c', body('#31506b') + head(S[1]) + '<path d="M28 38a22 22 0 0 1 44 0z" fill="#d98a2b"/><path d="M27 34h46v8H27z" fill="#b86a18"/><circle cx="50" cy="14" r="5" fill="#ffe9a8"/>' + eyes + smile],
  ['Grey hair and glasses', '#2f5a4a', body('#8c3f1c') + '<circle cx="31" cy="38" r="9" fill="#d5dde4"/><circle cx="69" cy="38" r="9" fill="#d5dde4"/>' + head(S[0]) + '<path d="M30 38q0-18 20-18t20 18q-6-9-20-9t-20 9z" fill="#d5dde4"/>' + eyes + glasses + smile],
  ['Headscarf', '#d98a5a', '<path d="M22 84V46a28 30 0 0 1 56 0v38z" fill="#1f7a7a"/>' + body('#155a5a') + head(S[3]) + '<path fill-rule="evenodd" d="M24 76V46a26 28 0 0 1 52 0v30q-26 16-52 0zM34 45v8q2 15 16 15t16-15v-8q-1-14-16-14t-16 14z" fill="#1f7a7a"/>' + eyes + smile],
  ['Ponytail', '#31506b', '<path d="M66 28q24 2 18 40-4 8-9 4 2-22-13-32z" fill="#d9a441"/>' + body('#a32a2c') + head(S[0]) + '<path d="M29 42q-1-22 21-22t21 22q-6-11-16-13-12 9-26 13z" fill="#d9a441"/><circle cx="69" cy="30" r="4" fill="#a32a2c"/>' + eyes + smile],
  ['Bald with moustache', '#b5752c', body('#17303f') + head(S[2]) + eyes + '<path d="M39 58q5-7 11-3 6-4 11 3-6 3-11 0-5 3-11 0z" fill="#1f0f0c"/>'],
  ['Red sports car', '#f0b65a', side('#c8202b', 'M9 67v-9q2-7 16-9l12-2 12-9q3-2 8-2h7q5 0 10 4l10 8q7 2 8 8v11z', 'M43 47l9-7q2-1 5-1h1v8zM61 39h3q4 0 7 3l6 5H61z', '<path d="M82 46l10-4v4l-7 3z" fill="#8f1019"/><path d="M10 56l8-2v4h-8z" fill="#fff3c4"/>'), 'car'],
  ['Blue hatchback', '#e8895a', side('#2f6fd0', 'M11 67V55q1-6 12-7l11-1 9-13q2-3 7-3h23q5 0 7 4l7 14q2 4 2 8v10z', 'M39 47l8-11q1-1 4-1h4v12zM59 35h13q3 0 4 3l5 9H59z', '<path d="M12 54l8-1v4h-8z" fill="#fff3c4"/><path d="M85 51h4v6h-4z" fill="#ff5a4a"/>'), 'car'],
  ['Green off-roader', '#d9b47a', side('#3f6b46', 'M12 67V47h20l5-16h47q4 0 4 4v32z', 'M38 46l4-11h11v11zM57 35h12v11H57zM73 35h10v11H73z', '<path d="M88 42h5v15h-5z" fill="#17070c"/><path d="M36 27h48v3H36z" fill="#17070c"/><path d="M12 50h6v5h-6z" fill="#fff3c4"/>'), 'car'],
  ['Camper van', '#3f8f8a', side('#f2e6cf', 'M11 67V41q0-11 11-11h60q7 0 7 7v30z', 'M16 46l3-9q1-2 4-2h6v11zM34 35h14v11H34zM53 35h14v11H53zM72 35h12v11H72z', '<path d="M11 51h78v16H11z" fill="#e8702c"/><path d="M28 23h46v7H28z" fill="#e8702c"/><path d="M12 53h6v5h-6z" fill="#fff3c4"/>'), 'car'],
  ['Yellow taxi', '#4a5a7a', side('#f5bd1f', 'M9 67V55q1-6 14-7l9-1 10-11q2-2 6-2h20q5 0 8 4l7 9q8 1 8 7v13z', 'M39 47l7-9q1-1 4-1h5v10zM59 37h9q3 0 5 2l6 8H59z', '<rect x="49" y="26" width="18" height="8" rx="2" fill="#fff7ee"/><path d="M52 29h12v2H52z" fill="#17070c"/><path d="M18 56h66v5H18z" fill="#17070c"/><path d="M24 56h6v5h-6zM36 56h6v5h-6zM48 56h6v5h-6zM60 56h6v5h-6zM72 56h6v5h-6z" fill="#fff7ee"/>'), 'car'],
  ['Orange pickup', '#5a7a9a', side('#e8702c', 'M9 67V53q1-5 11-6h10l8-13q1-2 5-2h13q3 0 3 3v12h32v20z', 'M36 46l6-9q1-1 3-1h9v10z', '<path d="M62 42h27v5H62z" fill="#8a5a30"/><path d="M10 52h7v5h-7z" fill="#fff3c4"/>'), 'car'],
  ['Purple convertible', '#ffc766', side('#7a35c9', 'M8 67v-9q1-7 15-9l17-2h38q13 2 14 10v10z', 'M38 47l9-11h3l-5 11z', '<path d="M56 47q0-7 5-7h3v7zM70 47q0-7 5-7h3v7z" fill="#17070c"/><path d="M9 55l8-2v4H9z" fill="#fff3c4"/>'), 'car'],
  ['Race car', '#2f6b5a', `${road}<path d="M5 66q12-10 32-11l6-7h16l6 6 24 4v9H6z" fill="#e8f0f2"/><path d="M38 55q8-2 14-1l-2 7-30 2z" fill="#c8202b"/><path d="M80 44h14v5H84v10h-4z" fill="#c8202b"/><circle cx="51" cy="44" r="7" fill="#ffc62e"/><path d="M45 43h8v4h-8z" fill="#17070c"/><path d="M4 66h16v4H4z" fill="#c8202b"/>${tyre(27, 65, 11)}${tyre(77, 65, 11)}`, 'car'],
  ['Turquoise classic', '#c8643c', front('#3fa7a0', 'M26 48q3-22 9-24 15-4 30 0 6 2 9 24z', 34, '<path d="M32 45q2-14 6-16 12-3 24 0 4 2 6 16z" fill="#17303f"/><g stroke="#e8f0f2" stroke-width="2.500">' + lamps(25, 57, 6.5) + '</g><path d="M36 55h28v9H36z" fill="#e8f0f2"/><path d="M39 57.500h22M39 61h22" stroke="#17303f" stroke-width="1.500"/><path d="M13 69h74v5H13z" fill="#e8f0f2"/>'), 'car'],
  ['Black supercar', '#d94a2c', front('#22262e', 'M25 52l11-18q2-3 6-3h16q4 0 6 3l11 18z', 39, '<path d="M32 49l8-13q1-2 4-2h12q3 0 4 2l8 13z" fill="#4a7a92"/><path d="M14 52l17 5-2 4-14-3zM86 52l-17 5 2 4 14-3z" fill="#fff3c4"/><path d="M19 64h20l-4 7H21zM81 64H61l4 7h14z" fill="#050607"/><path d="M47 50h6v22h-6z" fill="#ffc62e"/>'), 'car'],
  ['Rally car', '#8aa05a', front('#f4f4f0', 'M27 48l7-18q1-3 5-3h22q4 0 5 3l7 18z', 34, '<path d="M34 46l5-13q1-2 3-2h16q2 0 3 2l5 13z" fill="#17303f"/><path d="M16 52h12v8H16zM72 52h12v8H72z" fill="#fff3c4"/><path d="M62 46h9v27h-9z" fill="#1f5fc0"/><path d="M73 46h5v5h-5z" fill="#c8202b"/><g stroke="#17070c" stroke-width="2">' + lamps(7, 58, 5.5) + '</g><path d="M30 67h40v5H30z" fill="#17070c"/>'), 'car'],
  ['Pink city car', '#3a6a8a', front('#f08aa8', 'M28 50V36q0-12 12-12h20q12 0 12 12v14z', 28, '<path d="M33 46V37q0-8 8-8h18q8 0 8 8v9z" fill="#17303f"/>' + lamps(19, 56, 5.5) + '<path d="M40 63q10 6 20 0" fill="none" stroke="#17070c" stroke-width="2.600" stroke-linecap="round"/>'), 'car'],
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
