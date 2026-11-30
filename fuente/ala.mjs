// Geometría del ala derecha de la monarca (vista superior). El cuerpo es el eje x = 0, la cabeza hacia y negativa.
// Una sola fuente para el diagrama de geometría, la mariposa de la ruta, las parvadas en canvas y el favicon.
export const ALA = {
  anterior: 'M4,-24 C60,-70 170,-120 292,-128 C302,-108 300,-62 272,-12 C252,20 230,38 204,44 C140,42 60,22 6,2 Z',
  posterior: 'M6,0 C70,-6 160,10 214,40 C238,72 222,128 178,160 C140,186 84,182 52,152 C28,126 12,72 6,20 Z',
  celdaAnt: 'M18,-14 L150,-66 L178,-40 L116,-16 L26,0 Z',
  venasAnt: ['M10,-22 C80,-72 170,-112 246,-122', 'M150,-66 L252,-122', 'M164,-56 L286,-120', 'M178,-40 L298,-96', 'M178,-40 L299,-64', 'M172,-36 L287,-34', 'M150,-28 L266,-4', 'M116,-16 L240,24', 'M70,-6 L212,42'],
  celdaPos: 'M16,12 L110,28 L126,70 L96,80 L30,52 Z',
  venasPos: ['M110,28 L212,40', 'M118,44 L232,80', 'M126,70 L222,124', 'M120,76 L178,160', 'M100,80 L126,182', 'M70,70 L84,180', 'M40,58 L52,152', 'M8,30 C14,80 22,120 30,140'],
  machos: { x: 146, y: 114, giro: 55 },
  apice: { x: 300, y: -118, r: 62 },
  manchasApice: [[254, -108, 7, 4, -30], [268, -92, 6, 3.6, -40], [279, -76, 5, 3.2, -50], [238, -100, 4, 2.6, -25]],
};

// Muestrea un trazo con sólo M, L, C y Z en coordenadas absolutas.
export function muestrear(d, paso = 2){
  const t = d.match(/[MLCZ]|-?\d+(?:\.\d+)?/g); const pts = []; let i = 0, x = 0, y = 0, x0 = 0, y0 = 0;
  const n = () => parseFloat(t[i++]);
  while(i < t.length){
    const c = t[i++];
    if(c === 'M'){ x = x0 = n(); y = y0 = n(); pts.push([x, y]); }
    else if(c === 'L'){ const a = n(), b = n(); lin(a, b); }
    else if(c === 'Z'){ lin(x0, y0); }
    else if(c === 'C'){ const a = [n(), n()], b = [n(), n()], e = [n(), n()]; const p0 = [x, y];
      for(let k = 1; k <= 40; k++){ const s = k / 40, u = 1 - s;
        pts.push([u*u*u*p0[0] + 3*u*u*s*a[0] + 3*u*s*s*b[0] + s*s*s*e[0], u*u*u*p0[1] + 3*u*u*s*a[1] + 3*u*s*s*b[1] + s*s*s*e[1]]); }
      x = e[0]; y = e[1]; }
  }
  function lin(a, b){ for(let k = 1; k <= 10; k++) pts.push([x + (a - x) * k / 10, y + (b - y) * k / 10]); x = a; y = b; }
  // reparto uniforme por longitud
  const sal = [pts[0]]; let acum = 0;
  for(let k = 1; k < pts.length; k++){ const dx = pts[k][0] - pts[k-1][0], dy = pts[k][1] - pts[k-1][1]; acum += Math.hypot(dx, dy);
    while(acum >= paso){ acum -= paso; const f = 1 - acum / Math.hypot(dx, dy); sal.push([pts[k-1][0] + dx * f, pts[k-1][1] + dy * f]); } }
  return sal;
}

// Puntos blancos del borde: a lo largo del contorno, metidos hacia dentro, salvo junto al cuerpo.
export function puntosBorde(d, sep = 12, dentro = 5.5){
  const m = muestrear(d, 1); const cx = m.reduce((s, p) => s + p[0], 0) / m.length, cy = m.reduce((s, p) => s + p[1], 0) / m.length;
  const sal = [];
  for(let k = 0; k < m.length; k += sep){
    const a = m[Math.max(0, k - 2)], b = m[Math.min(m.length - 1, k + 2)]; const p = m[k];
    if(p[0] < 34) continue;
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if((cx - p[0]) * nx + (cy - p[1]) * ny < 0){ nx = -nx; ny = -ny; }
    sal.push([+(p[0] + nx * dentro).toFixed(1), +(p[1] + ny * dentro).toFixed(1)]);
  }
  return sal;
}
