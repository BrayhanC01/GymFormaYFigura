
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const planParam = params.get('plan');
  if (planParam) {
    const select = document.getElementById('plan');
    if (select) select.value = planParam;
  }

  document.getElementById('formularioRegistro').addEventListener('submit', (e) => {
    e.preventDefault();
    handleRegistro();
  });

  document.getElementById('contrasena')?.addEventListener('input', function () {
    verificarFuerza(this.value);
  });

  document.querySelectorAll('[data-toggle]').forEach(btn => {
    btn.addEventListener('click', function () {
      toggleContrasena(this.dataset.toggle, this);
    });
  });

  document.querySelectorAll('[data-social]').forEach(btn => {
    btn.addEventListener('click', () => loginSocial(btn.dataset.social));
  });
});

function handleRegistro() {
  const nombre     = document.getElementById('nombre').value.trim();
  const apellido   = document.getElementById('apellido').value.trim();
  const correo     = document.getElementById('correo').value.trim();
  const contrasena = document.getElementById('contrasena').value;
  const confirmar  = document.getElementById('confirmarContrasena').value;
  const terminos   = document.getElementById('terminos').checked;
  const telefono   = document.getElementById('telefono')?.value.trim() || '';
  const fechaNac   = document.getElementById('fechaNacimiento')?.value || '';
  const genero     = document.getElementById('genero')?.value || '';
  const btn        = document.getElementById('botonRegistro');
  const texto      = document.getElementById('textoBotonRegistro');
  const cargador   = document.getElementById('cargadorRegistro');

  if (!nombre || !apellido || !correo || !contrasena) {
    mostrarToast(' Completa todos los campos obligatorios.', 'error'); return;
  }
  if (!validarEmail(correo)) {
    mostrarToast(' Correo electrónico inválido.', 'error'); return;
  }
  if (contrasena.length < 8) {
    mostrarToast('La contraseña debe tener mínimo 8 caracteres.', 'error'); return;
  }
  if (contrasena !== confirmar) {
    mostrarToast(' Las contraseñas no coinciden.', 'error'); return;
  }
  if (!terminos) {
    mostrarToast(' Debes aceptar los Términos y Condiciones.', 'error'); return;
  }

  btn.disabled           = true;
  texto.style.display    = 'none';
  cargador.style.display = 'inline';

  setTimeout(() => {
    const usuario = {
      nombre:          `${nombre} ${apellido}`,
      email:           correo,
      contrasena:      contrasena, 
      telefono:        telefono,
      fechaNacimiento: fechaNac,
      genero:          genero,
      plan:            document.getElementById('plan').value || 'basico',
      avatar:          null,
      sesiones:        0,
      horasEntrenadas: 0,
      metasAlcanzadas: 0,
      pesoCambio:      0,
    };

    const usuarioFinal = guardarUsuarioCompleto(usuario, true);
    registrarNuevoMiembro(usuarioFinal);

    const overlay = document.getElementById('capaExito');
    if (overlay) overlay.classList.add('active');
  }, 2000);
}
