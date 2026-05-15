// ---- BARRA DE NAVEGACIÓN (SCROLL) ----
const barraNavegacion = document.getElementById('barraNavegacion');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) barraNavegacion.classList.add('con-desplazamiento');
  else barraNavegacion.classList.remove('con-desplazamiento');
}, { passive: true });

// ---- NAVBAR: MOSTRAR USUARIO O BOTONES DE AUTH ----
function actualizarNavbar() {
  const accionesNav = document.getElementById('accionesNav');
  const menuMovilAuth = document.getElementById('menuMovilAuth');
  if (!accionesNav) return;

  let usuario = null;
  try {
    const raw = localStorage.getItem('fyf_usuario') || sessionStorage.getItem('fyf_usuario');
    if (raw) usuario = JSON.parse(raw);
  } catch {}

  if (usuario) {
    const nombre = usuario.nombre || usuario.name || 'Atleta';
    const inicial = nombre.charAt(0).toUpperCase();
    const planNombres = { basico: 'Básico', pro: 'Pro', elite: 'Élite', basic: 'Básico' };
    const planDisplay = planNombres[usuario.plan] || 'Básico';

    // Imagen o inicial del avatar
    let avatarHTML;
    if (usuario.avatar) {
      avatarHTML = `<div style="width:36px;height:36px;border-radius:50%;background-image:url(${usuario.avatar});background-size:cover;background-position:center;border:2px solid var(--rojo);flex-shrink:0;"></div>`;
    } else {
      avatarHTML = `<div style="width:36px;height:36px;border-radius:50%;background:var(--rojo);display:flex;align-items:center;justify-content:center;font-family:var(--fuente-display);font-size:15px;color:#fff;font-weight:700;flex-shrink:0;border:2px solid rgba(204, 17, 17,0.5);">${inicial}</div>`;
    }

    accionesNav.innerHTML = `
      <a href="sitio/dashboard.html" style="display:flex;align-items:center;gap:10px;text-decoration:none;padding:6px 14px 6px 6px;border:1px solid rgba(255,255,255,0.1);border-radius:50px;background:rgba(255,255,255,0.04);transition:all 0.2s;cursor:pointer;" onmouseover="this.style.borderColor='var(--rojo)';this.style.background='rgba(204, 17, 17,0.08)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)';this.style.background='rgba(255,255,255,0.04)'">
        ${avatarHTML}
        <div style="display:flex;flex-direction:column;gap:1px;">
          <span style="font-family:var(--fuente-titulos);font-size:13px;font-weight:600;color:var(--blanco);line-height:1;">${nombre.split(' ')[0]}</span>
          <span style="font-size:10px;color:var(--rojo);font-family:var(--fuente-titulos);letter-spacing:0.08em;text-transform:uppercase;">Plan ${planDisplay}</span>
        </div>
      </a>
      <a href="sitio/dashboard.html" class="boton boton-primario" style="font-size:13px;padding:10px 20px;">Mi Panel</a>
    `;

    if (menuMovilAuth) {
      menuMovilAuth.innerHTML = `
        <a href="sitio/dashboard.html" style="display:flex;align-items:center;gap:10px;color:var(--blanco);text-decoration:none;padding:12px 0;">
          ${avatarHTML}
          <div>
            <div style="font-family:var(--fuente-titulos);font-size:14px;font-weight:600;">${nombre}</div>
            <div style="font-size:11px;color:var(--rojo);">Plan ${planDisplay}</div>
          </div>
        </a>
        <a href="sitio/dashboard.html" class="boton boton-primario" style="margin-top:8px;justify-content:center;text-align:center;">Mi Panel →</a>
      `;
    }
  }
}

// ---- MENÚ MÓVIL ----
const hamburguesa   = document.getElementById('hamburguesa');
const menuMovil     = document.getElementById('menuMovil');
const cerrarMovil   = document.getElementById('cerrarMovil');
const overlayMovil  = document.getElementById('overlayMovil');

function abrirMenuMovil() {
  menuMovil.classList.add('active');
  overlayMovil.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function cerrarMenuMovil() {
  menuMovil.classList.remove('active');
  overlayMovil.classList.remove('active');
  document.body.style.overflow = '';
}

hamburguesa?.addEventListener('click', abrirMenuMovil);
cerrarMovil?.addEventListener('click', cerrarMenuMovil);
overlayMovil?.addEventListener('click', cerrarMenuMovil);
document.querySelectorAll('.enlace-menu-movil').forEach(link => {
  link.addEventListener('click', cerrarMenuMovil);
});

// ---- DESPLAZAMIENTO SUAVE ----
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ---- OBSERVADOR FADE IN ----
const elementosAparecer = document.querySelectorAll('.aparecer');
if (elementosAparecer.length > 0) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 100);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  elementosAparecer.forEach(el => observer.observe(el));
}

// ---- CONTADOR DE MIEMBROS (animado desde 0) ----
function obtenerContadorMiembros() {
  return parseInt(localStorage.getItem('fyf_total_miembros') || '0', 10);
}

function animarContador(el, desde, hasta, duracion) {
  const inicio = performance.now();
  function paso(ahora) {
    const transcurrido = ahora - inicio;
    const progreso = Math.min(transcurrido / duracion, 1);
    // Easing: aceleración al inicio, frena al final
    const ease = 1 - Math.pow(1 - progreso, 3);
    el.textContent = Math.floor(desde + (hasta - desde) * ease);
    if (progreso < 1) requestAnimationFrame(paso);
  }
  requestAnimationFrame(paso);
}

const elContador = document.getElementById('contadorMiembros');
if (elContador) {
  const total = obtenerContadorMiembros();
  elContador.textContent = '0';
  // Arrancar la animación cuando el elemento entre en pantalla
  const obsContador = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animarContador(elContador, 0, total, 1800);
        obsContador.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  obsContador.observe(elContador);
}

// ---- TESTIMONIOS ----
function obtenerTestimonios() {
  try {
    return JSON.parse(localStorage.getItem('fyf_testimonios') || '[]');
  } catch { return []; }
}

function guardarTestimonio(t) {
  const lista = obtenerTestimonios();
  lista.unshift(t);
  localStorage.setItem('fyf_testimonios', JSON.stringify(lista));
}

function renderizarTestimonios() {
  const grid = document.getElementById('gridTestimonios');
  const sinMsg = document.getElementById('sinTestimonios');
  if (!grid) return;

  const lista = obtenerTestimonios();
  if (lista.length === 0) {
    grid.innerHTML = '';
    if (sinMsg) sinMsg.style.display = 'block';
    return;
  }
  if (sinMsg) sinMsg.style.display = 'none';

  grid.innerHTML = lista.map(t => `
    <div class="tarjeta-testimonio aparecer visible">
      <div class="comilla-testimonio">"</div>
      <p class="texto-testimonio">${escapeHtml(t.texto)}</p>
      <div class="estrellas-testimonio">${'★'.repeat(t.estrellas)}${'☆'.repeat(5 - t.estrellas)}</div>
      <div class="autor-testimonio">
        <div class="avatar-autor" style="background-color:var(--rojo);display:flex;align-items:center;justify-content:center;font-family:var(--fuente-display);font-size:20px;color:white;">
          ${t.nombre.charAt(0).toUpperCase()}
        </div>
        <div>
          <div class="nombre-autor">${escapeHtml(t.nombre)}</div>
          <div class="etiqueta-autor">${escapeHtml(t.plan)} · ${t.fecha}</div>
        </div>
      </div>
    </div>
  `).join('');
}

function escapeHtml(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

function renderizarFormularioTestimonio() {
  const caja = document.getElementById('cajaTestimoniForm');
  if (!caja) return;

  let usuario = null;
  try { usuario = JSON.parse(localStorage.getItem('fyf_usuario') || sessionStorage.getItem('fyf_usuario') || 'null'); } catch {}

  if (!usuario) {
    caja.innerHTML = `
      <div class="testimonio-login-aviso">
        <p>¿Eres miembro y quieres compartir tu experiencia?</p>
        <a href="sitio/login.html" class="boton boton-primario" style="display:inline-flex;">Iniciar Sesión para comentar</a>
      </div>`;
    return;
  }

  const planNombres = { basico: 'Plan Básico', pro: 'Plan Pro', elite: 'Plan Élite', basic: 'Plan Básico' };
  const planDisplay = planNombres[usuario.plan] || usuario.plan || 'Miembro';
  const nombre = usuario.nombre || usuario.name || 'Miembro';

  caja.innerHTML = `
    <div class="formulario-testimonio">
      <div class="form-testimonio-header">
        <div class="avatar-autor" style="width:48px;height:48px;background-color:var(--rojo);display:flex;align-items:center;justify-content:center;font-family:var(--fuente-display);font-size:22px;color:white;border-radius:50%;flex-shrink:0;">
          ${nombre.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style="font-family:var(--fuente-titulos);font-weight:600;color:var(--blanco);">${escapeHtml(nombre)}</div>
          <div style="font-size:12px;color:var(--gris-medio);">${planDisplay}</div>
        </div>
      </div>
      <div class="selector-estrellas" id="selectorEstrellas">
        <span style="font-size:12px;font-family:var(--fuente-titulos);letter-spacing:0.1em;text-transform:uppercase;color:var(--gris-claro);">Tu calificación:</span>
        <div class="estrellas-selector">
          ${[1,2,3,4,5].map(n => `<span class="estrella-btn" data-val="${n}">☆</span>`).join('')}
        </div>
      </div>
      <textarea id="textoTestimonio" placeholder="Cuéntanos tu experiencia en Forma y Figura..." rows="4" style="width:100%;padding:13px 16px;background:var(--negro3);border:1px solid rgba(255,255,255,0.07);border-radius:4px;color:var(--blanco);font-family:var(--fuente-cuerpo);font-size:14px;outline:none;resize:vertical;transition:border-color 0.3s;"></textarea>
      <button id="btnEnviarTestimonio" class="boton boton-primario" style="margin-top:4px;">Publicar Testimonio →</button>
    </div>`;

  let estrellasSeleccionadas = 5;
  const estrellasBtns = caja.querySelectorAll('.estrella-btn');

  function actualizarEstrellas(val) {
    estrellasSeleccionadas = val;
    estrellasBtns.forEach((s, i) => {
      s.textContent = i < val ? '★' : '☆';
      s.style.color = i < val ? 'var(--rojo)' : 'var(--gris-claro)';
    });
  }
  actualizarEstrellas(5);

  estrellasBtns.forEach(btn => {
    btn.addEventListener('click', () => actualizarEstrellas(parseInt(btn.dataset.val)));
    btn.addEventListener('mouseenter', () => {
      estrellasBtns.forEach((s, i) => {
        s.textContent = i < parseInt(btn.dataset.val) ? '★' : '☆';
        s.style.color = i < parseInt(btn.dataset.val) ? 'var(--rojo)' : 'var(--gris-claro)';
      });
    });
    btn.addEventListener('mouseleave', () => actualizarEstrellas(estrellasSeleccionadas));
  });

  caja.querySelector('#textoTestimonio')?.addEventListener('focus', function() {
    this.style.borderColor = 'var(--rojo)';
  });
  caja.querySelector('#textoTestimonio')?.addEventListener('blur', function() {
    this.style.borderColor = 'rgba(255,255,255,0.07)';
  });

  caja.querySelector('#btnEnviarTestimonio')?.addEventListener('click', () => {
    const texto = caja.querySelector('#textoTestimonio').value.trim();
    if (texto.length < 10) {
      mostrarNotificacion(' Escribe al menos 10 caracteres en tu testimonio.', 'error');
      return;
    }
    const hoy = new Date();
    const fecha = hoy.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
    guardarTestimonio({ nombre, plan: planDisplay, texto, estrellas: estrellasSeleccionadas, fecha });
    mostrarNotificacion('¡Gracias por compartir tu experiencia!', 'exito');
    caja.querySelector('#textoTestimonio').value = '';
    actualizarEstrellas(5);
    renderizarTestimonios();
  });
}

// ---- FORMULARIO DE CONTACTO ----
document.getElementById('formularioContacto')?.addEventListener('submit', function(e) {
  e.preventDefault();
  const nombre = document.getElementById('contacto-nombre')?.value.trim();
  const email  = document.getElementById('contacto-email')?.value.trim();
  if (!nombre) { mostrarNotificacion('⚠️ Por favor ingresa tu nombre.', 'error'); return; }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    mostrarNotificacion('Ingresa un correo electrónico válido.', 'error'); return;
  }
  const btn = document.getElementById('botonContacto');
  const texto = document.getElementById('textoContacto');
  btn.disabled = true;
  texto.textContent = 'Enviando...';
  setTimeout(() => {
    mostrarNotificacion(' Mensaje enviado. Te contactaremos pronto.', 'exito');
    this.reset();
    btn.disabled = false;
    texto.textContent = 'Enviar Mensaje';
  }, 1800);
});

// ---- NOTIFICACIÓN (TOAST) ----
function mostrarNotificacion(mensaje, tipo = 'exito') {
  const n = document.getElementById('notificacion');
  if (!n) return;
  n.textContent = mensaje;
  n.className = `notificacion ${tipo} mostrar`;
  setTimeout(() => n.classList.remove('mostrar'), 3500);
}

// ---- MODAL DE VIDEO ----
const modalVideo          = document.getElementById('modalVideo');
const videoPrincipal      = document.getElementById('videoPrincipal');
const botonVideoPrincipal = document.getElementById('botonVideoPrincipal');
const miniaturaVideo      = document.getElementById('miniaturaVideo');
const cerrarModalVideo    = document.getElementById('cerrarModalVideo');

function abrirVideo() {
  if (!modalVideo) return;
  modalVideo.classList.add('active');
  document.body.style.overflow = 'hidden';
  videoPrincipal?.play();
}
function cerrarVideo() {
  if (!modalVideo) return;
  modalVideo.classList.remove('active');
  document.body.style.overflow = '';
  if (videoPrincipal) { videoPrincipal.pause(); videoPrincipal.currentTime = 0; }
}

botonVideoPrincipal?.addEventListener('click', abrirVideo);
miniaturaVideo?.addEventListener('click', abrirVideo);
cerrarModalVideo?.addEventListener('click', cerrarVideo);
modalVideo?.addEventListener('click', (e) => { if (e.target === modalVideo) cerrarVideo(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { cerrarVideo(); cerrarMenuMovil(); }
});

// ---- INICIALIZAR ----
document.addEventListener('DOMContentLoaded', () => {
  actualizarNavbar();
  renderizarFormularioTestimonio();
  renderizarTestimonios();
});