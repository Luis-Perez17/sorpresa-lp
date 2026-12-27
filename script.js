const $ = id => document.getElementById(id);
const nuevo = (tag, attrs = {}, texto = "") => {
  const el = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else el.setAttribute(k, v);
  });
  if (texto) el.textContent = texto;
  return el;
};

const reduceMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const esEscritorio = () => window.matchMedia("(min-width: 720px)").matches;

// =========================================================
// 1. Volcar textos desde config.js (100% compatible)
// =========================================================
$("textoPortada").textContent = CONFIG.portada;
$("titulo").textContent = CONFIG.titulo;
$("saludo").textContent = CONFIG.saludo;
$("firma").textContent = CONFIG.firma;

const parrafosContainer = $("parrafos");
CONFIG.parrafos.forEach(texto => {
  parrafosContainer.append(nuevo("p", {}, texto));
});

const totalFotos = CONFIG.fotos.length;
const collage = $("collage");
collage.style.setProperty("--col-desktop", totalFotos > 4 ? 3 : 2);

// Ocultar texto de "desliza" en escritorio desde JS para evitar duplicados
const pistaGaleria = document.querySelector(".pista-galeria");
function actualizarPistaGaleria() {
  if (!pistaGaleria) return;
  if (esEscritorio()) {
    pistaGaleria.textContent = "";
  } else if (collage.classList.contains("vista-grid")) {
    pistaGaleria.textContent = "Toca una foto para ampliarla";
  } else {
    pistaGaleria.textContent = "Desliza para recorrer · Toca una foto para ampliarla";
  }
}
window.addEventListener("resize", actualizarPistaGaleria);

// =========================================================
// 2. Partículas ambientales en Canvas (estrellas + pétalos/luces)
// =========================================================
(function iniciarCielo() {
  if (reduceMovimiento) return;
  const canvas = $("cielo");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let ancho = 0, alto = 0, dpr = 1;
  let estrellas = [];
  let petalos = [];

  function redimensionar() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    ancho = window.innerWidth;
    alto = window.innerHeight;
    canvas.width = Math.floor(ancho * dpr);
    canvas.height = Math.floor(alto * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cantEstrellas = Math.min(75, Math.max(32, Math.floor((ancho * alto) / 14000)));
    estrellas = Array.from({ length: cantEstrellas }, () => ({
      x: Math.random() * ancho,
      y: Math.random() * alto,
      r: Math.random() * 1.45 + 0.35,
      fase: Math.random() * Math.PI * 2,
      vel: Math.random() * 0.015 + 0.006,
      oro: Math.random() > 0.65
    }));

    const cantPetalos = Math.min(18, Math.max(9, Math.floor(ancho / 80)));
    petalos = Array.from({ length: cantPetalos }, () => crearPetalo(true));
  }

  function crearPetalo(inicial = false) {
    return {
      x: Math.random() * ancho,
      y: inicial ? Math.random() * alto : -20 - Math.random() * 80,
      tam: Math.random() * 6 + 4.5,
      velY: Math.random() * 0.42 + 0.18,
      velX: Math.random() * 0.32 - 0.16,
      osc: Math.random() * Math.PI * 2,
      velOsc: Math.random() * 0.018 + 0.008,
      rot: Math.random() * Math.PI * 2,
      velRot: (Math.random() - 0.5) * 0.018,
      alpha: Math.random() * 0.28 + 0.14,
      tipo: Math.random() > 0.45 ? "petalo" : "corazon"
    };
  }

  function dibujarCorazon(x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.35);
    ctx.bezierCurveTo(x, y, x - s * 0.6, y, x - s * 0.6, y + s * 0.35);
    ctx.bezierCurveTo(x - s * 0.6, y + s * 0.72, x, y + s * 0.95, x, y + s * 1.15);
    ctx.bezierCurveTo(x, y + s * 0.95, x + s * 0.6, y + s * 0.72, x + s * 0.6, y + s * 0.35);
    ctx.bezierCurveTo(x + s * 0.6, y, x, y, x, y + s * 0.35);
    ctx.fill();
  }

  function animar() {
    ctx.clearRect(0, 0, ancho, alto);

    // Estrellas / luciérnagas titilantes
    for (const e of estrellas) {
      e.fase += e.vel;
      const brillo = 0.25 + (Math.sin(e.fase) * 0.5 + 0.5) * 0.62;
      ctx.fillStyle = e.oro
        ? `rgba(242, 203, 133, ${brillo})`
        : `rgba(252, 224, 229, ${brillo})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pétalos y corazones etéreos flotando suavemente
    for (let i = 0; i < petalos.length; i++) {
      const p = petalos[i];
      p.osc += p.velOsc;
      p.x += p.velX + Math.sin(p.osc) * 0.35;
      p.y += p.velY;
      p.rot += p.velRot;

      if (p.y > alto + 30 || p.x < -30 || p.x > ancho + 30) {
        petalos[i] = crearPetalo(false);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.tipo === "corazon"
        ? `rgba(242, 180, 190, ${p.alpha})`
        : `rgba(250, 210, 218, ${p.alpha * 0.85})`;

      if (p.tipo === "corazon") {
        dibujarCorazon(0, -p.tam * 0.5, p.tam * 0.9);
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.tam * 0.55, p.tam, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    requestAnimationFrame(animar);
  }

  redimensionar();
  window.addEventListener("resize", redimensionar, { passive: true });
  requestAnimationFrame(animar);
})();

// =========================================================
// 3. Explosiones interactivas de corazones
// =========================================================
const capaParticulas = $("capaParticulas");
const coloresCorazon = ["#f2b4be", "#fce0e5", "#f2cb85", "#e06c8e", "#ff9cb5"];

function lanzarCorazones(cx, cy, cantidad = 14, fuerza = 1) {
  if (reduceMovimiento || !capaParticulas) return;
  for (let i = 0; i < cantidad; i++) {
    const svgNS = "http://www.w3.org/2000/svg";
    const span = document.createElement("span");
    span.className = "corazon-volador";
    const size = Math.round(12 + Math.random() * 14);
    const color = coloresCorazon[i % coloresCorazon.length];

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("fill", color);
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute(
      "d",
      "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
    );
    svg.append(path);
    span.append(svg);

    const angulo = Math.random() * Math.PI * 2;
    const distancia = (45 + Math.random() * 115) * fuerza;
    const dx = Math.cos(angulo) * distancia;
    const dy = Math.sin(angulo) * distancia - (65 + Math.random() * 90) * fuerza;
    const dur = (1.1 + Math.random() * 0.95).toFixed(2);

    span.style.setProperty("--x0", `${cx - size / 2}px`);
    span.style.setProperty("--y0", `${cy - size / 2}px`);
    span.style.setProperty("--x1", `${cx + dx - size / 2}px`);
    span.style.setProperty("--y1", `${cy + dy - size / 2}px`);
    span.style.setProperty("--r0", `${(Math.random() * 40 - 20).toFixed(1)}deg`);
    span.style.setProperty("--r1", `${(Math.random() * 90 - 45).toFixed(1)}deg`);
    span.style.setProperty("--s1", `${(0.75 + Math.random() * 0.7).toFixed(2)}`);
    span.style.setProperty("--dur", `${dur}s`);

    capaParticulas.append(span);
    setTimeout(() => span.remove(), parseFloat(dur) * 1000 + 80);
  }
}

// =========================================================
// 4. Galería Polaroid + Carrusel táctil + Lightbox
// =========================================================
let fotosCargadas = false;
let indiceActual = 0;

function mostrarFotos() {
  if (fotosCargadas) return;
  fotosCargadas = true;

  const puntosContainer = $("puntosGaleria");
  const giros = [-2.4, 2.1, -1.6, 2.5, -2.1, 1.8];
  const girosCinta = [-3, 4, -2, 3, -4, 2];

  CONFIG.fotos.forEach((f, idx) => {
    const esCarruselMovil = !esEscritorio() && collage.classList.contains("vista-carrusel");
    const fig = nuevo("figure", {
      class: `polaroid revelar${esCarruselMovil ? " visible" : ""}`,
      tabindex: "0",
      role: "button",
      "aria-label": `Ver en grande: ${f.pie}`,
      style: `--giro: ${giros[idx % giros.length]}deg; --giro-cinta: ${girosCinta[idx % girosCinta.length]}deg; transition-delay: ${Math.min(idx * 70, 350)}ms`
    });

    const wrap = nuevo("div", { class: "polaroid-img-wrap" });
    const img = new Image();
    img.alt = f.pie;
    img.loading = idx < 2 ? "eager" : "lazy";
    img.decoding = "async";
    img.onerror = () => img.replaceWith(nuevo("div", { class: "vacia" }, f.archivo));
    img.src = f.archivo;
    wrap.append(img);

    const corazon = nuevo("span", { class: "polaroid-corazon", "aria-hidden": "true" });
    corazon.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
    wrap.append(corazon);

    fig.append(wrap, nuevo("figcaption", {}, f.pie));

    fig.addEventListener("click", () => abrirLightbox(idx));
    fig.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrirLightbox(idx);
      }
    });

    collage.append(fig);

    // Punto indicador para móvil
    const punto = nuevo("button", {
      class: `punto${idx === 0 ? " activo" : ""}`,
      type: "button",
      role: "tab",
      "aria-selected": idx === 0 ? "true" : "false",
      "aria-label": `Ir a foto ${idx + 1}: ${f.pie}`
    });
    punto.addEventListener("click", () => {
      fig.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    });
    puntosContainer.append(punto);
  });

  $("contadorFotos").textContent = `1 / ${totalFotos}`;
  actualizarPistaGaleria();
  configurarSeguimientoCarrusel();
  configurarScrollReveal();
}

function configurarSeguimientoCarrusel() {
  let rafId = null;
  collage.addEventListener(
    "scroll",
    () => {
      if (rafId || !collage.classList.contains("vista-carrusel") || esEscritorio()) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const tarjetas = Array.from(collage.querySelectorAll(".polaroid"));
        const centro = collage.scrollLeft + collage.clientWidth / 2;
        let mejorIdx = 0;
        let menorDist = Infinity;
        tarjetas.forEach((t, i) => {
          const tCentro = t.offsetLeft + t.offsetWidth / 2;
          const dist = Math.abs(tCentro - centro);
          if (dist < menorDist) {
            menorDist = dist;
            mejorIdx = i;
          }
        });
        actualizarIndicadorGaleria(mejorIdx);
      });
    },
    { passive: true }
  );
}

function actualizarIndicadorGaleria(idx) {
  $("contadorFotos").textContent = `${idx + 1} / ${totalFotos}`;
  const puntos = $("puntosGaleria").querySelectorAll(".punto");
  puntos.forEach((p, i) => {
    const activo = i === idx;
    p.classList.toggle("activo", activo);
    p.setAttribute("aria-selected", activo ? "true" : "false");
  });
}

// Alternar entre carrusel y cuadrícula en móviles
const toggleVista = $("toggleVista");
toggleVista.addEventListener("click", () => {
  const enGrid = collage.classList.toggle("vista-grid");
  collage.classList.toggle("vista-carrusel", !enGrid);
  toggleVista.setAttribute("aria-pressed", enGrid ? "true" : "false");
  $("textoVista").textContent = enGrid ? "Carrusel" : "Ver todas";
  $("contadorFotos").hidden = enGrid;
  actualizarPistaGaleria();
});

// =========================================================
// 5. Lightbox con gestos táctiles (swipe) y teclado
// =========================================================
const lightbox = $("lightbox");
const lbImagen = $("lbImagen");
const lbPie = $("lbPie");
const lbContador = $("lbContador");

function actualizarLightbox() {
  const foto = CONFIG.fotos[indiceActual];
  lbImagen.src = foto.archivo;
  lbImagen.alt = foto.pie;
  lbPie.textContent = foto.pie;
  lbContador.textContent = `${indiceActual + 1} de ${totalFotos}`;
}

function abrirLightbox(idx) {
  indiceActual = idx;
  actualizarLightbox();
  lightbox.hidden = false;
  document.body.style.overflow = "hidden";
  $("cerrarLightbox").focus();
}

function cerrarLightbox() {
  lightbox.hidden = true;
  document.body.style.overflow = "";
}

function cambiarFoto(delta) {
  indiceActual = (indiceActual + delta + totalFotos) % totalFotos;
  actualizarLightbox();
}

$("cerrarLightbox").addEventListener("click", cerrarLightbox);
$("lbAnterior").addEventListener("click", () => cambiarFoto(-1));
$("lbSiguiente").addEventListener("click", () => cambiarFoto(1));
lightbox.addEventListener("click", e => {
  if (e.target === lightbox) cerrarLightbox();
});

document.addEventListener("keydown", e => {
  if (lightbox.hidden) return;
  if (e.key === "Escape") cerrarLightbox();
  else if (e.key === "ArrowLeft") cambiarFoto(-1);
  else if (e.key === "ArrowRight") cambiarFoto(1);
});

// Gestos swipe en el Lightbox
let toqueInicioX = 0;
lightbox.addEventListener(
  "touchstart",
  e => {
    toqueInicioX = e.changedTouches[0].screenX;
  },
  { passive: true }
);
lightbox.addEventListener(
  "touchend",
  e => {
    const diff = e.changedTouches[0].screenX - toqueInicioX;
    if (Math.abs(diff) > 48) {
      cambiarFoto(diff < 0 ? 1 : -1);
    }
  },
  { passive: true }
);

// =========================================================
// 6. Scroll Reveal & Barra de progreso de lectura
// =========================================================
let observador = null;
function configurarScrollReveal() {
  if (reduceMovimiento || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".revelar, .parrafos p").forEach(el => el.classList.add("visible"));
    return;
  }

  if (!observador) {
    observador = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observador.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
    );
  }

  document.querySelectorAll(".revelar:not(.visible), .parrafos p:not(.visible)").forEach(el => {
    observador.observe(el);
  });
}

const barraProgresoLectura = $("progresoLectura");
window.addEventListener(
  "scroll",
  () => {
    if ($("contenido").hidden) return;
    const doc = document.documentElement;
    const total = doc.scrollHeight - doc.clientHeight;
    const pct = total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0;
    barraProgresoLectura.style.width = `${pct}%`;
  },
  { passive: true }
);

// =========================================================
// 7. Reproductor de música flotante
// =========================================================
const audio = $("audio");
const reproductor = $("reproductor");
const btnMusica = $("musica");
const estadoMusica = $("estadoMusica");
const progresoAudio = $("progresoAudio");
const barraMusica = $("barraMusica");
const tiempoAudio = $("tiempoAudio");

const formatearTiempo = seg => {
  if (!Number.isFinite(seg) || seg < 0) return "0:00";
  const m = Math.floor(seg / 60);
  const s = Math.floor(seg % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

if (CONFIG.audio) {
  audio.src = CONFIG.audio;
}

function alternarMusica() {
  if (!CONFIG.audio) return;
  if (audio.paused) {
    audio.play().catch(() => {
      estadoMusica.textContent = "Toca para reproducir";
    });
  } else {
    audio.pause();
  }
}

btnMusica.addEventListener("click", alternarMusica);

audio.addEventListener("play", () => {
  reproductor.classList.add("reproduciendo");
  estadoMusica.textContent = "Nuestra canción";
  btnMusica.setAttribute("aria-label", "Pausar canción");
});

audio.addEventListener("pause", () => {
  reproductor.classList.remove("reproduciendo");
  btnMusica.setAttribute("aria-label", "Reproducir canción");
});

audio.addEventListener("error", () => {
  estadoMusica.textContent = "Audio no disponible";
});

audio.addEventListener("timeupdate", () => {
  const dur = audio.duration || 0;
  const pct = dur > 0 ? (audio.currentTime / dur) * 100 : 0;
  progresoAudio.style.width = `${pct}%`;
  barraMusica.setAttribute("aria-valuenow", Math.round(pct));
  tiempoAudio.textContent = formatearTiempo(audio.currentTime);
});

audio.addEventListener("loadedmetadata", () => {
  tiempoAudio.textContent = formatearTiempo(audio.duration);
});

barraMusica.addEventListener("click", e => {
  const dur = audio.duration;
  if (!dur) return;
  const rect = barraMusica.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
  audio.currentTime = ratio * dur;
});

barraMusica.addEventListener("keydown", e => {
  const dur = audio.duration;
  if (!dur) return;
  if (e.key === "ArrowRight") audio.currentTime = Math.min(dur, audio.currentTime + 5);
  if (e.key === "ArrowLeft") audio.currentTime = Math.max(0, audio.currentTime - 5);
});

// =========================================================
// 8. Apertura mágica del sobre
// =========================================================
const portada = $("portada");
const contenido = $("contenido");
const abrirSobre = $("abrirSobre");
let abriendo = false;

abrirSobre.addEventListener("click", () => {
  if (abriendo) return;
  abriendo = true;

  const rect = abrirSobre.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;

  abrirSobre.classList.add("abierto");
  lanzarCorazones(cx, cy - 10, 22, 1.15);

  // Intentar iniciar la canción suavemente tras el toque directo del usuario
  if (CONFIG.audio) {
    audio.play().catch(() => {
      // Si el navegador bloquea el autoplay, el usuario puede pulsar el reproductor
    });
  }

  const espera = reduceMovimiento ? 60 : 950;
  setTimeout(() => {
    portada.classList.add("saliendo");
    setTimeout(() => {
      portada.hidden = true;
      contenido.hidden = false;
      if (CONFIG.audio) reproductor.hidden = false;
      window.scrollTo({ top: 0, behavior: "instant" });
      mostrarFotos();
      configurarScrollReveal();
    }, reduceMovimiento ? 0 : 620);
  }, espera);
});

// =========================================================
// 9. Botón interactivo de cierre ("Envía un abrazo")
// =========================================================
const mensajesAmor = [
  "¡Un abrazo enorme directo a tu corazón!",
  "Gracias por existir y hacer mi vida más bonita",
  "Te quiero hoy, mañana y en cada capítulo",
  "Cada latido me recuerda lo feliz que soy contigo",
  "Por mil fotos, risas y aventuras más juntos"
];
let abrazosEnviados = 0;

$("enviarAmor").addEventListener("click", e => {
  const rect = e.currentTarget.getBoundingClientRect();
  lanzarCorazones(rect.left + rect.width / 2, rect.top + rect.height / 2, 24, 1.25);
  $("mensajeAmor").textContent = mensajesAmor[abrazosEnviados % mensajesAmor.length];
  abrazosEnviados += 1;
});

// Detalle sutil: corazones pequeños al tocar en espacios vacíos del contenido
document.addEventListener("pointerdown", e => {
  if (contenido.hidden) return;
  if (e.target.closest("button, a, .polaroid, #reproductor, #lightbox")) return;
  lanzarCorazones(e.clientX, e.clientY, 3, 0.55);
});
