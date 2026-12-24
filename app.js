import * as datos from './datos.js';
import { esc, isoDia, diasEntre, rangoDias, esNoche, enlaceMapa, urlMapa, media, ics } from './util.js';
import { svgCielo } from './cielo.js';

const $ = s => document.querySelector(s);
const vista = $('#vista'), menu = $('#menu'), hoja = $('#hoja');
const COLS = ['planes', 'viajes', 'sitios', 'ajustes'];
const e = { uid: undefined, tab: 'inicio', detalle: null, dia: null, mes: isoDia().slice(0, 7), visitados: false, planes: [], viajes: [], sitios: [], ajustes: [], listas: new Set() };
const pareja = () => e.ajustes.find(a => a.id === 'pareja') ?? {};

const TRAZOS = {
  casa: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', cal: 'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM8 3v5M16 3v5M4 11h16',
  avion: 'M21 3L3 10.5l6.5 3L13 20z M21 3L9.5 13.5', pin: 'M12 21s7-6 7-11.5A7 7 0 0 0 5 9.5C5 15 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  ajustes: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5v5M8 14.5v5', atras: 'M15 5l-7 7 7 7', mas: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', ok: 'M5 13l4 4L19 7',
  corazon: 'M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z', comer: 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.5 1-3.5 4-3.5 7 0 2 1 3 3.5 3', editar: 'M5 19l1-4L16 5l3 3L9 18z',
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZOS[n]}"/></svg>`;

const fechaDe = iso => new Date(iso.slice(0, 10) + 'T12:00');
const fechaBonita = (iso, o = { weekday: 'long', day: 'numeric', month: 'long' }) => {
  const s = fechaDe(iso).toLocaleDateString('es', o);
  return s[0].toUpperCase() + s.slice(1);
};
const euros = n => n.toLocaleString('es', { style: 'currency', currency: 'EUR' });
const nota = n => `<span class="nota" aria-label="${n.toLocaleString('es')} de 5 corazones">${ico('corazon')}${n.toLocaleString('es', { maximumFractionDigits: 1 })}</span>`;

let reloj;
function avisar(t) {
  $('#aviso').textContent = t;
  $('#aviso').classList.add('ver');
  clearTimeout(reloj);
  reloj = setTimeout(() => $('#aviso').classList.remove('ver'), 4000);
}
// No se espera a la red: sin conexión, Firestore guarda en el móvil y sube el cambio después.
const guardar = p => p.catch(err => { console.error(err); avisar('No se ha podido guardar. Prueba otra vez.'); });

/* ---------- Tema por hora ---------- */
const horas = () => [localStorage.noche || '20:00', localStorage.manana || '08:00'];
function tema() {
  const t = esNoche(new Date().toTimeString().slice(0, 5), ...horas()) ? 'noche' : 'dia';
  if (document.documentElement.dataset.tema === t) return;
  document.documentElement.dataset.tema = t;
  $('meta[name=theme-color]').content = t === 'noche' ? '#101C35' : '#F6F7FE';
}

/* ---------- Sauce ---------- */
const RAMAS = [[22, 100], [36, 128], [51, 112], [66, 140], [134, 138], [149, 114], [164, 126], [178, 98]];
const HUECOS = RAMAS.flatMap(([x, fin]) => Array.from({ length: Math.floor((fin - 84) / 8) + 1 }, (_, i) => [x + (i % 2 ? 3 : -3), 84 + i * 8]));
// 11 no comparte divisores con el total de huecos: reparte las luces por todo el árbol sin repetir.
const LUCES = HUECOS.map((_, i) => HUECOS[i * 11 % HUECOS.length]);

function sauce(luces) {
  const p = pareja();
  const cielo = p.instante ? `<g class="noche" transform="translate(100 80) scale(1.25)">${svgCielo(p.instante, p.lat, p.lon, false)}</g>` : '';
  return `<svg class="sauce" viewBox="0 0 200 176" role="img" aria-label="Vuestro sauce, con ${luces} ${luces === 1 ? 'luz encendida' : 'luces encendidas'}">${cielo}
<ellipse cx="100" cy="162" rx="80" ry="11" fill="var(--cielo)"/>
<path d="M91 78Q98 120 82 160H120Q106 120 111 78Z" fill="var(--tronco)"/>
<g stroke-width="15" stroke-linecap="round">${RAMAS.map(([x, y], i) => `<path d="M${x} 72V${y}" stroke="var(--hoja${i % 2 ? 1 : 2})"/>`).join('')}</g>
<path d="M14 72Q14 38 50 34Q66 8 100 10Q134 8 150 34Q186 38 186 72Q168 86 152 74Q134 90 118 78Q100 92 82 78Q66 90 48 74Q32 86 14 72Z" fill="var(--copa)"/>
<g fill="#1D1F5A"><circle cx="84" cy="50" r="3.5"/><circle cx="116" cy="50" r="3.5"/></g>
<path d="M94 55Q100 62 106 55" stroke="#1D1F5A" stroke-width="2.5" stroke-linecap="round" fill="none"/>
<g fill="#F3A9D0"><circle cx="75" cy="58" r="5"/><circle cx="125" cy="58" r="5"/></g>
${LUCES.slice(0, luces).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--luz)" opacity=".3"/><circle cx="${x}" cy="${y}" r="2.6" fill="var(--luz)"/>`).join('')}</svg>`;
}

/* ---------- Pantallas ---------- */
const porFecha = (a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999') || (a.hora || '').localeCompare(b.hora || '');
const cabecera = (t, extra = '') => `<div class="cab"><h1>${t}</h1>${extra}</div>`;
const volver = (accion) => `<div class="cab"><button data-a="volver" aria-label="Volver">${ico('atras')}</button><button data-a="${accion}" aria-label="Editar">${ico('editar')}</button></div>`;
const nada = t => `<p class="nada">${t}</p>`;

const filaPlan = p => `<div class="carta fila"><button class="marca" role="checkbox" aria-checked="${!!p.hecho}" aria-label="Hecho: ${esc(p.titulo)}" data-a="hecho" data-id="${p.id}"><i>${ico('ok')}</i></button>
<button class="txt" data-a="plan" data-id="${p.id}"><span class="${p.hecho ? 'hecho' : ''}">${esc(p.titulo)}</span><small>${p.fecha ? fechaBonita(p.fecha) + (p.hora ? `, ${p.hora}` : '') : 'Sin fecha todavía'}</small></button></div>`;

const PANTALLAS = {
  inicio() {
    const p = pareja(), hoy = isoDia();
    const luces = e.sitios.filter(s => s.visitado && media(s.votos)).length;
    const prox = e.planes.filter(x => !x.hecho && x.fecha >= hoy).sort(porFecha)[0];
    return `<div class="portada">${cabecera('Our Way', `<button data-a="ajustes" aria-label="Ajustes">${ico('ajustes')}</button>`)}${sauce(luces)}
${p.fecha ? `<button class="dias" data-a="cielo">${p.foto ? `<img alt="Nuestra foto" data-foto="pareja" data-v="${p.foto}">` : ''}<span>${diasEntre(p.fecha, hoy).toLocaleString('es')} días juntos<small>Ver nuestro cielo</small></span></button>`
    : e.listas.has('ajustes') ? '<button class="boton dos" data-a="ajustes">Poner nuestra fecha</button>' : ''}</div>
${prox ? `<button class="carta fila" data-a="plan" data-id="${prox.id}">${ico('cal')}<span class="txt">${esc(prox.titulo)}<small>${fechaBonita(prox.fecha)}${prox.hora ? `, ${prox.hora}` : ''}</small></span></button>` : ''}
<button class="boton" data-a="azar">¿Qué hacemos hoy?</button>`;
  },

  planes() {
    const [a, m] = e.mes.split('-').map(Number), hoy = isoDia();
    const conPlan = new Set(e.planes.filter(p => !p.hecho).map(p => p.fecha));
    const enViaje = new Set(e.viajes.flatMap(v => rangoDias(v.desde, v.hasta)));
    const celdas = Array.from({ length: new Date(a, m, 0).getDate() }, (_, i) => {
      const d = `${e.mes}-${String(i + 1).padStart(2, '0')}`;
      const c = [conPlan.has(d) && 'plan', enViaje.has(d) && 'viaje', d === hoy && 'hoy'].filter(Boolean);
      return `<button class="${c.join(' ')}" data-a="dia" data-id="${d}" aria-pressed="${e.dia === d}" aria-label="${fechaBonita(d)}${conPlan.has(d) ? ', con plan' : ''}${enViaje.has(d) ? ', de viaje' : ''}">${i + 1}</button>`;
    }).join('');
    const lista = e.planes.filter(p => !e.dia || p.fecha === e.dia).sort(porFecha);
    const pend = lista.filter(p => !p.hecho), hechos = lista.filter(p => p.hecho);
    return `${cabecera('Planes')}<div class="carta"><div class="cab" style="margin:0"><button data-a="mes" data-id="-1" aria-label="Mes anterior">${ico('atras')}</button><span class="r">${fechaBonita(e.mes + '-01', { month: 'long', year: 'numeric' })}</span><button data-a="mes" data-id="1" aria-label="Mes siguiente"><span style="transform:scaleX(-1)">${ico('atras')}</span></button></div>
<div class="cal">${[...'LMXJVSD'].map(d => `<span aria-hidden="true">${d}</span>`).join('')}${'<i></i>'.repeat((new Date(a, m - 1, 1).getDay() + 6) % 7)}${celdas}</div></div>
<button class="boton" data-a="plan">Añadir plan</button>
${e.dia ? `<h2>${fechaBonita(e.dia)}</h2>` : ''}${pend.map(filaPlan).join('') || nada(e.dia ? 'Nada este día todavía.' : 'Apuntad aquí lo que os apetezca hacer, con fecha o sin ella.')}
${hechos.length ? `<details id="hechos"><summary>Hechos (${hechos.length})</summary>${hechos.reverse().map(filaPlan).join('')}</details>` : ''}`;
  },

  viajes() {
    const fila = v => `<button class="carta fila" data-a="abrir" data-id="${v.id}">${ico('avion')}<span class="txt">${esc(v.destino)}<small>${v.desde ? `${fechaBonita(v.desde, { day: 'numeric', month: 'short' })} a ${fechaBonita(v.hasta, { day: 'numeric', month: 'short', year: 'numeric' }).toLowerCase()}` : esc(v.nota) || 'Por planear'}</small></span></button>`;
    const con = e.viajes.filter(v => v.desde).sort((a, b) => b.desde.localeCompare(a.desde)), ideas = e.viajes.filter(v => !v.desde);
    return `${cabecera('Viajes')}<button class="boton" data-a="viaje">Añadir viaje</button>
${con.length ? `<h2>Con fechas</h2>${con.map(fila).join('')}` : ''}${ideas.length ? `<h2>Ideas</h2>${ideas.map(fila).join('')}` : ''}
${e.viajes.length ? '' : nada('¿A dónde os gustaría ir? Guardad la idea y ponedle fechas cuando la planeéis.')}`;
  },

  sitios() {
    const lista = e.sitios.filter(s => !!s.visitado === e.visitados)
      .sort((a, b) => e.visitados ? b.visitado.localeCompare(a.visitado) : a.nombre.localeCompare(b.nombre, 'es'));
    return `${cabecera('Sitios')}<div class="seg"><button data-a="seg" data-id="" aria-pressed="${!e.visitados}">Por probar</button><button data-a="seg" data-id="1" aria-pressed="${e.visitados}">Visitados</button></div>
<button class="boton" data-a="sitio">Añadir sitio</button>
${lista.map(s => `<button class="carta fila" data-a="abrir" data-id="${s.id}">${ico(s.tipo === 'comer' ? 'comer' : 'pin')}<span class="txt">${esc(s.nombre)}<small>${s.visitado ? fechaBonita(s.visitado, { day: 'numeric', month: 'long', year: 'numeric' }) : s.tipo === 'comer' ? 'Para comer' : 'Para visitar'}</small></span>${media(s.votos) ? nota(media(s.votos)) : ''}</button>`).join('')
    || nada(e.visitados ? 'Cuando vayáis a un sitio y lo valoréis, se encenderá una luz en vuestro sauce.' : 'Guardad restaurantes y lugares que queráis conocer.')}`;
  },
};

const DETALLES = {
  viajes(v) {
    const dias = [...new Set([...rangoDias(v.desde, v.hasta), ...Object.keys(v.dias ?? {})])].sort();
    const gastos = Object.entries(v.gastos ?? {}).sort(), maleta = Object.entries(v.maleta ?? {}).sort();
    const quitar = (campo, k, t) => `<button class="quitar" data-a="quitar" data-id="${campo}.${esc(k)}" aria-label="Quitar ${esc(t)}">${ico('x')}</button>`;
    return `${volver('viaje')}<h1>${esc(v.destino)}</h1><p class="s">${v.desde ? `${fechaBonita(v.desde)} a ${fechaBonita(v.hasta).toLowerCase()}` : 'Todavía es una idea'}</p>
${v.nota ? `<p class="pre">${esc(v.nota)}</p>` : ''}${v.desde ? '' : '<button class="boton" data-a="viaje">Poner fechas</button>'}
${dias.length ? `<h2>Día a día</h2>${dias.map(d => `<button class="carta fila" data-a="diaviaje" data-id="${esc(d)}"><span class="txt">${fechaBonita(d)}<small class="pre">${esc(v.dias?.[d]) || 'Añadir algo'}</small></span></button>`).join('')}` : ''}
<h2>Presupuesto</h2><div class="carta">${gastos.map(([k, g]) => `<div class="fila"><span class="txt">${esc(g.c)}</span><span>${euros(g.i)}</span>${quitar('gastos', k, g.c)}</div>`).join('')}
${gastos.length ? `<div class="fila r"><span class="txt">Total</span><span>${euros(gastos.reduce((t, [, g]) => t + g.i, 0))}</span></div>` : ''}
<form class="meter" data-f="gastos"><input id="g-c" name="c" placeholder="Vuelos, hotel…" aria-label="Concepto" maxlength="80" required><input id="g-i" name="i" inputmode="decimal" placeholder="€" aria-label="Importe en euros" required><button aria-label="Añadir gasto">${ico('mas')}</button></form></div>
<h2>Maleta</h2><div class="carta">${maleta.map(([k, c]) => `<div class="fila"><button class="marca" role="checkbox" aria-checked="${!!c.ok}" aria-label="${esc(c.t)}" data-a="maleta" data-id="${esc(k)}"><i>${ico('ok')}</i></button><span class="txt ${c.ok ? 'hecho' : ''}">${esc(c.t)}</span>${quitar('maleta', k, c.t)}</div>`).join('')}
<form class="meter" data-f="maleta"><input id="m-t" name="t" placeholder="Cargador, bañador…" aria-label="Qué meter en la maleta" maxlength="80" required><button aria-label="Añadir a la maleta">${ico('mas')}</button></form></div>`;
  },

  sitios(s) {
    const nombres = pareja().nombres ?? {}, votos = s.votos ?? {};
    const burbuja = ([uid, v]) => `<div class="burbuja ${uid === e.uid ? 'mia' : ''}"><header class="r"><span>${esc(nombres[uid]) || (uid === e.uid ? 'Yo' : 'Mi pareja')}</span>${nota(v.nota)}</header>${esc(v.texto)}</div>`;
    return `${volver('sitio')}<h1>${esc(s.nombre)}</h1><p class="s">${s.visitado ? `Fuimos el ${fechaBonita(s.visitado, { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Por probar'}</p>
${s.nota ? `<p class="pre">${esc(s.nota)}</p>` : ''}${s.foto ? `<img class="foto" alt="Foto de ${esc(s.nombre)}" data-foto="${s.id}" data-v="${s.foto}">` : ''}
${Object.entries(votos).sort(([a]) => a === e.uid ? 1 : -1).map(burbuja).join('')}
${s.visitado ? `<button class="boton" data-a="opinar">${votos[e.uid] ? 'Cambiar mi opinión' : 'Dar mi opinión'}</button>` : '<button class="boton" data-a="fuimos">Ya hemos ido</button>'}
<a class="boton dos" href="${esc(urlMapa(s))}" target="_blank" rel="noopener">${ico('pin')}Abrir en Google Maps</a>
${s.visitado ? `<button class="boton dos" data-a="foto">${s.foto ? 'Cambiar foto' : 'Añadir foto'}</button>` : ''}`;
  },
};

const TABS = [['inicio', 'casa', 'Inicio'], ['planes', 'cal', 'Planes'], ['viajes', 'avion', 'Viajes'], ['sitios', 'pin', 'Sitios']];
const actual = () => e[e.detalle?.col]?.find(x => x.id === e.detalle.id);

function pintar() {
  menu.hidden = !e.uid;
  if (e.uid === undefined) return;
  if (!e.uid) {
    if (!$('#entrar')) vista.innerHTML = `<div class="portada">${sauce(9)}<h1>Our Way</h1></div><form id="entrar" data-f="entrar"><label>Correo<input name="correo" type="email" autocomplete="username" required></label><label>Contraseña<input name="clave" type="password" autocomplete="current-password" required></label><p class="error" role="alert"></p><button class="boton">Entrar</button></form>`;
    return;
  }
  if (e.detalle && !actual()) e.detalle = null;
  // Un cambio del otro móvil repinta la pantalla: se conserva lo que se está escribiendo y lo que está abierto.
  const campos = [...vista.querySelectorAll('input[id]')].map(i => [i.id, i.value]);
  const foco = document.activeElement?.id, abierto = $('#hechos')?.open;
  vista.innerHTML = e.detalle ? DETALLES[e.detalle.col](actual()) : PANTALLAS[e.tab]();
  for (const [id, v] of campos) { const i = document.getElementById(id); if (i) i.value = v; }
  if (foco && vista.contains(document.getElementById(foco))) document.getElementById(foco).focus({ preventScroll: true });
  if (abierto && $('#hechos')) $('#hechos').open = true;
  menu.innerHTML = TABS.map(([id, i, t]) => `<button data-a="tab" data-id="${id}" ${e.tab === id ? 'aria-current="page"' : ''}>${ico(i)}${t}</button>`).join('');
  ponerFotos();
}
const ir = cambios => { Object.assign(e, cambios); pintar(); scrollTo(0, 0); };

/* ---------- Fotos ---------- */
const fotos = new Map();
function ponerFotos() {
  for (const img of document.querySelectorAll('img[data-foto]')) {
    const { foto, v } = img.dataset, k = foto + v;
    if (!fotos.has(k)) fotos.set(k, datos.leerFoto(foto).catch(() => { fotos.delete(k); }));
    fotos.get(k).then(src => { if (src?.startsWith('data:image/')) img.src = src; });
  }
}
async function comprimir(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    // Un documento de Firestore admite 1 MiB: baja el tamaño hasta que quepa.
    for (let lado = 1280; lado >= 320; lado /= 2) {
      const f = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const src = c.toDataURL('image/jpeg', .75);
      if (src.length < 700_000) return src;
    }
    throw new Error('foto demasiado grande');
  } finally { URL.revokeObjectURL(url); }
}
function pedirFoto(col, id) {
  const i = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true });
  $('#elegir-foto')?.remove();
  i.id = 'elegir-foto';
  document.body.append(i); // iOS puede descartar un selector que no está en la página
  i.onchange = async () => {
    try {
      const img = await comprimir(i.files[0]);
      guardar(datos.guardarFoto(col, id, img));
      avisar('Foto guardada');
    } catch (err) { console.error(err); avisar('No se ha podido abrir esa foto. Prueba con otra.'); }
  };
  i.click();
}

/* ---------- Hojas (formularios) ---------- */
let alGuardar;
function abrirHoja(titulo, cuerpo, { boton = 'Guardar', guardar: g, borrar } = {}) {
  alGuardar = g;
  hoja.innerHTML = `<form data-f="hoja"><div class="cab" style="margin:0"><h2 id="hoja-titulo" style="margin:0;font-size:22px">${titulo}</h2><button type="button" data-a="cerrar" aria-label="Cerrar">${ico('x')}</button></div>${cuerpo}
<p class="error" role="alert"></p>${g ? `<button class="boton">${boton}</button>` : ''}${borrar ? `<button type="button" class="peligro" data-a="borrar" data-id="${borrar}">Borrar</button>` : ''}</form>`;
  if (!hoja.open) hoja.showModal();
  hoja.scrollTop = 0;
}
const campo = (et, name, v = '', attrs = '') => `<label>${et}<input name="${name}" value="${esc(v)}" ${attrs}></label>`;
const area = (et, name, v = '') => `<label>${et}<textarea name="${name}" maxlength="2000">${esc(v)}</textarea></label>`;
const guardarEn = (col, id, d) => { guardar(id ? datos.cambiar(col, id, d) : datos.crear(col, d)); };
const unir = (col, id) => id && e[col].find(x => x.id === id);

const HOJAS = {
  plan(id) {
    const p = unir('planes', id) ?? { fecha: e.tab === 'planes' ? e.dia : '' };
    abrirHoja(id ? 'Editar plan' : 'Nuevo plan', `${campo('¿Qué hacemos?', 'titulo', p.titulo, 'required maxlength="100"')}<div class="par">${campo('Día', 'fecha', p.fecha, 'type="date"')}${campo('Hora', 'hora', p.hora, 'type="time"')}</div>${area('Nota', 'nota', p.nota)}
${p.id && p.fecha ? `<button type="button" class="boton dos" data-a="ics" data-id="${p.id}">Añadir al calendario del iPhone</button>` : ''}`, {
      borrar: id, guardar(d) {
        if (d.hora && !d.fecha) return 'Elige también el día.';
        guardarEn('planes', id, d);
      },
    });
  },
  viaje(id) {
    const v = unir('viajes', id) ?? {};
    abrirHoja(id ? 'Editar viaje' : 'Nuevo viaje', `${campo('Destino', 'destino', v.destino, 'required maxlength="100"')}<div class="par">${campo('Ida', 'desde', v.desde, 'type="date"')}${campo('Vuelta', 'hasta', v.hasta, 'type="date"')}</div>${area('Nota', 'nota', v.nota)}`, {
      borrar: id, guardar(d) {
        if (!d.desde !== !d.hasta) return 'Pon las dos fechas, o ninguna si aún es una idea.';
        if (d.hasta < d.desde) return 'La vuelta tiene que ser después de la ida.';
        if (d.desde && diasEntre(d.desde, d.hasta) > 90) return 'El viaje puede durar 90 días como máximo.';
        guardarEn('viajes', id, d);
      },
    });
  },
  sitio(id) {
    const s = unir('sitios', id) ?? { tipo: 'comer' };
    abrirHoja(id ? 'Editar sitio' : 'Nuevo sitio', `${campo('Nombre', 'nombre', s.nombre, 'required maxlength="100"')}<label>¿Para qué?<select name="tipo"><option value="comer">Para comer</option><option value="visitar" ${s.tipo === 'visitar' ? 'selected' : ''}>Para visitar</option></select></label>
${campo('Enlace de Google Maps', 'mapa', s.mapa, 'placeholder="Compartir → Copiar enlace" autocapitalize="off"')}${campo('Día que fuimos', 'visitado', s.visitado ?? (e.visitados && !id ? isoDia() : ''), `type="date" max="${isoDia()}"`)}${area('Nota', 'nota', s.nota)}`, {
      borrar: id, guardar(d) {
        d.mapa = enlaceMapa(d.mapa);
        if (d.mapa === null) return 'Ese enlace no es de Google Maps. Déjalo vacío y se buscará por el nombre.';
        if (d.visitado > isoDia()) return 'Ese día todavía no ha llegado.';
        guardarEn('sitios', id, d);
      },
    });
  },
};

const ACCIONES = {
  tab: id => ir({ tab: id, detalle: null, dia: null }),
  volver: () => ir({ detalle: null }),
  abrir: id => { hoja.close(); ir({ tab: e.sitios.some(s => s.id === id) ? 'sitios' : 'viajes', detalle: { col: e.sitios.some(s => s.id === id) ? 'sitios' : 'viajes', id } }); },
  cerrar: () => hoja.close(),
  plan: HOJAS.plan,
  viaje: () => HOJAS.viaje(e.detalle?.id),
  sitio: () => HOJAS.sitio(e.detalle?.id),
  hecho: id => guardarEn('planes', id, { hecho: !unir('planes', id).hecho }),
  dia: id => { e.dia = e.dia === id ? null : id; pintar(); },
  mes: n => { const [a, m] = e.mes.split('-').map(Number); e.mes = isoDia(new Date(a, m - 1 + +n, 1)).slice(0, 7); e.dia = null; pintar(); },
  seg: v => ir({ visitados: !!v }),
  borrar(id) {
    if (!confirm('¿Borrarlo? No se puede recuperar.')) return;
    guardar(datos.borrar(COLS.find(c => unir(c, id)), id));
    hoja.close();
  },
  maleta: k => guardarEn('viajes', e.detalle.id, { [`maleta.${k}.ok`]: !actual().maleta[k].ok }),
  quitar: ruta => guardarEn('viajes', e.detalle.id, { [ruta]: datos.QUITAR }),
  diaviaje(d) {
    const { id } = e.detalle;
    abrirHoja(fechaBonita(d), area('¿Qué haremos?', 'texto', actual().dias?.[d]), { guardar: f => guardarEn('viajes', id, { [`dias.${d}`]: f.texto || datos.QUITAR }) });
  },
  fuimos() {
    const { id } = e.detalle;
    abrirHoja('¡Ya hemos ido!', campo('¿Qué día?', 'visitado', isoDia(), `type="date" max="${isoDia()}" required`), {
      guardar(d) { if (d.visitado > isoDia()) return 'Ese día todavía no ha llegado.'; guardarEn('sitios', id, d); e.visitados = true; },
    });
  },
  opinar() {
    const { id } = e.detalle, v = actual().votos?.[e.uid] ?? {};
    abrirHoja('Mi opinión', `<fieldset><legend>¿Cuánto te ha gustado?</legend><div class="corazones">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="nota" value="${n}" aria-label="${n} de 5" ${v.nota === n ? 'checked' : ''}>${ico('corazon')}</label>`).join('')}</div></fieldset>${area('¿Qué te ha parecido?', 'texto', v.texto)}`, {
      guardar(d) { if (!d.nota) return 'Elige cuántos corazones le das.'; guardarEn('sitios', id, { [`votos.${e.uid}`]: { nota: +d.nota, texto: d.texto } }); },
    });
  },
  foto: () => pedirFoto('sitios', e.detalle.id),
  portada: () => pedirFoto('ajustes', 'pareja'),
  azar(anterior) {
    const hoy = isoDia();
    const todo = [...e.planes.filter(p => !p.hecho && (!p.fecha || p.fecha === hoy)).map(p => ({ id: p.id, t: p.titulo, a: 'plan', s: 'De vuestros planes' })),
      ...e.sitios.filter(s => !s.visitado).map(s => ({ id: s.id, t: s.nombre, a: 'abrir', s: s.tipo === 'comer' ? 'Para comer' : 'Para visitar' }))];
    const otras = todo.filter(x => x.id !== anterior), x = (otras.length ? otras : todo)[Math.floor(Math.random() * (otras.length || todo.length))];
    abrirHoja('¿Qué hacemos hoy?', x ? `<div class="carta centro" aria-live="polite"><p class="r" style="font-size:24px">${esc(x.t)}</p><p class="s">${x.s}</p></div><button type="button" class="boton" data-a="${x.a}" data-id="${x.id}">¡Venga, vamos!</button>${otras.length ? `<button type="button" class="boton dos" data-a="azar" data-id="${x.id}">Otra idea</button>` : ''}`
      : nada('Añadid planes sin fecha o sitios por probar, y aquí saldrá uno al azar.'));
  },
  cielo() {
    const p = pareja();
    abrirHoja('Nuestro cielo', `<div class="mapa-cielo"><svg viewBox="-104 -104 208 208" role="img" aria-label="Mapa de las estrellas de aquella noche"><circle r="102" fill="#0A1C3D" stroke="#CBA2EA" stroke-width=".6"/>${svgCielo(p.instante, p.lat, p.lon, true)}</svg>
<p class="r" style="font-size:19px">Under this sky, it all began.</p><small>${fechaBonita(p.fecha, { day: 'numeric', month: 'long', year: 'numeric' })}, ${esc(p.fecha.slice(11))}</small><small>${esc(p.lugar)}</small></div>`);
  },
  ajustes() {
    const p = pareja(), [n, m] = horas(), otro = Object.keys(p.nombres ?? {}).find(u => u !== e.uid);
    abrirHoja('Ajustes', `${campo('Mi nombre', 'nombre', p.nombres?.[e.uid], 'maxlength="30"')}${otro ? `<p class="s">Tu pareja aparece como ${esc(p.nombres[otro])}.</p>` : ''}
${campo('¿Cuándo empezamos?', 'fecha', p.fecha, `type="datetime-local" max="${isoDia()}T23:59" required`)}${campo('¿Dónde?', 'lugar', p.lugar, 'maxlength="80"')}
<div class="par">${campo('Latitud', 'lat', p.lat, 'required placeholder="40.4168"')}${campo('Longitud', 'lon', p.lon, 'required placeholder="-3.7038"')}</div>
<div class="par">${campo('Modo noche desde', 'noche', n, 'type="time" required')}${campo('Hasta', 'manana', m, 'type="time" required')}</div><p class="s">El modo noche se ajusta solo en este móvil.</p>
<button type="button" class="boton dos" data-a="portada">${p.foto ? 'Cambiar nuestra foto' : 'Añadir nuestra foto'}</button><button type="button" class="peligro" data-a="salir">Cerrar sesión</button>`, {
      guardar(d) {
        const lat = parseFloat(d.lat.replace(',', '.')), lon = parseFloat(d.lon.replace(',', '.'));
        if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return 'Revisa la latitud y la longitud.';
        // shortcut: la hora se interpreta en la zona del móvil; guardar la zona si se edita la fecha estando en otro país.
        guardar(datos.guardarAjustes({ nombres: { [e.uid]: d.nombre }, fecha: d.fecha.slice(0, 16), instante: +new Date(d.fecha), lugar: d.lugar, lat, lon }));
        localStorage.noche = d.noche; localStorage.manana = d.manana;
        tema();
      },
    });
  },
  salir: () => { hoja.close(); datos.salir(); },
  async ics(id) {
    const p = unir('planes', id), f = new File([ics(p)], 'plan.ics', { type: 'text/calendar' });
    if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
    const url = URL.createObjectURL(f);
    Object.assign(document.createElement('a'), { href: url, download: 'plan.ics' }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  },
};

const ENVIOS = {
  async entrar(d, form) {
    const b = form.querySelector('.boton');
    b.disabled = true;
    try { await datos.entrar(d.correo, d.clave); } catch (err) {
      form.querySelector('.error').textContent = err.code === 'auth/network-request-failed' ? 'No hay conexión. Conéctate para entrar la primera vez.'
        : err.code === 'auth/too-many-requests' ? 'Demasiados intentos. Espera unos minutos.' : 'El correo o la contraseña no coinciden.';
    } finally { b.disabled = false; }
  },
  hoja(d, form) {
    const error = alGuardar?.(d);
    form.querySelector('.error').textContent = error ?? '';
    if (!error) { hoja.close(); pintar(); }
  },
  gastos(d, form) {
    const i = Number(d.i.replace(',', '.'));
    if (!(i > 0)) return avisar('Escribe el importe con números, por ejemplo 45,50.');
    form.reset();
    guardarEn('viajes', e.detalle.id, { [`gastos.${clave()}`]: { c: d.c, i } });
  },
  maleta(d, form) { form.reset(); guardarEn('viajes', e.detalle.id, { [`maleta.${clave()}`]: { t: d.t, ok: false } }); },
};
const clave = () => 'k' + Date.now() + Math.random().toString(36).slice(2, 6);

document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (b) ACCIONES[b.dataset.a](b.dataset.id);
  else if (ev.target === hoja) { const r = hoja.getBoundingClientRect(); if (ev.clientY < r.top) hoja.close(); }
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  const d = Object.fromEntries([...new FormData(ev.target)].map(([k, v]) => [k, k === 'clave' ? v : v.trim()]));
  ENVIOS[ev.target.dataset.f](d, ev.target);
});

/* ---------- Arranque ---------- */
let parar = [];
datos.alCambiarSesion(uid => {
  parar.forEach(f => f());
  Object.assign(e, { uid, detalle: null, tab: 'inicio', listas: new Set() });
  for (const c of COLS) e[c] = [];
  parar = uid ? COLS.map(c => datos.escuchar(c, l => { e[c] = l; e.listas.add(c); pintar(); }, err => { console.error(err); avisar(err.code === 'permission-denied' ? 'Esta cuenta no tiene permiso para ver los datos.' : 'No se han podido cargar los datos.'); })) : [];
  pintar();
});
tema();
setInterval(tema, 30_000);
let hoyPintado = isoDia();
document.addEventListener('visibilitychange', () => {
  tema();
  if (!document.hidden && hoyPintado !== isoDia()) { hoyPintado = isoDia(); pintar(); }
});
navigator.serviceWorker?.register('sw.js').catch(console.error);
