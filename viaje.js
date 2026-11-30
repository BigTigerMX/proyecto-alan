/* Monarca · La gran travesía — todo el movimiento y la interacción de la página.
   Sin dependencias. Un solo requestAnimationFrame mueve la mariposa de la ruta y los lienzos;
   cada lienzo sólo se dibuja mientras está en pantalla. Con «reducir movimiento» todo queda quieto
   y completo, y sin JavaScript el contenido entero se lee igual. */
(() => {
  'use strict';
  const D = document, R = D.documentElement, W = window;
  R.classList.add('js');
  const $ = (s, c = D) => c.querySelector(s), $$ = (s, c = D) => [...c.querySelectorAll(s)];
  const mq = W.matchMedia('(prefers-reduced-motion: reduce)');
  let quieto = mq.matches;
  if(mq.addEventListener) mq.addEventListener('change', (e) => { quieto = e.matches; });
  const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
  const fmt = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const idioma = () => (R.dataset.idioma === 'en' ? 'en' : 'es');
  const KM_TOTAL = 4800;

  /* ================= idioma ================= */
  function ponerIdioma(l, { recordar = true } = {}){
    R.dataset.idioma = l;
    R.lang = l === 'en' ? 'en' : 'es-MX';
    D.title = R.getAttribute(`data-${l}-titulo`) || D.title;
    const m = $('meta[name="description"]'); if(m) m.content = R.getAttribute(`data-${l}-desc`) || m.content;
    const pre = `data-${l}-`;
    for(const el of $$('[data-i18n]')) for(const a of el.getAttributeNames()) if(a.startsWith(pre)) el.setAttribute(a.slice(pre.length), el.getAttribute(a));
    for(const b of $$('.idioma button')) b.setAttribute('aria-pressed', String(b.dataset.idioma === l));
    if(recordar){
      guardar('monarca-idioma', l);
      try { const u = new URL(location.href); if(l === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang'); history.replaceState(history.state, '', u); } catch {}
    }
    D.dispatchEvent(new CustomEvent('idioma', { detail: l }));
  }
  for(const b of $$('.idioma button')) b.addEventListener('click', () => ponerIdioma(b.dataset.idioma));
  for(const b of $$('[data-cambiar-idioma]')) b.addEventListener('click', () => ponerIdioma(idioma() === 'es' ? 'en' : 'es'));
  ponerIdioma(idioma(), { recordar: false });

  /* ================= menú ================= */
  const menu = $('#menu');
  const abrirMenu = () => { if(typeof menu.showModal === 'function') menu.showModal(); else menu.setAttribute('open', ''); };
  const cerrarMenu = () => { if(typeof menu.close === 'function') menu.close(); else menu.removeAttribute('open'); };
  for(const b of $$('[data-abrir-menu]')) b.addEventListener('click', abrirMenu);
  $('[data-cerrar-menu]').addEventListener('click', cerrarMenu);
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if(a){
      e.preventDefault(); cerrarMenu();
      const destino = $(a.hash);
      if(destino) requestAnimationFrame(() => { destino.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' }); try { history.pushState(null, '', a.hash); } catch {} });
      return;
    }
    const r = menu.getBoundingClientRect();
    if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrarMenu();
  });

  /* ================= aparecer al entrar ================= */
  const conIO = 'IntersectionObserver' in W;
  const vistos = $$('.revela, .foto, .sello, .colonias, .itinerario, .cadena, .amenazas li');
  if(conIO){
    const io = new IntersectionObserver((es) => { for(const e of es) if(e.isIntersecting){ e.target.classList.add('visto'); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    vistos.forEach((el) => io.observe(el));
  } else vistos.forEach((el) => el.classList.add('visto'));

  /* números que cuentan */
  const contar = (el) => {
    const n = parseFloat(el.dataset.n), dec = +el.dataset.dec || 0, t0 = performance.now(), dur = 1300 + Math.min(900, Math.log10(n + 1) * 220);
    const paso = (ahora) => { const p = Math.min(1, (ahora - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(n * e, dec); if(p < 1) requestAnimationFrame(paso); else el.textContent = fmt(n, dec); };
    requestAnimationFrame(paso);
  };
  if(conIO && !quieto){
    const ioN = new IntersectionObserver((es) => { for(const e of es) if(e.isIntersecting){ contar(e.target); ioN.unobserve(e.target); } }, { threshold: 0.6 });
    $$('.num').forEach((el) => ioN.observe(el));
  }

  /* ================= la mariposa en canvas ================= */
  const A = W.ALA;
  const P2 = (d) => new Path2D(d);
  const pAnt = P2(A.anterior), pPos = P2(A.posterior), venasA = [A.celdaAnt, ...A.venasAnt].map(P2), venasP = [A.celdaPos, ...A.venasPos].map(P2);
  const TINTA = '#1A140E';
  function pintarAla(c, detalle){
    c.fillStyle = '#EE7B27'; c.fill(pPos);
    c.save(); c.clip(pPos); c.strokeStyle = TINTA; c.lineCap = 'round';
    if(detalle){ c.lineWidth = 7; venasP.forEach((v) => c.stroke(v)); }
    c.lineWidth = 28; c.stroke(pPos); c.restore();
    c.fillStyle = '#E86A1C'; c.fill(pAnt);
    c.save(); c.clip(pAnt); c.fillStyle = TINTA; c.beginPath(); c.arc(A.apice.x, A.apice.y, A.apice.r, 0, 7); c.fill();
    c.strokeStyle = TINTA; c.lineCap = 'round';
    if(detalle){ c.lineWidth = 7; venasA.forEach((v) => c.stroke(v)); }
    c.lineWidth = 28; c.stroke(pAnt); c.restore();
    if(detalle){ c.fillStyle = '#FBF6EA'; for(const [x, y] of A.puntosAnt.concat(A.puntosPos)){ c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); } }
  }
  function cuerpo(c){
    c.fillStyle = TINTA;
    c.beginPath(); c.ellipse(0, 46, 8, 40, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(0, -6, 11, 25, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(0, -36, 10, 0, 7); c.fill();
    c.strokeStyle = TINTA; c.lineWidth = 5; c.beginPath(); c.moveTo(-3, -42); c.quadraticCurveTo(-14, -80, -26, -100); c.moveTo(3, -42); c.quadraticCurveTo(14, -80, 26, -100); c.stroke();
  }
  // Sprites: F fotogramas del aleteo, vistos desde arriba, más uno de alas cerradas (posada).
  function hacerSprites(escala, detalle, F = 12){
    const w = Math.ceil(640 * escala), h = Math.ceil(360 * escala), cx = w / 2, cy = 152 * escala;
    const fotos = [];
    for(let k = 0; k < F; k++){
      const ab = 0.14 + 0.86 * (0.5 + 0.5 * Math.cos((2 * Math.PI * k) / F));
      const cv = D.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d');
      c.translate(cx, cy); c.scale(escala, escala);
      c.save(); c.scale(-ab, 1); pintarAla(c, detalle); c.restore();
      c.save(); c.scale(ab, 1); pintarAla(c, detalle); c.restore();
      cuerpo(c); fotos.push(cv);
    }
    const cv = D.createElement('canvas'); cv.width = Math.ceil(260 * escala); cv.height = Math.ceil(300 * escala);
    const c = cv.getContext('2d'); c.translate(cv.width * 0.5, cv.height * 0.12); c.scale(escala, escala); c.rotate(Math.PI / 2 + 0.25);
    c.scale(0.8, 0.8); c.fillStyle = '#C97A34'; c.fill(pPos); c.fillStyle = '#D9893C'; c.fill(pAnt); c.strokeStyle = TINTA; c.lineWidth = 16; c.stroke(pAnt); c.stroke(pPos);
    c.lineWidth = 6; venasA.slice(1, 5).forEach((v) => c.stroke(v));
    return { fotos, posada: cv, w, h, cx, cy };
  }
  const ajustar = (cv, tope = 1.75) => { const dpr = Math.min(W.devicePixelRatio || 1, tope); const w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); return { c, w, h, dpr }; };
  const azar = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

  /* ================= escenas (lienzos) ================= */
  const escenas = [];
  const ioEsc = conIO ? new IntersectionObserver((es) => { for(const e of es){ const s = escenas.find((x) => x.el === e.target); if(s){ s.visible = e.isIntersecting; if(s.visible && quieto) s.quieta(); } } }, { rootMargin: '120px 0px' }) : null;
  function escena(el, fabrica){
    if(!el) return; const s = fabrica(el); s.el = el; s.visible = !ioEsc; escenas.push(s); if(ioEsc) ioEsc.observe(el);
    s.medir(); if(quieto) s.quieta();
  }

  // --- 1. Parvada de la portada: vuelan hacia el suroeste, como en la ruta real.
  escena($('[data-escena="parvada"]'), (cv) => {
    let c, w, h, bs = [], sp = null, caja = [0, 0, 0, 0]; const r = azar(11);
    const nueva = (inicio) => { const z = 0.3 + r() * 0.7; return { x: inicio ? r() * w : w * (0.35 + r() * 0.75), y: inicio ? r() * h : -50 - r() * 140, z, fase: r() * 12, vel: 26 + 46 * z, deriva: r() * 6.3, frec: 13 + r() * 6, planeo: 0 }; };
    const s = {
      medir(){ ({ c, w, h } = ajustar(cv)); const tx = $('.portada__texto'), rc = cv.getBoundingClientRect(), rt = tx.getBoundingClientRect(); caja = [rt.left - rc.left, rt.top - rc.top, rt.right - rc.left, rt.bottom - rc.top]; if(!sp) sp = hacerSprites(0.2 * Math.min(W.devicePixelRatio || 1, 1.75), true); const n = w < 700 ? 9 : 16; if(bs.length !== n) bs = Array.from({ length: n }, () => nueva(true)); bs.sort((a, b) => a.z - b.z); },
      dibujar(dt, t){
        c.clearRect(0, 0, w, h);
        const base = Math.atan2(1, -0.62);
        for(const b of bs){
          const dir = base + 0.55 * Math.sin(t * 0.45 + b.deriva);
          b.x += Math.cos(dir) * b.vel * dt; b.y += Math.sin(dir) * b.vel * dt;
          if(b.planeo > 0) b.planeo -= dt; else { b.fase += b.frec * dt; if(r() < dt * 0.22) b.planeo = 0.5 + r() * 0.9; }
          if(b.y > h + 70 || b.x < -90) Object.assign(b, nueva(false));
          pinta(b, dir);
        }
      },
      quieta(){ c.clearRect(0, 0, w, h); for(const b of bs) pinta(b, Math.atan2(1, -0.62)); },
    };
    function pinta(b, dir){
      const f = b.planeo > 0 ? 0 : Math.floor(b.fase) % sp.fotos.length; const k = (0.42 + 0.7 * b.z) / Math.min(W.devicePixelRatio || 1, 1.75);
      const fuera = Math.max(caja[0] - b.x, b.x - caja[2], caja[1] - b.y, b.y - caja[3]), tenue = fuera > 0 ? Math.min(1, 0.25 + fuera / 60) : 0.25;
      c.save(); c.globalAlpha = (0.5 + 0.5 * b.z) * tenue; c.translate(b.x, b.y); c.rotate(dir + Math.PI / 2); c.scale(k, k);
      c.drawImage(sp.fotos[f], -sp.cx, -sp.cy); c.restore();
    }
    return s;
  });

  // --- 2. Corriente térmica: el aire sube y la mariposa planea en espiral.
  escena($('[data-escena="termica"]'), (cv) => {
    let c, w, h, aire = [], sp = null, th = 0, y = 0; const r = azar(5);
    const etq = (k) => cv.getAttribute(`data-${idioma()}-${k}`);
    const s = {
      medir(){ ({ c, w, h } = ajustar(cv, 2)); if(!sp) sp = hacerSprites(0.16 * Math.min(W.devicePixelRatio || 1, 2), true); aire = Array.from({ length: 42 }, () => ({ x: w / 2 + (r() - 0.5) * w * 0.62, y: r() * h, v: 26 + r() * 40, f: r() * 6 })); y = h * 0.8; },
      dibujar(dt, t){ c.clearRect(0, 0, w, h); avanzar(dt, t); pintar(t); },
      quieta(){ c.clearRect(0, 0, w, h); pintar(1.2); },
    };
    function avanzar(dt){ for(const p of aire){ p.y -= p.v * dt; if(p.y < -20){ p.y = h + 10; p.x = w / 2 + (r() - 0.5) * w * 0.62; } } th += dt * 1.15; y -= dt * 16; if(y < h * 0.22) y = h * 0.86; }
    function pintar(t){
      c.strokeStyle = 'rgba(163,65,10,.30)'; c.lineWidth = 1.6; c.lineCap = 'round';
      for(const p of aire){ c.beginPath(); for(let k = 0; k < 6; k++){ const yy = p.y + k * 7, xx = p.x + Math.sin((yy + t * 40) * 0.03 + p.f) * 6; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
      const rx = Math.min(w * 0.22, 90), x = w / 2 + Math.cos(th) * rx, prof = Math.sin(th);
      const dir = Math.atan2(-16, -rx * 1.15 * Math.sin(th));
      const k = (0.85 + 0.22 * prof) / Math.min(W.devicePixelRatio || 1, 2);
      // fuerzas
      c.strokeStyle = TINTA; c.fillStyle = TINTA; c.lineWidth = 2;
      flecha(x, y - 18, x, y - 62); flecha(x, y + 18, x, y + 44);
      c.font = '600 11px "IBM Plex Mono", monospace'; c.textAlign = 'left';
      c.fillText(etq('sust').toUpperCase(), x + 8, y - 54); c.fillText(etq('peso').toUpperCase(), x + 8, y + 42);
      c.save(); c.translate(x, y); c.rotate(dir + Math.PI / 2); c.scale(k, k);
      const f = Math.sin(t * 2) > 0.55 ? Math.floor(t * 14) % sp.fotos.length : 0; c.drawImage(sp.fotos[f], -sp.cx, -sp.cy); c.restore();
      c.fillStyle = '#A3410A'; c.textAlign = 'center'; c.fillText('↑ ' + etq('term').toUpperCase() + ' ↑', w / 2, h - 12);
    }
    function flecha(x1, y1, x2, y2){ c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 8 * Math.cos(a - 0.45), y2 - 8 * Math.sin(a - 0.45)); c.lineTo(x2 - 8 * Math.cos(a + 0.45), y2 - 8 * Math.sin(a + 0.45)); c.closePath(); c.fill(); }
    D.addEventListener('idioma', () => { if(quieto) s.quieta(); });
    return s;
  });

  // --- 3. Llegada: cientos de monarcas bajan y se posan en un bosque de oyamel.
  escena($('[data-escena="bosque"]'), (cv) => {
    let c, w, h, dpr, fondo, nieblaFrente, sp, spots = [], bs = [], reloj = 0;
    const s = {
      medir(){
        ({ c, w, h, dpr } = ajustar(cv, 1.5));
        sp = hacerSprites(0.052 * dpr, false, 8);
        pintarFondo(); poblar();
      },
      dibujar(dt){ reloj += dt; c.clearRect(0, 0, w, h); c.drawImage(fondo, 0, 0, w, h); for(const b of bs) mover(b, dt); for(const b of bs) pintar(b); c.drawImage(nieblaFrente, 0, 0, w, h); },
      quieta(){ for(const b of bs){ if(!b.libre){ b.x = b.tx; b.y = b.ty; b.estado = 'posada'; } else { b.x = b.ax + Math.cos(b.f) * 60; b.y = b.ay + Math.sin(b.f) * 30; b.estado = 'vuela'; } } reloj = 99; c.clearRect(0, 0, w, h); c.drawImage(fondo, 0, 0, w, h); for(const b of bs) pintar(b); c.drawImage(nieblaFrente, 0, 0, w, h); },
    };
    function pintarFondo(){
      const r = azar(23);
      fondo = D.createElement('canvas'); fondo.width = Math.round(w * dpr); fondo.height = Math.round(h * dpr);
      const f = fondo.getContext('2d'); f.scale(dpr, dpr);
      const cielo = f.createLinearGradient(0, 0, 0, h); cielo.addColorStop(0, '#06100B'); cielo.addColorStop(0.32, '#0C1C14'); cielo.addColorStop(0.56, '#2C4537'); cielo.addColorStop(0.76, '#1A2E23'); cielo.addColorStop(1, '#0E1F17');
      f.fillStyle = cielo; f.fillRect(0, 0, w, h);
      const sol = f.createRadialGradient(w * 0.8, h * 0.5, 0, w * 0.8, h * 0.5, Math.max(w, h) * 0.6); sol.addColorStop(0, 'rgba(255,170,90,.26)'); sol.addColorStop(1, 'rgba(255,170,90,0)');
      f.fillStyle = sol; f.fillRect(0, 0, w, h);
      // cordillera
      f.fillStyle = '#22392C'; f.beginPath(); f.moveTo(0, h); for(let x = 0; x <= w + 20; x += 20) f.lineTo(x, h * 0.56 + Math.sin(x * 0.006) * h * 0.04 + Math.sin(x * 0.021 + 2) * h * 0.015); f.lineTo(w, h); f.fill();
      const capas = [{ c: '#2A4335', e: 0.2, sep: 34, base: 0.8 }, { c: '#1C3227', e: 0.28, sep: 52, base: 0.88 }, { c: '#10221A', e: 0.38, sep: 84, base: 0.97 }, { c: '#050D09', e: 0.5, sep: 132, base: 1.06 }];
      spots = [];
      capas.forEach((cap, i) => {
        for(let x = -40 + r() * cap.sep; x < w + 60; x += cap.sep * (0.7 + r() * 0.6)){
          const alto = h * cap.e * (0.8 + r() * 0.35), ancho = alto * (0.36 + r() * 0.1);
          arbol(f, x, h * cap.base, alto, ancho, cap.c, r, i === capas.length - 1 ? spots : null);
        }
        if(i < capas.length - 1){ const g = f.createLinearGradient(0, h * 0.45, 0, h); g.addColorStop(0, 'rgba(150,180,160,0)'); g.addColorStop(1, 'rgba(150,180,160,.10)'); f.fillStyle = g; f.fillRect(0, h * 0.45, w, h * 0.55); }
      });
      nieblaFrente = D.createElement('canvas'); nieblaFrente.width = fondo.width; nieblaFrente.height = fondo.height;
      const n = nieblaFrente.getContext('2d'); n.scale(dpr, dpr); const g = n.createLinearGradient(0, h * 0.72, 0, h); g.addColorStop(0, 'rgba(14,31,23,0)'); g.addColorStop(1, 'rgba(14,31,23,1)'); n.fillStyle = g; n.fillRect(0, h * 0.72, w, h * 0.28);
      // velo detrás del texto, para que las mariposas no le quiten lectura
      if(w >= 700){ const rx = w * 0.5, ry = h * 0.5; n.save(); n.translate(w * 0.2, h * 0.36); n.scale(1, ry / rx); const g2 = n.createRadialGradient(0, 0, 0, 0, 0, rx); g2.addColorStop(0, 'rgba(6,16,11,.85)'); g2.addColorStop(0.55, 'rgba(6,16,11,.6)'); g2.addColorStop(1, 'rgba(6,16,11,0)'); n.fillStyle = g2; n.fillRect(-rx, -rx, rx * 2, rx * 2); n.restore(); }
      else { const g2 = n.createLinearGradient(0, 0, 0, h * 0.66); g2.addColorStop(0, 'rgba(6,16,11,.86)'); g2.addColorStop(0.75, 'rgba(6,16,11,.6)'); g2.addColorStop(1, 'rgba(6,16,11,0)'); n.fillStyle = g2; n.fillRect(0, 0, w, h * 0.66); }
    }
    function arbol(f, x, base, alto, ancho, color, r, lugares){
      const pisos = Math.max(7, Math.round(alto / 24)), arriba = base - alto, paso = (alto * 0.86) / pisos;
      const izq = [], der = [];
      for(let i = 0; i < pisos; i++){
        const t = (i + 1) / pisos, y = arriba + alto * 0.08 + paso * (i + 1), m = (ancho / 2) * Math.pow(t, 0.92);
        const ci = m * (0.86 + r() * 0.28), cd = m * (0.86 + r() * 0.28), caida = 4 + 8 * t;
        izq.push([x - ci, y + caida], [x - ci * 0.34, y + paso * 0.18]);
        der.push([x + cd, y + caida], [x + cd * 0.34, y + paso * 0.18]);
        if(lugares && y < base - 10 && y > arriba + alto * 0.18){
          for(const [lado, punta] of [[-1, ci], [1, cd]]) for(let k = 0; k < 4; k++){ const q = 0.4 + k * 0.17; lugares.push({ x: x + lado * punta * q, y: y + caida * q + 3 }); }
        }
      }
      f.fillStyle = color; f.beginPath(); f.moveTo(x, arriba);
      for(const [px, py] of izq) f.lineTo(px, py);
      f.lineTo(x - 5, base + 40); f.lineTo(x + 5, base + 40);
      for(let k = der.length - 1; k >= 0; k--) f.lineTo(der[k][0], der[k][1]);
      f.closePath(); f.fill();
    }
    function poblar(){
      const r = azar(91), n = w < 700 ? 120 : 250, libres = Math.round(n * 0.08), movil = w < 700;
      bs = Array.from({ length: n }, (_, i) => {
        const s = spots[Math.floor(r() * spots.length)] || { x: w / 2, y: h / 2 }, libre = i < libres;
        return { tx: s.x + (r() - 0.5) * 6, ty: s.y + (r() - 0.5) * 4, x: s.x + (r() - 0.2) * w * 0.5, y: -30 - r() * h * 0.5, demora: r() * 6, vel: 90 + r() * 70, fase: r() * 9, estado: 'espera', libre, ax: movil ? w * (0.1 + r() * 0.8) : w * (0.58 + r() * 0.36), ay: movil ? h * (0.62 + r() * 0.16) : h * (0.3 + r() * 0.22), f: r() * 6.3, giro: (r() - 0.5) * 0.5, aleteo: 0, k: 0.7 + r() * 0.5 };
      });
      reloj = 0;
    }
    function mover(b, dt){
      if(b.estado === 'espera'){ if(reloj > b.demora) b.estado = 'vuela'; else return; }
      if(b.estado === 'vuela'){
        b.fase += dt * 16;
        let tx = b.tx, ty = b.ty;
        if(b.libre){ b.f += dt * 0.6; tx = b.ax + Math.cos(b.f) * 90; ty = b.ay + Math.sin(b.f * 1.3) * 40; }
        const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy) || 1;
        const v = Math.min(b.vel, d * 3 + 12);
        b.dir = Math.atan2(dy, dx) + Math.sin(b.fase * 0.13) * 0.5;
        b.x += Math.cos(b.dir) * v * dt; b.y += Math.sin(b.dir) * v * dt;
        if(!b.libre && d < 2.5){ b.estado = 'posada'; b.x = b.tx; b.y = b.ty; }
      } else if(b.estado === 'posada'){
        if(b.aleteo > 0){ b.aleteo -= dt; b.fase += dt * 14; } else if(Math.random() < dt * 0.04) b.aleteo = 0.5 + Math.random() * 0.6;
      }
    }
    function pintar(b){
      if(b.estado === 'espera') return;
      const esc = b.k / dpr;
      c.save(); c.translate(b.x, b.y);
      if(b.estado === 'posada' && b.aleteo <= 0){ c.rotate(b.giro); c.scale(esc, esc); c.drawImage(sp.posada, -sp.posada.width / 2, -sp.posada.height * 0.12); }
      else { c.rotate((b.estado === 'posada' ? -Math.PI / 2 + b.giro : b.dir) + Math.PI / 2); c.scale(esc, esc); c.drawImage(sp.fotos[Math.floor(b.fase) % sp.fotos.length], -sp.cx, -sp.cy); }
      c.restore();
    }
    return s;
  });

  /* ================= la ruta y la mariposa que la recorre ================= */
  const viaje = $('#viaje'), svgRuta = $('.ruta'), trazo = $('.ruta__trazo'), fantasma = $('.ruta__fantasma'), gHitos = $('.ruta__hitos'), mar = $('.mariposa-ruta');
  const hud = $('.hud'), odo = $('[data-odo]'), odoTxt = $('[data-odo-texto]'), paradaTxt = $('[data-parada-actual]');
  const barraInd = $$('[data-tramo-ind]'), progreso = $('.barra__progreso');
  const NS = 'http://www.w3.org/2000/svg';
  let M = null, mostrado = 0, ultimoKm = -1, ultimoHito = -2, direccion = 1, previoObjetivo = 0;

  // odómetro: 4 dígitos con coma de miles
  const tiras = [];
  (() => { const hacer = () => { const d = D.createElement('span'); d.className = 'odo__d'; const tira = D.createElement('span'); tira.className = 'odo__tira'; for(let n = 0; n < 10; n++){ const s = D.createElement('span'); s.textContent = n; tira.appendChild(s); } d.appendChild(tira); odo.appendChild(d); tiras.push(tira); };
    hacer(); const coma = D.createElement('span'); coma.className = 'odo__coma'; coma.textContent = ','; odo.appendChild(coma); hacer(); hacer(); hacer(); })();
  function ponerKm(km){
    const s = String(km).padStart(4, '0');
    for(let i = 0; i < 4; i++) tiras[i].style.transform = `translateY(${-Number(s[i])}em)`;
    odoTxt.textContent = fmt(km) + ' km';
  }

  function construir(){
    const r = viaje.getBoundingClientRect(), top = r.top + W.scrollY, ancho = viaje.clientWidth, alto = viaje.offsetHeight;
    const lz = $('.lienzo', viaje), lzr = lz.getBoundingClientRect(), riel = parseFloat(getComputedStyle(lz).paddingLeft) || 44;
    const cx = lzr.left - r.left + riel * 0.5, amp = Math.max(5, riel * 0.27);
    const sur = $('.tramo--sur', viaje), ySur = sur.getBoundingClientRect().top - r.top;
    const anclas = [];
    for(const el of $$('[data-hito]', viaje)){
      const er = el.getBoundingClientRect(), tipo = el.dataset.hito; let y = er.top - r.top;
      if(tipo === 'parada' || tipo === 'salida') y += 10;
      else if(tipo === 'pais') y += el.classList.contains('llegada') ? er.height * 0.62 : Math.min(130, er.height * 0.45);
      else if(tipo === 'frontera' || tipo === 'fin') y += er.height * 0.5;
      if(anclas.length && y - anclas[anclas.length - 1].y < 70) continue;
      anclas.push({ y, el, tipo });
    }
    // puntos de paso: las anclas sobre el eje, y entre ellas el vuelo se mece a un lado y al otro
    const pts = [{ x: cx, y: 0 }]; let signo = 1, k = 0; const rr = azar(3);
    const agregaTramo = (y0, y1) => { const n = Math.floor((y1 - y0) / 280); for(let i = 1; i < n; i++){ pts.push({ x: cx + signo * amp * (0.55 + rr() * 0.45), y: y0 + ((y1 - y0) * i) / n }); signo = -signo; } };
    let yPrev = 0;
    for(const a of anclas){ agregaTramo(yPrev, a.y); a.i = pts.length; pts.push({ x: cx, y: a.y }); yPrev = a.y; k++; }
    const ultima = anclas[anclas.length - 1], yFin = ultima && ultima.tipo === 'fin' ? ultima.y : alto;
    if(yFin === alto){ agregaTramo(yPrev, alto); pts.push({ x: cx, y: alto }); }
    // Catmull-Rom a Bézier, muestreado a mano (más rápido que getPointAtLength)
    let d = `M${pts[0].x.toFixed(1)},0`; const xs = [pts[0].x], ys = [0], ls = [0]; let largo = 0;
    for(let i = 0; i < pts.length - 1; i++){
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6, c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
      const pasos = Math.max(6, Math.ceil((p2.y - p1.y) / 6)); let px = p1.x, py = p1.y;
      for(let s = 1; s <= pasos; s++){ const t = s / pasos, u = 1 - t; const x = u * u * u * p1.x + 3 * u * u * t * c1x + 3 * u * t * t * c2x + t * t * t * p2.x, y = u * u * u * p1.y + 3 * u * u * t * c1y + 3 * u * t * t * c2y + t * t * t * p2.y; largo += Math.hypot(x - px, y - py); xs.push(x); ys.push(y); ls.push(largo); px = x; py = y; }
      p2.len = largo;
    }
    svgRuta.setAttribute('viewBox', `0 0 ${ancho} ${alto}`); svgRuta.setAttribute('width', ancho); svgRuta.setAttribute('height', alto);
    trazo.setAttribute('d', d); fantasma.setAttribute('d', d);
    trazo.style.strokeDasharray = `${largo} ${largo}`;
    // el fantasma cambia de tinta a crema al entrar al bosque oscuro
    let grad = $('#g-fantasma', svgRuta);
    if(!grad){ const defs = D.createElementNS(NS, 'defs'); grad = D.createElementNS(NS, 'linearGradient'); grad.id = 'g-fantasma'; grad.setAttribute('gradientUnits', 'userSpaceOnUse'); grad.setAttribute('x1', 0); grad.setAttribute('x2', 0); defs.appendChild(grad); svgRuta.prepend(defs); }
    grad.setAttribute('y1', 0); grad.setAttribute('y2', alto);
    const o = Math.max(0, Math.min(1, ySur / alto));
    grad.innerHTML = `<stop offset="0" stop-color="#1A140E"/><stop offset="${o}" stop-color="#1A140E"/><stop offset="${o}" stop-color="#EFE7D2"/><stop offset="1" stop-color="#EFE7D2"/>`;
    fantasma.setAttribute('stroke', 'url(#g-fantasma)');
    // hitos
    gHitos.textContent = '';
    const hitos = anclas.map((a) => {
      const g = D.createElementNS(NS, 'g'), p = pts[a.i];
      g.setAttribute('class', `hito hito--${a.tipo}${p.y > ySur ? ' claro' : ''}`);
      const cir = D.createElementNS(NS, 'circle'); cir.setAttribute('cx', p.x); cir.setAttribute('cy', p.y); cir.setAttribute('r', a.tipo === 'parada' ? 7 : a.tipo === 'frontera' ? 5 : 10); g.appendChild(cir);
      const txt = D.createElementNS(NS, 'text'); txt.setAttribute('x', p.x + 16); txt.setAttribute('y', p.y + 4);
      txt.textContent = a.tipo === 'parada' ? String(a.el.dataset.n).padStart(2, '0') : a.tipo === 'pais' ? ({ norte: 'CAN', centro: 'USA', sur: 'MEX' })[a.el.dataset.pais] : a.tipo === 'salida' ? '0 km' : a.tipo === 'fin' ? '4,800' : '';
      g.appendChild(txt); gHitos.appendChild(g);
      return { len: p.len || 0, g, el: a.el, tipo: a.tipo };
    });
    // límites de los tramos para saber dónde va cada quien
    const limites = $$('.tramo', viaje).map((t) => ({ clave: t.dataset.tramo, y0: t.offsetTop, y1: t.offsetTop + t.offsetHeight }));
    M = { top, alto, yFin, xs, ys, ls, largo, hitos, limites };
    mostrado = Math.min(mostrado, largo); ultimoHito = -2; ultimoKm = -1;
  }
  const buscar = (arr, v) => { let a = 0, b = arr.length - 1; while(a < b){ const m = (a + b) >> 1; if(arr[m] < v) a = m + 1; else b = m; } return a; };
  function largoEnY(y){ if(y <= 0) return 0; if(y >= M.yFin) return M.largo; const i = buscar(M.ys, y); if(i === 0) return 0; const f = (y - M.ys[i - 1]) / ((M.ys[i] - M.ys[i - 1]) || 1); return M.ls[i - 1] + f * (M.ls[i] - M.ls[i - 1]); }
  function puntoEn(l){ const i = Math.max(1, buscar(M.ls, l)); const f = (l - M.ls[i - 1]) / ((M.ls[i] - M.ls[i - 1]) || 1); return [M.xs[i - 1] + f * (M.xs[i] - M.xs[i - 1]), M.ys[i - 1] + f * (M.ys[i] - M.ys[i - 1]), Math.atan2(M.ys[i] - M.ys[i - 1], M.xs[i] - M.xs[i - 1])]; }
  const tramoEn = (y) => { if(y < 0) return 'norte'; for(const t of M.limites) if(y < t.y1) return t.clave; return y < M.alto ? 'sur' : 'tinta'; };
  function nombreHito(h){
    const l = idioma();
    if(h.tipo === 'parada'){ const sec = h.el.closest('section'); return [`${l === 'en' ? 'Stop' : 'Parada'} ${String(h.el.dataset.n).padStart(2, '0')}`, sec.getAttribute(`data-${l}-nombre`)]; }
    if(h.tipo === 'pais') return ({ norte: { es: 'Canadá', en: 'Canada' }, centro: { es: 'Estados Unidos', en: 'United States' }, sur: { es: 'México', en: 'Mexico' } })[h.el.dataset.pais][l];
    if(h.tipo === 'salida') return l === 'en' ? 'Flight plan' : 'Plan de vuelo';
    if(h.tipo === 'fin') return l === 'en' ? 'Destination' : 'Destino';
    return l === 'en' ? 'Border' : 'Frontera';
  }
  D.addEventListener('idioma', () => { ultimoHito = -2; });

  function actualizarRuta(){
    if(!M) return;
    const vh = W.innerHeight, sy = W.scrollY;
    const objetivoY = sy + vh * 0.52 - M.top, objetivo = largoEnY(objetivoY);
    if(Math.abs(objetivo - previoObjetivo) > 0.5) direccion = objetivo > previoObjetivo ? 1 : -1;
    previoObjetivo = objetivo;
    const antes = mostrado;
    mostrado += (objetivo - mostrado) * (quieto ? 1 : 0.12);
    if(Math.abs(objetivo - mostrado) < 0.3) mostrado = objetivo;
    const [x, y, a] = puntoEn(mostrado);
    const giro = (a * 180) / Math.PI + (direccion > 0 ? 90 : -90);
    mar.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${giro.toFixed(1)}deg)`;
    mar.classList.toggle('planea', Math.abs(mostrado - antes) < 0.4);
    trazo.style.strokeDashoffset = (M.largo - mostrado).toFixed(1);
    const km = Math.round((mostrado / M.largo) * KM_TOTAL);
    if(km !== ultimoKm){ ultimoKm = km; ponerKm(km); }
    let ih = -1; for(let i = 0; i < M.hitos.length; i++){ const h = M.hitos[i]; const paso = mostrado >= h.len - 1; h.g.classList.toggle('pasado', paso); if(paso) ih = i; }
    if(ih !== ultimoHito){ ultimoHito = ih; paradaTxt.textContent = ''; if(ih >= 0){ const n = nombreHito(M.hitos[ih]), [a, b] = Array.isArray(n) ? n : [n, '']; const sa = D.createElement('span'); sa.textContent = a; paradaTxt.appendChild(sa); if(b){ const sb = D.createElement('span'); sb.className = 'hud__nombre'; sb.textContent = ' · ' + b; paradaTxt.appendChild(sb); } } }
    hud.classList.toggle('visible', objetivoY > vh * 0.1 && objetivoY < M.alto + vh * 0.3);
    // barra superior: el tema sigue al tramo que está debajo de ella; los indicadores siguen a la mariposa
    D.body.dataset.tramo = sy + 28 < M.top ? 'norte' : tramoEn(sy + 28 - M.top);
    const pais = tramoEn(objetivoY), orden = ['norte', 'centro', 'sur'], ip = orden.indexOf(pais);
    barraInd.forEach((li, i) => { li.classList.toggle('activo', i === ip); li.classList.toggle('pasado', ip > i || pais === 'tinta'); });
    const total = D.documentElement.scrollHeight - vh; progreso.style.setProperty('--avance', total > 0 ? (sy / total).toFixed(4) : 0);
  }

  hud.hidden = false;
  let pendiente = 0;
  const reconstruir = () => { clearTimeout(pendiente); pendiente = setTimeout(() => { construir(); for(const s of escenas) s.medir(); if(quieto) escenas.forEach((s) => s.quieta()); }, 160); };
  construir();
  if(D.fonts && D.fonts.ready) D.fonts.ready.then(() => construir());
  W.addEventListener('load', () => construir());
  let anchoPrevio = W.innerWidth;
  W.addEventListener('resize', () => { if(W.innerWidth !== anchoPrevio){ anchoPrevio = W.innerWidth; reconstruir(); } else { clearTimeout(pendiente); pendiente = setTimeout(construir, 160); } });
  if('ResizeObserver' in W){ let altoPrevio = viaje.offsetHeight; new ResizeObserver(() => { if(viaje.offsetHeight !== altoPrevio){ altoPrevio = viaje.offsetHeight; clearTimeout(pendiente); pendiente = setTimeout(construir, 160); } }).observe(viaje); }

  let previo = performance.now();
  function cuadro(ahora){
    const dt = Math.min(0.05, (ahora - previo) / 1000); previo = ahora;
    actualizarRuta();
    if(!quieto) for(const s of escenas) if(s.visible) s.dibujar(dt, ahora / 1000);
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  /* ================= ciclo de vida ================= */
  const lt = $('[data-linea-tiempo]');
  if(lt){
    const pasos = $$('.linea-tiempo__paso', lt), paneles = $$('.etapa', lt); let actual = 0, tocado = false, reloj = 0;
    const ir = (i, foco) => { actual = i; pasos.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; b.classList.toggle('hecho', k < i); }); paneles.forEach((p, k) => p.toggleAttribute('data-oculto', k !== i)); lt.style.setProperty('--paso', i / 3); if(foco) pasos[i].focus(); };
    pasos.forEach((b, k) => { b.addEventListener('click', () => { tocado = true; ir(k); }); b.addEventListener('keydown', (e) => { const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if(m){ e.preventDefault(); tocado = true; ir((actual + m + 4) % 4, true); } if(e.key === 'Home'){ e.preventDefault(); tocado = true; ir(0, true); } if(e.key === 'End'){ e.preventDefault(); tocado = true; ir(3, true); } }); });
    if(conIO && !quieto){ new IntersectionObserver((es) => { for(const e of es){ clearInterval(reloj); if(e.isIntersecting && !tocado) reloj = setInterval(() => { if(tocado) return clearInterval(reloj); ir((actual + 1) % 4); }, 3800); } }, { threshold: 0.5 }).observe(lt); }
    ir(0);
  }

  /* ================= pestañas cuanti/cuali ================= */
  const pestanas = $$('.pestanas [role="tab"]');
  const elegir = (b, foco) => { pestanas.forEach((x) => { const sel = x === b; x.setAttribute('aria-selected', String(sel)); x.tabIndex = sel ? 0 : -1; $('#' + x.getAttribute('aria-controls')).toggleAttribute('data-oculto', !sel); }); if(foco) b.focus(); };
  pestanas.forEach((b, i) => { b.addEventListener('click', () => elegir(b)); b.addEventListener('keydown', (e) => { if(e.key === 'ArrowRight' || e.key === 'ArrowLeft'){ e.preventDefault(); elegir(pestanas[(i + 1) % pestanas.length], true); } }); });

  /* ================= cartas ================= */
  const cartas = $$('.carta__boton');
  const voltear = (b, v) => { b.setAttribute('aria-pressed', String(v)); };
  cartas.forEach((b) => b.addEventListener('click', () => voltear(b, b.getAttribute('aria-pressed') !== 'true')));
  const todas = $('[data-voltear-todas]');
  if(todas) todas.addEventListener('click', () => { const v = cartas.some((b) => b.getAttribute('aria-pressed') !== 'true'); cartas.forEach((b, i) => setTimeout(() => voltear(b, v), quieto ? 0 : i * 70)); });

  /* ================= diagrama del ala ================= */
  const dg = $('[data-diagrama]');
  if(dg){
    if(conIO && !quieto) new IntersectionObserver((es, o) => { for(const e of es) if(e.isIntersecting){ dg.classList.add('abierto'); o.disconnect(); } }, { threshold: 0.35 }).observe(dg); else dg.classList.add('abierto');
    const bg = $('[data-guias]', dg);
    bg.addEventListener('click', () => { const ver = bg.getAttribute('aria-pressed') !== 'true'; bg.setAttribute('aria-pressed', String(ver)); dg.classList.toggle('sin-guias', !ver);
      bg.innerHTML = ver ? '<span lang="es">Ocultar eje y etiquetas</span><span lang="en">Hide axis and labels</span>' : '<span lang="es">Mostrar eje y etiquetas</span><span lang="en">Show axis and labels</span>'; });
    $('[data-reflejar]', dg).addEventListener('click', () => { dg.classList.remove('abierto'); setTimeout(() => dg.classList.add('abierto'), quieto ? 0 : 700); });
  }

  /* ================= calculadora ================= */
  const calc = $('[data-calculadora]');
  if(calc){
    const vel = calc.elements.vel, horas = calc.elements.horas;
    const salida = (k, v) => $$(`[data-salida="${k}"]`, calc).forEach((el) => { el.textContent = v; });
    const calcular = () => { const v = +vel.value, h = +horas.value, dias = KM_TOTAL / (v * h), meses = dias / 30;
      salida('vel', v); salida('horas', h); salida('dias', fmt(Math.round(dias))); salida('meses', meses < 10 ? fmt(meses, 1) : fmt(Math.round(meses))); };
    calc.addEventListener('input', (e) => { if(e.target.name === 'modo'){ vel.value = e.target.value; } else if(e.target.name === 'vel'){ const r = calc.querySelector(`input[name="modo"][value="${vel.value}"]`); $$('input[name="modo"]', calc).forEach((x) => { x.checked = x === r; }); } calcular(); });
    calcular();
  }

  /* ================= compromisos ================= */
  const comp = $('[data-compromisos]');
  if(comp){
    const cajas = $$('input[type="checkbox"]', comp), cuenta = $$('[data-cuenta]', comp);
    let marcadas = []; try { marcadas = JSON.parse(leer('monarca-compromisos') || '[]'); } catch {}
    cajas.forEach((c) => { c.checked = marcadas.includes(+c.value); });
    const contarC = () => { const n = cajas.filter((c) => c.checked).length; cuenta.forEach((el) => { el.textContent = n; }); guardar('monarca-compromisos', JSON.stringify(cajas.filter((c) => c.checked).map((c) => +c.value))); };
    comp.addEventListener('change', contarC); contarC();
  }

  /* ================= voz ================= */
  const hayVoz = 'speechSynthesis' in W && 'SpeechSynthesisUtterance' in W;
  if(!hayVoz) R.classList.add('sin-voz');
  D.addEventListener('click', (e) => {
    const b = e.target.closest('[data-decir]'); if(!b || !hayVoz) return;
    W.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(b.dataset.decir); u.lang = b.dataset.voz; u.rate = 0.88;
    const voces = W.speechSynthesis.getVoices(), l = b.dataset.voz;
    const v = voces.find((x) => x.lang.replace('_', '-') === l) || voces.find((x) => x.lang.startsWith(l.slice(0, 2)));
    if(v) u.voice = v;
    $$('.voz.hablando').forEach((x) => x.classList.remove('hablando')); b.classList.add('hablando');
    u.onend = u.onerror = () => b.classList.remove('hablando');
    W.speechSynthesis.speak(u);
  });

  /* ================= copiar enlace ================= */
  for(const b of $$('[data-copiar]')) b.addEventListener('click', async () => {
    const url = b.dataset.copiar, antes = b.innerHTML;
    let ok = false; try { await navigator.clipboard.writeText(url); ok = true; } catch {
      const i = D.createElement('input'); i.value = url; D.body.appendChild(i); i.select(); try { ok = D.execCommand('copy'); } catch {} i.remove(); }
    b.innerHTML = ok ? '<span lang="es">¡Copiado!</span><span lang="en">Copied!</span>' : `<span>${url}</span>`;
    setTimeout(() => { b.innerHTML = antes; }, 2200);
  });
})();
