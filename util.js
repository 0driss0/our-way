export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const dos = n => String(n).padStart(2, '0');
export const isoDia = (d = new Date()) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const utc = iso => Date.parse(iso.slice(0, 10) + 'T00:00Z');
export const diasEntre = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);

export function rangoDias(desde, hasta) {
  if (!desde || !hasta || hasta < desde) return [];
  return Array.from({ length: diasEntre(desde, hasta) + 1 }, (_, i) =>
    new Date(utc(desde) + i * 864e5).toISOString().slice(0, 10));
}

// Horas "HH:MM"; el tramo oscuro puede cruzar la medianoche.
export const esNoche = (ahora, desde, hasta) =>
  desde <= hasta ? ahora >= desde && ahora < hasta : ahora >= desde || ahora < hasta;

// Google Maps comparte "Nombre + enlace"; se queda solo con un enlace https de Google. '' = no hay, null = no válido.
export function enlaceMapa(texto) {
  if (!texto.trim()) return '';
  try {
    const u = new URL(texto.match(/https:\/\/\S+/)[0]);
    const ok = u.hostname === 'goo.gl' || u.hostname.endsWith('.goo.gl') || /^(www\.|maps\.)?google\.(com|es|com?\.[a-z]{2}|[a-z]{2})$/.test(u.hostname);
    return ok ? u.href : null;
  } catch { return null; }
}
export const urlMapa = s => s.mapa || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.nombre);

export function media(votos = {}) {
  const n = Object.values(votos).map(v => v.nota);
  return n.length ? n.reduce((a, b) => a + b) / n.length : 0;
}

export function ics(p, sello = new Date()) {
  const t = s => String(s ?? '').replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const f = p.fecha.replaceAll('-', '');
  const cuando = p.hora
    ? [`DTSTART:${f}T${p.hora.replace(':', '')}00`, 'DURATION:PT2H']
    : [`DTSTART;VALUE=DATE:${f}`];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Our Way//ES', 'BEGIN:VEVENT', `UID:${p.id}@our-way`,
    `DTSTAMP:${sello.toISOString().replace(/[-:]|\.\d+/g, '')}`, ...cuando, `SUMMARY:${t(p.titulo)}`,
    `DESCRIPTION:${t(p.nota)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
