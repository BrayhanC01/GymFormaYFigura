
document.addEventListener('DOMContentLoaded', () => {
  const activo = obtenerUsuarioActivo();
  if (activo) { window.location.href = 'dashboard.html'; return; }

  document.getElementById('formularioLogin').addEventListener('submit', (e) => {
    e.preventDefault();
    handleLogin();
  });

  document.getElementById('toggleContrasena')?.addEventListener('click', function () {
    toggleContrasena('contrasena', this);
  });

  document.getElementById('enlaceOlvido')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('modalOlvido').classList.add('active');
  });

  document.getElementById('cerrarModalOlvido')?.addEventListener('click', cerrarModalOlvido);
  document.getElementById('modalOlvido')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) cerrarModalOlvido();
  });

  document.getElementById('botonEnviarEnlace')?.addEventListener('click', enviarEnlaceReset);
  document.getElementById('botonExitoEntendido')?.addEventListener('click', cerrarModalOlvido);

  document.querySelectorAll('[data-social]').forEach(btn => {
    btn.addEventListener('click', () => loginSocial(btn.dataset.social));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') cerrarModalOlvido();
  });
});

function handleLogin() {
  const correo     = document.getElementById('correo').value.trim();
  const contrasena = document.getElementById('contrasena').value;
  const recordar   = document.getElementById('recordarme')?.checked;
  const btn        = document.getElementById('botonLogin');
  const texto      = document.getElementById('textoBotonLogin');
  const cargador   = document.getElementById('cargadorLogin');

  if (!correo || !contrasena) {
    mostrarToast(' Completa todos los campos.', 'error'); return;
  }
  if (!validarEmail(correo)) {
    mostrarToast(' Correo electrónico inválido.', 'error'); return;
  }

  btn.disabled           = true;
  texto.style.display    = 'none';
  cargador.style.display = 'inline';

  setTimeout(() => {
    // Buscar cuenta en base de datos local
    let datosUsuario = null;
    try {
      const cuentas = JSON.parse(localStorage.getItem('fyf_cuentas') || '{}');
      if (cuentas[correo]) {
        datosUsuario = cuentas[correo];
        // Verificar contraseña si existe
        if (datosUsuario.contrasena && datosUsuario.contrasena !== contrasena) {
          mostrarToast(' Contraseña incorrecta.', 'error');
          btn.disabled = false;
          texto.style.display = 'inline';
          cargador.style.display = 'none';
          return;
        }
      }
    } catch {}

    if (!datosUsuario) {
      // Intentar en registros legacy
      try {
        const registros = JSON.parse(localStorage.getItem('fyf_registros') || '[]');
        const encontrado = registros.find(r => r.email === correo);
        if (!encontrado) {
          mostrarToast('No encontramos una cuenta con ese correo. ¿Ya te registraste?', 'error');
          btn.disabled = false;
          texto.style.display = 'inline';
          cargador.style.display = 'none';
          return;
        }
        // Reconstruir datos mínimos
        datosUsuario = { nombre: correo.split('@')[0], email: correo, plan: 'basico', sesiones: 0, horasEntrenadas: 0, metasAlcanzadas: 0, pesoCambio: 0 };
        const usuarioFinal = guardarUsuarioCompleto(datosUsuario, recordar ?? true);
        datosUsuario = usuarioFinal;
      } catch {}
    }

    if (!datosUsuario) {
      mostrarToast(' No encontramos una cuenta con ese correo.', 'error');
      btn.disabled = false;
      texto.style.display = 'inline';
      cargador.style.display = 'none';
      return;
    }

    // Guardar sesión activa
    if (recordar) {
      localStorage.setItem('fyf_usuario', JSON.stringify(datosUsuario));
      sessionStorage.removeItem('fyf_usuario');
    } else {
      sessionStorage.setItem('fyf_usuario', JSON.stringify(datosUsuario));
      localStorage.removeItem('fyf_usuario');
    }

    mostrarToast(' ¡Bienvenido de vuelta!', 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1000);
  }, 1800);
}

function enviarEnlaceReset() {
  const correo = document.getElementById('correoRestablecer').value.trim();
  if (!correo || !validarEmail(correo)) {
    mostrarToast('Ingresa un correo válido.', 'error'); return;
  }
  document.getElementById('formularioOlvido').style.display  = 'none';
  document.getElementById('exitoRestablecer').classList.add('active');
}

function cerrarModalOlvido() {
  document.getElementById('modalOlvido').classList.remove('active');
  document.getElementById('formularioOlvido').style.display  = 'block';
  document.getElementById('exitoRestablecer').classList.remove('active');
  document.getElementById('correoRestablecer').value = '';
}
