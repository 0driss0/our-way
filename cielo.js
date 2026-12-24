// Estrellas brillantes: ascensión recta (h), declinación (°), magnitud.
// shortcut: ~110 estrellas y sin planetas; usar un catálogo completo si se quiere el cielo del póster punto por punto.
export const ESTRELLAS = {
  deneb: [20.69, 45.28, 1.25], sadr: [20.37, 40.26, 2.2], epsCyg: [20.77, 33.97, 2.5], delCyg: [19.75, 45.13, 2.9], albireo: [19.51, 27.96, 3.1], etaCyg: [19.94, 35.08, 3.9],
  vega: [18.62, 38.78, 0], betLyr: [18.83, 33.36, 3.5], gamLyr: [18.98, 32.69, 3.2], delLyr: [18.91, 36.9, 4.2], zetLyr: [18.75, 37.61, 4.3],
  altair: [19.85, 8.87, 0.8], tarazed: [19.77, 10.61, 2.7], alshain: [19.92, 6.41, 3.7], delAql: [19.42, 3.11, 3.4], zetAql: [19.09, 13.86, 3], theAql: [20.19, -0.82, 3.2], lamAql: [19.1, -4.88, 3.4],
  schedar: [0.675, 56.54, 2.2], caph: [0.153, 59.15, 2.3], gamCas: [0.945, 60.72, 2.5], delCas: [1.43, 60.24, 2.7], epsCas: [1.91, 63.67, 3.4],
  markab: [23.08, 15.21, 2.5], scheat: [23.06, 28.08, 2.4], algenib: [0.22, 15.18, 2.8], alpheratz: [0.14, 29.09, 2.1], enif: [21.74, 9.88, 2.4], homam: [22.69, 10.83, 3.4], thePeg: [22.17, 6.2, 3.5], matar: [22.72, 30.22, 2.9],
  delAnd: [0.655, 30.86, 3.3], mirach: [1.16, 35.62, 2.1], almach: [2.065, 42.33, 2.1],
  mirfak: [3.405, 49.86, 1.8], algol: [3.136, 40.96, 2.1], gamPer: [3.08, 53.51, 2.9], delPer: [3.715, 47.79, 3], epsPer: [3.964, 40.01, 2.9], zetPer: [3.902, 31.88, 2.8],
  dubhe: [11.06, 61.75, 1.8], merak: [11.03, 56.38, 2.4], phecda: [11.9, 53.69, 2.4], megrez: [12.26, 57.03, 3.3], alioth: [12.9, 55.96, 1.8], mizar: [13.4, 54.93, 2.2], alkaid: [13.79, 49.31, 1.9],
  polaris: [2.53, 89.26, 2], kochab: [14.85, 74.16, 2.1], pherkad: [15.35, 71.83, 3], delUmi: [17.54, 86.59, 4.4], epsUmi: [16.77, 82.04, 4.2], zetUmi: [15.73, 77.79, 4.3], etaUmi: [16.29, 75.76, 4.9],
  alderamin: [21.31, 62.59, 2.5], betCep: [21.48, 70.56, 3.2], gamCep: [23.66, 77.63, 3.2], iotCep: [22.83, 66.2, 3.5], zetCep: [22.18, 58.2, 3.4],
  eltanin: [17.94, 51.49, 2.2], rastaban: [17.51, 52.3, 2.8], xiDra: [17.89, 56.87, 3.7], nuDra: [17.54, 55.18, 4.1], delDra: [19.21, 67.66, 3.1], zetDra: [17.15, 65.71, 3.2], etaDra: [16.4, 61.51, 2.7], iotDra: [15.42, 58.97, 3.3], thuban: [14.07, 64.38, 3.7], kapDra: [12.56, 69.79, 3.9], lamDra: [11.52, 69.33, 3.8],
  betHer: [16.5, 21.49, 2.8], zetHer: [16.69, 31.6, 2.8], etaHer: [16.71, 38.92, 3.5], piHer: [17.25, 36.81, 3.2], epsHer: [17, 30.93, 3.9], delHer: [17.25, 24.84, 3.1], alfHer: [17.24, 14.39, 3.1],
  alphecca: [15.58, 26.71, 2.2], arcturus: [14.26, 19.18, 0],
  rasalhague: [17.58, 12.56, 2.1], cebalrai: [17.72, 4.57, 2.8], etaOph: [17.17, -15.72, 2.4], zetOph: [16.62, -10.57, 2.6], delOph: [16.24, -3.69, 2.7], kapOph: [16.96, 9.38, 3.2],
  betDel: [20.63, 14.6, 3.6], alfDel: [20.66, 15.91, 3.8], gamDel: [20.78, 16.12, 3.9], delDel: [20.72, 15.07, 4.4], epsDel: [20.55, 11.3, 4],
  gamSge: [19.98, 19.49, 3.5], delSge: [19.79, 18.53, 3.8], alfSge: [19.67, 18.01, 4.4], betSge: [19.68, 17.48, 4.4],
  nunki: [18.92, -26.3, 2], kausAus: [18.4, -34.38, 1.9], zetSgr: [19.04, -29.88, 2.6], delSgr: [18.35, -29.83, 2.7], lamSgr: [18.47, -25.42, 2.8], phiSgr: [18.76, -26.99, 3.2], tauSgr: [19.12, -27.67, 3.3], gamSgr: [18.1, -30.42, 3],
  alfCap: [20.3, -12.54, 3.6], betCap: [20.35, -14.78, 3.1], delCap: [21.78, -16.13, 2.8], gamCap: [21.67, -16.66, 3.7], zetCap: [21.44, -22.41, 3.7], psiCap: [20.77, -25.27, 4.1], omeCap: [20.86, -26.92, 4.1],
  betAqr: [21.53, -5.57, 2.9], alfAqr: [22.1, -0.32, 2.9], delAqr: [22.91, -15.82, 3.3], fomalhaut: [22.96, -29.62, 1.2],
  hamal: [2.12, 23.46, 2], sheratan: [1.91, 20.81, 2.6], diphda: [0.73, -17.99, 2], capella: [5.28, 46, 0.1], alcyone: [3.79, 24.11, 2.9], aldebaran: [4.6, 16.51, 0.9],
};
export const LINEAS = [
  'deneb sadr etaCyg albireo', 'delCyg sadr epsCyg', 'vega zetLyr delLyr gamLyr betLyr zetLyr',
  'zetAql tarazed altair alshain theAql', 'altair delAql lamAql', 'caph schedar gamCas delCas epsCas',
  'markab scheat alpheratz algenib markab homam thePeg enif', 'scheat matar', 'alpheratz delAnd mirach almach',
  'gamPer mirfak delPer epsPer zetPer', 'mirfak algol', 'alkaid mizar alioth megrez phecda merak dubhe megrez',
  'polaris delUmi epsUmi zetUmi kochab pherkad etaUmi zetUmi', 'alderamin betCep gamCep iotCep zetCep alderamin', 'betCep iotCep',
  'eltanin rastaban nuDra xiDra eltanin', 'xiDra delDra zetDra etaDra iotDra thuban kapDra lamDra',
  'betHer zetHer etaHer piHer epsHer zetHer', 'epsHer delHer alfHer', 'rasalhague cebalrai etaOph zetOph delOph kapOph rasalhague',
  'epsDel betDel alfDel gamDel delDel betDel', 'gamSge delSge alfSge', 'delSge betSge',
  'gamSgr delSgr kausAus zetSgr tauSgr nunki phiSgr lamSgr delSgr phiSgr zetSgr', 'gamSgr kausAus',
  'alfCap betCap psiCap omeCap zetCap delCap gamCap betCap', 'betAqr alfAqr', 'hamal sheratan',
].map(l => l.split(' '));

const R = Math.PI / 180;

export function alturaAcimut([ar, dec], ms, lat, lon) {
  const dias = ms / 864e5 + 2440587.5 - 2451545;
  const h = (280.46061837 + 360.98564736629 * dias + lon - ar * 15) * R;
  const f = lat * R, d = dec * R;
  const alt = Math.asin(Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h));
  const az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(h) * Math.sin(f));
  return { alt: alt / R, az: (az / R + 360) % 360 };
}

// Cielo visible en un círculo de radio 100: cenit en el centro, norte arriba y este a la izquierda, como al mirar hacia arriba.
export function proyectar(ms, lat, lon) {
  const p = {};
  for (const [id, e] of Object.entries(ESTRELLAS)) {
    const { alt, az } = alturaAcimut(e, ms, lat, lon);
    if (alt <= 0) continue;
    const r = 100 * Math.tan((90 - alt) / 2 * R);
    p[id] = { x: -r * Math.sin(az * R), y: -r * Math.cos(az * R), mag: e[2] };
  }
  return p;
}

export function svgCielo(ms, lat, lon, conLineas) {
  const p = proyectar(ms, lat, lon), n = v => v.toFixed(1);
  const lineas = conLineas ? LINEAS.flatMap(l => l.slice(1).map((b, i) => [p[l[i]], p[b]]))
    .filter(([a, b]) => a && b).map(([a, b]) => `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`).join('') : '';
  return `<path d="${lineas}" fill="none" stroke="#CBA2EA" stroke-opacity=".55" stroke-width=".5"/>` +
    Object.values(p).map(s => `<circle cx="${n(s.x)}" cy="${n(s.y)}" r="${n(Math.max(.5, 2 - s.mag * .35))}" fill="#fff"/>`).join('');
}
