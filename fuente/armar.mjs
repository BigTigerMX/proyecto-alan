// Arma sitio/index.html (bilingüe), el favicon y el QR. Todo el texto vive aquí, español junto a inglés.
import { writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ALA, puntosBorde } from './ala.mjs';
const require = createRequire(import.meta.url);
const QR = require('qrcode');

const URL_SITIO = process.env.URL_SITIO || 'https://bigtigermx.github.io/proyecto-alan/';
const SALIDA = new URL('../', import.meta.url).pathname;
mkdirSync(SALIDA, { recursive: true });

// ---------- ayudantes de idioma
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const t = (es, en) => `<span lang="es">${es}</span><span lang="en">${en}</span>`;
const tp = (es, en, cls = '') => `<p lang="es"${cls ? ` class="${cls}"` : ''}>${es}</p><p lang="en"${cls ? ` class="${cls}"` : ''}>${en}</p>`;
const at = (nombre, es, en) => `${nombre}="${esc(es)}" data-es-${nombre}="${esc(es)}" data-en-${nombre}="${esc(en)}" data-i18n`;
const ref = (...ns) => `<sup class="refs">${ns.map((n) => `<a href="#fuente-${n}" ${at('aria-label', `Ver fuente ${n}`, `See source ${n}`)}>${n}</a>`).join('')}</sup>`;
const etiquetas = (lista) => `<ul class="etiquetas">${lista.map(([es, en]) => `<li>${t(es, en)}</li>`).join('')}</ul>`;
const dos = (n) => String(n).padStart(2, '0');

// ---------- la mariposa en SVG (misma geometría que el canvas)
const NARANJA = '#E86A1C', NARANJA_POST = '#EE7B27', VENA = '#1A140E', BLANCO = '#FBF6EA';
const ptsAnt = puntosBorde(ALA.anterior), ptsPos = puntosBorde(ALA.posterior);
function ala(id, { venas = true, puntos = true, macho = true, trazoVena = 3.4, clase = '' } = {}){
  const v = (d) => `<path d="${d}" pathLength="1" />`;
  return `<g class="${clase}">
  <clipPath id="${id}-cp"><path d="${ALA.posterior}"/></clipPath>
  <clipPath id="${id}-ca"><path d="${ALA.anterior}"/></clipPath>
  <path d="${ALA.posterior}" fill="${NARANJA_POST}"/>
  <g clip-path="url(#${id}-cp)">
    ${venas ? `<g class="venas" fill="none" stroke="${VENA}" stroke-width="${trazoVena}" stroke-linecap="round">${v(ALA.celdaPos)}${ALA.venasPos.map(v).join('')}</g>` : ''}
    <path d="${ALA.posterior}" fill="none" stroke="${VENA}" stroke-width="22"/>
  </g>
  ${macho ? `<ellipse class="mancha-macho" cx="${ALA.machos.x}" cy="${ALA.machos.y}" rx="8" ry="5" transform="rotate(${ALA.machos.giro} ${ALA.machos.x} ${ALA.machos.y})" fill="${VENA}"/>` : ''}
  ${puntos ? `<g fill="${BLANCO}">${ptsPos.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>` : ''}
  <path d="${ALA.anterior}" fill="${NARANJA}"/>
  <g clip-path="url(#${id}-ca)">
    <circle cx="${ALA.apice.x}" cy="${ALA.apice.y}" r="${ALA.apice.r}" fill="${VENA}"/>
    ${venas ? `<g class="venas" fill="none" stroke="${VENA}" stroke-width="${trazoVena}" stroke-linecap="round">${v(ALA.celdaAnt)}${ALA.venasAnt.map(v).join('')}</g>` : ''}
    <path d="${ALA.anterior}" fill="none" stroke="${VENA}" stroke-width="22"/>
    ${ALA.manchasApice.map(([x, y, rx, ry, g]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${g} ${x} ${y})" fill="#F5A04A"/>`).join('')}
  </g>
  ${puntos ? `<g fill="${BLANCO}">${ptsAnt.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4"/>`).join('')}</g>` : ''}
</g>`;
}
const cuerpo = `<g class="cuerpo">
  <path d="M-3,-42 Q-14,-80 -26,-100 M3,-42 Q14,-80 26,-100" fill="none" stroke="${VENA}" stroke-width="3" stroke-linecap="round"/>
  <circle cx="-26" cy="-100" r="4" fill="${VENA}"/><circle cx="26" cy="-100" r="4" fill="${VENA}"/>
  <ellipse cx="0" cy="46" rx="7" ry="38" fill="${VENA}"/><ellipse cx="0" cy="-6" rx="10" ry="24" fill="${VENA}"/><circle cx="0" cy="-36" r="9" fill="${VENA}"/>
  <g fill="${BLANCO}"><circle cx="-4" cy="-14" r="1.8"/><circle cx="4" cy="-14" r="1.8"/><circle cx="-5" cy="-1" r="1.8"/><circle cx="5" cy="-1" r="1.8"/><circle cx="-3" cy="-38" r="1.4"/><circle cx="3" cy="-38" r="1.4"/></g>
</g>`;
const mariposaAnimada = (id) => `<svg viewBox="-310 -150 620 350" class="mariposa-svg" aria-hidden="true" focusable="false">
  <g class="ala-i"><g transform="scale(-1 1)"><g class="aleta">${ala(id + 'i', { venas: true, macho: false, trazoVena: 5 })}</g></g></g>
  <g class="ala-d"><g class="aleta">${ala(id + 'd', { venas: true, macho: false, trazoVena: 5 })}</g></g>
  ${cuerpo}
</svg>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-310 -150 620 350"><g transform="scale(-1 1)">${ala('fi', { venas: true, puntos: false, macho: false, trazoVena: 9 })}</g>${ala('fd', { venas: true, puntos: false, macho: false, trazoVena: 9 })}${cuerpo}</svg>`;
writeFileSync(SALIDA + 'favicon.svg', favicon);

// ---------- las paradas (para el menú, el HUD y las cabeceras)
const PARADAS = [
  { id: 'especie', n: 1, tramo: 'norte', es: '¿Qué es la mariposa monarca?', en: 'What is the monarch butterfly?', mes: 'Biología', men: 'Biology' },
  { id: 'ciclo', n: 2, tramo: 'norte', es: 'Su ciclo de vida', en: 'Its life cycle', mes: 'Biología', men: 'Biology' },
  { id: 'curiosos', n: 3, tramo: 'norte', es: 'Datos curiosos', en: 'Fun facts', mes: 'Gabinete de curiosidades', men: 'Cabinet of curiosities' },
  { id: 'ruta', n: 4, tramo: 'centro', es: 'La ruta de la migración', en: 'The migration route', mes: 'Geografía', men: 'Geography' },
  { id: 'fisica', n: 5, tramo: 'centro', es: 'Física del vuelo y la navegación', en: 'The physics of flight and navigation', mes: 'Física', men: 'Physics' },
  { id: 'geometria', n: 6, tramo: 'centro', es: 'Geometría de las alas', en: 'Wing geometry', mes: 'Geometría', men: 'Geometry' },
  { id: 'numeros', n: 7, tramo: 'centro', es: 'La monarca en números', en: 'The monarch in numbers', mes: 'Matemáticas y datos', men: 'Math and data' },
  { id: 'esfuerzo', n: 8, tramo: 'centro', es: '¿Podríamos hacer el viaje de la monarca?', en: 'Could we make the monarch’s journey?', mes: 'Educación Física', men: 'Physical Education' },
  { id: 'habitat', n: 9, tramo: 'sur', es: 'Su hábitat y alimentación', en: 'Habitat and food', mes: 'Biología', men: 'Biology' },
  { id: 'quimica', n: 10, tramo: 'sur', es: 'La ciencia detrás de la monarca', en: 'The science behind the monarch', mes: 'Química y Biología', men: 'Chemistry and Biology' },
  { id: 'amenazas', n: 11, tramo: 'sur', es: '¿Qué amenaza a la mariposa monarca?', en: 'What threatens the monarch butterfly?', mes: 'Riesgos para la especie', men: 'Risks to the species' },
  { id: 'etica', n: 12, tramo: 'sur', es: '¿Por qué debemos protegerla?', en: 'Why should we protect it?', mes: 'Humanidades y Ética', men: 'Ethics and Humanities' },
  { id: 'acciones', n: 13, tramo: 'sur', es: '¿Qué podemos hacer?', en: 'What can we do?', mes: 'Manos a la obra', men: 'Let’s get to work' },
  { id: 'ingles', n: 14, tramo: 'sur', es: 'Monarch butterfly in English', en: 'Monarch butterfly, in two languages', mes: 'Inglés', men: 'English' },
];
const P = Object.fromEntries(PARADAS.map((p) => [p.id, p]));

function cabeza(id, { bajada } = {}){
  const p = P[id];
  return `<header class="parada__cabeza" data-hito="parada" data-n="${p.n}">
    <p class="pase"><span class="pase__n">${t('Parada', 'Stop')} ${dos(p.n)}</span><span class="pase__sep" aria-hidden="true"></span><span class="pase__materia">${t(p.mes, p.men)}</span></p>
    <h2 class="parada__titulo revela" id="${id}-t">${t(p.es, p.en)}</h2>
    ${bajada ? `<div class="parada__bajada revela">${bajada}</div>` : ''}
  </header>`;
}
const abrirParada = (id, extra = '') => { const p = P[id]; return `<section class="parada parada--${id}" id="${id}" data-es-nombre="${esc(p.es)}" data-en-nombre="${esc(p.en)}" aria-labelledby="${id}-t" ${extra}>`; };
const foto = (src, es, en, { cls = '', ancho = 1400, alto = 933, credito, crEn, sizes = '(min-width: 900px) 50vw, 100vw' } = {}) => `<figure class="foto revela ${cls}">
  <div class="foto__marco" style="aspect-ratio:${ancho}/${alto}"><img src="img/${src}.webp" srcset="img/${src}-m.webp ${Math.round(ancho / 2)}w, img/${src}.webp ${ancho}w" sizes="${sizes}" width="${ancho}" height="${alto}" loading="lazy" decoding="async" ${at('alt', es, en)}></div>
  <figcaption>${t(credito, crEn)}</figcaption>
</figure>`;
const numero = (n, dec = 0) => `<span class="num" data-n="${n}" data-dec="${dec}">${Number(n).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}</span>`;

// ================= SECCIONES =================

const portada = `<section class="portada" id="inicio" aria-labelledby="titulo-principal">
  <svg class="portada__mapa" viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <g class="reticula" fill="none">
      ${[...Array(9)].map((_, i) => `<path d="M${-200 + i * 175},-40 Q${500 + (i - 4) * 40},300 ${-60 + i * 140},700"/>`).join('')}
      ${[...Array(7)].map((_, i) => `<path d="M-40,${40 + i * 100} Q500,${-10 + i * 100} 1040,${40 + i * 100}"/>`).join('')}
    </g>
    <path class="portada__ruta-fantasma" d="M860,58 C850,170 760,250 700,330 C630,420 560,470 520,600"/>
    <path class="portada__ruta" d="M860,58 C850,170 760,250 700,330 C630,420 560,470 520,600" pathLength="1"/>
    <g class="portada__lugares">
      <circle cx="860" cy="58" r="6"/><circle cx="700" cy="330" r="6"/><circle cx="520" cy="600" r="8"/>
      <text x="878" y="64" text-anchor="end" dx="-36">${'<tspan lang="es">CANADÁ</tspan><tspan lang="en">CANADA</tspan>'}</text>
      <text x="718" y="336">${'<tspan lang="es">ESTADOS UNIDOS</tspan><tspan lang="en">UNITED STATES</tspan>'}</text>
      <text x="538" y="606">${'<tspan lang="es">MÉXICO</tspan><tspan lang="en">MEXICO</tspan>'}</text>
    </g>
  </svg>
  <canvas class="portada__parvada escena" data-escena="parvada" aria-hidden="true"></canvas>
  <div class="lienzo portada__grid">
    <div class="portada__texto">
      <p class="sobretitulo">${t('Proyecto escolar interdisciplinario · STEAM', 'Interdisciplinary school project · STEAM')}</p>
      <h1 class="portada__titulo" id="titulo-principal">
        <span class="linea"><span>${t('La gran travesía', 'The great journey')}</span></span>
        <span class="linea"><span>${t('de la mariposa', 'of the monarch')}</span></span>
        <span class="linea linea--acento"><span>${t('monarca', 'butterfly')}</span></span>
      </h1>
      ${tp('Un viaje de 4,000 a 4,800 kilómetros desde Canadá y Estados Unidos hasta los bosques de Michoacán y el Estado de México, explicado desde la ciencia, el arte y la tecnología por <strong>Alan, Erick, Diego, Sofía y Aime</strong>.', 'A journey of 4,000 to 4,800 kilometers from Canada and the United States to the forests of Michoacán and the State of Mexico, explained through science, art and technology by <strong>Alan, Erick, Diego, Sofía and Aime</strong>.', 'portada__bajada')}
      <div class="portada__acciones">
        <a class="boton boton--lleno" href="#plan">${t('Comenzar el viaje', 'Start the journey')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15m0 0-6-6m6 6 6-6"/></svg></a>
        <button class="boton boton--linea" type="button" data-abrir-menu>${t('Ver las 14 paradas', 'See all 14 stops')}</button>
      </div>
    </div>
    <figure class="pasaporte" ${at('aria-label', 'Pasaporte de la monarca: ficha de la especie', 'The monarch’s passport: species fact sheet')}>
      <div class="pasaporte__cinta"><span>${t('Pasaporte', 'Passport')}</span><span>${t('Norteamérica', 'North America')}</span></div>
      <div class="pasaporte__cuerpo">
        <div class="pasaporte__foto"><img src="img/portada-m.webp" srcset="img/portada-m.webp 1000w, img/portada.webp 2000w" sizes="(min-width: 900px) 34vw, 90vw" width="1000" height="716" fetchpriority="high" ${at('alt', 'Mariposa monarca con las alas extendidas sobre una planta', 'Monarch butterfly with open wings on a plant')}></div>
        <dl class="pasaporte__datos">
          <div><dt>${t('Nombre', 'Name')}</dt><dd><i>Danaus plexippus</i></dd></div>
          <div><dt>${t('Generación', 'Generation')}</dt><dd>${t('Matusalén', 'Methuselah')}</dd></div>
          <div><dt>${t('Origen', 'Origin')}</dt><dd>${t('Canadá y Estados Unidos', 'Canada and the United States')}</dd></div>
          <div><dt>${t('Destino', 'Destination')}</dt><dd>${t('Michoacán y Estado de México', 'Michoacán and the State of Mexico')}</dd></div>
          <div><dt>${t('Envergadura', 'Wingspan')}</dt><dd>9–11 cm</dd></div>
          <div><dt>${t('Peso', 'Weight')}</dt><dd>≈ 0.5 g</dd></div>
          <div class="ancho"><dt>${t('Vuelo', 'Flight')}</dt><dd>4,000–4,800 km</dd></div>
        </dl>
      </div>
      <p class="pasaporte__mrz" aria-hidden="true">P&lt;NADANAUS&lt;&lt;PLEXIPPUS&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>MONARCA&lt;&lt;CAN&lt;USA&lt;MEX&lt;&lt;4800KM&lt;&lt;&lt;&lt;&lt;&lt;&lt;</p>
      <figcaption>${t('Foto de portada: Unsplash', 'Cover photo: Unsplash')}</figcaption>
    </figure>
  </div>
</section>`;

const STEAM = [
  ['S', 'Science / Ciencia', 'Science', 'Investiga la especie, su ciclo de vida, alimentación, migración, hábitat, comportamiento y amenazas.', 'Researches the species: its life cycle, diet, migration, habitat, behavior and threats.'],
  ['T', 'Technology / Tecnología', 'Technology', 'Utiliza páginas web, mapas digitales, fuentes confiables, códigos QR, bases de datos y herramientas digitales para organizar y compartir la información.', 'Uses web pages, digital maps, reliable sources, QR codes, databases and digital tools to organize and share information.'],
  ['E', 'Engineering / Ingeniería', 'Engineering', 'Analiza cómo diseñar una página, un cartel o un producto digital que comunique la información de manera ordenada, resistente, clara y funcional.', 'Works out how to design a page, a poster or a digital product that communicates information in an orderly, robust, clear and functional way.'],
  ['A', 'Arts / Arte', 'Arts', 'Utiliza colores, imágenes, ilustraciones, tipografía, composición y diseño para comunicar la importancia de la mariposa.', 'Uses color, images, illustration, typography, composition and design to show why the butterfly matters.'],
  ['M', 'Mathematics / Matemáticas', 'Mathematics', 'Interpreta distancias, porcentajes, superficies, medidas, proporciones, gráficas y comparaciones relacionadas con la migración y la población.', 'Interprets distances, percentages, areas, measurements, proportions, charts and comparisons related to migration and population.'],
];
const plan = `<section class="parada parada--plan" id="plan" data-es-nombre="Plan de vuelo" data-en-nombre="Flight plan" aria-labelledby="plan-t">
  <div class="lienzo">
    <header class="parada__cabeza" data-hito="salida">
      <p class="pase"><span class="pase__n">Km 0</span><span class="pase__sep" aria-hidden="true"></span><span class="pase__materia">${t('Metodología del proyecto', 'Project method')}</span></p>
      <h2 class="parada__titulo revela" id="plan-t">${t('Plan de vuelo: mariposa monarca y STEAM', 'Flight plan: the monarch butterfly and STEAM')}</h2>
      <div class="parada__bajada revela">${tp('STEAM integra la Ciencia, la Tecnología, la Ingeniería, el Arte y las Matemáticas. Cada disciplina nos ayuda a comprender una parte distinta de la monarca.', 'STEAM brings together Science, Technology, Engineering, Arts and Mathematics. Each discipline helps us understand a different part of the monarch.')}</div>
    </header>
    <ol class="steam">
      ${STEAM.map(([l, es, en, des, den], i) => `<li class="steam__item revela" style="--i:${i}"><span class="steam__letra" aria-hidden="true">${l}</span><h3>${t(es, en)}</h3>${tp(des, den)}</li>`).join('')}
    </ol>
    <p class="instrucciones revela"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v15m0 0-6-6m6 6 6-6"/></svg>${t('Cómo leer esta página: baja y acompaña a la mariposa. Cada tema es una parada del viaje y el contador suma los kilómetros que llevas.', 'How to read this page: scroll down and follow the butterfly. Each topic is a stop on the journey, and the counter adds up the kilometers you’ve flown.')}</p>
  </div>
</section>`;

const tramoCabeza = (clave, n, es, en, zonaEs, zonaEn, fraseEs, fraseEn) => `<header class="tramo__cabeza lienzo" data-hito="pais" data-pais="${clave}">
  <p class="tramo__n">${t(`Tramo ${n} de 3`, `Leg ${n} of 3`)}</p>
  <p class="tramo__pais revela" aria-hidden="true">${t(es, en)}</p>
  <h2 class="tramo__zona revela">${t(zonaEs, zonaEn)}</h2>
  ${tp(fraseEs, fraseEn, 'tramo__frase revela')}
</header>`;

// ---- Parada 1
const especie = `${abrirParada('especie')}<div class="lienzo">
  ${cabeza('especie', { bajada: tp('Conoce al insecto viajero más querido de América del Norte: cómo se reconoce, de qué se alimenta y por qué su viaje es tan especial.', 'Meet North America’s best-loved traveling insect: how to recognize it, what it eats and why its journey is so special.') })}
  <div class="especie__grid">
    ${foto('ala', 'Detalle del ala de una mariposa monarca: naranja, venas negras y puntos blancos', 'Close-up of a monarch wing: orange, black veins and white dots', { cls: 'foto--grande', ancho: 1400, alto: 923, credito: 'Detalle del ala · Foto: Pexels', crEn: 'Wing detail · Photo: Pexels' })}
    <div class="prosa revela">
      ${tp('La mariposa monarca es un insecto lepidóptero de la especie <i>Danaus plexippus</i>. Se reconoce por sus alas de color naranja, sus venas negras y los puntos blancos en los bordes.', 'The monarch butterfly is a lepidopteran insect of the species <i>Danaus plexippus</i>. You can recognize it by its orange wings, black veins and the white dots along the edges.')}
      ${tp('Su ciclo de vida está formado por cuatro etapas: huevo, oruga o larva, crisálida o pupa y mariposa adulta.', 'Its life cycle has four stages: egg, caterpillar (larva), chrysalis (pupa) and adult butterfly.')}
      <dl class="ficha">
        <div><dt>${t('Nombre científico', 'Scientific name')}</dt><dd><i>Danaus plexippus</i></dd></div>
        <div><dt>${t('Grupo', 'Group')}</dt><dd>${t('Insecto lepidóptero', 'Lepidopteran insect')}</dd></div>
        <div><dt>${t('Invernada', 'Overwintering')}</dt><dd>${t('Michoacán y Estado de México', 'Michoacán and the State of Mexico')}</dd></div>
        <div><dt>${t('Planta clave', 'Key plant')}</dt><dd>${t('Algodoncillo o asclepia', 'Milkweed (Asclepias)')}</dd></div>
      </dl>
    </div>
  </div>
</div></section>`;

// ---- Parada 2
const ETAPAS = [
  ['Huevo', 'Egg', 'La hembra deposita los huevos, generalmente sobre el algodoncillo, la planta de la que se alimentará la oruga.' + ref(7), 'The female lays her eggs, usually on milkweed, the plant the caterpillar will feed on.' + ref(7)],
  ['Oruga o larva', 'Caterpillar (larva)', 'La larva se alimenta principalmente de algodoncillo o asclepia. Esta planta le permite obtener sustancias que pueden servir como defensa frente a algunos depredadores.', 'The larva feeds mainly on milkweed (Asclepias). This plant gives it substances that can serve as a defense against some predators.'],
  ['Crisálida o pupa', 'Chrysalis (pupa)', 'Dentro de la crisálida ocurre la metamorfosis: el cuerpo de la oruga se transforma poco a poco hasta convertirse en mariposa.', 'Metamorphosis happens inside the chrysalis: the caterpillar’s body gradually transforms until it becomes a butterfly.'],
  ['Mariposa adulta', 'Adult butterfly', 'Sale el adulto alado. En la generación migratoria vive más tiempo que las generaciones de verano y es la que viaja a México.', 'The winged adult emerges. In the migratory generation it lives longer than the summer generations, and it is the one that travels to Mexico.'],
];
const ICONO_ETAPA = [
  `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M14 92 C40 60 82 56 110 74 C84 96 46 104 14 92Z" fill="#5E8C4E"/><path d="M20 90 C50 76 80 72 108 75" stroke="#3E6634" stroke-width="2" fill="none"/><g class="huevo"><ellipse cx="62" cy="52" rx="14" ry="19" fill="#F3EBD0" stroke="#B9AE86" stroke-width="2"/><path d="M54 38 C52 50 52 60 55 68 M62 34 V70 M70 38 C72 50 72 60 69 68" stroke="#CFC39A" stroke-width="1.5" fill="none"/></g></svg>`,
  `<svg viewBox="0 0 120 120" aria-hidden="true"><g class="oruga">${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const x = 22 + k * 11, y = 70 + Math.sin(k * 0.9) * 5; return `<circle cx="${x}" cy="${y}" r="9" fill="${k % 2 ? '#F4D23C' : BLANCO}" stroke="${VENA}" stroke-width="3"/>`; }).join('')}<circle cx="106" cy="68" r="8" fill="${VENA}"/><path d="M104 61 l-4 -10 M110 61 l4 -10 M24 64 l-6 -8" stroke="${VENA}" stroke-width="3" stroke-linecap="round"/></g></svg>`,
  `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M60 10 V22" stroke="${VENA}" stroke-width="3"/><g class="crisalida"><path d="M60 22 C82 26 86 56 78 82 C72 100 48 100 42 82 C34 56 38 26 60 22Z" fill="#7CC59A" stroke="#4E9A6F" stroke-width="2"/><path d="M44 46 C54 50 66 50 76 46" stroke="${VENA}" stroke-width="4" fill="none"/><g fill="#E7C14B"><circle cx="46" cy="44" r="2.6"/><circle cx="74" cy="44" r="2.6"/><circle cx="52" cy="76" r="2"/><circle cx="68" cy="76" r="2"/><circle cx="60" cy="88" r="2"/></g></g></svg>`,
  `<svg viewBox="-310 -150 620 350" aria-hidden="true"><g class="adulta"><g transform="scale(-1 1)">${ala('ic-i', { venas: true, puntos: false, macho: false, trazoVena: 8 })}</g>${ala('ic-d', { venas: true, puntos: false, macho: false, trazoVena: 8 })}${cuerpo}</g></svg>`,
];
const ciclo = `${abrirParada('ciclo')}<div class="lienzo">
  ${cabeza('ciclo', { bajada: tp('Cuatro etapas que completan una de las transformaciones más hermosas de la naturaleza.', 'Four stages that make up one of nature’s most beautiful transformations.') })}
  <div class="ciclo__grid">
    <div class="linea-tiempo revela" data-linea-tiempo>
      <div class="linea-tiempo__pista" role="tablist" ${at('aria-label', 'Etapas del ciclo de vida', 'Life-cycle stages')}>
        <span class="linea-tiempo__barra" aria-hidden="true"><span></span></span>
        ${ETAPAS.map(([es, en], i) => `<button class="linea-tiempo__paso" type="button" role="tab" id="etapa-b${i}" aria-controls="etapa-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="linea-tiempo__punto" aria-hidden="true"></span><span class="linea-tiempo__num">${t('Etapa', 'Stage')} ${i + 1}</span><span class="linea-tiempo__nombre">${t(es, en)}</span></button>`).join('')}
      </div>
      <div class="linea-tiempo__paneles">
        ${ETAPAS.map(([es, en, des, den], i) => `<div class="etapa" role="tabpanel" id="etapa-${i}" aria-labelledby="etapa-b${i}" ${i === 0 ? '' : 'data-oculto'}>
          <div class="etapa__icono">${ICONO_ETAPA[i]}</div>
          <div><h3>${t(`Etapa ${i + 1} · ${es}`, `Stage ${i + 1} · ${en}`)}</h3>${tp(des, den)}</div>
        </div>`).join('')}
      </div>
    </div>
    ${foto('oruga', 'Oruga de monarca, con rayas amarillas, negras y blancas, comiendo algodoncillo', 'Monarch caterpillar with yellow, black and white stripes eating milkweed', { cls: 'foto--vertical', ancho: 1000, alto: 1501, credito: 'Oruga de monarca comiendo algodoncillo · Foto: Pexels', crEn: 'Monarch caterpillar eating milkweed · Photo: Pexels', sizes: '(min-width: 900px) 34vw, 100vw' })}
  </div>
</div></section>`;

// ---- Parada 3
const CURIOSOS = [
  ['Nombre científico', 'Scientific name', 'Su nombre científico es <i>Danaus plexippus</i>.', 'Its scientific name is <i>Danaus plexippus</i>.'],
  ['Tres colores en el ala', 'Three colors on the wing', 'Sus alas tienen colores naranja, negro y blanco.', 'Its wings are orange, black and white.'],
  ['Vida larga', 'A long life', 'La generación migratoria vive más tiempo que las generaciones de verano.', 'The migratory generation lives longer than the summer generations.'],
  ['Generación Matusalén', 'The Methuselah generation', 'La generación que migra a México es conocida como generación Matusalén.', 'The generation that migrates to Mexico is known as the Methuselah generation.'],
  ['Brújula natural', 'A natural compass', 'Puede orientarse utilizando el Sol y el campo magnético de la Tierra.', 'It can find its way using the Sun and Earth’s magnetic field.'],
  ['Menú de oruga', 'Caterpillar menu', 'Las orugas se alimentan de algodoncillo.', 'Caterpillars feed on milkweed.'],
  ['Colores que avisan', 'Warning colors', 'Sus colores pueden advertir a los depredadores.', 'Its colors can warn predators.'],
  ['Pequeña pero viajera', 'Small but well-traveled', 'Puede recorrer miles de kilómetros a pesar de su pequeño tamaño.', 'It can travel thousands of kilometers despite its small size.'],
  ['Hoteles de invierno', 'Winter hotels', 'Las colonias se agrupan en los árboles durante el invierno.', 'Colonies cluster in the trees during winter.'],
  ['Tres países, una ruta', 'Three countries, one route', 'Su migración conecta a Canadá, Estados Unidos y México.', 'Its migration connects Canada, the United States and Mexico.'],
];
const curiosos = `${abrirParada('curiosos')}<div class="lienzo">
  ${cabeza('curiosos', { bajada: tp('Diez tarjetas que esconden lo más sorprendente de la monarca. Gira cada una para descubrir el dato completo.', 'Ten cards hiding the most surprising things about the monarch. Flip each one to reveal the full fact.') })}
  <div class="cartas__barra"><button class="boton boton--linea boton--chico" type="button" data-voltear-todas>${t('Revelar todas', 'Reveal all')}</button></div>
  <ul class="cartas">
    ${CURIOSOS.map(([es, en, des, den], i) => `<li class="carta revela" style="--i:${i % 5}">
      <button class="carta__boton" type="button" aria-pressed="false" ${at('aria-label', `Dato curioso ${i + 1}: ${es}. Toca para leer el dato completo.`, `Fun fact ${i + 1}: ${en}. Tap to read the full fact.`)}>
        <span class="carta__cara carta__frente"><span class="carta__n">${dos(i + 1)}</span><span class="carta__titulo">${t(es, en)}</span><span class="carta__toca">${t('Toca para revelar', 'Tap to reveal')}</span></span>
        <span class="carta__cara carta__dorso"><span class="carta__n">${dos(i + 1)}</span><span class="carta__dato">${t(`«${des}»`, `“${den}”`)}</span></span>
      </button>
    </li>`).join('')}
  </ul>
</div></section>`;

const frontera = (de, a, esPais, enPais, codigo) => `<div class="frontera frontera--${a}" data-hito="frontera" aria-labelledby="frontera-${a}">
  <div class="frontera__linea" aria-hidden="true"></div>
  <div class="lienzo frontera__fila">
    <div class="sello" aria-hidden="true">
      <span class="sello__arriba">${t('Entrada', 'Entry')} · ${codigo}</span>
      <span class="sello__pais">${t(esPais, enPais)}</span>
      <span class="sello__abajo">Danaus plexippus</span>
    </div>
    <p class="frontera__texto" id="frontera-${a}">${t(`Cruzas la frontera: ahora vuelas sobre ${esPais === 'México' ? 'México' : 'Estados Unidos'}.`, `Border crossed: you’re now flying over ${enPais === 'Mexico' ? 'Mexico' : 'the United States'}.`)}</p>
  </div>
</div>`;

// ---- Parada 4
const ITINERARIO = [
  ['Canadá', 'Canada', 'Zona de reproducción', 'Breeding zone', 'De aquí parte la gran travesía hacia el sur.', 'The great journey south starts here.'],
  ['Estados Unidos', 'United States', 'Zona de reproducción y de ruta', 'Breeding and route zone', 'Corredor por el que cruzan durante el viaje.', 'The corridor they cross during the journey.'],
  ['México', 'Mexico', 'Zona de hibernación', 'Overwintering zone', 'Destino final donde pasan el invierno.', 'The final destination, where they spend the winter.'],
  ['Michoacán y Estado de México', 'Michoacán and the State of Mexico', 'Regiones principales de llegada', 'Main arrival regions', 'Aquí se concentran los santuarios.', 'This is where the sanctuaries are concentrated.'],
  ['Bosques de oyamel, pino y encino', 'Oyamel fir, pine and oak forests', 'Hábitat de invierno', 'Winter habitat', 'Refugio con el microclima adecuado.', 'A refuge with the right microclimate.'],
  ['Reserva de la Biosfera Mariposa Monarca', 'Monarch Butterfly Biosphere Reserve', 'Área protegida', 'Protected area', '56,259 hectáreas que protegen el fenómeno.', '56,259 hectares that protect the phenomenon.'],
];
const ruta = `${abrirParada('ruta')}<div class="lienzo">
  ${cabeza('ruta', { bajada: tp('Un viaje multigeneracional que conecta tres países y despierta la admiración de científicos y viajeros: un corredor de norte a sur en el que solo intervienen las zonas de la población oriental de la monarca.', 'A multigenerational journey that connects three countries and amazes scientists and travelers alike: a north-to-south corridor that only includes the areas used by the monarch’s eastern population.') })}
  <div class="ruta__grid">
    <div class="prosa revela">
      ${tp('Es una especie migratoria. Las poblaciones del este de América del Norte viajan desde Canadá y Estados Unidos hasta los bosques de Michoacán y del Estado de México, donde pasan el invierno.', 'It is a migratory species. Populations from eastern North America travel from Canada and the United States to the forests of Michoacán and the State of Mexico, where they spend the winter.')}
      ${tp('La mariposa monarca utiliza la posición del Sol y una brújula magnética interna para orientarse durante su migración. Algunas pueden recorrer aproximadamente entre 4,000 y 4,800 kilómetros.' + ref(7), 'The monarch uses the position of the Sun and an internal magnetic compass to find its way during migration. Some can travel roughly 4,000 to 4,800 kilometers.' + ref(7))}
      ${tp('La generación migratoria vive más tiempo que las generaciones de verano. La generación que migra a México es conocida como generación Matusalén, y las colonias se agrupan en los árboles durante el invierno.', 'The migratory generation lives longer than the summer generations. The generation that migrates to Mexico is known as the Methuselah generation, and the colonies cluster in the trees during winter.')}
      <ul class="palomitas">
        <li>${t('Se orienta con la posición del Sol', 'Navigates by the position of the Sun')}</li>
        <li>${t('Cuenta con una brújula magnética interna', 'Has an internal magnetic compass')}</li>
        <li>${t('Recorre de 4,000 a 4,800 km', 'Travels 4,000 to 4,800 km')}</li>
      </ul>
    </div>
    <ol class="itinerario revela" ${at('aria-label', 'Ruta migratoria de norte a sur', 'Migration route from north to south')}>
      <li class="itinerario__polo">${t('Norte', 'North')}</li>
      ${ITINERARIO.map(([es, en, zes, zen, des, den], i) => `<li class="itinerario__parada" style="--i:${i}"><span class="itinerario__n">${i + 1}</span><div><h3>${t(es, en)}</h3><p class="itinerario__zona">${t(zes, zen)}</p>${tp(des, den)}</div></li>`).join('')}
      <li class="itinerario__polo">${t('Sur · ≈ 4,800 km', 'South · ≈ 4,800 km')}</li>
    </ol>
  </div>
  <dl class="cifras revela">
    <div><dt>${t('Distancia aproximada', 'Approximate distance')}</dt><dd>${numero(4000)}–${numero(4800)} <small>km</small></dd></div>
    <div><dt>${t('Altitud de los bosques', 'Forest altitude')}</dt><dd>${numero(2900)}–${numero(3300)} <small>${t('msnm', 'm a.s.l.')}</small></dd></div>
    <div><dt>${t('Superficie de la reserva', 'Reserve area')}</dt><dd>${numero(56259)} <small>ha</small></dd></div>
  </dl>
  <p class="fuente-corta">${t('Fuentes: CONANP y UNESCO.', 'Sources: CONANP and UNESCO.')}${ref(2, 4, 6)}</p>
</div></section>`;

// ---- Parada 5
const fisica = `${abrirParada('fisica')}<div class="lienzo">
  ${cabeza('fisica', { bajada: tp('Con apenas medio gramo de peso, la monarca domina el aire. Dos frentes físicos explican su hazaña: cómo vuela y cómo se orienta.', 'Weighing barely half a gram, the monarch masters the air. Two areas of physics explain its feat: how it flies and how it finds its way.') })}
  <div class="fisica__grid">
    <article class="panel revela">
      <canvas class="panel__escena escena" data-escena="termica" height="260" aria-hidden="true" data-es-sust="Sustentación" data-en-sust="Lift" data-es-peso="Peso" data-en-peso="Weight" data-es-term="Corriente térmica" data-en-term="Thermal"></canvas>
      <p class="sr">${t('Animación: una mariposa sube planeando en espiral sobre una corriente de aire ascendente.', 'Animation: a butterfly glides upward in a spiral on a rising air current.')}</p>
      <h3>${t('Aerodinámica y baja carga alar', 'Aerodynamics and low wing loading')}</h3>
      ${tp('La mariposa monarca tiene una envergadura de entre 9 y 11 centímetros y pesa aproximadamente 0.5 gramos. Su bajo peso en relación con la superficie de sus alas le permite aprovechar las corrientes de aire ascendentes, llamadas corrientes térmicas.', 'The monarch has a wingspan of 9 to 11 centimeters and weighs about 0.5 grams. Its low weight relative to the surface of its wings lets it ride rising air currents, called thermals.')}
      ${tp('Estas fuerzas permiten que la mariposa planee y recorra grandes distancias durante su migración, reduciendo el esfuerzo de sus alas.', 'These forces let the butterfly glide and cover long distances during its migration, reducing the effort of its wings.')}
      ${etiquetas([['Aerodinámica', 'Aerodynamics'], ['Fuerza de sustentación', 'Lift'], ['Resistencia del aire', 'Air resistance'], ['Corrientes térmicas', 'Thermals'], ['Planeación', 'Gliding'], ['Movimiento de las alas', 'Wing movement']])}
    </article>
    <article class="panel revela">
      <svg class="brujula" viewBox="-160 -170 320 330" role="img" ${at('aria-label', 'Brújula esquemática: la monarca mantiene el rumbo sur usando el Sol y el campo magnético', 'Schematic compass: the monarch keeps a southward heading using the Sun and the magnetic field')}>
        <g class="brujula__campo" fill="none">${[52, 78, 104].map((r) => `<path d="M0,-${r + 30} C${r * 1.5},-${r} ${r * 1.5},${r} 0,${r + 30} M0,-${r + 30} C-${r * 1.5},-${r} -${r * 1.5},${r} 0,${r + 30}"/>`).join('')}</g>
        <circle class="brujula__aro" r="92"/>
        <g class="brujula__marcas">${[...Array(36)].map((_, i) => `<line x1="0" y1="-92" x2="0" y2="${i % 9 === 0 ? -78 : -86}" transform="rotate(${i * 10})"/>`).join('')}</g>
        <text class="brujula__letra" y="-58" text-anchor="middle">N</text>
        <text class="brujula__letra" y="74" text-anchor="middle">S</text>
        <g class="brujula__aguja"><path d="M0,-62 L9,0 L0,62 L-9,0Z" class="aguja-n"/><path d="M0,62 L9,0 L-9,0Z" class="aguja-s"/><circle r="6"/></g>
        <g class="brujula__sol"><g transform="translate(0 -132)"><circle r="13"/>${[...Array(8)].map((_, i) => `<line x1="0" y1="-19" x2="0" y2="-26" transform="rotate(${i * 45})"/>`).join('')}<text y="34" text-anchor="middle">${'<tspan lang="es">Sol</tspan><tspan lang="en">Sun</tspan>'}</text></g></g>
        <text class="brujula__destino" y="150" text-anchor="middle">${'<tspan lang="es">S · destinos de hibernación</tspan><tspan lang="en">S · overwintering grounds</tspan>'}</text>
      </svg>
      <h3>${t('Física de la navegación', 'The physics of navigation')}</h3>
      ${tp('La mariposa monarca utiliza la posición del Sol, la luz ultravioleta y el campo magnético terrestre para orientarse durante su recorrido migratorio.', 'The monarch uses the position of the Sun, ultraviolet light and Earth’s magnetic field to find its way along its migratory route.')}
      ${tp('Estos fenómenos le permiten mantener una dirección aproximada hacia sus zonas de hibernación, incluso cuando el cielo está nublado.', 'These phenomena let it hold an approximate heading toward its overwintering grounds, even when the sky is cloudy.')}
      ${etiquetas([['Óptica', 'Optics'], ['Electromagnetismo', 'Electromagnetism'], ['Movimiento de rotación de la Tierra', 'Earth’s rotation'], ['Orientación', 'Orientation'], ['Dirección y desplazamiento', 'Direction and displacement']])}
    </article>
  </div>
</div></section>`;

// ---- Parada 6
const geometria = `${abrirParada('geometria')}<div class="lienzo">
  ${cabeza('geometria', { bajada: tp('El ala de la monarca es un maravilloso ejercicio de ingeniería natural: polígonos, líneas y simetría perfecta.', 'The monarch’s wing is a marvel of natural engineering: polygons, lines and perfect symmetry.') })}
  <figure class="diagrama revela" data-diagrama>
    <svg viewBox="-330 -190 660 400" role="img" ${at('aria-label', 'Diagrama de un par de alas de monarca divididas por un eje de simetría, con venas que forman polígonos', 'Diagram of a pair of monarch wings split by an axis of symmetry, with veins forming polygons')}>
      <g class="diagrama__espejo">${ala('dg-i', { trazoVena: 3.4 })}</g>
      <g class="diagrama__original">${ala('dg-d', { trazoVena: 3.4 })}</g>
      ${cuerpo}
      <g class="diagrama__guias">
        <line class="eje" x1="0" y1="-182" x2="0" y2="200"/>
        <text class="guia-txt" x="10" y="-170">${'<tspan lang="es">Eje de simetría bilateral</tspan><tspan lang="en">Bilateral symmetry axis</tspan>'}</text>
        <path class="guia" d="M100,-40 L128,-140 L136,-140"/><circle class="guia-punto" cx="100" cy="-40" r="4"/>
        <text class="guia-txt" x="142" y="-136">${'<tspan lang="es">celda discal</tspan><tspan lang="en">discal cell</tspan>'}</text>
        <path class="guia" d="M${ALA.machos.x},${ALA.machos.y} L112,196 L104,196"/><circle class="guia-punto" cx="${ALA.machos.x}" cy="${ALA.machos.y}" r="4"/>
        <text class="guia-txt" x="98" y="200" text-anchor="end">${'<tspan lang="es">mancha del macho</tspan><tspan lang="en">male spot</tspan>'}</text>
      </g>
    </svg>
    <figcaption>
      <span class="diagrama__botones">
        <button class="boton boton--linea boton--chico" type="button" data-guias aria-pressed="true">${t('Ocultar eje y etiquetas', 'Hide axis and labels')}</button>
        <button class="boton boton--linea boton--chico" type="button" data-reflejar>${t('Reflejar el ala', 'Reflect the wing')}</button>
      </span>
      <span class="credito">${t('Diagrama: elaboración propia del proyecto', 'Diagram: made by the project team')}</span>
    </figcaption>
  </figure>
  <div class="dos-columnas">
    <article class="revela">
      <h3>${t('Geometría de las venas', 'The geometry of the veins')}</h3>
      ${tp('Las venas negras que recorren las alas de la mariposa forman una red de polígonos irregulares, como las celdas discales y marginales. Esta estructura funciona como una armadura ligera que distribuye las fuerzas del viento y ayuda a evitar que la membrana de las alas se rasgue.', 'The black veins running through the wings form a network of irregular polygons, such as the discal and marginal cells. This structure works like a light frame that spreads the forces of the wind and helps keep the wing membrane from tearing.')}
      ${tp('La distribución de las venas crea una estructura resistente que permite mantener la forma de las alas durante el vuelo.', 'The way the veins are arranged creates a strong structure that keeps the wings in shape during flight.')}
      ${etiquetas([['Polígonos', 'Polygons'], ['Líneas', 'Lines'], ['Vértices', 'Vertices'], ['Figuras irregulares', 'Irregular shapes'], ['Estructuras resistentes', 'Strong structures'], ['Distribución de fuerzas', 'Force distribution']])}
    </article>
    <article class="revela">
      <h3>${t('Simetría bilateral y proporciones', 'Bilateral symmetry and proportion')}</h3>
      ${tp('La mariposa monarca presenta simetría bilateral, ya que su cuerpo y sus alas tienen una forma similar a ambos lados de su eje longitudinal. Esta característica contribuye a mantener el equilibrio y la estabilidad durante el planeo.', 'The monarch has bilateral symmetry: its body and wings have a similar shape on both sides of its long axis. This helps it stay balanced and stable while gliding.')}
      ${tp('La semejanza entre ambos lados del cuerpo favorece una distribución equilibrada de las alas.', 'The likeness between both sides of the body helps keep the wings evenly balanced.')}
      ${etiquetas([['Simetría', 'Symmetry'], ['Ejes', 'Axes'], ['Proporciones', 'Proportions'], ['Figuras reflejadas', 'Reflected shapes'], ['Equilibrio', 'Balance'], ['Semejanza', 'Similarity']])}
    </article>
  </div>
</div></section>`;

// ---- Parada 7
const CUANTI = [
  ['Envergadura de las alas', 'Wingspan', `${numero(9)} a ${numero(11)}`, `${numero(9)} to ${numero(11)}`, 'centímetros', 'centimeters', 'Un tamaño similar al ancho de la mano abierta de una persona.', 'About the width of a person’s open hand.'],
  ['Peso aproximado', 'Approximate weight', numero(0.5, 1), numero(0.5, 1), 'gramos', 'grams', 'Ligerísima: apenas el peso de un pequeño clip de papel.', 'Featherlight: barely the weight of a small paper clip.'],
  ['Distancia migratoria', 'Migration distance', `${numero(4000)} a ${numero(4800)}`, `${numero(4000)} to ${numero(4800)}`, 'kilómetros', 'kilometers', 'De Canadá y Estados Unidos hasta los bosques de México.', 'From Canada and the United States to the forests of Mexico.'],
  ['Altitud de hibernación', 'Overwintering altitude', `${numero(2900)} a ${numero(3300)}`, `${numero(2900)} to ${numero(3300)}`, 'msnm', 'm above sea level', 'Bosques de montaña fríos pero protegidos del congelamiento.', 'Cold mountain forests that are sheltered from freezing.'],
  ['Reserva de la Biosfera Mariposa Monarca', 'Monarch Butterfly Biosphere Reserve', numero(56259), numero(56259), 'hectáreas', 'hectares', 'Un área protegida del tamaño de una pequeña ciudad extensa.', 'A protected area the size of a small, sprawling city.'],
  ['Densidad estimada', 'Estimated density', `≈ ${numero(21.1, 1)}`, `≈ ${numero(21.1, 1)}`, 'millones/ha', 'million/ha', 'Cantidad estimada de mariposas por hectárea durante la hibernación, aunque puede variar.' + ref(8), 'Estimated number of butterflies per hectare during overwintering, although it can vary.' + ref(8)],
];
const CUALI = [
  ['Tiene alas de color naranja con venas negras.', 'Its wings are orange with black veins.'],
  ['Presenta puntos blancos en los bordes.', 'It has white dots along the edges.'],
  ['Sus colores pueden funcionar como advertencia ante depredadores.', 'Its colors can work as a warning to predators.'],
  ['Las hembras suelen tener venas más gruesas.', 'Females usually have thicker veins.'],
  ['Los machos presentan puntos negros en las alas traseras.', 'Males have black spots on their hind wings.'],
  ['Vive en diferentes ambientes durante su ciclo.', 'It lives in different environments during its cycle.'],
  ['Forma grupos o colonias en los árboles durante el invierno.', 'It forms groups or colonies in the trees during winter.'],
  ['Se orienta mediante señales solares y magnéticas.', 'It navigates using solar and magnetic cues.'],
  ['Depende del algodoncillo durante su etapa de oruga.', 'It depends on milkweed during its caterpillar stage.'],
  ['La llegada de la monarca tiene importancia cultural para algunos pueblos originarios.', 'The monarch’s arrival has cultural importance for some Indigenous peoples.'],
];
const cuadros = (ha) => { const llenos = Math.floor(ha * 10 + 1e-9), parcial = +(ha * 10 - llenos).toFixed(2); let s = ''; for(let i = 0; i < llenos; i++) s += `<span class="cuadro" style="--i:${i}"></span>`; if(parcial > 0) s += `<span class="cuadro cuadro--parcial" style="--i:${llenos};--p:${parcial}"></span>`; return s; };
const numeros = `${abrirParada('numeros')}<div class="lienzo">
  ${cabeza('numeros', { bajada: tp('Lo que se puede medir y lo que se puede describir: cambia entre los dos tipos de dato.', 'What can be measured and what can be described: switch between the two kinds of data.') })}
  <div class="pestanas" role="tablist" ${at('aria-label', 'Cambiar tipo de dato', 'Switch data type')}>
    <button type="button" role="tab" id="pes-cuanti" aria-controls="pan-cuanti" aria-selected="true">${t('Cuantitativos', 'Quantitative')}</button>
    <button type="button" role="tab" id="pes-cuali" aria-controls="pan-cuali" aria-selected="false" tabindex="-1">${t('Cualitativos', 'Qualitative')}</button>
  </div>
  <div class="pestana" role="tabpanel" id="pan-cuanti" aria-labelledby="pes-cuanti">
    <ul class="tableros">
      ${CUANTI.map(([es, en, ves, ven, ues, uen, des, den], i) => `<li class="tablero revela" style="--i:${i % 3}"><p class="tablero__etq">${t(es, en)}</p><p class="tablero__valor">${t(ves, ven)}</p><p class="tablero__unidad">${t(ues, uen)}</p>${tp(des, den, 'tablero__nota')}</li>`).join('')}
    </ul>
  </div>
  <div class="pestana" role="tabpanel" id="pan-cuali" aria-labelledby="pes-cuali" data-oculto>
    <ol class="cualitativos">${CUALI.map(([es, en], i) => `<li><span>${dos(i + 1)}</span>${t(es, en)}</li>`).join('')}</ol>
  </div>
  <figure class="colonias revela">
    <figcaption><h3>${t('Superficie ocupada por las colonias', 'Area occupied by the colonies')}${ref(3, 4)}</h3><p class="colonias__leyenda"><span class="cuadro cuadro--muestra" aria-hidden="true"></span>${t('Cada cuadro = 0.1 hectárea, dibujado a escala', 'Each square = 0.1 hectare, drawn to scale')}</p></figcaption>
    <div class="colonias__temporadas">
      <div class="temporada"><p class="temporada__nombre">${t('Temporada 2023–2024', '2023–2024 season')}</p><p class="temporada__valor">${numero(0.9, 1)} <small>ha</small></p><p class="temporada__cambio temporada__cambio--baja">${t('−59.3% respecto a la temporada anterior', '−59.3% compared with the previous season')}</p><div class="rejilla" aria-hidden="true">${cuadros(0.9)}</div></div>
      <div class="temporada"><p class="temporada__nombre">${t('Temporada 2025–2026', '2025–2026 season')}</p><p class="temporada__valor">${numero(2.93, 2)} <small>ha</small></p><p class="temporada__cambio temporada__cambio--sube">${t('+64% respecto a la temporada anterior · nueve colonias', '+64% compared with the previous season · nine colonies')}</p><div class="rejilla" aria-hidden="true">${cuadros(2.93)}</div></div>
    </div>
    <div class="cuenta">
      <p class="cuenta__titulo">${t('Haz la cuenta', 'Do the math')}</p>
      ${tp('Si la densidad estimada es de ≈ 21.1 millones de mariposas por hectárea, entonces <strong>2.93 ha × 21.1 millones/ha ≈ 62 millones</strong> de mariposas en 2025–2026, y <strong>0.9 ha × 21.1 millones/ha ≈ 19 millones</strong> en 2023–2024. Es una estimación: la densidad puede variar.', 'If the estimated density is ≈ 21.1 million butterflies per hectare, then <strong>2.93 ha × 21.1 million/ha ≈ 62 million</strong> butterflies in 2025–2026, and <strong>0.9 ha × 21.1 million/ha ≈ 19 million</strong> in 2023–2024. It is an estimate: the density can vary.')}
    </div>
    ${tp('Nota: la superficie ocupada por las colonias es un indicador utilizado para estimar la población durante la hibernación; no representa un conteo exacto de todas las mariposas de América del Norte.', 'Note: the area occupied by the colonies is an indicator used to estimate the population during overwintering; it is not an exact count of all the butterflies in North America.', 'nota')}
  </figure>
</div></section>`;

// ---- Parada 8
const esfuerzo = `${abrirParada('esfuerzo')}<div class="lienzo">
  ${cabeza('esfuerzo', { bajada: tp('Un ejercicio de imaginación para valorar uno de los esfuerzos más grandes del reino animal.', 'An imagination exercise to appreciate one of the greatest efforts in the animal kingdom.') })}
  <div class="esfuerzo__grid">
    <div class="prosa revela">
      ${tp('Si nosotros tuviéramos que hacer el mismo viaje que las mariposas monarca, desde Canadá hasta México, sería muy cansado, porque recorreríamos aproximadamente 4,800 kilómetros.', 'If we had to make the same journey as monarch butterflies, from Canada to Mexico, it would be exhausting, because we would cover about 4,800 kilometers.')}
      ${tp('Si lo hiciéramos caminando, tardaríamos mucho tiempo y necesitaríamos descansar varias veces para recuperar energía. Durante el camino tendríamos que comer bien, tomar agua y dormir lo suficiente, porque nuestro cuerpo estaría haciendo un gran esfuerzo.', 'If we walked, it would take a very long time and we would need to rest many times to recover our energy. Along the way we would have to eat well, drink water and get enough sleep, because our bodies would be working very hard.')}
      ${tp('Seguramente sentiríamos dolor en las piernas, cansancio y agotamiento. Si lo hiciéramos en bicicleta, avanzaríamos más rápido, pero también necesitaríamos mucha resistencia y fuerza para pedalear durante tantas horas.', 'We would surely feel sore legs, tiredness and exhaustion. By bicycle we would go faster, but we would also need a lot of endurance and strength to pedal for so many hours.')}
      ${tp('Esto nos hace darnos cuenta de lo impresionante que es el viaje de las mariposas, porque aunque son pequeñas, están preparadas para recorrer grandes distancias.', 'This makes us realize how impressive the butterflies’ journey is: although they are small, they are built to travel long distances.')}
      ${tp('Nosotros también podríamos hacerlo, pero necesitaríamos prepararnos físicamente, cuidar nuestra alimentación y descansar para no agotarnos.', 'We could do it too, but we would need to train, eat well and rest so we don’t wear ourselves out.')}
    </div>
    <div class="esfuerzo__lado">
      <div class="versus revela">
        <div class="versus__lado"><h3>${t('El viaje de la mariposa', 'The butterfly’s journey')}</h3>${tp('Vuela alrededor de 4,800 km aprovechando el aire con su cuerpo ligero y sus alas amplias.', 'It flies about 4,800 km, making use of the air with its light body and broad wings.')}</div>
        <span class="versus__vs" aria-hidden="true">vs</span>
        <div class="versus__lado"><h3>${t('El esfuerzo humano', 'The human effort')}</h3>${tp('Caminando: muchos descansos, comida, agua y sueño. En bicicleta: más velocidad, pero exigiría resistencia y fuerza durante horas.', 'Walking: many breaks, food, water and sleep. By bike: faster, but it would demand endurance and strength for hours.')}</div>
      </div>
      <form class="calculadora revela" data-calculadora onsubmit="return false">
        <p class="calculadora__titulo">${t('Haz la cuenta: ¿cuántos días tardarías?', 'Do the math: how many days would it take?')}</p>
        <div class="calculadora__modos" role="radiogroup" ${at('aria-label', 'Cómo viajarías', 'How you would travel')}>
          <label><input type="radio" name="modo" value="5" checked> ${t('Caminando', 'Walking')}</label>
          <label><input type="radio" name="modo" value="15"> ${t('En bicicleta', 'By bike')}</label>
        </div>
        <label class="deslizador">${t('Velocidad', 'Speed')} <output data-salida="vel">5</output> km/h<input type="range" name="vel" min="2" max="30" step="1" value="5"></label>
        <label class="deslizador">${t('Horas de camino al día', 'Hours on the road per day')} <output data-salida="horas">8</output> h<input type="range" name="horas" min="1" max="14" step="1" value="8"></label>
        <p class="calculadora__resultado" aria-live="polite"><span class="calculadora__dias" data-salida="dias">120</span> ${t('días', 'days')}<span class="calculadora__meses">≈ <span data-salida="meses">4</span> ${t('meses', 'months')}</span></p>
        <p class="calculadora__formula">4,800 km ÷ (<span data-salida="vel">5</span> km/h × <span data-salida="horas">8</span> h) = <span data-salida="dias">120</span> ${t('días', 'days')}</p>
        ${tp('Velocidad y horas son supuestos para el ejercicio: muévelos para comparar.', 'Speed and hours are assumptions for the exercise: move them to compare.', 'calculadora__nota')}
      </form>
    </div>
  </div>
  ${etiquetas([['Resistencia', 'Endurance'], ['Fuerza', 'Strength'], ['Energía', 'Energy'], ['Alimentación', 'Nutrition'], ['Hidratación', 'Hydration'], ['Descanso', 'Rest'], ['Recuperación física', 'Physical recovery'], ['Distancia recorrida', 'Distance covered']])}
  ${tp('Esta comparación es un ejercicio para imaginar el esfuerzo del viaje: no plantea que una persona realmente recorra los 4,800 kilómetros.', 'This comparison is an exercise to imagine the effort of the journey: it does not suggest that a person should actually travel the 4,800 kilometers.', 'nota')}
</div></section>`;

// ---- Llegada (escena del bosque)
const llegada = `<section class="llegada" data-hito="pais" data-pais="sur" aria-labelledby="llegada-t">
  <canvas class="llegada__bosque escena" data-escena="bosque" aria-hidden="true"></canvas>
  <div class="lienzo llegada__texto">
    <p class="tramo__n">${t('Tramo 3 de 3', 'Leg 3 of 3')}</p>
    <p class="tramo__pais" aria-hidden="true">${t('México', 'Mexico')}</p>
    <h2 class="tramo__zona" id="llegada-t">${t('Zona de hibernación', 'Overwintering zone')}</h2>
    ${tp('Destino final donde pasan el invierno. Michoacán y Estado de México son las regiones principales de llegada: aquí se concentran los santuarios.', 'The final destination, where they spend the winter. Michoacán and the State of Mexico are the main arrival regions: this is where the sanctuaries are concentrated.', 'tramo__frase')}
    <p class="sr">${t('Animación: cientos de mariposas llegan volando y se posan en las ramas de un bosque de oyamel.', 'Animation: hundreds of butterflies fly in and settle on the branches of an oyamel fir forest.')}</p>
  </div>
</section>`;

// ---- Parada 9
const HABITAT = [
  ['Oyamel, pino y encino', 'Oyamel fir, pine and oak', 'En México, las mariposas pasan el invierno en bosques de oyamel, pino y encino, donde el clima las protege durante la hibernación.', 'In Mexico, the butterflies spend the winter in oyamel fir, pine and oak forests, where the climate protects them while they overwinter.'],
  ['Algodoncillo o asclepia', 'Milkweed (Asclepias)', 'Es la planta de la que se alimentan las orugas. De ella obtienen sustancias que pueden servir como defensa frente a algunos depredadores.', 'It is the plant caterpillars feed on. From it they get substances that can serve as a defense against some predators.'],
  ['Flores y néctar', 'Flowers and nectar', 'Las mariposas adultas necesitan flores que les den néctar durante el viaje; por eso la falta de flores es una de sus amenazas.', 'Adult butterflies need flowers that give them nectar during the journey; that is why a lack of flowers is one of the threats they face.'],
  ['Zonas de migración e hibernación', 'Migration and overwintering areas', 'La monarca depende de ambientes de Canadá, Estados Unidos y México a lo largo de todo su ciclo anual.', 'The monarch depends on environments in Canada, the United States and Mexico throughout its yearly cycle.'],
];
const habitat = `${abrirParada('habitat')}<div class="lienzo">
  ${cabeza('habitat', { bajada: tp('De la oruga al adulto, cada etapa de la monarca depende de plantas y bosques muy específicos.', 'From caterpillar to adult, every stage of the monarch depends on very specific plants and forests.') })}
  ${foto('colonia', 'Cientos de mariposas monarca posadas en ramas de coníferas en un santuario de México', 'Hundreds of monarch butterflies resting on conifer branches in a Mexican sanctuary', { cls: 'foto--panoramica', ancho: 2000, alto: 1333, credito: 'Colonias en los santuarios · Foto: Pexels', crEn: 'Colonies in the sanctuaries · Photo: Pexels', sizes: '100vw' })}
  <div class="habitat__grid">
    <ul class="habitat__lista">
      ${HABITAT.map(([es, en, des, den], i) => `<li class="revela" style="--i:${i}"><h3>${t(es, en)}</h3>${tp(des, den)}</li>`).join('')}
    </ul>
    <div class="habitat__fotos">
      ${foto('bosque', 'Bosque de coníferas entre la niebla', 'Conifer forest in the mist', { ancho: 1800, alto: 1200, credito: 'Bosque de montaña · Foto: Unsplash', crEn: 'Mountain forest · Photo: Unsplash', sizes: '(min-width: 900px) 40vw, 100vw' })}
      ${foto('nectar', 'Mariposa monarca tomando néctar de flores anaranjadas', 'Monarch butterfly drinking nectar from orange flowers', { cls: 'foto--vertical', ancho: 1000, alto: 1499, credito: 'Néctar para el viaje · Foto: Unsplash', crEn: 'Nectar for the journey · Photo: Unsplash', sizes: '(min-width: 900px) 24vw, 100vw' })}
    </div>
  </div>
</div></section>`;

// ---- Parada 10
const BIO = [['Clasificación como insecto lepidóptero.', 'Classification as a lepidopteran insect.'], ['Ciclo de vida.', 'Life cycle.'], ['Alimentación de las orugas.', 'Caterpillar diet.'], ['Migración.', 'Migration.'], ['Hábitat.', 'Habitat.'], ['Reproducción.', 'Reproduction.'], ['Adaptaciones para sobrevivir.', 'Survival adaptations.'], ['Generación Matusalén.', 'The Methuselah generation.']];
const QUI = [
  ['Algodoncillo', 'Milkweed', 'El algodoncillo contiene sustancias que pueden resultar tóxicas para algunos depredadores.', 'Milkweed contains substances that can be toxic to some predators.'],
  ['Oruga', 'Caterpillar', 'La oruga consume la planta y puede almacenar sustancias en su cuerpo.', 'The caterpillar eats the plant and can store those substances in its body.'],
  ['Mariposa', 'Butterfly', 'Los colores de la mariposa funcionan como advertencia.', 'The butterfly’s colors work as a warning.'],
  ['Defensa', 'Defense', 'La química de las plantas se relaciona con la defensa de la especie.', 'Plant chemistry is linked to the species’ defense.'],
];
const quimica = `${abrirParada('quimica')}<div class="lienzo">
  ${cabeza('quimica', { bajada: tp('Dos ciencias hermanas explican cómo una planta puede convertirse en escudo y comida al mismo tiempo.', 'Two sister sciences explain how a plant can be both a shield and a meal.') })}
  <ol class="cadena revela" ${at('aria-label', 'Química: de la planta a la defensa', 'Chemistry: from plant to defense')}>
    ${QUI.map(([es, en, des, den], i) => `<li class="cadena__eslabon" style="--i:${i}"><span class="cadena__n">${dos(i + 1)}</span><h3>${t(es, en)}</h3>${tp(des, den)}</li>`).join('')}
  </ol>
  <div class="dos-columnas">
    <article class="revela">
      <h3 class="sub">${t('Biología', 'Biology')}</h3>
      <ol class="lista-num">${BIO.map(([es, en], i) => `<li><span>${dos(i + 1)}</span>${t(es, en)}</li>`).join('')}</ol>
      ${tp('La biología estudia a la monarca de principio a fin: qué es, cómo nace, qué come, adónde viaja y cómo se adapta para sobrevivir.' + ref(7), 'Biology studies the monarch from start to finish: what it is, how it is born, what it eats, where it travels and how it adapts to survive.' + ref(7))}
    </article>
    <article class="revela">
      <h3 class="sub">${t('Química', 'Chemistry')}</h3>
      ${tp('Las cuatro ideas de la cadena de arriba son la parte química del tema: la defensa de la monarca empieza en la planta.', 'The four ideas in the chain above are the chemistry side of the topic: the monarch’s defense starts in the plant.')}
      <aside class="aviso">${tp('<strong>Aclaración importante:</strong> no todas las mariposas son completamente venenosas. Las sustancias del algodoncillo pueden ayudar a disuadir a algunos depredadores, y esa defensa depende de la química de la planta que consume la oruga.' + ref(7), '<strong>Important note:</strong> not all monarchs are fully poisonous. Milkweed substances can help deter some predators, and that defense depends on the chemistry of the plant the caterpillar eats.' + ref(7))}</aside>
    </article>
  </div>
</div></section>`;

// ---- Parada 11
const AMENAZAS = [['Pérdida y degradación de los bosques', 'Forest loss and degradation'], ['Cambio climático', 'Climate change'], ['Sequías', 'Droughts'], ['Incendios forestales', 'Wildfires'], ['Tala clandestina', 'Illegal logging'], ['Cambio de uso de suelo', 'Land-use change'], ['Uso de herbicidas y plaguicidas', 'Herbicide and pesticide use'], ['Reducción del algodoncillo', 'Loss of milkweed'], ['Falta de flores y néctar', 'Lack of flowers and nectar'], ['Actividades humanas que afectan las zonas de migración e hibernación', 'Human activities that affect migration and overwintering areas']];
const amenazas = `${abrirParada('amenazas')}<div class="lienzo">
  ${cabeza('amenazas', { bajada: tp('Comprender las amenazas es el primer paso para proteger a la monarca en los tres países de su ruta.', 'Understanding the threats is the first step to protecting the monarch in the three countries along its route.') })}
  <ol class="amenazas">${AMENAZAS.map(([es, en], i) => `<li class="revela" style="--i:${i % 2}"><span class="amenazas__n">${dos(i + 1)}</span><span class="amenazas__txt">${t(es, en)}</span><span class="amenazas__corte" aria-hidden="true"></span></li>`).join('')}</ol>
  <aside class="detalle revela">
    <h3>${t('El cambio climático, en detalle', 'Climate change, in detail')}</h3>
    ${tp('El cambio climático puede provocar temperaturas elevadas, sequías y alteraciones en la disponibilidad de las plantas que la mariposa necesita, tanto en sus zonas de reproducción como en las de hibernación.' + ref(11), 'Climate change can bring high temperatures, droughts and changes in the availability of the plants the butterfly needs, in both its breeding and overwintering areas.' + ref(11))}
  </aside>
</div></section>`;

// ---- Parada 12
const etica = `${abrirParada('etica')}<div class="lienzo">
  ${cabeza('etica', { bajada: tp('Proteger a la monarca no es solo un tema de ciencia: es también una decisión ética y social.', 'Protecting the monarch is not just a science topic: it is also an ethical and social choice.') })}
  <div class="etica__grid">
    <div class="prosa revela">
      ${tp('La ética nos invita a preguntarnos qué es lo correcto al relacionarnos con la naturaleza y con las demás personas.' + ref(1) + ' La responsabilidad social implica que empresas, instituciones y comunidades respondan por el impacto de sus acciones.' + ref(9) + ' La justicia ambiental busca que todas las comunidades puedan vivir en un ambiente sano.' + ref(10), 'Ethics invites us to ask what is right in how we relate to nature and to other people.' + ref(1) + ' Social responsibility means that companies, institutions and communities answer for the impact of their actions.' + ref(9) + ' Environmental justice seeks a healthy environment for every community.' + ref(10))}
      ${tp('También importa proteger a los defensores ambientales: las personas que dedican su vida a cuidar lugares como la Reserva de la Biosfera Mariposa Monarca. Un caso que nos hace reflexionar es el de Homero Gómez González.', 'It also matters to protect environmental defenders: people who devote their lives to caring for places like the Monarch Butterfly Biosphere Reserve. One case that makes us reflect is that of Homero Gómez González.')}
      ${etiquetas([['Ética', 'Ethics'], ['Responsabilidad social', 'Social responsibility'], ['Justicia ambiental', 'Environmental justice'], ['Respeto por la vida', 'Respect for life'], ['Cuidado de la naturaleza', 'Care for nature'], ['Responsabilidad de las instituciones', 'Institutional responsibility'], ['Participación de las comunidades', 'Community participation'], ['Protección de los defensores ambientales', 'Protection of environmental defenders']])}
    </div>
    <article class="memoria revela" id="homero" aria-labelledby="homero-t">
      <p class="memoria__eyebrow">${t('Memoria y ética ambiental', 'Memory and environmental ethics')}</p>
      <h3 id="homero-t">${t('Caso de Homero Gómez', 'The case of Homero Gómez')}</h3>
      ${tp('Una breve mención a una persona que dedicó su vida a proteger el bosque de la monarca.', 'A brief mention of a person who dedicated their life to protecting the monarch’s forest.', 'memoria__bajada')}
      ${tp('Homero Gómez González fue un defensor y administrador relacionado con la conservación de la Reserva de la Biosfera Mariposa Monarca.', 'Homero Gómez González was a defender and manager involved in the conservation of the Monarch Butterfly Biosphere Reserve.')}
      ${tp('Su muerte fue confirmada en enero de 2020. La UNESCO señaló que la causa permanecía sin aclararse y expresó preocupación por las condiciones difíciles que enfrentan quienes trabajan en la conservación.' + ref(5), 'The death of Homero Gómez González was confirmed in January 2020. UNESCO noted that the cause remained unclear and expressed concern about the difficult conditions faced by people who work in conservation.' + ref(5))}
      ${tp('<strong>Nota del equipo:</strong> no se afirma que una institución o grupo específico fuera responsable, ya que no existe una fuente oficial que lo compruebe.', '<strong>Team note:</strong> we do not claim that any specific institution or group was responsible, since no official source confirms it.', 'nota')}
    </article>
  </div>
</div></section>`;

// ---- Parada 13
const ACCIONES = [['Proteger los bosques.', 'Protect the forests.'], ['No tirar basura.', 'Don’t litter.'], ['Evitar dañar las plantas nativas.', 'Avoid harming native plants.'], ['Plantar especies que proporcionen néctar, cuando sea apropiado para la región.', 'Plant nectar-producing species, when appropriate for the region.'], ['Cuidar el algodoncillo sin introducir especies invasoras.', 'Look after milkweed without introducing invasive species.'], ['Respetar las reglas de los santuarios.', 'Follow the sanctuaries’ rules.'], ['No tocar ni molestar a las colonias.', 'Don’t touch or disturb the colonies.'], ['Informarse mediante fuentes confiables.', 'Learn from reliable sources.'], ['Compartir información responsable.', 'Share information responsibly.'], ['Apoyar organizaciones serias de conservación.', 'Support reputable conservation organizations.'], ['Reducir acciones que contribuyan al cambio climático.', 'Cut back on actions that contribute to climate change.']];
const acciones = `${abrirParada('acciones')}<div class="lienzo">
  ${cabeza('acciones', { bajada: tp('Acciones responsables al alcance de estudiantes, familias y comunidades.', 'Responsible actions within reach of students, families and communities.') })}
  <fieldset class="compromisos revela" data-compromisos>
    <legend>${t('Marca las que ya haces o te comprometes a hacer', 'Check the ones you already do or commit to doing')} <span class="compromisos__cuenta" aria-live="polite"><span data-cuenta>0</span> ${t('de', 'of')} 11</span></legend>
    <ol>${ACCIONES.map(([es, en], i) => `<li><label><input type="checkbox" value="${i}"><span class="compromisos__caja" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg></span><span class="compromisos__n">${dos(i + 1)}</span>${t(es, en)}</label></li>`).join('')}</ol>
    ${tp('Tus marcas se guardan solo en este dispositivo.', 'Your checkmarks are saved only on this device.', 'compromisos__nota')}
  </fieldset>
  ${tp('Ninguna acción por sí sola salvará a la especie: la conservación de la mariposa monarca depende de esfuerzos colectivos y constantes, en los tres países de su ruta.', 'No single action will save the species: conserving the monarch depends on steady, collective effort across the three countries on its route.', 'remate revela')}
</div></section>`;

// ---- Parada 14
const VOCAB = [['Monarch butterfly', 'mariposa monarca'], ['Migration', 'migración'], ['Habitat', 'hábitat'], ['Forest', 'bosque'], ['Wings', 'alas'], ['Flight', 'vuelo'], ['Conservation', 'conservación'], ['Climate change', 'cambio climático'], ['Endangered species', 'especie en riesgo'], ['Protect nature', 'proteger la naturaleza']];
const altavoz = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none"/></svg>`;
const ingles = `${abrirParada('ingles')}<div class="lienzo">
  ${cabeza('ingles', { bajada: tp('La migración conecta tres países y dos idiomas. Estas palabras nos ayudan a hablar del tema en inglés. Toca el altavoz para escucharlas.', 'The migration connects three countries and two languages. These words help us talk about the topic in English and in Spanish. Tap the speaker to hear them.') })}
  <ul class="vocabulario">
    ${VOCAB.map(([en, es], i) => `<li class="palabra revela" style="--i:${i % 5}">
      <p class="palabra__en" lang="en-US">${en}</p><p class="palabra__es" lang="es-MX">= ${es}</p>
      <span class="palabra__voz"><button type="button" class="voz" data-decir="${esc(en)}" data-voz="en-US" ${at('aria-label', `Escuchar «${en}» en inglés`, `Hear “${en}” in English`)}>${altavoz}<span aria-hidden="true">EN</span></button><button type="button" class="voz" data-decir="${esc(es)}" data-voz="es-MX" ${at('aria-label', `Escuchar «${es}» en español`, `Hear “${es}” in Spanish`)}>${altavoz}<span aria-hidden="true">ES</span></button></span>
    </li>`).join('')}
  </ul>
  <blockquote class="frase revela"><p lang="en-US">“Protect the monarch butterfly and its habitat.”</p><p class="frase__trad" lang="es-MX">Protege a la mariposa monarca y su hábitat.</p><button type="button" class="voz voz--grande" data-decir="Protect the monarch butterfly and its habitat." data-voz="en-US" ${at('aria-label', 'Escuchar la frase en inglés', 'Hear the sentence in English')}>${altavoz}<span>${t('Escuchar', 'Listen')}</span></button></blockquote>
  ${tp('Toda esta página también está en inglés: usa el botón <strong>ES / EN</strong> de arriba.', 'This whole page is also in Spanish: use the <strong>ES / EN</strong> button at the top.', 'nota')}
</div></section>`;

// ---- Destino
const destino = `<section class="destino" id="destino" data-hito="fin" data-es-nombre="Destino" data-en-nombre="Destination" aria-labelledby="destino-t">
  <div class="lienzo destino__fila">
    <div class="sello sello--grande" aria-hidden="true"><span class="sello__arriba">${t('Llegada', 'Arrival')} · MEX</span><span class="sello__pais">${t('México', 'Mexico')}</span><span class="sello__abajo">≈ 4,800 km</span></div>
    <div>
      <p class="pase"><span class="pase__n">${t('Destino', 'Destination')}</span><span class="pase__sep" aria-hidden="true"></span><span class="pase__materia">km ≈ 4,800</span></p>
      <h2 id="destino-t" class="destino__titulo">${t('Reserva de la Biosfera Mariposa Monarca', 'Monarch Butterfly Biosphere Reserve')}</h2>
      ${tp('56,259 hectáreas que protegen el fenómeno. Llegaste al final del viaje.', '56,259 hectares that protect the phenomenon. You’ve reached the end of the journey.')}
      <a class="boton boton--lleno" href="#inicio">${t('Volver a despegar', 'Take off again')}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V5m0 0-6 6m6-6 6 6"/></svg></a>
    </div>
  </div>
</section>`;

// ---- Bitácora: programación + comunicación + QR + fuentes
const TEC = [['HTML', 'HTML', 'Para estructurar el contenido de la página.', 'To structure the page’s content.'], ['CSS', 'CSS', 'Para diseñar la página: colores, tarjetas y animaciones.', 'To design the page: colors, cards and animations.'], ['JavaScript', 'JavaScript', 'Para botones, animaciones, navegación y elementos interactivos.', 'For buttons, animations, navigation and interactive elements.'], ['Datos organizados', 'Organized data', 'Sobre la especie, su migración, amenazas y conservación.', 'About the species, its migration, threats and conservation.'], ['Código QR', 'QR code', 'Para conectar el cartel con la página web.', 'To link the poster to the website.']];
const PRUEBA = [['#curiosos', 'Botones para mostrar datos curiosos', 'Buttons that reveal fun facts'], ['#ciclo', 'Una línea de tiempo del ciclo de vida', 'A life-cycle timeline'], ['#numeros', 'Un botón para cambiar entre datos cualitativos y cuantitativos', 'A button that switches between qualitative and quantitative data'], ['menu', 'Un menú que lleva a cada materia', 'A menu that takes you to each subject'], ['idioma', 'Un botón que cambia toda la página de idioma (ES / EN)', 'A button that switches the whole page’s language (ES / EN)'], ['#esfuerzo', 'Una calculadora del viaje', 'A journey calculator'], ['#geometria', 'Un ala que se refleja en su eje', 'A wing that reflects across its axis'], ['#ingles', 'Palabras que se pueden escuchar', 'Words you can listen to']];
const COMUNICA = [['Títulos claros', 'Clear headings'], ['Textos breves', 'Short texts'], ['Imágenes relacionadas', 'Related images'], ['Colores con buen contraste', 'High-contrast colors'], ['Lenguaje para público estudiantil', 'Language for a student audience'], ['Organización por secciones', 'Organized in sections'], ['Datos curiosos', 'Fun facts'], ['Mensajes directos', 'Direct messages'], ['Fuentes y créditos', 'Sources and credits']];
const flecha = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m0 0-5-5m5 5-5 5"/></svg>`;
const FUENTES = [
  ['Universidad Nacional Autónoma de México, LIEC. “Concepto general de ética.”', '', 'https://liec.dgb.unam.mx/index.php/integridad-academica/etica/concepto-general-de-etica'],
  ['CONANP. “Reserva de la Biosfera Mariposa Monarca.”', '', 'https://conanp.gob.mx/conanp/dominios/rbmonarca/index.php'],
  ['CONANP. “Disminuye la presencia de mariposas Monarca en los bosques mexicanos de hibernación.”', ['7 feb. 2024', 'Feb 7, 2024'], 'https://www.gob.mx/conanp/prensa/disminuye-la-presencia-de-mariposas-monarca-en-los-bosques-mexicanos-de-hibernacion'],
  ['CONANP. “La presencia de la mariposa Monarca aumenta 64% en los bosques de hibernación mexicanos.”', ['17 mar. 2026', 'Mar 17, 2026'], 'https://www.gob.mx/conanp/prensa/la-presencia-de-la-mariposa-monarca-aumenta-64-en-los-bosques-de-hibernacion-mexicanos-421583'],
  ['UNESCO. “Sadness and concern at the death of Mr Homero Gómez González.”', '', 'https://www.unesco.org/en/articles/sadness-and-concern-death-mr-homero-gomez-gonzalez'],
  ['UNESCO. “Mariposa Monarca.”', '', 'https://www.unesco.org/mab/50anniversary/es/mariposa-monarca'],
  ['National Geographic. “Mariposa monarca.”', ['14 abr. 2020', 'Apr 14, 2020'], 'https://www.nationalgeographicla.com/animales/2020/04/mariposa-monarca'],
  ['Monarch Butterfly Fund. “Estatus de la población de monarcas.”', '', 'https://monarchconservation.org/es/monarch-status/monarch-population-status'],
  ['CEPAL. “La responsabilidad social corporativa en un marco de desarrollo sostenible.”', '', 'https://www.cepal.org/es/publicaciones/5779-la-responsabilidad-social-corporativa-un-marco-desarrollo-sostenible'],
  ['Illinois Environmental Protection Agency. “Política de Justicia Ambiental.”', '', 'https://epa.illinois.gov/topics/environmental-justice/es/ej-policy.html'],
  ['Greenpeace España. “Cambio climático.”', '', 'https://es.greenpeace.org/es/trabajamos-en/cambio-climatico/'],
  ['SEMARNAT/PROFEPA. “NOM-059-SEMARNAT-2010.”', '', 'https://www.profepa.gob.mx/innovaportal/file/435/1/nom_059_semarnat_2010.pdf'],
];
const CREDITOS = [
  ['Mariposa monarca con las alas extendidas sobre una planta (portada).', 'Monarch butterfly with open wings on a plant (cover).', 'Unsplash', 'https://images.unsplash.com/photo-1768488600704-8e137df16ee2'],
  ['Detalle del ala de una mariposa monarca (¿Qué es la mariposa monarca?).', 'Close-up of a monarch wing (What is the monarch butterfly?).', 'Pexels', 'https://images.pexels.com/photos/29496452/'],
  ['Oruga de monarca alimentándose de algodoncillo (Ciclo de vida).', 'Monarch caterpillar feeding on milkweed (Life cycle).', 'Pexels', 'https://images.pexels.com/photos/30009230/'],
  ['Mariposas monarca en ramas de coníferas, Santuario Mariposa Monarca, México (Hábitat).', 'Monarch butterflies on conifer branches, Monarch Butterfly Sanctuary, Mexico (Habitat).', 'Pexels', 'https://images.pexels.com/photos/20199021/'],
  ['Bosque de coníferas entre la niebla (Hábitat).', 'Conifer forest in the mist (Habitat).', 'Unsplash', 'https://images.unsplash.com/photo-1506452305024-9d3f02d1c9b5'],
  ['Mariposa monarca libando néctar de flores (Hábitat).', 'Monarch butterfly drinking nectar from flowers (Habitat).', 'Unsplash', 'https://images.unsplash.com/photo-1573692822343-a4c703f8043c'],
];
const MATERIAS = [['Biología', 'Biology'], ['Química', 'Chemistry'], ['Física', 'Physics'], ['Geometría', 'Geometry'], ['Geografía', 'Geography'], ['Educación Física', 'Physical Education'], ['Ética y Humanidades', 'Ethics and Humanities'], ['Inglés', 'English'], ['Programación y Bases de Datos', 'Programming and Databases'], ['Técnicas de Expresión y Comunicación', 'Expression and Communication Techniques'], ['Matemáticas', 'Mathematics'], ['Metodología STEAM', 'STEAM Methodology']];

const qrSvg = await QR.toString(URL_SITIO, { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#1A140E', light: '#FBF6EA' } });
writeFileSync(SALIDA + 'qr-monarca.svg', qrSvg);
await QR.toFile(SALIDA + 'qr-monarca.png', URL_SITIO, { margin: 2, width: 1200, errorCorrectionLevel: 'M', color: { dark: '#1A140E', light: '#FFFFFF' } });

const bitacora = `<div class="bitacora">
<section class="parada parada--bitacora" id="bitacora" aria-labelledby="bitacora-t"><div class="lienzo">
  <header class="parada__cabeza">
    <p class="pase"><span class="pase__n">${t('Bitácora', 'Logbook')}</span><span class="pase__sep" aria-hidden="true"></span><span class="pase__materia">${t('Programación y Bases de Datos', 'Programming and Databases')}</span></p>
    <h2 class="parada__titulo revela" id="bitacora-t">${t('Así se hizo esta página', 'How this page was made')}</h2>
    <div class="parada__bajada revela">${tp('Esta página es también un producto de programación: así está construida.', 'This page is also a programming product: here’s how it’s built.')}</div>
  </header>
  <div class="bitacora__grid">
    <ul class="tecnologias">${TEC.map(([es, en, des, den]) => `<li class="revela"><h3>${t(es, en)}</h3>${tp(des, den)}</li>`).join('')}</ul>
    <figure class="codigo revela">
      <figcaption>${t('Ejemplo del código de esta página', 'Sample code from this page')}</figcaption>
<pre><code><span class="c-tag">&lt;section</span> <span class="c-attr">class</span>=<span class="c-str">"parada"</span> <span class="c-attr">id</span>=<span class="c-str">"ruta"</span><span class="c-tag">&gt;</span>…<span class="c-tag">&lt;/section&gt;</span>
<span class="c-sel">.tramo--sur</span> { <span class="c-attr">--fondo</span>: <span class="c-str">#0E1F17</span>; }
<span class="c-attr">km</span> = Math.<span class="c-fn">round</span>(avance * <span class="c-num">4800</span>);
boton.<span class="c-fn">addEventListener</span>(<span class="c-str">"click"</span>, revelarDato);</code></pre>
    </figure>
  </div>
  <div class="prueba revela">
    <h3>${t('Pruébalo en esta página', 'Try it on this page')}</h3>
    ${tp('Todas estas interacciones funcionan aquí mismo. Haz clic para saltar a cada una.', 'All of these interactions work right here. Click to jump to each one.')}
    <ul>${PRUEBA.map(([a, es, en]) => a.startsWith('#') ? `<li><a href="${a}">${t(es, en)}${flecha}</a></li>` : `<li><button type="button" ${a === 'menu' ? 'data-abrir-menu' : 'data-cambiar-idioma'}>${t(es, en)}${flecha}</button></li>`).join('')}</ul>
  </div>
</div></section>

<section class="parada parada--comunicar" id="comunicar" aria-labelledby="comunicar-t"><div class="lienzo">
  <header class="parada__cabeza">
    <p class="pase"><span class="pase__n">${t('Bitácora', 'Logbook')}</span><span class="pase__sep" aria-hidden="true"></span><span class="pase__materia">${t('Técnicas de Expresión y Comunicación', 'Expression and Communication Techniques')}</span></p>
    <h2 class="parada__titulo revela" id="comunicar-t">${t('Comunicar para aprender', 'Communicating to learn')}</h2>
    <div class="parada__bajada revela">${tp('Esta materia busca comunicar la información científica de forma entendible, atractiva y ordenada.', 'This subject aims to communicate scientific information in a way that is clear, engaging and well organized.')}</div>
  </header>
  <ol class="recursos">${COMUNICA.map(([es, en], i) => `<li class="revela" style="--i:${i % 3}"><span>${dos(i + 1)}</span>${t(es, en)}</li>`).join('')}</ol>
  ${tp('Con estos recursos, el proyecto convierte datos científicos en una experiencia que cualquier estudiante o visitante puede entender y disfrutar: lo importante no es solo saber, sino saber contar.', 'With these tools, the project turns scientific data into an experience any student or visitor can understand and enjoy: what matters is not just knowing, but knowing how to tell it.', 'remate revela')}
</div></section>

<section class="parada parada--qr" id="qr" aria-labelledby="qr-t"><div class="lienzo qr__fila">
  <div class="qr__codigo revela">${qrSvg.replace('<svg ', `<svg role="img" aria-labelledby="qr-alt" `).replace(/<\?xml[^>]*>/, '').replace('>', `><title id="qr-alt">QR: ${URL_SITIO}</title>`)}</div>
  <div>
    <p class="pase"><span class="pase__n">${t('Punto de acceso digital', 'Digital access point')}</span></p>
    <h2 class="parada__titulo" id="qr-t">${t('Conoce más sobre la mariposa monarca', 'Learn more about the monarch butterfly')}</h2>
    ${tp('Escanea el código QR para visitar nuestra página web y conocer más sobre la mariposa monarca, su migración, sus características, las materias relacionadas y las formas de ayudar a su conservación.', 'Scan the QR code to visit our website and learn more about the monarch butterfly, its migration, its features, the related subjects and ways to help conserve it.')}
    <p class="qr__url"><a href="${URL_SITIO}">${URL_SITIO.replace('https://', '')}</a></p>
    <div class="qr__botones">
      <button class="boton boton--lleno boton--chico" type="button" data-copiar="${URL_SITIO}">${t('Copiar enlace', 'Copy link')}</button>
      <a class="boton boton--linea boton--chico" href="qr-monarca.png" download>${t('Descargar QR para el cartel', 'Download QR for the poster')}</a>
    </div>
  </div>
</div></section>

<section class="parada parada--fuentes" id="fuentes" aria-labelledby="fuentes-t"><div class="lienzo">
  <header class="parada__cabeza">
    <p class="pase"><span class="pase__n">${t('Transparencia del proyecto', 'Project transparency')}</span></p>
    <h2 class="parada__titulo" id="fuentes-t">${t('Fuentes y créditos', 'Sources and credits')}</h2>
    <div class="parada__bajada">${tp('Todo proyecto serio reconoce de dónde viene su información. Esta es nuestra bibliografía y nuestro agradecimiento.', 'Every serious project acknowledges where its information comes from. This is our bibliography and our thanks.')}</div>
  </header>
  <div class="fuentes__grid">
    <div class="fuentes__equipo">
      <h3>${t('Integrantes del equipo', 'Team members')}</h3>
      <ul class="equipo"><li>Alan</li><li>Erick</li><li>Diego</li><li>Sofía</li><li>Aime</li></ul>
      <h3>${t('Materias relacionadas', 'Related subjects')}</h3>
      ${etiquetas(MATERIAS)}
      <h3>${t('Fecha de elaboración', 'Date')}</h3>
      <p>${t('26 de noviembre de 2026', 'November 26, 2026')}</p>
    </div>
    <div>
      <h3>${t('Fuentes de información', 'Information sources')}</h3>
      <ol class="fuentes">${FUENTES.map(([txt, fecha, url], i) => `<li id="fuente-${i + 1}"><span class="fuentes__n">${i + 1}</span><span>${txt}${fecha ? ' ' + t(fecha[0], fecha[1]) + '.' : ''} <a href="${url}" rel="noopener" target="_blank">${url.replace(/^https?:\/\//, '')}</a></span></li>`).join('')}</ol>
      <h3>${t('Créditos de imágenes', 'Image credits')}</h3>
      <ul class="creditos">${CREDITOS.map(([es, en, sitio, url]) => `<li><strong>${sitio}</strong> — ${t(es, en)} <a href="${url}" rel="noopener" target="_blank">${url.replace(/^https?:\/\//, '')}</a></li>`).join('')}
        <li>${t('Tipografías: Big Shoulders Display, Newsreader e IBM Plex Mono (Google Fonts, licencia OFL).', 'Typefaces: Big Shoulders Display, Newsreader and IBM Plex Mono (Google Fonts, OFL license).')}</li>
        <li>${t('Mapa de la ruta, diagramas, mariposas dibujadas y animaciones: elaboración propia del proyecto.', 'Route map, diagrams, drawn butterflies and animations: made by the project team.')}</li>
        <li>${t('Publicada gratis en GitHub Pages.', 'Published for free on GitHub Pages.')}</li>
      </ul>
    </div>
  </div>
</div></section>
</div>`;

const pie = `<footer class="pie">
  <div class="lienzo pie__fila">
    <div>
      <p class="pie__marca"><svg viewBox="-310 -150 620 350" aria-hidden="true"><use href="#marca"/></svg>MONARCA</p>
      <p class="pie__sub">${t('Proyecto escolar interdisciplinario STEAM', 'Interdisciplinary STEAM school project')}</p>
      ${tp('Un proyecto de Alan, Erick, Diego, Sofía y Aime sobre la mariposa monarca (<i>Danaus plexippus</i>): su vida, su viaje de 4,000 a 4,800 kilómetros y las acciones que ayudan a protegerla.', 'A project by Alan, Erick, Diego, Sofía and Aime about the monarch butterfly (<i>Danaus plexippus</i>): its life, its 4,000-to-4,800-kilometer journey and the actions that help protect it.')}
    </div>
    <nav class="pie__nav" ${at('aria-label', 'Enlaces del pie de página', 'Footer links')}>
      <a href="#plan">STEAM</a><a href="#acciones">${t('¿Cómo ayudar?', 'How to help')}</a><a href="#homero">Homero Gómez</a><a href="#qr">${t('Código QR', 'QR code')}</a><a href="#fuentes">${t('Fuentes', 'Sources')}</a>
    </nav>
  </div>
  <p class="lienzo pie__fecha">${t('Elaborado el 26 de noviembre de 2026 · Proyecto educativo sin fines de lucro', 'Made on November 26, 2026 · Non-profit educational project')}</p>
</footer>`;

const grupoMenu = (es, en, ids) => `<li class="menu__grupo"><p class="menu__tramo">${t(es, en)}</p><ol>${ids.map((id) => { const p = P[id]; return `<li><a href="#${id}"><span class="menu__n">${dos(p.n)}</span><span class="menu__nombre">${t(p.es, p.en)}</span><span class="menu__materia">${t(p.mes, p.men)}</span></a></li>`; }).join('')}</ol></li>`;
const menu = `<dialog class="menu" id="menu" aria-labelledby="menu-t">
  <div class="menu__cabeza"><p id="menu-t">${t('Las paradas del viaje', 'The stops on the journey')}</p><button type="button" class="menu__cerrar" data-cerrar-menu ${at('aria-label', 'Cerrar el menú', 'Close the menu')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <ul class="menu__lista">
    <li class="menu__grupo"><ol><li><a href="#plan"><span class="menu__n">km 0</span><span class="menu__nombre">${t('Plan de vuelo', 'Flight plan')}</span><span class="menu__materia">${t('Metodología STEAM', 'STEAM Methodology')}</span></a></li></ol></li>
    ${grupoMenu('Tramo 1 · Canadá', 'Leg 1 · Canada', ['especie', 'ciclo', 'curiosos'])}
    ${grupoMenu('Tramo 2 · Estados Unidos', 'Leg 2 · United States', ['ruta', 'fisica', 'geometria', 'numeros', 'esfuerzo'])}
    ${grupoMenu('Tramo 3 · México', 'Leg 3 · Mexico', ['habitat', 'quimica', 'amenazas', 'etica', 'acciones', 'ingles'])}
    <li class="menu__grupo"><p class="menu__tramo">${t('Bitácora', 'Logbook')}</p><ol>
      <li><a href="#bitacora"><span class="menu__n">&gt;_</span><span class="menu__nombre">${t('Así se hizo esta página', 'How this page was made')}</span><span class="menu__materia">${t('Programación · Comunicación', 'Programming · Communication')}</span></a></li>
      <li><a href="#qr"><span class="menu__n">QR</span><span class="menu__nombre">${t('Código QR', 'QR code')}</span><span class="menu__materia">${t('Punto de acceso digital', 'Digital access point')}</span></a></li>
      <li><a href="#fuentes"><span class="menu__n">[1]</span><span class="menu__nombre">${t('Fuentes y créditos', 'Sources and credits')}</span><span class="menu__materia">${t('Transparencia', 'Transparency')}</span></a></li>
    </ol></li>
  </ul>
</dialog>`;

const barra = `<header class="barra">
  <a class="barra__marca" href="#inicio" ${at('aria-label', 'Ir al inicio: Monarca, proyecto escolar STEAM', 'Go to the top: Monarch, STEAM school project')}><svg viewBox="-310 -150 620 350" aria-hidden="true"><use href="#marca"/></svg><span>MONARCA</span></a>
  <ol class="barra__tramos" aria-hidden="true"><li data-tramo-ind="norte"><span>CAN</span></li><li data-tramo-ind="centro"><span>${t('EE. UU.', 'USA')}</span></li><li data-tramo-ind="sur"><span>${t('MÉX', 'MEX')}</span></li></ol>
  <div class="barra__acciones">
    <div class="idioma" role="group" ${at('aria-label', 'Idioma de la página', 'Page language')}><button type="button" data-idioma="es" aria-pressed="true" lang="es-MX">ES</button><button type="button" data-idioma="en" aria-pressed="false" lang="en-US">EN</button></div>
    <button type="button" class="barra__menu" data-abrir-menu aria-haspopup="dialog" aria-controls="menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h10"/></svg><span>${t('Paradas', 'Stops')}</span></button>
  </div>
  <span class="barra__progreso" aria-hidden="true"><span></span></span>
</header>`;

const hud = `<aside class="hud" ${at('aria-label', 'Tu recorrido', 'Your journey')} hidden>
  <p class="hud__etq">${t('Tu recorrido', 'Your journey')}</p>
  <p class="hud__km"><span class="odo" data-odo aria-hidden="true"></span><span class="hud__unidad">km</span><span class="sr" data-odo-texto>0 km</span></p>
  <p class="hud__de">${t('de ≈ 4,800 km', 'of ≈ 4,800 km')}</p>
  <p class="hud__parada" data-parada-actual></p>
</aside>`;

const simbolos = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="marca" viewBox="-310 -150 620 350"><g transform="scale(-1 1)"><path d="${ALA.posterior}"/><path d="${ALA.anterior}"/></g><path d="${ALA.posterior}"/><path d="${ALA.anterior}"/><ellipse cx="0" cy="40" rx="12" ry="56"/></symbol></svg>`;

const html = `<!doctype html>
<html lang="es-MX" data-idioma="es" data-es-titulo="Monarca · La gran travesía de la mariposa monarca" data-en-titulo="Monarch · The great journey of the monarch butterfly" data-es-desc="Proyecto escolar STEAM de Alan, Erick, Diego, Sofía y Aime: el viaje de 4,000 a 4,800 km de la mariposa monarca, de Canadá a México, contado parada por parada." data-en-desc="A STEAM school project by Alan, Erick, Diego, Sofía and Aime: the monarch butterfly’s 4,000–4,800 km journey from Canada to Mexico, told stop by stop.">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Monarca · La gran travesía de la mariposa monarca</title>
<meta name="description" content="Proyecto escolar STEAM de Alan, Erick, Diego, Sofía y Aime: el viaje de 4,000 a 4,800 km de la mariposa monarca, de Canadá a México, contado parada por parada.">
<meta name="theme-color" content="#E4ECE8">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<meta property="og:type" content="website">
<meta property="og:title" content="Monarca · La gran travesía de la mariposa monarca">
<meta property="og:description" content="El viaje de 4,000 a 4,800 km de la mariposa monarca, de Canadá a México, contado parada por parada. En español e inglés.">
<meta property="og:url" content="${URL_SITIO}">
<meta property="og:image" content="${URL_SITIO}tarjeta.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@500;700;800;900&family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap">
<link rel="stylesheet" href="estilo.css">
<script>try{var q=new URLSearchParams(location.search).get('lang'),g=localStorage.getItem('monarca-idioma'),l=q==='en'||q==='es'?q:g;if(l==='en')document.documentElement.setAttribute('data-idioma','en');}catch(e){}</script>
<script>window.ALA=${JSON.stringify({ ...ALA, puntosAnt: ptsAnt, puntosPos: ptsPos })};</script>
<script src="viaje.js" defer></script>
</head>
<body data-tramo="norte">
${simbolos}
<a class="saltar" href="#plan">${t('Saltar al contenido', 'Skip to content')}</a>
${barra}
<main id="contenido">
${portada}
<div class="viaje" id="viaje">
  <svg class="ruta" aria-hidden="true" focusable="false"><path class="ruta__fantasma"/><path class="ruta__trazo"/><g class="ruta__hitos"></g></svg>
  <div class="mariposa-ruta" aria-hidden="true">${mariposaAnimada('mr')}</div>
  <div class="tramo tramo--norte" data-tramo="norte">
    ${plan}
    ${tramoCabeza('norte', 1, 'Canadá', 'Canada', 'Zona de reproducción', 'Breeding zone', 'De aquí parte la gran travesía hacia el sur.', 'This is where the great journey south begins.')}
    ${especie}
    ${ciclo}
    ${curiosos}
  </div>
  ${frontera('norte', 'centro', 'Estados Unidos', 'United States', 'USA')}
  <div class="tramo tramo--centro" data-tramo="centro">
    ${tramoCabeza('centro', 2, 'Estados Unidos', 'United States', 'Zona de reproducción y de ruta', 'Breeding and route zone', 'Corredor por el que cruzan durante el viaje.', 'The corridor they cross during the journey.')}
    ${ruta}
    ${fisica}
    ${geometria}
    ${numeros}
    ${esfuerzo}
  </div>
  ${frontera('centro', 'sur', 'México', 'Mexico', 'MEX')}
  <div class="tramo tramo--sur" data-tramo="sur">
    ${llegada}
    ${habitat}
    ${quimica}
    ${amenazas}
    ${etica}
    ${acciones}
    ${ingles}
    ${destino}
  </div>
</div>
${bitacora}
</main>
${pie}
${hud}
${menu}
</body>
</html>
`;
writeFileSync(SALIDA + 'index.html', html);
console.log('index.html', (html.length / 1024).toFixed(0), 'KB');
