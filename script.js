/* =========================================================
   Hospital Veterinario Pascal 24 HRS — script.js
   Un solo número de WhatsApp (constante única). Vacío = se oculta todo lo de WhatsApp.
   ========================================================= */
const WHATSAPP_NUMBER = "522221363271";

/* Mensajes prellenados. Cada botón lleva data-wa="clave" */
const MSG = {
  general: "¡Hola Pascal! Me gustaría recibir información sobre el hospital.",
  urgencia: "¡Hola Pascal! Mi mascota necesita atención de urgencia. ¿Pueden recibirnos ahora?",
  camino: "¡Hola Pascal! Tengo una urgencia con mi mascota y voy en camino. ¿Pueden recibirnos?",
  gatos: "¡Hola Pascal! Quiero información del hospital para gatos. ¿Me pueden orientar?",
  especialidad: "¡Hola Pascal! Quiero agendar una consulta con un especialista para mi mascota.",
  cardiologia: "¡Hola Pascal! Quiero agendar una consulta de cardiología para mi mascota.",
  odontologia: "¡Hola Pascal! Quiero agendar una revisión dental (odontología) para mi mascota.",
  oncologia: "¡Hola Pascal! Quiero una segunda opinión: consulta de oncología para mi mascota.",
  fisioterapia: "¡Hola Pascal! Quiero información de fisioterapia y rehabilitación para mi mascota.",
  pequenas: "¡Hola Pascal! Quiero agendar una consulta de medicina de pequeñas especies.",
  estudios: "¡Hola Pascal! Quiero preguntar por un estudio para mi mascota: rayos X, ultrasonido o laboratorio.",
  instalaciones: "¡Hola Pascal! Me gustaría conocer las instalaciones del hospital.",
  cirugia: "¡Hola Pascal! Quiero hablar con el equipo de cirugía sobre mi mascota.",
  cuidado: "¡Hola Pascal! Quiero que Pascal cuide a mi mascota. ¿Me pueden orientar?",
  estetica: "¡Hola Pascal! Quiero preguntar por la estética canina.",
  alimentos: "¡Hola Pascal! Quiero preguntar por los alimentos que manejan.",
  boutique: "¡Hola Pascal! Quiero preguntar por la boutique.",
  hotel: "¡Hola Pascal! Quiero preguntar por el hotel para mascotas.",
  cierre: "¡Hola Pascal! Estoy listo: quiero hablar con ustedes sobre mi mascota."
};

(function () {
  'use strict';
  window.__pascal = true;

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const DESK = window.matchMedia('(min-width:1024px)');
  const FINE = window.matchMedia('(hover:hover) and (pointer:fine)');

  /* ---------- Modo pines (solo escritorio y sin reducir movimiento) ---------- */
  let pin = false;
  function setPin() {
    pin = DESK.matches && !RM.matches;
    html.classList.toggle('pin', pin);
    dirty = true;
  }

  /* ---------- WhatsApp ---------- */
  const waURL = t => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(t);
  function initWA() {
    if (!WHATSAPP_NUMBER) { html.classList.add('no-wa'); return; }
    $$('[data-wa]').forEach(a => {
      const m = a.dataset.msg || MSG[a.dataset.wa] || MSG.general;
      a.href = waURL(m);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    });
    const b = $('#waBubble');
    if (b && !RM.matches) {
      setTimeout(() => html.classList.add('show-bubble'), 4000);
      setTimeout(() => html.classList.remove('show-bubble'), 10000);
    }
  }

  /* ---------- Cargador ---------- */
  function initLoader() {
    const L = $('#loader');
    const num = $('#lNum');
    const short = RM.matches;
    const dur = short ? 500 : 1800;
    let t0 = null;
    function count(t) {
      if (t0 === null) t0 = t;
      const p = clamp((t - t0) / dur);
      if (num) num.textContent = Math.round(ease(p) * 100);
      if (p < 1) requestAnimationFrame(count);
    }
    if (num) num.textContent = '0';
    requestAnimationFrame(count);
    setTimeout(() => L && L.classList.add('is-done'), short ? 450 : 1900);
    setTimeout(() => {
      if (L) L.style.display = 'none';
      html.classList.remove('loading');
      html.classList.add('ready');
      checkReveal();
    }, short ? 800 : 2400);
  }

  /* ---------- Revelados con respaldo por geometría ---------- */
  let pendientes = [];
  function revelar(el) {
    const d = el.dataset.delay;
    if (d) el.style.transitionDelay = d + 'ms';
    el.classList.add('is-in');
  }
  function checkReveal() {
    const vh = window.innerHeight;
    pendientes = pendientes.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) { revelar(el); return false; }
      return true;
    });
  }
  function initReveal() {
    pendientes = $$('[data-reveal], #abre');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        es.forEach(e => {
          if (e.isIntersecting) {
            revelar(e.target);
            pendientes = pendientes.filter(x => x !== e.target);
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px' });
      pendientes.forEach(el => io.observe(el));
    }
    let tick = false;
    const onS = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; checkReveal(); }); };
    window.addEventListener('scroll', onS, { passive: true });
    window.addEventListener('resize', onS);
    setTimeout(checkReveal, 2000);
    setTimeout(checkReveal, 3200);
  }

  /* ---------- Cabecera, menú ---------- */
  const hdr = $('#hdr');
  function initMenu() {
    const btn = $('#menuBtn'), menu = $('#menu');
    if (!btn || !menu) return;
    const cerrar = () => {
      html.classList.remove('menu-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Abrir menú');
      menu.setAttribute('aria-hidden', 'true');
    };
    btn.addEventListener('click', () => {
      const abrir = !html.classList.contains('menu-open');
      html.classList.toggle('menu-open', abrir);
      btn.setAttribute('aria-expanded', String(abrir));
      btn.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
      menu.setAttribute('aria-hidden', String(!abrir));
    });
    $$('a', menu).forEach(a => a.addEventListener('click', cerrar));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
    DESK.addEventListener('change', cerrar);
  }

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  let maniWords = [];
  function initManifiesto() {
    const box = $('#maniTxt');
    if (!box) return;
    (function wrap(node) {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
            else { const s = document.createElement('span'); s.className = 'w'; s.textContent = p; frag.appendChild(s); }
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    })(box);
    maniWords = $$('.w', box);
    if (RM.matches) { maniWords.forEach(w => w.classList.add('on')); $('#manifiesto').classList.add('is-lit'); }
  }

  /* ---------- Reloj de guardia: marcas ---------- */
  function initReloj() {
    const svg = $('#ticks');
    if (!svg) return;
    let s = '';
    for (let i = 0; i < 60; i++) {
      const a = i * 6 * Math.PI / 180, m = i % 5 === 0;
      const r1 = m ? 86 : 90, r2 = 96;
      const x1 = 100 + Math.sin(a) * r1, y1 = 100 - Math.cos(a) * r1;
      const x2 = 100 + Math.sin(a) * r2, y2 = 100 - Math.cos(a) * r2;
      s += '<line class="' + (m ? 'm' : '') + '" x1="' + x1.toFixed(2) + '" y1="' + y1.toFixed(2) + '" x2="' + x2.toFixed(2) + '" y2="' + y2.toFixed(2) + '"/>';
    }
    svg.innerHTML = s;
  }

  /* ---------- Partículas del hero ---------- */
  function initParticles() {
    const cv = $('#particulas');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const hero = $('#inicio');
    const colores = ['255,255,255', '0,225,255', '247,147,30', '54,169,58'];
    let W = 0, H = 0, dpr = 1, ps = [], run = true, vis = true;
    const mouse = { x: -999, y: -999 };
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make() {
      const n = window.innerWidth >= 1024 ? 60 : 26;
      ps = [];
      for (let i = 0; i < n; i++) {
        const cruz = Math.random() < 0.6;
        ps.push({
          cruz, x: Math.random() * W, y: Math.random() * H,
          s: cruz ? 6 + Math.random() * 10 : 5 + Math.random() * 14,
          a: 0.15 + Math.random() * 0.35,
          c: colores[Math.floor(Math.random() * colores.length)],
          vy: -(0.12 + Math.random() * 0.35), vx: (Math.random() - .5) * 0.15,
          r: Math.random() * Math.PI, vr: (Math.random() - .5) * 0.01
        });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(p => {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const d = Math.sqrt(d2) || 1, f = (1 - d / 118) * 1.6; p.x += dx / d * f; p.y += dy / d * f; }
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
        if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.globalAlpha = p.a;
        ctx.strokeStyle = 'rgba(' + p.c + ',1)';
        ctx.lineWidth = p.cruz ? 2 : 1.2;
        ctx.beginPath();
        if (p.cruz) { ctx.moveTo(-p.s / 2, 0); ctx.lineTo(p.s / 2, 0); ctx.moveTo(0, -p.s / 2); ctx.lineTo(0, p.s / 2); }
        else ctx.arc(0, 0, p.s / 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });
    }
    function loop() {
      if (!run) return;
      if (vis && !document.hidden) draw();
      requestAnimationFrame(loop);
    }
    size(); make(); draw();
    if (RM.matches) { run = false; }
    else requestAnimationFrame(loop);
    window.addEventListener('resize', () => { size(); make(); if (RM.matches) draw(); });
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { vis = es[0].isIntersecting; }).observe(hero);
  }

  /* ---------- Tilt 3D del hero ---------- */
  const tilt = { tx: 0, ty: 0, cx: 0, cy: 0, auto: false };
  function initTilt() {
    const hero = $('#inicio');
    if (!hero) return;
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
      tilt.ty = nx * 16; tilt.tx = -ny * 16; tilt.auto = false;
    });
    hero.addEventListener('pointerleave', () => { tilt.tx = 0; tilt.ty = 0; });
    tilt.auto = !FINE.matches;
  }

  /* ---------- Botones magnéticos ---------- */
  function initMag() {
    if (!FINE.matches || RM.matches) return;
    $$('.mag').forEach(b => {
      const k = b.closest('.bigcta') ? 12 : 8;
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        b.style.setProperty('--tx', (x * k * 2).toFixed(1) + 'px');
        b.style.setProperty('--ty', (y * k * 2).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  /* ---------- Hotspots ---------- */
  function initHot() {
    const hs = $$('.hot');
    hs.forEach(h => {
      h.addEventListener('click', e => {
        e.stopPropagation();
        const was = h.classList.contains('open');
        hs.forEach(x => x.classList.remove('open'));
        if (!was) h.classList.add('open');
      });
    });
    document.addEventListener('click', () => hs.forEach(x => x.classList.remove('open')));
  }

  /* ---------- Recorrido isométrico ---------- */
  function initIso() {
    const tiles = $$('.tile'), filas = $$('.fila');
    if (!filas.length) return;
    let idx = 0, fijo = false, hover = false, visible = false, timer = null;
    function set(i, user) {
      idx = i;
      tiles.forEach((t, k) => t.classList.toggle('is-on', k === i));
      filas.forEach((f, k) => {
        const on = k === i;
        f.classList.toggle('is-on', on);
        $('.fila__btn', f).setAttribute('aria-expanded', String(on));
      });
      if (user) fijo = true;
    }
    filas.forEach((f, i) => {
      $('.fila__btn', f).addEventListener('click', () => set(i, true));
      f.addEventListener('mouseenter', () => { hover = true; });
      f.addEventListener('mouseleave', () => { hover = false; });
      f.addEventListener('focusin', () => { hover = true; });
      f.addEventListener('focusout', () => { hover = false; });
    });
    tiles.forEach((t, i) => {
      t.addEventListener('mouseenter', () => set(i, true));
    });
    $('#filas').addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); const n = (idx + 1) % filas.length; set(n, true); $('.fila__btn', filas[n]).focus(); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); const n = (idx - 1 + filas.length) % filas.length; set(n, true); $('.fila__btn', filas[n]).focus(); }
    });
    set(0);
    const sec = $('#hospital');
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(sec);
    else visible = true;
    if (!RM.matches) timer = setInterval(() => { if (visible && !fijo && !hover && !document.hidden) set((idx + 1) % filas.length); }, 4000);
  }

  /* ---------- Bento: foco y inclinación ---------- */
  function initBento() {
    if (!FINE.matches) return;
    $$('.mos__in').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (!RM.matches) { c.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg'); c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg'); }
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function lluviaCruces() {
    const box = document.createElement('div');
    box.className = 'lluvia';
    document.body.appendChild(box);
    const cols = ['#F7931E', '#00A9EE', '#36A93A', '#A4CD39'];
    for (let i = 0; i < 22; i++) {
      const s = document.createElement('span');
      s.textContent = '+';
      s.style.left = (Math.random() * 100) + '%';
      s.style.color = cols[i % cols.length];
      s.style.animationDelay = (Math.random() * .6) + 's';
      box.appendChild(s);
    }
    if (window.anime) {
      window.anime({ targets: box.children, scale: [0.6, 1.4], duration: 1200, delay: window.anime.stagger(30), easing: 'easeOutElastic(1, .6)' });
    }
    setTimeout(() => box.remove(), 3000);
  }
  function initForm() {
    const form = $('#form');
    if (!form) return;
    const motivo = $('#f-motivo'), alerta = $('#alertaUrg'), msg = $('#formMsg'), btn = $('#formBtn');
    motivo.addEventListener('change', () => { alerta.hidden = motivo.value !== 'Urgencia ahora'; });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const nombre = $('#f-nombre'), mot = motivo;
      let ok = true;
      [nombre, mot].forEach(f => {
        const bad = !f.value.trim();
        f.parentElement.classList.toggle('err', bad);
        f.setAttribute('aria-invalid', String(bad));
        if (bad) ok = false;
      });
      if (!ok) {
        msg.textContent = 'Completa tu nombre y elige qué necesitas para continuar.';
        (!nombre.value.trim() ? nombre : mot).focus();
        return;
      }
      msg.textContent = '';
      const mascota = $('#f-mascota').value.trim();
      const tipo = $('#f-tipo').value;
      const extra = $('#f-msg').value.trim();
      let t = '¡Hola Pascal! Soy ' + nombre.value.trim() + '.';
      t += mascota ? ' Mi mascota ' + mascota + ' (' + tipo.toLowerCase() + ') necesita: ' + mot.value + '.' : ' Mi ' + tipo.toLowerCase() + ' necesita: ' + mot.value + '.';
      if (extra) t += ' ' + extra;
      window.open(waURL(t), '_blank', 'noopener');
      btn.classList.add('ok');
      $('span', btn).textContent = '¡Listo! Abriendo WhatsApp';
      lluviaCruces();
      setTimeout(() => { btn.classList.remove('ok'); $('span', btn).textContent = 'Enviar por WhatsApp: quiero que me atiendan'; }, 4000);
    });
    $$('input,select', form).forEach(f => f.addEventListener('input', () => f.parentElement.classList.remove('err')));
  }

  /* ---------- Volver arriba ---------- */
  function initTop() {
    const b = $('#toTop');
    if (b) b.addEventListener('click', () => window.scrollTo({ top: 0, behavior: RM.matches ? 'auto' : 'smooth' }));
  }

  /* =========================================================
     Ticker único: lee posiciones y luego escribe
     ========================================================= */
  let dirty = true, lastY = window.scrollY, skew = 0;
  const E = {};
  function cache() {
    E.progress = $('#progress'); E.mq = $('#mq'); E.mani = $('#manifiesto'); E.maniTxt = $('#maniTxt');
    E.urgTrack = $('#urgTrack'); E.reloj = $('#reloj'); E.pasos = $('#pasos'); E.paso = $$('.paso'); E.pasosFill = $('#pasosFill');
    E.stack = $('#stack'); E.cards = $$('.ecard');
    E.tecTrack = $('#tecTrack'); E.abreImg = $('#abreImg'); E.abreImgEl = $('#abreImg img');
    E.ciru = $('#ciru'); E.ciruBg = $('#ciruBg'); E.ciruImg = $('#ciruImg');
    E.postal = $('#postal'); E.postalImg = $('#postalImg'); E.rows = $$('.num');
    E.spy = $$('[data-spy]'); E.secs = ['urgencias', 'especialidades', 'tecnologia', 'hospital', 'servicios', 'contacto'].map(id => $('#' + id));
    E.heroCopy = $('#heroCopy'); E.heroStage = $('#heroStageWrap'); E.hero = $('#inicio'); E.card3d = $('#card3d');
  }
  let tecReset = false, activeStep = -1, activeSpy = -1;

  function update() {
    const y = window.scrollY, vh = window.innerHeight, doc = document.documentElement;

    /* barra de progreso + cabecera */
    const max = doc.scrollHeight - vh;
    E.progress.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max) : 0).toFixed(4) + ')';
    hdr.classList.toggle('is-scrolled', y > 40);

    /* hero: salida con parallax */
    if (y < vh * 1.3 && !RM.matches) {
      const p = clamp(y / vh);
      E.heroStage.style.transform = 'translateY(' + (-40 * p).toFixed(1) + 'px) scale(' + (1 - .08 * p).toFixed(3) + ')';
      E.heroCopy.style.transform = 'translateY(' + (y * .15).toFixed(1) + 'px)';
    }

    /* scroll-spy */
    let cur = -1;
    E.secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh * .35) cur = i; });
    const mq = E.secs[5] && E.secs[5].getBoundingClientRect().bottom < vh * .35; // más allá del contacto
    if (mq) cur = -1;
    if (cur !== activeSpy) { activeSpy = cur; E.spy.forEach((a, i) => a.classList.toggle('is-active', i === cur)); }

    /* manifiesto */
    if (E.maniTxt && !RM.matches) {
      const r = E.maniTxt.getBoundingClientRect();
      const p = clamp((vh * .85 - r.top) / (vh * .5 + r.height * .6));
      const n = maniWords.length, lit = Math.ceil(p * n * 1.08);
      for (let i = 0; i < n; i++) { const on = i < lit; if (maniWords[i]._on !== on) { maniWords[i]._on = on; maniWords[i].classList.toggle('on', on); } }
      E.mani.classList.toggle('is-lit', p > .85);
    }

    /* reloj de guardia */
    if (E.urgTrack) {
      const r = E.urgTrack.getBoundingClientRect();
      let pr;
      if (DESK.matches) pr = clamp(-r.top / Math.max(1, r.height - vh));
      else pr = clamp((vh - r.top) / (r.height + vh));
      E.reloj.style.setProperty('--hand', (pr * 360).toFixed(1) + 'deg');
      if (pin) {
        const rp = E.pasos.getBoundingClientRect();
        const p = clamp((vh * .5 - rp.top) / rp.height);
        const idx = Math.min(3, Math.floor(p * 4));
        E.pasosFill.parentElement.style.setProperty('--lp', p.toFixed(3));
        E.pasosFill.style.setProperty('--lp', p.toFixed(3));
        E.pasos.style.setProperty('--lp', p.toFixed(3));
        if (idx !== activeStep) { activeStep = idx; E.paso.forEach((s, i) => s.classList.toggle('on', i === idx)); }
      } else if (activeStep !== -2) {
        activeStep = -2; E.paso.forEach(s => s.classList.add('on'));
        E.pasos.style.setProperty('--lp', '1');
      }
    }

    /* pila de especialidades */
    if (E.cards.length) {
      if (pin) {
        E.cards.forEach((c, i) => {
          const nx = E.cards[i + 1];
          if (!nx) { c.style.setProperty('--s', 1); c.style.setProperty('--b', 1); return; }
          const top = nx.getBoundingClientRect().top;
          const stuck = 84 + (i + 1) * 16;
          const p = clamp((vh - top) / (vh - stuck));
          c.style.setProperty('--s', (1 - .06 * p).toFixed(4));
          c.style.setProperty('--b', (1 - .1 * p).toFixed(3));
        });
      } else E.cards.forEach(c => { c.style.removeProperty('--s'); c.style.removeProperty('--b'); });
    }

    /* tecnología: la imagen se abre */
    if (E.tecTrack) {
      if (pin) {
        tecReset = true;
        const r = E.tecTrack.getBoundingClientRect();
        const p = clamp(-r.top / Math.max(1, r.height - vh));
        const e = ease(clamp(p / .7));
        const ins = (14 * (1 - e)).toFixed(2), insx = (22 * (1 - e)).toFixed(2), rad = (36 * (1 - e)).toFixed(1);
        E.abreImg.style.clipPath = 'inset(' + ins + '% ' + insx + '% ' + ins + '% ' + insx + '% round ' + rad + 'px)';
        E.abreImgEl.style.transform = 'scale(' + (1.25 - .25 * e).toFixed(3) + ')';
        E.tecTrack.style.setProperty('--p', p.toFixed(3));
        E.tecTrack.classList.toggle('hot-on', p > .6);
        E.tecTrack.classList.toggle('cards-on', p > .75);
      } else if (tecReset) {
        tecReset = false;
        E.abreImg.style.clipPath = ''; E.abreImgEl.style.transform = '';
        E.tecTrack.style.removeProperty('--p');
        E.tecTrack.classList.remove('hot-on', 'cards-on');
      }
    }

    /* cirugía: panel que se expande */
    if (E.ciru && !RM.matches) {
      const r = E.ciru.getBoundingClientRect();
      const p = clamp((vh - r.top) / (vh * .85));
      E.ciruBg.style.setProperty('--cc', (ease(p) * 150).toFixed(1) + '%');
      E.ciruImg.style.setProperty('--mm', ease(clamp((p - .2) / .6)).toFixed(3));
    }

    /* postal con parallax interno */
    if (E.postal && !RM.matches) {
      const r = E.postal.getBoundingClientRect();
      const c = clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1);
      E.postalImg.style.setProperty('--py', (c * -5).toFixed(2) + '%');
      E.postalImg.style.setProperty('--ps', (1 + .15 * (1 - clamp(Math.abs(c) * 1.2))).toFixed(3));
    }

    /* numerales que se llenan */
    if (!RM.matches) E.rows.forEach(n => {
      const r = n.getBoundingClientRect();
      const f = clamp((vh * .7 - r.top) / (vh * .35));
      n.style.setProperty('--f', f.toFixed(3));
    });
  }

  function frame(t) {
    /* velocidad de scroll → inclinación de la marquesina */
    const y = window.scrollY, vel = y - lastY; lastY = y;
    if (!RM.matches) {
      const target = clamp(-vel * .25, -4, 4);
      skew = lerp(skew, target, .12);
      if (Math.abs(skew) < .01) skew = 0;
      E.mq.style.setProperty('--sk', skew.toFixed(2) + 'deg');
    }

    /* tilt del hero */
    if (!RM.matches && E.card3d) {
      if (tilt.auto) { tilt.ty = Math.sin(t / 1800) * 7; tilt.tx = Math.cos(t / 2300) * 5; }
      tilt.cx = lerp(tilt.cx, tilt.tx, .08); tilt.cy = lerp(tilt.cy, tilt.ty, .08);
      E.card3d.style.setProperty('--rx', tilt.cx.toFixed(2) + 'deg');
      E.card3d.style.setProperty('--ry', tilt.cy.toFixed(2) + 'deg');
    }

    if (dirty) { dirty = false; update(); }
    requestAnimationFrame(frame);
  }

  /* ---------- Arranque ---------- */
  function init() {
    cache();
    setPin();
    initWA(); initMenu(); initManifiesto(); initReloj(); initReveal();
    initParticles(); initTilt(); initMag(); initHot(); initIso(); initBento(); initForm(); initTop();
    initLoader();
    window.addEventListener('scroll', () => { dirty = true; }, { passive: true });
    window.addEventListener('resize', () => { dirty = true; });
    DESK.addEventListener('change', setPin);
    RM.addEventListener('change', setPin);
    update();
    requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
