let currentUser = null;

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  try {
    loadUserData();
    initCharts();
    buildCalendar();
    buildClassesList(new Date());
    
    // Ejecutar bindEvents después de que todo esté completamente listo
    bindEvents();
    
    renderNotificaciones();
    renderMembresia();
    renderReferidos();
    renderProgreso();
    renderHistorialActividad();
    renderProximasClasesHome();
    renderMetas();
    
    console.log('✓ Dashboard inicializado correctamente');
  } catch (error) {
    console.error('✗ Error en inicialización de dashboard:', error);
  }
});

// ---- GUARDAR USUARIO ----
function saveUser(user) {
  const cuentas = JSON.parse(localStorage.getItem('fyf_cuentas') || '{}');
  cuentas[user.email] = user;
  localStorage.setItem('fyf_cuentas', JSON.stringify(cuentas));
  localStorage.setItem('fyf_usuario', JSON.stringify(user));
  currentUser = user;
}

// ---- CARGAR DATOS USUARIO ----
function loadUserData() {
  try {
    const lsRaw = localStorage.getItem('fyf_usuario');
    const ssRaw = sessionStorage.getItem('fyf_usuario');
    if (!lsRaw && !ssRaw) { window.location.href = 'login.html'; return; }
  } catch {}

  try {
    const raw = localStorage.getItem('fyf_usuario') || sessionStorage.getItem('fyf_usuario');
    if (raw) {
      currentUser = JSON.parse(raw);

      try {
        const cuentas = JSON.parse(localStorage.getItem('fyf_cuentas') || '{}');
        if (cuentas[currentUser.email]) {
          currentUser = cuentas[currentUser.email];
          localStorage.setItem('fyf_usuario', JSON.stringify(currentUser));
        }
      } catch {}

      const nombre = currentUser.nombre || currentUser.name || 'Atleta';
      const primerNombre = nombre.split(' ')[0];
      const planesNombre = { basico: 'Plan Básico', pro: 'Plan Pro', elite: 'Plan Élite', basic: 'Plan Básico' };
      const planMostrar = planesNombre[currentUser.plan] || 'Plan Básico';

      const elNombreBarra = document.getElementById('barra-lateralName');
      const elPlanBarra   = document.getElementById('barra-lateralPlan');
      const elAvatarBarra = document.getElementById('barra-lateralAvatar');
      if (elNombreBarra) elNombreBarra.textContent = nombre;
      if (elPlanBarra)   elPlanBarra.textContent   = planMostrar;
      if (elAvatarBarra) elAvatarBarra.textContent = primerNombre[0]?.toUpperCase() || 'A';

      const elSaludo = document.getElementById('nombreSaludo');
      const elNombreP = document.getElementById('nombreCompletoP');
      const elCorreoP = document.getElementById('correoP');
      const elAvatarP = document.getElementById('avatarPerfilDisplay');
      if (elSaludo)   elSaludo.textContent  = primerNombre.toUpperCase();
      if (elNombreP)  elNombreP.textContent = nombre;
      if (elCorreoP)  elCorreoP.textContent = currentUser.email || '';
      if (elAvatarP)  elAvatarP.textContent = primerNombre[0]?.toUpperCase() || 'A';

      const fechaEl = document.getElementById('saludoFecha');
      if (fechaEl) {
        const hoy = new Date();
        const dias = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
        const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
        fechaEl.textContent = `${dias[hoy.getDay()]} ${hoy.getDate()} de ${meses[hoy.getMonth()]} ${hoy.getFullYear()}`;
      }

      // Stats
      const sesiones = currentUser.sesiones || 0;
      const horas    = currentUser.horasEntrenadas || 0;
      const metasOk  = (currentUser.metas || []).filter(m => m.completada).length;
      const registrosPeso = currentUser.registrosPeso || [];
      const ultimoPeso    = registrosPeso.length > 0 ? registrosPeso[registrosPeso.length - 1].peso : null;
      const pesoCambio    = calcPesoCambio(registrosPeso);

      const elSes = document.getElementById('statSesiones');
      const elHrs = document.getElementById('statHoras');
      const elMet = document.getElementById('statMetas');
      const elPes = document.getElementById('statPeso');
      if (elSes) elSes.textContent = sesiones;
      if (elHrs) elHrs.innerHTML  = horas + '<span>h</span>';
      if (elMet) elMet.textContent = metasOk;
      if (elPes) elPes.innerHTML  = ultimoPeso ? ultimoPeso + '<span style="font-size:18px;">kg</span>' : '—';

      const cambioEl = document.getElementById('statPesoCambio');
      if (cambioEl) {
        if (pesoCambio !== null) {
          cambioEl.textContent = pesoCambio > 0 ? `↑ +${pesoCambio}kg vs inicial` : `↓ ${pesoCambio}kg vs inicial`;
          cambioEl.style.color = pesoCambio < 0 ? 'var(--verde)' : 'var(--rojo)';
        } else {
          cambioEl.textContent = 'Registra tu peso inicial';
        }
      }

      // Tags perfil
      const planes2 = { basico: 'Plan Básico', pro: 'Plan Pro', elite: 'Plan Élite', basic: 'Plan Básico' };
      const ptPlan  = document.getElementById('etiquetaPlanP');
      const ptFecha = document.getElementById('etiquetaFechaP');
      const ptSes   = document.getElementById('etiquetaSesionesP');
      if (ptPlan)  ptPlan.textContent  = ' ' + (planes2[currentUser.plan] || 'Plan Básico');
      if (ptFecha && currentUser.fechaIngreso) {
        const fi = new Date(currentUser.fechaIngreso);
        ptFecha.textContent = `Miembro desde ${fi.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })}`;
      }
      if (ptSes) ptSes.textContent = sesiones + ' sesiones';

      // Avatar imagen
      if (currentUser.avatar) {
        document.querySelectorAll('.placeholder-avatar, .avatar-perfil').forEach(el => {
          el.style.backgroundImage = `url(${currentUser.avatar})`;
          el.style.backgroundSize  = 'cover';
          el.textContent = '';
        });
        const avatarTop = document.getElementById('barra-superiorAvatar');
        if (avatarTop) {
          avatarTop.style.cssText = `width:28px;height:28px;border-radius:50%;background-image:url(${currentUser.avatar});background-size:cover;display:inline-block;`;
          avatarTop.textContent = '';
        }
      }

      // Prefill formulario perfil
      const partes = nombre.split(' ');
      const elFN = document.getElementById('editFirstName');
      const elLN = document.getElementById('editLastName');
      const elEM = document.getElementById('editEmail');
      const elPH = document.getElementById('editPhone');
      const elBD = document.getElementById('editBirth');
      const elGD = document.getElementById('editGender');
      if (elFN) elFN.value = partes[0] || '';
      if (elLN) elLN.value = partes.slice(1).join(' ') || '';
      if (elEM) elEM.value = currentUser.email || '';
      if (elPH) elPH.value = currentUser.telefono || '';
      if (elBD) elBD.value = currentUser.fechaNacimiento || '';
      if (elGD) elGD.value = currentUser.genero || '';
    }
  } catch (e) { console.warn('Error cargando usuario:', e); }
}

function calcPesoCambio(registros) {
  if (!registros || registros.length < 2) return null;
  const inicial = registros[0].peso;
  const actual  = registros[registros.length - 1].peso;
  return Math.round((actual - inicial) * 10) / 10;
}

// ---- NAVEGACIÓN ----
const PAGINAS = {
  inicio:         { title: 'PANEL',            breadcrumb: 'Inicio' },
  perfil:         { title: 'MI PERFIL',        breadcrumb: 'Perfil' },
  reservas:       { title: 'RESERVAR CLASES',  breadcrumb: 'Clases' },
  progreso:       { title: 'MI PROGRESO',      breadcrumb: 'Progreso' },
  membresia:      { title: 'MEMBRESÍA',        breadcrumb: 'Membresía' },
  chat:           { title: 'CHAT & ASESORÍA',  breadcrumb: 'Chat' },
  notificaciones: { title: 'NOTIFICACIONES',   breadcrumb: 'Notificaciones' },
  referidos:      { title: 'REFERIDOS',        breadcrumb: 'Referidos' },
};

function navigateTo(modulo) {
  document.querySelectorAll('.modulo').forEach(m => m.classList.remove('activo'));
  const target = document.getElementById(`modulo-${modulo}`);
  if (target) target.classList.add('activo');

  document.querySelectorAll('.item-nav[data-navegar]').forEach(item => {
    item.classList.toggle('activo', item.dataset.navegar === modulo);
  });

  const info = PAGINAS[modulo];
  if (info) {
    const elTitulo = document.getElementById('tituloPagina');
    const elMigas  = document.getElementById('migasPagina');
    if (elTitulo) elTitulo.textContent = info.title;
    if (elMigas)  elMigas.textContent  = info.breadcrumb;
  }

  if (window.innerWidth <= 1024) {
    document.getElementById('barra-lateral')?.classList.remove('abierto');
  }

  if (modulo === 'progreso')       { renderProgreso(); updateWeightChart(); updateAttendanceChart(); }
  if (modulo === 'membresia')      renderMembresia();
  if (modulo === 'notificaciones') renderNotificaciones();
  if (modulo === 'referidos')      renderReferidos();
  if (modulo === 'inicio')         { renderProximasClasesHome(); renderHistorialActividad(); }
  if (modulo === 'reservas')       { buildCalendar(); buildClassesList(new Date()); renderMisReservas(); }
}

// ---- EVENTOS ----
function bindEvents() {
  console.log('Iniciando bindEvents...');
  
  // Delegación de eventos para navegación
  document.addEventListener('click', (e) => {
    const navElement = e.target.closest('[data-navegar]');
    if (navElement) {
      e.preventDefault();
      e.stopPropagation();
      console.log('✓ Click en navegación:', navElement.dataset.navegar);
      navigateTo(navElement.dataset.navegar);
      return;
    }
  });

  // Navegación hacia el sitio principal — logo y botón "Ir al Sitio Web"
  document.querySelectorAll('a.logo-barra, .pie-barra a[href]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = link.getAttribute('href');
    });
  });

  // Delegación de eventos para acciones
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-accion]');
    if (!el) return;
    
    e.preventDefault();
    e.stopPropagation();
    console.log('✓ Acción detectada:', el.dataset.accion);
    
    switch (el.dataset.accion) {
      case 'cerrar-sesion':        logout(); break;
      case 'toggle-barra-lateral': toggleSidebar(); break;
      case 'abrir-avatar':         document.getElementById('avatarInput')?.click(); break;
      case 'guardar-perfil':       saveProfile(); break;
      case 'cancelar-reserva':     cancelReservation(el); break;
      case 'enviar-chat':          sendChatMessage(); break;
      case 'marcar-todo-leido':    markAllRead(); break;
      case 'copiar-referido':      copyReferralCode(); break;
      case 'abrir-agregar-peso':   openModalPeso(); break;
      case 'abrir-agregar-sesion': openModalSesion(); break;
      case 'abrir-agregar-meta':   openModalMeta(); break;
      default: console.warn('Acción no manejada:', el.dataset.accion);
    }
  });

  // Delegación para toast
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-toast]');
    if (el) {
      e.preventDefault();
      showToast(el.dataset.toast, 'success');
    }
  });

  // Delegación para calendario
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-calendario]');
    if (el) {
      e.preventDefault();
      changeMonth(parseInt(el.dataset.calendario, 10));
    }
  });

  // Delegación para chat
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-chat]');
    if (el) {
      e.preventDefault();
      selectChat(el, el.dataset.chat);
    }
  });

  // Delegación para compartir
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-compartir]');
    if (el) {
      e.preventDefault();
      shareReferral(el.dataset.compartir);
    }
  });

  // Avatar upload
  document.getElementById('avatarInput')?.addEventListener('change', function () {
    handleAvatarUpload(this);
  });

  // Chat input
  document.getElementById('campoEntradaChat')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatMessage(); }
  });
  
  console.log('✓ bindEvents completado');
}

// ---- SIDEBAR ----
function toggleSidebar() {
  document.getElementById('barra-lateral')?.classList.toggle('abierto');
}

// ---- GRÁFICAS ----
let chartProgreso, chartPeso, chartAsistencia;

function initCharts() {
  Chart.defaults.color = '#888';
  Chart.defaults.borderColor = 'rgba(255,255,255,0.05)';

  const pCtx = document.getElementById('graficaProgreso')?.getContext('2d');
  if (pCtx) {
    chartProgreso = new Chart(pCtx, {
      type: 'bar',
      data: {
        labels: ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'],
        datasets: [{ label: 'Minutos entrenados', data: [0,0,0,0,0,0,0], backgroundColor: 'rgba(204,17,17,0.7)', borderColor: '#CC1111', borderWidth: 1, borderRadius: 4 }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
    updateProgressChart();
  }

  const wCtx = document.getElementById('graficaPeso')?.getContext('2d');
  if (wCtx) {
    chartPeso = new Chart(wCtx, {
      type: 'line',
      data: { labels: [], datasets: [{ label: 'Peso (kg)', data: [], borderColor: '#CC1111', backgroundColor: 'rgba(204,17,17,0.1)', fill: true, tension: 0.4, pointBackgroundColor: '#CC1111' }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
    updateWeightChart();
  }

  const aCtx = document.getElementById('graficaAsistencia')?.getContext('2d');
  if (aCtx) {
    chartAsistencia = new Chart(aCtx, {
      type: 'bar',
      data: { labels: [], datasets: [{ label: 'Asistencias', data: [], backgroundColor: 'rgba(204,17,17,0.7)', borderColor: '#CC1111', borderWidth: 1, borderRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
    updateAttendanceChart();
  }
}

function updateProgressChart() {
  if (!chartProgreso || !currentUser) return;
  chartProgreso.data.datasets[0].data = currentUser.sesionesSemanales || [0,0,0,0,0,0,0];
  chartProgreso.update();
}

function updateWeightChart() {
  if (!chartPeso || !currentUser) return;
  const registros = currentUser.registrosPeso || [];
  chartPeso.data.labels   = registros.length === 0 ? ['Sin registros'] : registros.map(r => { const d = new Date(r.fecha); return `${d.getDate()}/${d.getMonth()+1}`; });
  chartPeso.data.datasets[0].data = registros.length === 0 ? [0] : registros.map(r => r.peso);
  chartPeso.update();
}

function updateAttendanceChart() {
  if (!chartAsistencia || !currentUser) return;
  const hoy     = new Date();
  const conteo  = [0,0,0,0];
  (currentUser.listaSesiones || []).forEach(s => {
    const d = new Date(s.fecha);
    if (d.getMonth() === hoy.getMonth() && d.getFullYear() === hoy.getFullYear()) {
      const sem = Math.floor((d.getDate() - 1) / 7);
      if (sem < 4) conteo[sem]++;
    }
  });
  chartAsistencia.data.labels = ['Sem 1','Sem 2','Sem 3','Sem 4'];
  chartAsistencia.data.datasets[0].data = conteo;
  chartAsistencia.update();
}

// ---- HISTORIAL ACTIVIDAD ----
function renderHistorialActividad() {
  const el  = document.getElementById('historialActividad');
  const el2 = document.getElementById('actividadReciente');
  if (!currentUser) return;

  const sesiones = (currentUser.listaSesiones || []).slice().reverse().slice(0, 8);
  const html = sesiones.length === 0
    ? `<div style="text-align:center;padding:32px 16px;color:var(--gray3);"><div style="font-size:36px;margin-bottom:12px;"></div><p style="font-family:var(--font-condensed);font-size:13px;letter-spacing:0.1em;text-transform:uppercase;">Aún no has registrado actividad</p></div>`
    : sesiones.map(s => {
        const d = new Date(s.fecha);
        const fechaStr = d.toLocaleDateString('es-CO', { weekday:'short', day:'numeric', month:'short' });
        return `<div class="elemento-actividad"><div class="icono-actividad"></div><div class="info-actividad"><div class="nombre-actividad">${escHtml(s.tipo || 'Entrenamiento')}</div><div class="detalle-actividad">${fechaStr} · ${s.duracion || 60} min</div></div><div class="valor-actividad">${s.duracion || 60} min</div></div>`;
      }).join('');

  if (el)  el.innerHTML  = html;
  if (el2) el2.innerHTML = html || `<div style="text-align:center;padding:32px 16px;color:var(--gray3);"><div style="font-size:36px;margin-bottom:12px;"></div><p style="font-family:var(--font-condensed);font-size:13px;letter-spacing:0.1em;text-transform:uppercase;">Tu actividad aparecerá aquí</p></div>`;
}

// ---- PRÓXIMAS CLASES HOME ----
function renderProximasClasesHome() {
  const el = document.getElementById('proximasClasesInicio');
  if (!el || !currentUser) return;

  const reservas = (currentUser.reservas || [])
    .filter(r => new Date(r.fecha) >= new Date())
    .sort((a,b) => new Date(a.fecha) - new Date(b.fecha))
    .slice(0, 3);

  if (reservas.length === 0) {
    el.innerHTML = `<div style="text-align:center;padding:32px 16px;color:var(--gray3);">
      <div style="font-size:36px;margin-bottom:12px;"></div>
      <p style="font-family:var(--font-condensed);font-size:13px;letter-spacing:0.1em;text-transform:uppercase;">No tienes clases reservadas aún</p>
      <button class="boton boton-primario" style="margin-top:16px;font-size:12px;" data-navegar="reservas">Reservar mi primera clase</button>
    </div>`;
    return;
  }

  el.innerHTML = reservas.map(r => {
    const d = new Date(r.fecha);
    const fechaStr = d.toLocaleDateString('es-CO', { weekday:'short', day:'numeric', month:'short' });
    return `<div class="elemento-clase">
      <div class="hora-clase">${r.hora}</div>
      <div class="info-clase"><div class="nombre-clase">${escHtml(r.nombre)}</div><div class="entrenador-clase">${fechaStr}</div></div>
      <span style="font-size:12px;color:var(--verde);">✓ Reservada</span>
    </div>`;
  }).join('');
}

// ---- MIS RESERVAS (panel lateral en reservas) ----
function renderMisReservas() {
  const el = document.getElementById('listaReservas');
  if (!el || !currentUser) return;

  const ahora = new Date();
  const reservas = (currentUser.reservas || [])
    .filter(r => new Date(r.fecha) >= ahora)
    .sort((a,b) => new Date(a.fecha) - new Date(b.fecha));

  if (reservas.length === 0) {
    el.innerHTML = `<div style="text-align:center;padding:32px 16px;color:var(--gray3);">
      <div style="font-size:36px;margin-bottom:12px;"></div>
      <p style="font-family:var(--font-condensed);font-size:13px;letter-spacing:0.1em;text-transform:uppercase;">No tienes reservas activas</p>
      <p style="font-size:12px;margin-top:8px;">Selecciona una fecha y reserva una clase</p>
    </div>`;
    return;
  }

  el.innerHTML = reservas.map((r, idx) => {
    const d = new Date(r.fecha);
    const fechaStr = d.toLocaleDateString('es-CO', { weekday:'short', day:'numeric', month:'short' });
    return `<div class="elemento-clase" id="reserva-item-${idx}">
      <div class="hora-clase">${r.hora}</div>
      <div class="info-clase">
        <div class="nombre-clase">${escHtml(r.nombre)}</div>
        <div class="entrenador-clase">${fechaStr}</div>
      </div>
      <button class="boton boton-fantasma boton-pequeno" style="color:var(--rojo);border-color:rgba(204,17,17,0.3);" data-accion="cancelar-reserva" data-idx="${idx}">✕ Cancelar</button>
    </div>`;
  }).join('');
}

// ---- PROGRESO ----
function renderProgreso() {
  if (!currentUser) return;

  const registros  = currentUser.registrosPeso || [];
  const ultimoPeso = registros.length > 0 ? registros[registros.length - 1].peso : null;
  const pesoInicial = currentUser.pesoInicial || (registros.length > 0 ? registros[0].peso : null);
  const cambioPeso  = (ultimoPeso && pesoInicial) ? Math.round((ultimoPeso - pesoInicial) * 10) / 10 : null;
  const estatura = currentUser.estatura || null;

  const grid = document.querySelector('.cuadricula-medidas');
  if (grid) {
    grid.innerHTML = `
      <div class="tarjeta-medicion">
        <div class="icono-medicion"></div>
        <div class="valor-medicion" id="displayPesoActual">${ultimoPeso ? ultimoPeso + '<span>kg</span>' : '<span style="font-size:18px;">—</span>'}</div>
        <div class="etiqueta-medicion">Peso Actual</div>
        <div class="cambio-medicion ${cambioPeso !== null && cambioPeso < 0 ? 'good' : cambioPeso !== null && cambioPeso > 0 ? 'bad' : ''}">
          ${cambioPeso !== null ? (cambioPeso > 0 ? '↑ +' : '↓ ') + cambioPeso + 'kg desde inicio' : 'Registra tu peso'}
        </div>
      </div>
      <div class="tarjeta-medicion" style="cursor:pointer;" onclick="openModalEstatura()">
        <div class="icono-medicion"></div>
        <div class="valor-medicion" id="displayEstatura">${estatura ? estatura + '<span>cm</span>' : '<span style="font-size:18px;">—</span>'}</div>
        <div class="etiqueta-medicion">Estatura</div>
        <div class="cambio-medicion">${estatura ? 'Toca para actualizar' : '+ Registrar estatura'}</div>
      </div>
      <div class="tarjeta-medicion">
        <div class="icono-medicion"></div>
        <div class="valor-medicion">${currentUser.sesiones || 0}</div>
        <div class="etiqueta-medicion">Sesiones Totales</div>
        <div class="cambio-medicion">${(currentUser.sesiones || 0) > 0 ? 'Sigue así ' : 'Registra tu primera sesión'}</div>
      </div>
      <div class="tarjeta-medicion">
        <div class="icono-medicion"></div>
        <div class="valor-medicion">${currentUser.horasEntrenadas || 0}<span>h</span></div>
        <div class="etiqueta-medicion">Horas Entrenadas</div>
        <div class="cambio-medicion">${(currentUser.horasEntrenadas || 0) > 0 ? 'Tiempo invertido' : 'Comienza a entrenar'}</div>
      </div>`;
  }
  renderMetas();
}

// ---- METAS ----
function renderMetas() {
  const grid = document.querySelector('.cuadricula-metas');
  if (!grid || !currentUser) return;

  const metas = currentUser.metas || [];
  if (metas.length === 0) {
    grid.innerHTML = `<div style="text-align:center;padding:32px;color:var(--gray3);grid-column:1/-1;">
      <div style="font-size:36px;margin-bottom:12px;"></div>
      <p style="font-family:var(--font-condensed);font-size:13px;letter-spacing:0.1em;text-transform:uppercase;">No tienes metas definidas aún</p>
      <p style="font-size:12px;margin-top:8px;">Crea tu primera meta para hacer seguimiento de tu progreso</p>
    </div>`;
    return;
  }

  grid.innerHTML = metas.map((m, idx) => {
    const pct = Math.min(100, Math.round((m.actual / m.objetivo) * 100));
    return `<div class="tarjeta-meta">
      <div class="encabezado-meta">
        <span class="nombre-meta">${escHtml(m.nombre)}</span>
        <span class="insignia-meta ${m.completada ? 'lograda' : 'en-progreso'}">${m.completada ? 'Completada' : (m.estado || 'En Progreso')}</span>
      </div>
      <div class="barra-progreso-meta"><div class="relleno-progreso-meta ${m.completada ? 'verde' : ''}" style="width:${pct}%"></div></div>
      <div class="info-meta">
        <span>${m.actual || 0} / ${m.objetivo} ${escHtml(m.unidad || '')}</span>
        <span>${pct}% completado</span>
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
        ${!m.completada ? `<button class="boton boton-fantasma boton-pequeno" onclick="updateMeta(${idx})">✏️ Actualizar</button>
        <button class="boton boton-fantasma boton-pequeno" onclick="completeMeta(${idx})" style="color:var(--verde);">✅ Completar</button>` : ''}
        <button class="boton boton-fantasma boton-pequeno" onclick="deleteMeta(${idx})" style="color:var(--gray3);">🗑️</button>
      </div>
    </div>`;
  }).join('');
}

function updateMeta(idx) {
  const metas = currentUser.metas || [];
  const meta  = metas[idx];
  if (!meta) return;
  const val = parseFloat(prompt(`Progreso actual de "${meta.nombre}" (${meta.unidad}).\nValor actual: ${meta.actual}\nIngresa el nuevo valor (máx ${meta.objetivo}):`, meta.actual));
  if (isNaN(val) || val < 0) { showToast('Valor inválido', 'error'); return; }
  metas[idx].actual = val;
  if (val >= meta.objetivo) metas[idx].completada = true;
  currentUser.metas = metas;
  saveUser(currentUser);
  renderMetas();
  showToast('Meta actualizada', 'success');
}

function completeMeta(idx) {
  const metas = currentUser.metas || [];
  if (!metas[idx]) return;
  metas[idx].completada = true;
  metas[idx].actual = metas[idx].objetivo;
  currentUser.metas = metas;
  saveUser(currentUser);
  addNotif('', 'verde', '¡Meta completada!', `Has completado tu meta "${metas[idx].nombre}". ¡Felicitaciones!`);
  renderMetas();
  showToast('¡Meta completada!', 'success');
}

function deleteMeta(idx) {
  if (!confirm('¿Eliminar esta meta?')) return;
  const metas = currentUser.metas || [];
  metas.splice(idx, 1);
  currentUser.metas = metas;
  saveUser(currentUser);
  renderMetas();
  showToast('Meta eliminada', 'success');
}

function openModalMeta() {
  createModal('Nueva Meta', `
    <div style="display:grid;gap:14px;">
      <div>
        <label style="${LS}">Nombre de la meta *</label>
        <input id="metaNombre" type="text" placeholder="Ej: Perder 5kg, Correr 10km..." style="${IS}">
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
        <div>
          <label style="${LS}">Objetivo *</label>
          <input id="metaObjetivo" type="number" placeholder="Ej: 5" style="${IS}" min="1">
        </div>
        <div>
          <label style="${LS}">Unidad *</label>
          <input id="metaUnidad" type="text" placeholder="kg, km, sesiones..." style="${IS}">
        </div>
      </div>
      <div>
        <label style="${LS}">Nota / descripción</label>
        <textarea id="metaNota" placeholder="Describe tu meta..." style="${IS}height:80px;resize:vertical;"></textarea>
      </div>
    </div>`, () => {
    const nombre   = document.getElementById('metaNombre').value.trim();
    const objetivo = parseFloat(document.getElementById('metaObjetivo').value);
    const unidad   = document.getElementById('metaUnidad').value.trim();
    const nota     = document.getElementById('metaNota').value.trim();
    if (!nombre || !objetivo || !unidad) { showToast('Completa nombre, objetivo y unidad', 'error'); return false; }
    if (!currentUser.metas) currentUser.metas = [];
    currentUser.metas.push({ nombre, objetivo, actual: 0, unidad, nota, completada: false, estado: 'En Progreso', fecha: new Date().toISOString() });
    saveUser(currentUser);
    renderMetas();
    showToast('Meta creada', 'success');
    return true;
  });
}


function openModalPeso() {
  const fechaHoy = new Date().toISOString().split('T')[0];
  createModal('Registrar Peso', `
    <div style="display:grid;gap:14px;">
      <div>
        <label style="${LS}">Peso (kg) *</label>
        <input id="pesokgInput" type="number" placeholder="Ej: 75.5" step="0.1" min="20" max="300" style="${IS}">
      </div>
      <div>
        <label style="${LS}">% Grasa Corporal (opcional)</label>
        <input id="grasaInput" type="number" placeholder="Ej: 18" step="0.1" min="1" max="60" style="${IS}">
      </div>
      <div>
        <label style="${LS}">Fecha</label>
        <input id="pesoFechaInput" type="date" value="${fechaHoy}" max="${fechaHoy}" style="${IS}">
      </div>
    </div>`, () => {
    const peso  = parseFloat(document.getElementById('pesokgInput').value);
    const grasa = parseFloat(document.getElementById('grasaInput').value) || null;
    const fecha = document.getElementById('pesoFechaInput').value || fechaHoy;
    if (!peso || peso < 20 || peso > 300) { showToast('Ingresa un peso válido (20–300 kg)', 'error'); return false; }
    if (!currentUser.registrosPeso) currentUser.registrosPeso = [];
    if (!currentUser.pesoInicial)   currentUser.pesoInicial   = peso;
    currentUser.registrosPeso.push({ peso, fecha, grasa });
    if (grasa !== null && !isNaN(grasa)) currentUser.ultimaGrasa = grasa;
    currentUser.pesoCambio = Math.round((peso - currentUser.pesoInicial) * 10) / 10;
    saveUser(currentUser);
    renderProgreso();
    updateWeightChart();
    loadUserData();
    showToast('Peso registrado correctamente', 'success');
    return true;
  });
}

// FIX #2: openModalSesion — corregido para guardar bien y compatible con Selenium
function openModalSesion() {
  const hoy = new Date();
  const fechaHoy = hoy.toISOString().split('T')[0];
  createModal('Registrar Sesión', `
    <div style="display:grid;gap:14px;">
      <div>
        <label style="${LS}">Tipo de entrenamiento *</label>
        <select id="sesionTipo" style="${IS}">
          <option value="Pesas / Fuerza">Pesas / Fuerza</option>
          <option value="Cardio">Cardio</option>
          <option value="CrossFit">CrossFit</option>
          <option value="Funcional">Funcional</option>
          <option value="Spinning">Spinning</option>
          <option value="Yoga / Movilidad">Yoga / Movilidad</option>
          <option value="Clase grupal">Clase grupal</option>
          <option value="Otro">Otro</option>
        </select>
      </div>
      <div>
        <label style="${LS}">Duración (minutos) *</label>
        <input id="sesionDuracion" type="number" placeholder="Ej: 60" value="60" min="10" max="240" style="${IS}">
      </div>
      <div>
        <label style="${LS}">Fecha</label>
        <input id="sesionFecha" type="date" value="${fechaHoy}" max="${fechaHoy}" style="${IS}">
      </div>
      <div>
        <label style="${LS}">Notas (opcional)</label>
        <textarea id="sesionNotas" placeholder="¿Cómo te fue?" style="${IS}height:70px;resize:vertical;"></textarea>
      </div>
    </div>`, () => {
    const tipo     = document.getElementById('sesionTipo').value;
    const duracion = parseInt(document.getElementById('sesionDuracion').value) || 60;
    const fecha    = document.getElementById('sesionFecha').value || fechaHoy;
    const notas    = document.getElementById('sesionNotas').value.trim();
    if (!tipo) { showToast('Selecciona el tipo de entrenamiento', 'error'); return false; }
    if (duracion < 10 || duracion > 240) { showToast('Duración debe ser entre 10 y 240 minutos', 'error'); return false; }
    if (!currentUser.listaSesiones)    currentUser.listaSesiones    = [];
    if (!currentUser.sesionesSemanales) currentUser.sesionesSemanales = [0,0,0,0,0,0,0];
    currentUser.listaSesiones.push({ tipo, duracion, fecha, notas });
    currentUser.sesiones        = (currentUser.sesiones || 0) + 1;
    currentUser.horasEntrenadas = Math.round(((currentUser.horasEntrenadas || 0) + duracion / 60) * 10) / 10;
    const dow = new Date(fecha + 'T12:00').getDay();
    const idx = dow === 0 ? 6 : dow - 1;
    currentUser.sesionesSemanales[idx] = (currentUser.sesionesSemanales[idx] || 0) + duracion;
    saveUser(currentUser);
    loadUserData();
    renderHistorialActividad();
    updateProgressChart();
    updateAttendanceChart();
    showToast('Sesión registrada correctamente', 'success');
    return true;
  });
}

// ---- MODAL HELPER ----
const LS = 'font-size:11px;color:#888;font-family:"Barlow Condensed",sans-serif;letter-spacing:0.1em;text-transform:uppercase;display:block;margin-bottom:6px;';
const IS = 'width:100%;padding:10px 12px;background:#252525;border:1px solid rgba(255,255,255,0.1);border-radius:4px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;font-family:inherit;';

// FIX #3: createModal — IDs únicos y manejo correcto de confirmación
function createModal(titulo, contenidoHTML, onConfirm) {
  document.getElementById('modalDash')?.remove();
  const modal = document.createElement('div');
  modal.id = 'modalDash';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(4px);';
  modal.innerHTML = `
    <div style="background:#1a1a1a;border:1px solid rgba(204,17,17,0.3);border-radius:12px;padding:28px;max-width:480px;width:100%;position:relative;max-height:90vh;overflow-y:auto;">
      <button id="cerrarModalDash" style="position:absolute;top:14px;right:14px;background:none;border:none;color:#888;font-size:20px;cursor:pointer;">✕</button>
      <h3 style="font-family:'Barlow Condensed',sans-serif;font-size:22px;color:#fff;margin-bottom:20px;letter-spacing:0.05em;">${titulo}</h3>
      ${contenidoHTML}
      <div style="display:flex;gap:12px;margin-top:20px;justify-content:flex-end;">
        <button id="cancelarModalDash" style="padding:10px 20px;background:transparent;border:1px solid rgba(255,255,255,0.1);border-radius:4px;color:#888;font-size:13px;cursor:pointer;">Cancelar</button>
        <button id="confirmarModalDash" style="padding:10px 24px;background:#CC1111;border:none;border-radius:4px;color:#fff;font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;letter-spacing:0.1em;cursor:pointer;">Guardar</button>
      </div>
    </div>`;
  document.body.appendChild(modal);
  document.getElementById('cerrarModalDash').onclick  = () => modal.remove();
  document.getElementById('cancelarModalDash').onclick = () => modal.remove();
  modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
  document.getElementById('confirmarModalDash').onclick = () => {
    const result = onConfirm();
    if (result !== false) modal.remove();
  };
  return modal;
}

// ---- MEMBRESÍA ----
function renderMembresia() {
  if (!currentUser) return;
  const planesNombre = { basico: 'PLAN BÁSICO', pro: 'PLAN PRO', elite: 'PLAN ÉLITE', basic: 'PLAN BÁSICO' };
  const planesPrecio = { basico: '$70.000',     pro: '$100.000',  elite: '$120.000',  basic: '$70.000' };
  const planName  = planesNombre[currentUser.plan] || 'PLAN BÁSICO';
  const planPrecio = planesPrecio[currentUser.plan] || '$70.000';

  const fechaIngreso    = new Date(currentUser.fechaIngreso || new Date());
  const fechaRenovacion = new Date(currentUser.fechaRenovacion || (() => { const d = new Date(fechaIngreso); d.setMonth(d.getMonth() + 1); return d; })());
  const hoy = new Date();
  const totalDias = Math.round((fechaRenovacion - fechaIngreso) / 86400000);
  const diasRestantes  = Math.max(0, Math.round((fechaRenovacion - hoy) / 86400000));
  const diasPasados    = Math.max(0, totalDias - diasRestantes);
  const pct = totalDias > 0 ? Math.min(100, Math.round((diasPasados / totalDias) * 100)) : 0;
  const estado      = diasRestantes > 0 ? 'Activo' : 'Vencido';
  const estadoColor = diasRestantes > 0 ? 'var(--verde)' : 'var(--rojo)';
  const fmt = d => d.toLocaleDateString('es-CO', { day:'numeric', month:'long', year:'numeric' });

  const memCard = document.querySelector('.membership-tarjeta');
  if (memCard) {
    memCard.innerHTML = `
      <div class="mem-nombre-plan">${planName}</div>
      <div class="mem-estado" style="color:${estadoColor};">${estado}</div>
      <div class="mem-vencimiento">Próxima renovación: <strong>${fmt(fechaRenovacion)}</strong> · ${planPrecio}/mes</div>
      <div class="mem-progreso"><div class="mem-relleno-progreso" style="width:${pct}%"></div></div>
      <div class="mem-etiqueta-progreso">
        <span>${fmt(fechaIngreso)} (inicio)</span>
        <span>${diasRestantes > 0 ? diasRestantes + ' días restantes' : 'Vencida — renueva'}</span>
        <span>${fmt(fechaRenovacion)} (vence)</span>
      </div>
      <div style="display:flex;gap:12px;margin-top:24px;flex-wrap:wrap;">
        <button class="boton boton-fantasma boton-pequeno" onclick="renovarMembresia()" style="color:var(--verde);border-color:rgba(46,204,113,0.3);">Renovar Ahora</button>
        <button class="boton boton-fantasma boton-pequeno" onclick="abrirModalCambiarPlan()" style="color:var(--rojo);border-color:rgba(204,17,17,0.3);">Cambiar Plan</button>
      </div>`;
  }
  renderHistorialPagos();
}

function renovarMembresia() {
  if (!currentUser) return;
  const hoy = new Date();
  const nuevaRenovacion = new Date(hoy);
  nuevaRenovacion.setMonth(nuevaRenovacion.getMonth() + 1);
  const planesPrecio = { basico: 70000, pro: 100000, elite: 120000, basic: 70000 };
  const planesNombre = { basico: 'Plan Básico', pro: 'Plan Pro', elite: 'Plan Élite', basic: 'Plan Básico' };
  currentUser.fechaIngreso    = hoy.toISOString();
  currentUser.fechaRenovacion = nuevaRenovacion.toISOString();
  if (!currentUser.historialPagos) currentUser.historialPagos = [];
  currentUser.historialPagos.unshift({ fecha: hoy.toISOString(), descripcion: `${planesNombre[currentUser.plan] || 'Membresía'} — Renovación`, monto: planesPrecio[currentUser.plan] || 70000, estado: 'pagado', id: 'PAY-' + Date.now() });
  saveUser(currentUser);
  addNotif('💳', 'dorado', 'Membresía renovada', `Tu membresía ha sido renovada hasta el ${nuevaRenovacion.toLocaleDateString('es-CO', { day:'numeric', month:'long' })}.`);
  renderMembresia();
  showToast('Membresía renovada', 'success');
}

function abrirModalCambiarPlan() {
  if (!currentUser) return;
  const planActual = currentUser.plan || 'basico';
  let planSeleccionado = planActual; // variable local al closure, no global

  const planes = [
    { id: 'basico', nombre: 'PLAN BÁSICO',  precio: '$70.000/mes',  desc: 'Acceso a sala de pesas, vestiarios y zona cardio.' },
    { id: 'pro',    nombre: 'PLAN PRO',     precio: '$100.000/mes', desc: 'Todo lo del Básico + clases grupales y acceso 24/7.' },
    { id: 'elite',  nombre: 'PLAN ÉLITE',   precio: '$120.000/mes', desc: 'Todo lo del Pro + entrenador personal y nutrición.' },
  ];

  const tarjetas = planes.map(p => `
    <div id="planCard-${p.id}" style="
      border:2px solid ${p.id === planActual ? 'var(--rojo)' : 'rgba(255,255,255,0.08)'};
      border-radius:8px;padding:16px;cursor:pointer;transition:border-color 0.2s;
      background:${p.id === planActual ? 'rgba(204,17,17,0.08)' : 'transparent'};
      position:relative;">
      ${p.id === planActual ? '<span style="position:absolute;top:10px;right:10px;font-size:10px;background:var(--rojo);color:#fff;padding:2px 8px;border-radius:20px;font-weight:700;">ACTUAL</span>' : ''}
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;color:#fff;margin-bottom:4px;">${p.nombre}</div>
      <div style="font-size:18px;font-weight:700;color:var(--rojo);margin-bottom:8px;">${p.precio}</div>
      <div style="font-size:12px;color:var(--gray3);">${p.desc}</div>
    </div>`).join('');

  const modal = createModal('Cambiar Plan', `
    <div style="display:grid;gap:12px;">
      <p style="color:var(--gray3);font-size:13px;margin:0 0 4px;">Selecciona el plan al que deseas cambiar:</p>
      ${tarjetas}
    </div>`, () => {
    if (planSeleccionado === planActual) { showToast('Ya tienes ese plan activo', 'error'); return false; }
    const planesPrecio = { basico: 70000, pro: 100000, elite: 120000 };
    const planesNombre = { basico: 'Plan Básico', pro: 'Plan Pro', elite: 'Plan Élite' };
    const hoy = new Date();
    const nuevaRenovacion = new Date(hoy);
    nuevaRenovacion.setMonth(nuevaRenovacion.getMonth() + 1);
    currentUser.plan            = planSeleccionado;
    currentUser.fechaIngreso    = hoy.toISOString();
    currentUser.fechaRenovacion = nuevaRenovacion.toISOString();
    if (!currentUser.historialPagos) currentUser.historialPagos = [];
    currentUser.historialPagos.unshift({ fecha: hoy.toISOString(), descripcion: `${planesNombre[planSeleccionado]} — Cambio de plan`, monto: planesPrecio[planSeleccionado], estado: 'pagado', id: 'PAY-' + Date.now() });
    saveUser(currentUser);
    addNotif('', 'rojo', 'Plan cambiado', `Tu plan fue actualizado a ${planesNombre[planSeleccionado]}.`);
    renderMembresia();
    loadUserData();
    showToast(`Plan cambiado a ${planesNombre[planSeleccionado]}`, 'success');
    return true;
  });

  // Adjuntar clicks a las tarjetas DESPUÉS de que el modal existe en el DOM
  modal.querySelectorAll('[id^="planCard-"]').forEach(card => {
    card.addEventListener('click', () => {
      planSeleccionado = card.id.replace('planCard-', '');
      modal.querySelectorAll('[id^="planCard-"]').forEach(c => {
        const id = c.id.replace('planCard-', '');
        c.style.borderColor = id === planSeleccionado ? 'var(--rojo)' : 'rgba(255,255,255,0.08)';
        c.style.background  = id === planSeleccionado ? 'rgba(204,17,17,0.08)' : 'transparent';
      });
    });
  });
}

function renderHistorialPagos() {
  const tbody = document.querySelector('.tabla-pagos tbody');
  if (!tbody || !currentUser) return;
  const pagos = (currentUser.historialPagos || []).slice().reverse().slice(0, 20);
  if (pagos.length === 0) { tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--gray3);padding:24px;">No hay pagos registrados aún.</td></tr>`; return; }
  tbody.innerHTML = pagos.map(p => {
    const d = new Date(p.fecha);
    const fechaStr = d.toLocaleDateString('es-CO', { day:'numeric', month:'short', year:'numeric' });
    const monto = typeof p.monto === 'number' ? `$${p.monto.toLocaleString('es-CO')}` : p.monto;
    return `<tr><td>${fechaStr}</td><td>${escHtml(p.descripcion)}</td><td>${monto}</td><td><span class="insignia-estado pagado">✓ Pagado</span></td><td><button class="boton boton-fantasma boton-pequeno" onclick="showToast('📄 Recibo #${p.id || ''}','success')">📄 Ver</button></td></tr>`;
  }).join('');
}

// ---- NOTIFICACIONES ----
function addNotif(icono, color, titulo, texto) {
  if (!currentUser) return;
  if (!currentUser.notificaciones) currentUser.notificaciones = [];
  currentUser.notificaciones.unshift({ icono, color, titulo, texto, fecha: new Date().toISOString(), leida: false });
  saveUser(currentUser);
  renderNotificaciones();
}

function renderNotificaciones() {
  const lista = document.getElementById('listaNotificaciones');
  if (!lista || !currentUser) return;
  const notifs = currentUser.notificaciones || [];
  if (notifs.length === 0) {
    lista.innerHTML = `<div style="text-align:center;padding:40px;color:var(--gray3);"><div style="font-size:36px;margin-bottom:12px;">🔔</div><p style="font-family:var(--font-condensed);font-size:13px;letter-spacing:0.1em;text-transform:uppercase;">No tienes notificaciones aún</p></div>`;
    return;
  }
  const ahora = new Date();
  lista.innerHTML = notifs.slice(0, 20).map((n, idx) => {
    const diff = ahora - new Date(n.fecha);
    const t = diff < 60000 ? 'Ahora' : diff < 3600000 ? `Hace ${Math.floor(diff/60000)} min` : diff < 86400000 ? `Hace ${Math.floor(diff/3600000)}h` : new Date(n.fecha).toLocaleDateString('es-CO', { day:'numeric', month:'short' });
    return `<div class="item-notif ${n.leida ? '' : 'no-leido'}" onclick="markNotifRead(${idx})">
      <div class="icono-notif ${n.color || 'rojo'}">${n.icono || '🔔'}</div>
      <div class="contenido-notif"><div class="titulo-notif">${escHtml(n.titulo)}</div><div class="texto-notif">${escHtml(n.texto)}</div></div>
      <div class="hora-notif">${t}</div>
    </div>`;
  }).join('');
}

function markNotifRead(idx) {
  if (!currentUser?.notificaciones) return;
  currentUser.notificaciones[idx].leida = true;
  saveUser(currentUser);
  renderNotificaciones();
}

function markAllRead() {
  if (!currentUser) return;
  (currentUser.notificaciones || []).forEach(n => n.leida = true);
  saveUser(currentUser);
  renderNotificaciones();
  showToast('✓ Todas marcadas como leídas', 'success');
}

// ---- REFERIDOS ----
function renderReferidos() {
  if (!currentUser) return;
  const codigo  = currentUser.codigoReferido || 'FORMA-?????';
  const codeEl  = document.querySelector('.codigo-referido');
  if (codeEl) codeEl.textContent = codigo;

  const referidos = currentUser.referidosLista || [];
  const elRef     = document.getElementById('refTotal');
  const elAct     = document.getElementById('refActivos');
  if (elRef) elRef.textContent = referidos.length;
  if (elAct) elAct.textContent = referidos.filter(r => r.estado === 'activo').length;

  const tbody = document.querySelector('.tabla-referidos tbody');
  if (tbody) {
    if (referidos.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--gray3);padding:24px;">Aún no has referido a nadie. ¡Comparte tu código!</td></tr>`;
    } else {
      const planes = { basico:'Plan Básico', pro:'Plan Pro', elite:'Plan Élite', basic:'Plan Básico' };
      tbody.innerHTML = referidos.map(r => {
        const d = new Date(r.fecha);
        return `<tr>
          <td>${escHtml(r.nombre)}</td>
          <td>${d.toLocaleDateString('es-CO', { day:'numeric', month:'short', year:'numeric' })}</td>
          <td>${planes[r.plan] || r.plan}</td>
          <td><span class="insignia-estado ${r.estado === 'activo' ? 'pagado' : 'pendiente'}">${r.estado === 'activo' ? 'Activo' : 'Pendiente'}</span></td>
          <td style="color:var(--dorado);">${r.bono || '$0'}</td>
        </tr>`;
      }).join('');
    }
  }
}

// ---- CALENDARIO ----
let currentMonth = new Date().getMonth();
let currentYear  = new Date().getFullYear();
let currentDay   = null; // día seleccionado actualmente en el calendario

// FIX #4: Calendario — selectDay funciona correctamente con clic
function buildCalendar() {
  const wrapper = document.getElementById('envolturioCalendario');
  if (!wrapper) return;
  const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const hoy = new Date();
  const primerDia    = new Date(currentYear, currentMonth, 1).getDay();
  const diasDelMes   = new Date(currentYear, currentMonth + 1, 0).getDate();
  const reservas     = currentUser ? (currentUser.reservas || []) : [];
  const diasReservados = reservas
    .filter(r => { const d = new Date(r.fecha); return d.getMonth() === currentMonth && d.getFullYear() === currentYear; })
    .map(r => new Date(r.fecha).getDate());

  wrapper.innerHTML = `
    <div class="encabezado-calendario">
      <span class="mes-calendario">${MESES[currentMonth].toUpperCase()} ${currentYear}</span>
    </div>
    <div class="cuadricula-calendario">
      ${['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'].map(d => `<div class="nombre-dia-cal">${d}</div>`).join('')}
      ${Array(primerDia).fill('<div class="dia-cal vacio"></div>').join('')}
      ${Array.from({length: diasDelMes}, (_, i) => {
        const day = i + 1;
        const esHoy     = day === hoy.getDate() && currentMonth === hoy.getMonth() && currentYear === hoy.getFullYear();
        const esPasado  = new Date(currentYear, currentMonth, day) < new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
        const esBloqueado = diasReservados.includes(day);
        const clases = ['dia-cal', esHoy ? 'hoy' : '', esPasado ? 'dia-pasado' : '', esBloqueado ? 'reservado' : ''].filter(Boolean).join(' ');
        return `<div class="${clases}" data-dia="${day}" style="${esPasado ? 'opacity:0.35;cursor:default;' : 'cursor:pointer;'}">${day}</div>`;
      }).join('')}
    </div>`;

  // Eventos de clic en días — sin onclick inline para compatibilidad Selenium
  wrapper.querySelectorAll('.dia-cal:not(.vacio):not(.dia-pasado)').forEach(diaEl => {
    diaEl.addEventListener('click', () => selectDay(parseInt(diaEl.dataset.dia, 10)));
  });

  // Restaurar clase seleccionado si hay un día activo
  if (currentDay !== null) {
    const selEl = wrapper.querySelector(`.dia-cal[data-dia="${currentDay}"]`);
    if (selEl && !selEl.classList.contains('dia-pasado')) {
      selEl.classList.add('seleccionado');
    }
  }
}

function changeMonth(dir) {
  currentMonth += dir;
  if (currentMonth > 11) { currentMonth = 0; currentYear++; }
  if (currentMonth < 0)  { currentMonth = 11; currentYear--; }
  buildCalendar();
}

// FIX #5: selectDay — actualiza etiqueta y carga clases correctamente
function selectDay(day) {
  const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  const label = document.getElementById('etiquetaFechaSeleccionada');
  if (label) label.textContent = `${day} de ${MESES[currentMonth]}`;

  currentDay = day; // guardar día seleccionado globalmente

  // Resaltar día seleccionado
  document.querySelectorAll('.dia-cal.seleccionado').forEach(el => el.classList.remove('seleccionado'));
  const diaEl = document.querySelector(`.dia-cal[data-dia="${day}"]`);
  if (diaEl) diaEl.classList.add('seleccionado');

  buildClassesList(new Date(currentYear, currentMonth, day));
}

const CLASES_GYM = [
  { time:'06:00', name:'Body Pump',           trainer:'Coach Díaz',     spots:12, color:'rojo',    duracion:60 },
  { time:'07:00', name:'CrossFit Elite',       trainer:'Coach Ramírez',  spots:3,  color:'rojo',    duracion:60 },
  { time:'09:00', name:'Yoga & Movilidad',     trainer:'Instr. García',  spots:20, color:'verde',   duracion:60 },
  { time:'11:00', name:'Funcional',            trainer:'Coach Herrera',  spots:8,  color:'azul',    duracion:45 },
  { time:'17:00', name:'Fuerza & Hipertrofia', trainer:'Coach Martínez', spots:0,  color:'rojo',    duracion:75 },
  { time:'18:30', name:'Spinning Intensivo',   trainer:'Coach López',    spots:15, color:'naranja', duracion:50 },
  { time:'20:00', name:'Pilates',              trainer:'Instr. Salazar', spots:6,  color:'verde',   duracion:60 },
];

function buildClassesList(date) {
  const list = document.getElementById('listaClases');
  if (!list) return;

  const hoy  = new Date(); hoy.setHours(0,0,0,0);
  const sel  = new Date(date); sel.setHours(0,0,0,0);

  if (sel < hoy) {
    list.innerHTML = `<div style="text-align:center;padding:24px;color:var(--gray3);"><div style="font-size:28px;margin-bottom:8px;"></div><p style="font-size:13px;">Esta fecha ya pasó.<br>Selecciona una fecha futura.</p></div>`;
    return;
  }

  const reservas    = currentUser ? (currentUser.reservas || []) : [];
  const isoDate     = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const reservasDia = reservas.filter(r => r.fecha && r.fecha.startsWith(isoDate)).map(r => r.hora);

  list.innerHTML = CLASES_GYM.map(cls => {
    const yaReservada = reservasDia.includes(cls.time);
    const spotClass   = cls.spots === 0 ? 'cupos-lleno' : cls.spots <= 5 ? 'cupos-limitado' : 'cupos-disponible';
    const spotText    = cls.spots === 0 ? ' Lleno' : `${cls.spots} cupos`;
    let btnHTML;
    if (yaReservada) {
      btnHTML = `<button class="boton boton-fantasma boton-pequeno" style="background:rgba(46,204,113,0.2);color:var(--verde);border:1px solid rgba(46,204,113,0.3);" disabled>✓ Reservada</button>`;
    } else if (cls.spots === 0) {
      btnHTML = `<button class="boton boton-fantasma boton-pequeno" disabled style="opacity:0.4;">Lleno</button>`;
    } else {
      btnHTML = `<button class="boton boton-primario boton-pequeno btn-reservar" data-clase="${escHtml(cls.name)}" data-hora="${cls.time}" data-fecha="${isoDate}">Reservar</button>`;
    }
    return `<div class="elemento-clase">
      <div class="hora-clase">${cls.time}</div>
      <div class="info-clase"><div class="nombre-clase">${cls.name}</div><div class="entrenador-clase">${cls.trainer} · ${cls.duracion} min</div></div>
      <div class="cupos-clase ${spotClass}">${spotText}</div>
      ${btnHTML}
    </div>`;
  }).join('');

  // FIX #6: Botones de reserva con event listeners (no onclick inline) — compatible con Selenium
  list.querySelectorAll('.btn-reservar').forEach(btn => {
    btn.addEventListener('click', () => bookClass(btn.dataset.clase, btn.dataset.hora, btn, btn.dataset.fecha));
  });
}

// FIX #7: bookClass — lógica robusta y sin onclick inline
function bookClass(name, time, boton, fecha) {
  if (boton.disabled) return;
  boton.textContent = '';
  boton.disabled = true;
  setTimeout(() => {
    boton.textContent = '✓ Reservada';
    boton.classList.remove('boton-primario');
    boton.style.cssText = 'background:rgba(46,204,113,0.2);color:var(--verde);border:1px solid rgba(46,204,113,0.3);padding:6px 12px;border-radius:4px;font-size:12px;';
    if (currentUser) {
      if (!currentUser.reservas) currentUser.reservas = [];
      currentUser.reservas.push({ nombre: name, hora: time, fecha: fecha + 'T' + time + ':00', tipo: 'clase' });
      saveUser(currentUser);
      buildCalendar();
      renderProximasClasesHome();
      renderMisReservas();
      addNotif('', 'azul', 'Clase reservada', `Tu clase de "${name}" fue reservada para el ${new Date(fecha + 'T12:00').toLocaleDateString('es-CO', { weekday:'long', day:'numeric', month:'long' })} a las ${time}.`);
    }
    showToast(` Clase "${name}" reservada para las ${time}`, 'success');
  }, 600);
}

// FIX #8: cancelReservation — toma el índice desde data-idx y elimina correctamente
function cancelReservation(boton) {
  const idx = parseInt(boton.dataset.idx, 10);
  if (!currentUser || isNaN(idx)) return;
  const item = document.getElementById(`reserva-item-${idx}`);
  if (item) {
    const nombre = item.querySelector('.nombre-clase')?.textContent || 'clase';
    item.style.cssText += 'opacity:0;transform:translateX(-20px);transition:all 0.3s ease;';
    setTimeout(() => {
      // Obtener la reserva que se va a cancelar (para restaurar cupo)
      const futuras = (currentUser.reservas || [])
        .filter(r => new Date(r.fecha) >= new Date())
        .sort((a,b) => new Date(a.fecha) - new Date(b.fecha));
      const reservaCancelada = futuras[idx];

      // Restaurar cupo en CLASES_GYM si corresponde
      if (reservaCancelada) {
        const claseIdx = CLASES_GYM.findIndex(c => c.time === reservaCancelada.hora && reservaCancelada.nombre === c.name);
        if (claseIdx !== -1 && CLASES_GYM[claseIdx].spots !== undefined) {
          CLASES_GYM[claseIdx].spots += 1;
        }
      }

      // Reconstruir lista completa de reservas (pasadas + futuras sin la cancelada)
      const pasadas = (currentUser.reservas || []).filter(r => new Date(r.fecha) < new Date());
      futuras.splice(idx, 1);
      currentUser.reservas = [...pasadas, ...futuras];
      saveUser(currentUser);
      renderMisReservas();
      buildCalendar();
      renderProximasClasesHome();

      // Refrescar lista de clases si hay un día seleccionado
      if (currentDay !== null) {
        buildClassesList(new Date(currentYear, currentMonth, currentDay));
      }

      showToast(`Reserva de "${nombre}" cancelada`, 'error');
    }, 300);
  }
}

// ---- PERFIL ----
function saveProfile() {
  const fn    = document.getElementById('editFirstName')?.value.trim();
  const ln    = document.getElementById('editLastName')?.value.trim();
  const email = document.getElementById('editEmail')?.value.trim();
  const phone = document.getElementById('editPhone')?.value.trim();
  const birth = document.getElementById('editBirth')?.value;
  const gender = document.getElementById('editGender')?.value;

  if (!fn || !email) { showToast('Nombre y correo son requeridos', 'error'); return; }

  const nombreCompleto = `${fn} ${ln}`.trim();
  const elNombreP  = document.getElementById('nombreCompletoP');
  const elCorreoP  = document.getElementById('correoP');
  const elNombreB  = document.getElementById('barra-lateralName');
  const elSaludo   = document.getElementById('nombreSaludo');
  const elAvatarB  = document.getElementById('barra-lateralAvatar');
  const elAvatarP  = document.getElementById('avatarPerfilDisplay');
  if (elNombreP) elNombreP.textContent = nombreCompleto;
  if (elCorreoP) elCorreoP.textContent = email;
  if (elNombreB) elNombreB.textContent = nombreCompleto;
  if (elSaludo)  elSaludo.textContent  = fn.toUpperCase();
  if (elAvatarB) elAvatarB.textContent = fn[0]?.toUpperCase();
  if (elAvatarP) elAvatarP.textContent = fn[0]?.toUpperCase();

  if (currentUser) {
    currentUser.nombre         = nombreCompleto;
    currentUser.email          = email;
    currentUser.telefono       = phone  || currentUser.telefono;
    currentUser.fechaNacimiento = birth || currentUser.fechaNacimiento;
    currentUser.genero         = gender || currentUser.genero;
    saveUser(currentUser);
  }
  showToast('Perfil actualizado exitosamente', 'success');
}

function handleAvatarUpload(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { showToast('La imagen no puede superar 5MB', 'error'); return; }
  const reader = new FileReader();
  reader.onload = (e) => {
    const dataUrl = e.target.result;
    ['avatarPerfilDisplay', 'barra-lateralAvatar'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.style.backgroundImage = `url(${dataUrl})`; el.style.backgroundSize = 'cover'; el.textContent = ''; }
    });
    if (currentUser) { currentUser.avatar = dataUrl; saveUser(currentUser); }
    showToast('📷 Foto de perfil actualizada', 'success');
  };
  reader.readAsDataURL(file);
}

// ---- CHAT ----
function selectChat(el, name) {
  document.querySelectorAll('.contacto-chat').forEach(c => c.classList.remove('activo'));
  el.classList.add('activo');
  const elTitulo = document.getElementById('tituloChat');
  if (elTitulo) elTitulo.textContent = name;
  const msgs = document.getElementById('mensajesChat');
  if (msgs) msgs.innerHTML = `<div class="grupo-mensaje"><div class="msg recibido">¡Hola! Soy ${name}. ¿En qué te puedo ayudar hoy con tu entrenamiento?</div><div class="hora-mensaje">${new Date().toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'})}</div></div>`;
}

async function sendChatMessage() {
  const input = document.getElementById('campoEntradaChat');
  if (!input) return;
  const texto = input.value.trim();
  if (!texto) return;

  const msgs = document.getElementById('mensajesChat');
  if (!msgs) return;

  const hora = new Date().toLocaleTimeString('es-CO', { hour:'2-digit', minute:'2-digit' });
  const userMsg = document.createElement('div');
  userMsg.className = 'grupo-mensaje';
  userMsg.innerHTML = `<div class="msg enviado">${escHtml(texto)}</div><div class="hora-mensaje" style="text-align:right;">${hora}</div>`;
  msgs.appendChild(userMsg);
  msgs.scrollTop = msgs.scrollHeight;
  input.value = '';

  const typing = document.createElement('div');
  typing.className = 'grupo-mensaje';
  typing.id = 'typingIndicator';
  typing.innerHTML = `<div class="msg recibido" style="opacity:0.6;"> escribiendo...</div>`;
  msgs.appendChild(typing);
  msgs.scrollTop = msgs.scrollHeight;

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: `Eres un entrenador/asesor experto del gimnasio Forma y Figura en Medellín, Colombia. Ayudas a los miembros con sus dudas sobre entrenamiento, nutrición, progreso físico y uso del gimnasio. Responde siempre en español, de manera amable, motivadora y concisa (máx 3-4 oraciones). El usuario se llama ${currentUser?.nombre?.split(' ')[0] || 'atleta'} y tiene el plan ${currentUser?.plan || 'básico'}.`,
        messages: [{ role: 'user', content: texto }]
      })
    });
    const data = await res.json();
    const reply = data.content?.[0]?.text || '¡Entendido! Sigue así con tu entrenamiento ';
    document.getElementById('typingIndicator')?.remove();
    const replyEl = document.createElement('div');
    replyEl.className = 'grupo-mensaje';
    const hora2 = new Date().toLocaleTimeString('es-CO', { hour:'2-digit', minute:'2-digit' });
    replyEl.innerHTML = `<div class="msg recibido">${escHtml(reply)}</div><div class="hora-mensaje">${hora2}</div>`;
    msgs.appendChild(replyEl);
    msgs.scrollTop = msgs.scrollHeight;
  } catch {
    document.getElementById('typingIndicator')?.remove();
    const fallbacks = ['¡Perfecto! Te ayudo con eso. ¿Cuéntame más sobre tu objetivo?', 'Excelente pregunta. Lo más importante es la consistencia. 💪', '¡Sigue así! Recuerda descansar y mantener buena nutrición.', 'Para ese objetivo te recomiendo hablar con uno de nuestros coaches.'];
    const replyEl = document.createElement('div');
    replyEl.className = 'grupo-mensaje';
    replyEl.innerHTML = `<div class="msg recibido">${fallbacks[Math.floor(Math.random() * fallbacks.length)]}</div><div class="hora-mensaje">${new Date().toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'})}</div>`;
    msgs.appendChild(replyEl);
    msgs.scrollTop = msgs.scrollHeight;
  }
}

// ---- REFERIDOS ACCIONES ----
function copyReferralCode() {
  const code = currentUser?.codigoReferido || 'FORMA-?????';
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).then(() => showToast(' Código copiado: ' + code, 'success'));
  } else {
    const el = document.createElement('textarea');
    el.value = code;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    showToast(' Código copiado: ' + code, 'success');
  }
}

function shareReferral(platform) {
  const code = currentUser?.codigoReferido || 'FORMA-?????';
  const msg  = `¡Únete a Forma y Figura Gym conmigo! Usa mi código ${code} al registrarte. 🏋️ formayfigura.com.co`;
  const urls = {
    whatsapp:  `https://wa.me/?text=${encodeURIComponent(msg)}`,
    email:     `mailto:?subject=Únete a Forma y Figura Gym&body=${encodeURIComponent(msg)}`,
    instagram: 'https://www.instagram.com/formayfigurapro/',
    correo:    `mailto:?subject=Únete a Forma y Figura Gym&body=${encodeURIComponent(msg)}`,
  };
  window.open(urls[platform], '_blank');
  showToast(` Compartiendo en ${platform}...`, 'success');
}

// ---- LOGOUT ----
function logout() {
  if (confirm('¿Seguro que quieres cerrar sesión?')) {
    localStorage.removeItem('fyf_usuario');
    sessionStorage.removeItem('fyf_usuario');
    window.location.href = 'login.html';
  }
}

// ---- TOAST ----
function showToast(msg, type = 'success') {
  const toast = document.getElementById('notificacion-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = `notificacion-toast ${type} show`;
  setTimeout(() => toast.classList.remove('show'), 3500);
}

function escHtml(text) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(text || ''));
  return div.innerHTML;
}

function openModalEstatura() {
  if (!currentUser) return;
  createModal('Registrar Estatura', `
    <div style="display:grid;gap:14px;">
      <div>
        <label style="${LS}">Estatura (cm) *</label>
        <input id="estaturaInput" type="number" placeholder="Ej: 175" min="100" max="250" value="${currentUser.estatura || ''}" style="${IS}">
      </div>
    </div>`, () => {
    const valor = parseFloat(document.getElementById('estaturaInput').value);
    if (!valor || valor < 100 || valor > 250) { showToast('Ingresa una estatura válida (100–250 cm)', 'error'); return false; }
    currentUser.estatura = valor;
    saveUser(currentUser);
    renderProgreso();
    showToast('Estatura registrada: ' + valor + ' cm', 'success');
    return true;
  });
}