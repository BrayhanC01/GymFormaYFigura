/* ============================================
   FORMA Y FIGURA — auth.js (utilidades comunes)
   ============================================ */

// ---- VALIDAR CORREO ----
function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---- TOAST ----
function mostrarToast(msg, tipo = 'success') {
  const toast = document.getElementById('notificacion');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `notificacion-flotante ${tipo} show`;
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// ---- TOGGLE CONTRASEÑA ----
function toggleContrasena(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  if (input.type === 'password') { input.type = 'text'; btn.textContent = '🙈'; }
  else { input.type = 'password'; btn.textContent = '👁'; }
}

// ---- FUERZA CONTRASEÑA ----
function verificarFuerza(password) {
  const barra = document.getElementById('barraFuerza');
  const texto = document.getElementById('textoFuerza');
  if (!barra || !texto) return;
  let score = 0;
  if (password.length >= 8)  score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const niveles = [
    { ancho: '0%',   color: '#555',    etiqueta: 'Ingresa una contraseña' },
    { ancho: '20%',  color: '#CC1111', etiqueta: '⚠️ Muy débil' },
    { ancho: '40%',  color: '#FF6B35', etiqueta: '⚠️ Débil' },
    { ancho: '60%',  color: '#F97316', etiqueta: '✦ Regular' },
    { ancho: '80%',  color: '#84CC16', etiqueta: '✓ Fuerte' },
    { ancho: '100%', color: '#2ECC71', etiqueta: '✅ Muy fuerte' },
  ];
  const nivel = password.length === 0 ? niveles[0] : niveles[Math.min(score, 5)];
  barra.style.width      = nivel.ancho;
  barra.style.background = nivel.color;
  texto.textContent      = nivel.etiqueta;
  texto.style.color      = nivel.color;
}

// ---- GENERAR CÓDIGO DE REFERIDO ----
function generarCodigoReferido() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let codigo = 'FORMA-';
  for (let i = 0; i < 5; i++) {
    codigo += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return codigo;
}

// ---- REGISTRAR NUEVO MIEMBRO ----
function registrarNuevoMiembro(datosUsuario) {
  const registros = JSON.parse(localStorage.getItem('fyf_registros') || '[]');
  const yaExiste = registros.some(r => r.email === datosUsuario.email);
  if (!yaExiste) {
    registros.push({ email: datosUsuario.email, fecha: new Date().toISOString() });
    localStorage.setItem('fyf_registros', JSON.stringify(registros));
    const actual = parseInt(localStorage.getItem('fyf_total_miembros') || '1', 10);
    localStorage.setItem('fyf_total_miembros', String(actual + 1));
  }
}

// ---- GUARDAR USUARIO COMPLETO EN BASE DE DATOS LOCAL ----
function guardarUsuarioCompleto(usuario, recordar = true) {
  // Mantener datos existentes si los hay
  let usuarioExistente = null;
  try {
    const cuentas = JSON.parse(localStorage.getItem('fyf_cuentas') || '{}');
    if (cuentas[usuario.email]) {
      usuarioExistente = cuentas[usuario.email];
    }
  } catch {}

  // Fusionar datos (no sobreescribir datos del perfil si ya existen)
  const usuarioFinal = Object.assign({}, usuarioExistente || {}, usuario);
  
  // Si es nuevo, asignar código de referido y fecha de ingreso
  if (!usuarioFinal.codigoReferido) {
    usuarioFinal.codigoReferido = generarCodigoReferido();
  }
  if (!usuarioFinal.fechaIngreso) {
    usuarioFinal.fechaIngreso = new Date().toISOString();
  }
  // Fecha de renovación = fecha de ingreso + 1 mes
  if (!usuarioFinal.fechaRenovacion) {
    const renovacion = new Date(usuarioFinal.fechaIngreso);
    renovacion.setMonth(renovacion.getMonth() + 1);
    usuarioFinal.fechaRenovacion = renovacion.toISOString();
  }
  // Historial de pagos inicial
  if (!usuarioFinal.historialPagos) {
    const planPrecios = { basico: 70000, pro: 100000, elite: 120000, basic: 70000 };
    const planNombres = { basico: 'Plan Básico', pro: 'Plan Pro', elite: 'Plan Élite', basic: 'Plan Básico' };
    usuarioFinal.historialPagos = [{
      fecha: usuarioFinal.fechaIngreso,
      descripcion: `${planNombres[usuarioFinal.plan] || 'Membresía'} — Primer mes`,
      monto: planPrecios[usuarioFinal.plan] || 70000,
      estado: 'pagado',
      id: 'PAY-' + Date.now()
    }];
  }

  // Guardar en "base de datos" de cuentas (todas las cuentas)
  const cuentas = JSON.parse(localStorage.getItem('fyf_cuentas') || '{}');
  cuentas[usuarioFinal.email] = usuarioFinal;
  localStorage.setItem('fyf_cuentas', JSON.stringify(cuentas));

  // Guardar sesión activa
  if (recordar) {
    localStorage.setItem('fyf_usuario', JSON.stringify(usuarioFinal));
    sessionStorage.removeItem('fyf_usuario');
  } else {
    sessionStorage.setItem('fyf_usuario', JSON.stringify(usuarioFinal));
    localStorage.removeItem('fyf_usuario');
  }

  return usuarioFinal;
}

// ---- LOGIN SOCIAL — ahora lleva al formulario de completar datos ----
function loginSocial(plataforma) {
  mostrarToast(`🔗 Conectando con ${plataforma}...`, 'success');
  
  // En lugar de crear un usuario genérico, mostramos un modal para completar datos
  setTimeout(() => {
    mostrarModalCompletarDatos(plataforma);
  }, 800);
}

function mostrarModalCompletarDatos(plataforma) {
  // Verificar si ya hay un modal
  if (document.getElementById('modalSocial')) return;

  const modal = document.createElement('div');
  modal.id = 'modalSocial';
  modal.style.cssText = `
    position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;
    align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px);
  `;
  modal.innerHTML = `
    <div style="background:#1a1a1a;border:1px solid rgba(204, 17, 17,0.3);border-radius:12px;padding:32px;max-width:440px;width:100%;position:relative;">
      <button onclick="document.getElementById('modalSocial').remove()" style="position:absolute;top:16px;right:16px;background:none;border:none;color:#888;font-size:20px;cursor:pointer;">✕</button>
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:11px;letter-spacing:0.2em;color:var(--rojo,#CC1111);text-transform:uppercase;margin-bottom:8px;">${plataforma}</div>
      <h3 style="font-size:22px;color:#fff;margin-bottom:4px;">Completa tu registro</h3>
      <p style="font-size:13px;color:#888;margin-bottom:24px;">Ingresa tus datos para crear o acceder a tu cuenta.</p>
      
      <div style="display:grid;gap:14px;">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div>
            <label style="font-size:11px;color:#888;font-family:'Barlow Condensed',sans-serif;letter-spacing:0.1em;text-transform:uppercase;display:block;margin-bottom:6px;">Nombre *</label>
            <input id="socialNombre" type="text" placeholder="Tu nombre" style="width:100%;padding:10px 12px;background:#252525;border:1px solid rgba(255,255,255,0.1);border-radius:4px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;">
          </div>
          <div>
            <label style="font-size:11px;color:#888;font-family:'Barlow Condensed',sans-serif;letter-spacing:0.1em;text-transform:uppercase;display:block;margin-bottom:6px;">Apellido *</label>
            <input id="socialApellido" type="text" placeholder="Tu apellido" style="width:100%;padding:10px 12px;background:#252525;border:1px solid rgba(255,255,255,0.1);border-radius:4px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;">
          </div>
        </div>
        <div>
          <label style="font-size:11px;color:#888;font-family:'Barlow Condensed',sans-serif;letter-spacing:0.1em;text-transform:uppercase;display:block;margin-bottom:6px;">Correo Electrónico *</label>
          <input id="socialEmail" type="email" placeholder="correo@ejemplo.com" style="width:100%;padding:10px 12px;background:#252525;border:1px solid rgba(255,255,255,0.1);border-radius:4px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;">
        </div>
        <div>
          <label style="font-size:11px;color:#888;font-family:'Barlow Condensed',sans-serif;letter-spacing:0.1em;text-transform:uppercase;display:block;margin-bottom:6px;">Teléfono</label>
          <input id="socialTel" type="tel" placeholder="+57 300 000 0000" style="width:100%;padding:10px 12px;background:#252525;border:1px solid rgba(255,255,255,0.1);border-radius:4px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;">
        </div>
        <div>
          <label style="font-size:11px;color:#888;font-family:'Barlow Condensed',sans-serif;letter-spacing:0.1em;text-transform:uppercase;display:block;margin-bottom:6px;">Plan de Membresía *</label>
          <select id="socialPlan" style="width:100%;padding:10px 12px;background:#252525;border:1px solid rgba(255,255,255,0.1);border-radius:4px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;">
            <option value="basico">Plan Básico — $70.000/mes</option>
            <option value="pro">Plan Pro — $100.000/mes</option>
            <option value="elite">Plan Élite — $120.000/mes</option>
          </select>
        </div>
      </div>
      
      <button id="btnConfirmarSocial" style="width:100%;margin-top:20px;padding:13px;background:var(--rojo,#CC1111);border:none;border-radius:4px;color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;cursor:pointer;transition:opacity 0.2s;">
        Continuar →
      </button>
    </div>
  `;
  document.body.appendChild(modal);

  document.getElementById('btnConfirmarSocial').addEventListener('click', () => {
    const nombre = document.getElementById('socialNombre').value.trim();
    const apellido = document.getElementById('socialApellido').value.trim();
    const email = document.getElementById('socialEmail').value.trim();
    const tel = document.getElementById('socialTel').value.trim();
    const plan = document.getElementById('socialPlan').value;

    if (!nombre || !apellido || !email) {
      mostrarToast('⚠️ Nombre, apellido y correo son obligatorios.', 'error');
      return;
    }
    if (!validarEmail(email)) {
      mostrarToast('⚠️ Correo inválido.', 'error');
      return;
    }

    const usuario = {
      nombre: `${nombre} ${apellido}`,
      email,
      telefono: tel,
      plan,
      avatar: null,
      proveedor: plataforma.toLowerCase(),
      sesiones: 0,
      horasEntrenadas: 0,
      metasAlcanzadas: 0,
      pesoCambio: 0,
    };

    const usuarioFinal = guardarUsuarioCompleto(usuario, true);
    registrarNuevoMiembro(usuarioFinal);
    modal.remove();
    mostrarToast('✅ ¡Bienvenido a Forma y Figura!', 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 900);
  });
}

// ---- OBTENER USUARIO ACTIVO ----
function obtenerUsuarioActivo() {
  try {
    const ls = localStorage.getItem('fyf_usuario');
    if (ls) return JSON.parse(ls);
    const ss = sessionStorage.getItem('fyf_usuario');
    if (ss) return JSON.parse(ss);
  } catch {}
  return null;
}

// ---- EFECTOS FOCUS EN INPUTS ----
document.querySelectorAll('.envoltorio-entrada input, .envoltorio-entrada select').forEach(input => {
  input.addEventListener('focus', function() { this.closest('.grupo-formulario')?.classList.add('focused'); });
  input.addEventListener('blur',  function() { this.closest('.grupo-formulario')?.classList.remove('focused'); });
});
