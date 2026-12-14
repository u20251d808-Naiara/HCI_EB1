/* =========================================================
   SALUD AL DÍA — LÓGICA INTERACTIVA, IA SIMULADA Y ESTADO
   Vanilla JS ES6+ | Compatible con GitHub Pages
   ========================================================= */

(() => {
  "use strict";

  /* -------------------------------------------------------
     1. DATOS LOCALES DE DEMOSTRACIÓN (CONTEXTO PERÚ - S/)
     ------------------------------------------------------- */
  const CENTROS_DATA = [
    {
      id: "san-jose",
      nombre: "Centro San José",
      especialidad: "Medicina general",
      sede: "San Miguel",
      costo: 30,
      traslado: 15,
      espera: 10,
      horarios: ["09:00", "11:00", "15:00", "17:00"],
      direccion: "Av. La Marina 1420, San Miguel"
    },
    {
      id: "vida",
      nombre: "Centro Vida",
      especialidad: "Medicina general",
      sede: "Chorrillos",
      costo: 40,
      traslado: 25,
      espera: 20,
      horarios: ["09:00", "11:00", "15:00"],
      direccion: "Av. Huaylas 890, Chorrillos"
    },
    {
      id: "bienestar-jm",
      nombre: "Centro Bienestar Sur",
      especialidad: "Nutrición preventiva",
      sede: "Jesús María",
      costo: 35,
      traslado: 18,
      espera: 12,
      horarios: ["09:00", "15:00", "17:00"],
      direccion: "Av. Salaverry 1150, Jesús María"
    },
    {
      id: "sonrisa-sm",
      nombre: "Centro Dental San José",
      especialidad: "Odontología preventiva",
      sede: "San Miguel",
      costo: 45,
      traslado: 15,
      espera: 15,
      horarios: ["11:00", "15:00", "17:00"],
      direccion: "Av. Universitaria 780, San Miguel"
    }
  ];

  const CAMPANAS_INICIALES = [
    {
      id: "vacunacion-infantil",
      titulo: "Vacunación infantil",
      fechaISO: "2026-12-20",
      fechaTexto: "20 de diciembre de 2026",
      sede: "San Miguel",
      direccion: "Policlínico San José — Av. La Marina 1420, San Miguel",
      edadTexto: "5 a 12 años",
      edadMin: 5,
      edadMax: 12,
      cupos: 15,
      horario: "08:30 a. m. a 01:00 p. m.",
      costo: "Gratuito (S/ 0)",
      requisitos: [
        "Acudir acompañado de padre, madre o apoderado.",
        "Presentar documento de identidad del menor y del adulto responsable.",
        "Llevar carné de vacunación si cuenta con él.",
        "No presentar fiebre el día de la atención."
      ]
    },
    {
      id: "salud-familiar",
      titulo: "Salud familiar",
      fechaISO: "2026-12-22",
      fechaTexto: "22 de diciembre de 2026",
      sede: "Chorrillos",
      direccion: "Centro Vida — Av. Huaylas 890, Chorrillos",
      edadTexto: "Todas las edades",
      edadMin: 0,
      edadMax: 110,
      cupos: 20,
      horario: "09:00 a. m. a 02:00 p. m.",
      costo: "Gratuito (S/ 0)",
      requisitos: [
        "Presentar documento de identidad de los asistentes.",
        "Asistir con ropa cómoda para toma de presión y peso.",
        "En caso de control de glucosa, acudir con 4 horas de ayuno (opcional).",
        "Llegar 10 minutos antes para confirmar el cupo."
      ]
    }
  ];

  const CALENDAR_DAYS = [
    { dayName: "Vie", num: 18, iso: "2026-12-18" },
    { dayName: "Sáb", num: 19, iso: "2026-12-19" },
    { dayName: "Dom", num: 20, iso: "2026-12-20" },
    { dayName: "Lun", num: 21, iso: "2026-12-21" },
    { dayName: "Mar", num: 22, iso: "2026-12-22" },
    { dayName: "Mié", num: 23, iso: "2026-12-23" },
    { dayName: "Jue", num: 24, iso: "2026-12-24" }
  ];

  /* -------------------------------------------------------
     2. ESTADO DE LA APLICACIÓN Y LOCALSTORAGE SEGURO
     ------------------------------------------------------- */
  const STORAGE_KEYS = {
    reservas: "salud_al_dia_reservas_demo_v1",
    a11y: "salud_al_dia_a11y_v1",
    campanasCupos: "salud_al_dia_campanas_cupos_v1"
  };

  function safeGetStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSetStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }

  const defaultReservas = [
    {
      id: "res-inicial-1",
      centroId: "san-jose",
      centroNombre: "Centro San José",
      especialidad: "Medicina general",
      sede: "San Miguel",
      fecha: "2026-12-18",
      horario: "09:00",
      costo: 30,
      origen: "Citas médicas"
    }
  ];

  const state = {
    activeSection: "citas",
    reservas: safeGetStorage(STORAGE_KEYS.reservas, defaultReservas),
    campanas: CAMPANAS_INICIALES.map((c) => {
      const savedCupos = safeGetStorage(STORAGE_KEYS.campanasCupos, {});
      return {
        ...c,
        cupos: typeof savedCupos[c.id] === "number" ? savedCupos[c.id] : c.cupos
      };
    }),
    campanasApartadas: [],
    // Estado Segmento 1
    citasFilters: {
      especialidad: "Medicina general",
      sede: "Todas",
      fecha: "2026-12-16",
      horario: "Todos"
    },
    aiCitasPrioridad: "equilibrado",
    aiCitasDescartado: false,
    aiCitasMostrarMotivo: false,
    // Estado Segmento 2
    campanasFilters: {
      edad: 8,
      distrito: "Todos",
      fecha: "Todas"
    },
    aiCampanasDescartado: false,
    // Estado Segmento 3 (Wizard)
    wizardStep: 1,
    wizardData: {
      servicio: "",
      costo: 30,
      sede: "Centro San José (San Miguel)",
      fecha: "2026-12-17",
      horario: "",
      nombre: ""
    },
    // Accesibilidad
    a11y: safeGetStorage(STORAGE_KEYS.a11y, {
      fontScale: 1,
      highContrast: false
    }),
    isSpeaking: false,
    isListening: false
  };

  /* -------------------------------------------------------
     3. UTILIDADES GENERALES (FORMATO, TOAST, MODAL)
     ------------------------------------------------------- */
  function formatDateEs(iso) {
    if (!iso) return "Fecha por definir";
    const [year, month, day] = iso.split("-").map(Number);
    const months = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];
    return `${day} de ${months[month - 1]} de ${year}`;
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "toast-error" : ""}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3800);
  }

  const modalEl = document.getElementById("app-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalFooter = document.getElementById("modal-footer");
  let lastFocusedBeforeModal = null;

  function openModal({ title, bodyHTML, footerButtons = [] }) {
    lastFocusedBeforeModal = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;
    modalFooter.innerHTML = "";

    footerButtons.forEach((btnCfg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `btn ${btnCfg.className || "btn-outline"}`;
      btn.textContent = btnCfg.label;
      btn.addEventListener("click", () => {
        if (btnCfg.onClick) btnCfg.onClick();
      });
      modalFooter.appendChild(btn);
    });

    modalEl.classList.remove("hidden");
    document.getElementById("modal-close").focus();
  }

  function closeModal() {
    modalEl.classList.add("hidden");
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === "function") {
      lastFocusedBeforeModal.focus();
    }
  }

  document.getElementById("modal-close").addEventListener("click", closeModal);
  modalEl.addEventListener("click", (e) => {
    if (e.target === modalEl) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalEl.classList.contains("hidden")) {
      closeModal();
    }
  });

  /* -------------------------------------------------------
     4. NAVEGACIÓN ENTRE INTERFACES Y MENÚ MÓVIL
     ------------------------------------------------------- */
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".app-section");
  const primaryNav = document.getElementById("primary-nav");
  const menuToggle = document.getElementById("menu-toggle");

  function navigateTo(sectionId) {
    state.activeSection = sectionId;

    sections.forEach((sec) => {
      const isTarget = sec.id === sectionId;
      sec.classList.toggle("active", isTarget);
      sec.hidden = !isTarget;
    });

    navLinks.forEach((link) => {
      const isTarget = link.dataset.section === sectionId;
      link.classList.toggle("active", isTarget);
      if (isTarget) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    // Cerrar menú hamburguesa en móvil
    primaryNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => navigateTo(link.dataset.section));
  });

  document.getElementById("brand-home").addEventListener("click", (e) => {
    e.preventDefault();
    navigateTo("citas");
  });

  menuToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  /* -------------------------------------------------------
     5. SEGMENTO 1: CITAS MÉDICAS + IA SIMULADA
     ------------------------------------------------------- */
  function getFilteredCentros() {
    const { especialidad, sede, horario } = state.citasFilters;
    return CENTROS_DATA.filter((c) => {
      const matchEsp = especialidad === "Todas" || c.especialidad === especialidad;
      const matchSede = sede === "Todas" || c.sede === sede;
      const matchHor = horario === "Todos" || c.horarios.includes(horario);
      return matchEsp && matchSede && matchHor;
    });
  }

  function computeRecommendedCentro(list) {
    if (!list.length) return null;
    const sorted = [...list].sort((a, b) => {
      if (state.aiCitasPrioridad === "costo") return a.costo - b.costo;
      if (state.aiCitasPrioridad === "traslado") return a.traslado - b.traslado;
      if (state.aiCitasPrioridad === "espera") return a.espera - b.espera;
      // Equilibrado: menor puntaje compuesto (costo + traslado + espera)
      const scoreA = a.costo + a.traslado * 1.5 + a.espera * 1.5;
      const scoreB = b.costo + b.traslado * 1.5 + b.espera * 1.5;
      return scoreA - scoreB;
    });
    return sorted[0];
  }

  function renderCitasActiveSummary() {
    const summaryEl = document.getElementById("citas-active-summary");
    const { especialidad, sede, fecha, horario } = state.citasFilters;
    summaryEl.innerHTML = `
      <span class="filter-tag">${especialidad}</span>
      <span class="filter-tag">Sede: ${sede}</span>
      <span class="filter-tag">${formatDateEs(fecha)}</span>
      <span class="filter-tag">Horario: ${horario === "Todos" ? "Cualquiera" : horario}</span>
    `;
  }

  function renderCentros() {
    const grid = document.getElementById("centros-grid");
    const countEl = document.getElementById("citas-count");
    const centros = getFilteredCentros();
    const rec = !state.aiCitasDescartado ? computeRecommendedCentro(centros) : null;

    renderCitasActiveSummary();
    countEl.textContent = `${centros.length} ${centros.length === 1 ? "centro encontrado" : "centros encontrados"}`;

    if (!centros.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <strong>No encontramos centros con esos filtros exactos.</strong>
          <p class="muted-text">Prueba cambiar la sede o el horario para ver más opciones disponibles.</p>
        </div>
      `;
      renderAiCitas(centros);
      return;
    }

    grid.innerHTML = centros
      .map((c) => {
        const isRec = rec && rec.id === c.id;
        return `
          <article class="card item-card ${isRec ? "recommended-highlight" : ""}">
            <div>
              <div class="item-card-top">
                <div>
                  <h3 class="item-title">${c.nombre}</h3>
                  <div class="item-subtitle">${c.especialidad}</div>
                </div>
                ${isRec ? '<span class="badge badge-accent">Sugerido</span>' : `<span class="badge badge-secondary">${c.sede}</span>`}
              </div>

              <ul class="metrics-list" style="margin-top: 0.85rem;">
                <li><span>Sede</span><strong>${c.sede}</strong></li>
                <li><span>Costo</span><strong>S/ ${c.costo}</strong></li>
                <li><span>Traslado</span><strong>${c.traslado} minutos</strong></li>
                <li><span>Espera</span><strong>${c.espera} minutos</strong></li>
              </ul>
            </div>

            <div class="card-footer-actions">
              <button type="button" class="btn btn-primary btn-reservar-centro" data-centro-id="${c.id}">
                Reservar cita
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    grid.querySelectorAll(".btn-reservar-centro").forEach((btn) => {
      btn.addEventListener("click", () => {
        const centro = CENTROS_DATA.find((item) => item.id === btn.dataset.centroId);
        if (centro) openReservaModal(centro);
      });
    });

    renderAiCitas(centros);
  }

  function renderAiCitas(centros) {
    const bodyEl = document.getElementById("ai-citas-body");
    const reasonEl = document.getElementById("ai-citas-motivo");
    const actionsEl = document.getElementById("ai-citas-actions");

    if (state.aiCitasDescartado) {
      bodyEl.innerHTML = `
        <p class="ai-rec-title">Recomendación descartada</p>
        <p class="ai-rec-text">Puedes elegir cualquier centro manualmente en la lista o reactivar las sugerencias cuando quieras.</p>
        <button type="button" class="btn btn-outline btn-sm" id="btn-reactivar-ai-citas" style="margin-top: 0.75rem;">
          Reactivar recomendación
        </button>
      `;
      reasonEl.classList.add("hidden");
      actionsEl.classList.add("hidden");
      document.getElementById("ai-citas-prefs").classList.add("hidden");

      document.getElementById("btn-reactivar-ai-citas").addEventListener("click", () => {
        state.aiCitasDescartado = false;
        renderCentros();
        showToast("Recomendador reactivado.");
      });
      return;
    }

    actionsEl.classList.remove("hidden");
    const rec = computeRecommendedCentro(centros);

    if (!rec) {
      bodyEl.innerHTML = `
        <p class="ai-rec-title">Sin coincidencias actuales</p>
        <p class="ai-rec-text">Ajusta los filtros de búsqueda para generar una recomendación personalizada.</p>
      `;
      reasonEl.classList.add("hidden");
      return;
    }

    const prioridadTexto = {
      equilibrado: "combina el menor costo, traslado y tiempo de espera",
      costo: `ofrece la tarifa más económica (S/ ${rec.costo})`,
      traslado: `tiene el traslado más corto (${rec.traslado} minutos)`,
      espera: `presenta el menor tiempo de espera (${rec.espera} minutos)`
    }[state.aiCitasPrioridad];

    bodyEl.innerHTML = `
      <p class="ai-rec-title">${rec.nombre}</p>
      <p class="ai-rec-text">
        Te lo recomendamos porque <strong>${prioridadTexto}</strong> en ${rec.sede} (${rec.especialidad}).
      </p>
      <button type="button" class="btn btn-primary btn-sm full-width" id="btn-reservar-desde-ai" style="margin-top: 0.75rem;">
        Reservar en ${rec.nombre}
      </button>
    `;

    document.getElementById("btn-reservar-desde-ai").addEventListener("click", () => {
      openReservaModal(rec);
    });

    if (state.aiCitasMostrarMotivo) {
      reasonEl.classList.remove("hidden");
      reasonEl.innerHTML = `
        <strong>Criterio aplicado (${state.aiCitasPrioridad}):</strong><br>
        • Costo: S/ ${rec.costo}<br>
        • Traslado estimado: ${rec.traslado} min<br>
        • Espera promedio: ${rec.espera} min<br>
        • Horarios disponibles: ${rec.horarios.join(", ")}
      `;
    } else {
      reasonEl.classList.add("hidden");
    }
  }

  function hasDuplicateReserva(fecha, horario, excludeId = null) {
    return state.reservas.some(
      (r) => r.fecha === fecha && r.horario === horario && r.id !== excludeId
    );
  }

  function openReservaModal(centro, existingReserva = null) {
    const isEdit = Boolean(existingReserva);
    const fechaVal = isEdit ? existingReserva.fecha : state.citasFilters.fecha;
    const horarioVal =
      isEdit
        ? existingReserva.horario
        : state.citasFilters.horario !== "Todos" && centro.horarios.includes(state.citasFilters.horario)
        ? state.citasFilters.horario
        : centro.horarios[0];

    const horarioOptions = centro.horarios
      .map((h) => {
        const ocupado = hasDuplicateReserva(fechaVal, h, existingReserva ? existingReserva.id : null);
        return `<option value="${h}" ${h === horarioVal ? "selected" : ""}>${h}${ocupado ? " (Ya reservado)" : ""}</option>`;
      })
      .join("");

    openModal({
      title: isEdit ? `Modificar reserva — ${centro.nombre}` : `Reservar cita — ${centro.nombre}`,
      bodyHTML: `
        <div class="summary-box" style="margin-top: 0;">
          <div class="summary-row"><span>Centro médico</span><strong>${centro.nombre}</strong></div>
          <div class="summary-row"><span>Especialidad</span><strong>${centro.especialidad}</strong></div>
          <div class="summary-row"><span>Sede</span><strong>${centro.sede} (${centro.direccion})</strong></div>
          <div class="summary-row"><span>Costo referencial</span><strong>S/ ${centro.costo}</strong></div>
        </div>
        <div class="guided-form" style="margin-top: 0.75rem;">
          <div class="form-group">
            <label for="modal-res-fecha">Fecha de atención</label>
            <input type="date" id="modal-res-fecha" value="${fechaVal}" min="2026-12-14" max="2027-03-31" required>
          </div>
          <div class="form-group">
            <label for="modal-res-horario">Horario disponible</label>
            <select id="modal-res-horario">${horarioOptions}</select>
          </div>
          <div id="modal-res-error" class="inline-alert hidden" role="alert"></div>
        </div>
      `,
      footerButtons: [
        { label: "Cancelar", className: "btn-ghost", onClick: closeModal },
        {
          label: isEdit ? "Guardar cambios" : "Confirmar reserva",
          className: "btn-primary",
          onClick: () => {
            const nuevaFecha = document.getElementById("modal-res-fecha").value;
            const nuevoHorario = document.getElementById("modal-res-horario").value;
            const errBox = document.getElementById("modal-res-error");

            if (!nuevaFecha || !nuevoHorario) {
              errBox.textContent = "Completa la fecha y el horario para confirmar tu cita.";
              errBox.classList.remove("hidden");
              return;
            }

            if (hasDuplicateReserva(nuevaFecha, nuevoHorario, existingReserva ? existingReserva.id : null)) {
              errBox.textContent = `Ya tienes una reserva confirmada para el ${formatDateEs(nuevaFecha)} a las ${nuevoHorario}. Elige otro horario para evitar duplicados.`;
              errBox.classList.remove("hidden");
              return;
            }

            if (isEdit) {
              state.reservas = state.reservas.map((r) =>
                r.id === existingReserva.id
                  ? { ...r, fecha: nuevaFecha, horario: nuevoHorario }
                  : r
              );
              showToast(`Cita modificada para el ${formatDateEs(nuevaFecha)} a las ${nuevoHorario}.`);
            } else {
              state.reservas.unshift({
                id: `res-${Date.now()}`,
                centroId: centro.id,
                centroNombre: centro.nombre,
                especialidad: centro.especialidad,
                sede: centro.sede,
                fecha: nuevaFecha,
                horario: nuevoHorario,
                costo: centro.costo,
                origen: "Citas médicas"
              });
              showToast(`Reserva confirmada en ${centro.nombre} (${formatDateEs(nuevaFecha)}, ${nuevoHorario}).`);
            }

            safeSetStorage(STORAGE_KEYS.reservas, state.reservas);
            renderMisReservas();
            closeModal();
          }
        }
      ]
    });
  }

  function renderMisReservas() {
    const listEl = document.getElementById("mis-reservas-list");
    const badgeEl = document.getElementById("reservas-badge");
    badgeEl.textContent = `${state.reservas.length} ${state.reservas.length === 1 ? "activa" : "activas"}`;

    if (!state.reservas.length) {
      listEl.innerHTML = `
        <div class="empty-state">
          Aún no tienes citas reservadas. Selecciona un centro médico arriba para agendar tu primera consulta.
        </div>
      `;
      return;
    }

    listEl.innerHTML = state.reservas
      .map(
        (r) => `
          <div class="reserva-item">
            <div class="reserva-info">
              <span class="badge badge-success" style="margin-bottom: 0.35rem;">Confirmada</span>
              <strong>${r.centroNombre} — ${r.especialidad}</strong>
              <div class="reserva-meta">
                Fecha: <strong>${formatDateEs(r.fecha)}</strong> · Hora: <strong>${r.horario}</strong> · Sede: ${r.sede} · S/ ${r.costo}
              </div>
            </div>
            <div class="button-row">
              <button type="button" class="btn btn-outline btn-sm btn-modificar-reserva" data-res-id="${r.id}">
                Modificar
              </button>
              <button type="button" class="btn btn-danger btn-sm btn-cancelar-reserva" data-res-id="${r.id}">
                Cancelar cita
              </button>
            </div>
          </div>
        `
      )
      .join("");

    listEl.querySelectorAll(".btn-modificar-reserva").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = state.reservas.find((item) => item.id === btn.dataset.resId);
        if (!res) return;
        const centro =
          CENTROS_DATA.find((c) => c.id === res.centroId) || {
            id: res.centroId,
            nombre: res.centroNombre,
            especialidad: res.especialidad,
            sede: res.sede,
            costo: res.costo,
            horarios: ["09:00", "10:30", "11:00", "15:00", "16:30", "17:00"],
            direccion: res.sede
          };
        openReservaModal(centro, res);
      });
    });

    listEl.querySelectorAll(".btn-cancelar-reserva").forEach((btn) => {
      btn.addEventListener("click", () => {
        const res = state.reservas.find((item) => item.id === btn.dataset.resId);
        if (!res) return;
        openModal({
          title: "Confirmar cancelación de cita",
          bodyHTML: `
            <p>¿Deseas cancelar tu reserva en <strong>${res.centroNombre}</strong> para el <strong>${formatDateEs(res.fecha)}</strong> a las <strong>${res.horario}</strong>?</p>
            <p class="muted-text">El horario quedará libre inmediatamente.</p>
          `,
          footerButtons: [
            { label: "Mantener cita", className: "btn-outline", onClick: closeModal },
            {
              label: "Sí, cancelar cita",
              className: "btn-danger",
              onClick: () => {
                state.reservas = state.reservas.filter((item) => item.id !== res.id);
                safeSetStorage(STORAGE_KEYS.reservas, state.reservas);
                renderMisReservas();
                closeModal();
                showToast("Tu cita ha sido cancelada correctamente.");
              }
            }
          ]
        });
      });
    });
  }

  function openComparadorModal() {
    const centros = getFilteredCentros();
    const listToCompare = centros.length >= 2 ? centros : CENTROS_DATA.slice(0, 2);

    const minCosto = Math.min(...listToCompare.map((c) => c.costo));
    const minTraslado = Math.min(...listToCompare.map((c) => c.traslado));
    const minEspera = Math.min(...listToCompare.map((c) => c.espera));

    const rowsHTML = listToCompare
      .map(
        (c) => `
          <tr>
            <td><strong>${c.nombre}</strong><br><span class="helper-text">${c.sede}</span></td>
            <td>${c.especialidad}</td>
            <td class="${c.costo === minCosto ? "compare-best" : ""}">S/ ${c.costo}</td>
            <td class="${c.traslado === minTraslado ? "compare-best" : ""}">${c.traslado} min</td>
            <td class="${c.espera === minEspera ? "compare-best" : ""}">${c.espera} min</td>
            <td>
              <button type="button" class="btn btn-primary btn-sm btn-compare-book" data-id="${c.id}">
                Reservar
              </button>
            </td>
          </tr>
        `
      )
      .join("");

    openModal({
      title: "Comparador de centros médicos",
      bodyHTML: `
        <p class="muted-text" style="margin-bottom: 0.85rem;">Los valores resaltados en verde petróleo indican la mejor opción en cada criterio.</p>
        <div class="compare-table-wrap">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Centro</th>
                <th>Especialidad</th>
                <th>Costo</th>
                <th>Traslado</th>
                <th>Espera</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>${rowsHTML}</tbody>
          </table>
        </div>
      `,
      footerButtons: [{ label: "Cerrar", className: "btn-outline", onClick: closeModal }]
    });

    modalBody.querySelectorAll(".btn-compare-book").forEach((btn) => {
      btn.addEventListener("click", () => {
        const centro = CENTROS_DATA.find((c) => c.id === btn.dataset.id);
        closeModal();
        if (centro) openReservaModal(centro);
      });
    });
  }

  // Eventos Segmento 1
  document.getElementById("citas-filter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.citasFilters = {
      especialidad: document.getElementById("filtro-especialidad").value,
      sede: document.getElementById("filtro-sede").value,
      fecha: document.getElementById("filtro-fecha").value || "2026-12-16",
      horario: document.getElementById("filtro-horario").value
    };
    renderCentros();
    showToast("Resultados de citas actualizados.");
  });

  document.getElementById("btn-limpiar-citas").addEventListener("click", () => {
    document.getElementById("filtro-especialidad").value = "Medicina general";
    document.getElementById("filtro-sede").value = "Todas";
    document.getElementById("filtro-fecha").value = "2026-12-16";
    document.getElementById("filtro-horario").value = "Todos";
    state.citasFilters = {
      especialidad: "Medicina general",
      sede: "Todas",
      fecha: "2026-12-16",
      horario: "Todos"
    };
    renderCentros();
  });

  document.getElementById("btn-comparar-centros").addEventListener("click", openComparadorModal);

  document.getElementById("btn-ver-motivo").addEventListener("click", () => {
    state.aiCitasMostrarMotivo = !state.aiCitasMostrarMotivo;
    renderAiCitas(getFilteredCentros());
  });

  document.getElementById("btn-cambiar-preferencias").addEventListener("click", () => {
    document.getElementById("ai-citas-prefs").classList.toggle("hidden");
  });

  document.getElementById("btn-aplicar-preferencias").addEventListener("click", () => {
    state.aiCitasPrioridad = document.getElementById("ai-prioridad-select").value;
    document.getElementById("ai-citas-prefs").classList.add("hidden");
    state.aiCitasMostrarMotivo = true;
    renderCentros();
    showToast("Recomendación actualizada según tus preferencias.");
  });

  document.getElementById("btn-descartar-ai-citas").addEventListener("click", () => {
    state.aiCitasDescartado = true;
    renderCentros();
    showToast("Recomendación descartada. Puedes elegir manualmente.");
  });

  /* -------------------------------------------------------
     6. SEGMENTO 2: CAMPAÑAS MÉDICAS + IA SIMULADA
     ------------------------------------------------------- */
  function getFilteredCampanas() {
    const { edad, distrito, fecha } = state.campanasFilters;
    return state.campanas.filter((c) => {
      const matchEdad =
        edad === null || edad === "" || (edad >= c.edadMin && edad <= c.edadMax);
      const matchDistrito = distrito === "Todos" || c.sede === distrito;
      const matchFecha = fecha === "Todas" || c.fechaISO === fecha;
      return matchEdad && matchDistrito && matchFecha;
    });
  }

  function renderCalendarStrip() {
    const strip = document.getElementById("calendar-strip");
    strip.innerHTML = CALENDAR_DAYS.map((d) => {
      const hasEvent = state.campanas.some((c) => c.fechaISO === d.iso);
      const isSelected = state.campanasFilters.fecha === d.iso;
      return `
        <button
          type="button"
          class="cal-day ${hasEvent ? "has-event" : ""} ${isSelected ? "selected" : ""}"
          data-iso="${d.iso}"
          aria-pressed="${isSelected}"
          aria-label="${d.dayName} ${d.num} de diciembre${hasEvent ? ", con campaña programada" : ""}"
        >
          <span class="cal-day-name">${d.dayName}</span>
          <span class="cal-day-num">${d.num}</span>
          ${hasEvent ? '<span class="cal-dot" aria-hidden="true"></span>' : ""}
        </button>
      `;
    }).join("");

    strip.querySelectorAll(".cal-day").forEach((btn) => {
      btn.addEventListener("click", () => {
        const clickedIso = btn.dataset.iso;
        if (state.campanasFilters.fecha === clickedIso) {
          state.campanasFilters.fecha = "Todas";
          document.getElementById("filtro-fecha-campana").value = "Todas";
        } else {
          state.campanasFilters.fecha = clickedIso;
          const select = document.getElementById("filtro-fecha-campana");
          const hasOpt = Array.from(select.options).some((o) => o.value === clickedIso);
          select.value = hasOpt ? clickedIso : "Todas";
        }
        renderCampanas();
      });
    });
  }

  function renderCampanasActiveSummary() {
    const el = document.getElementById("campanas-active-summary");
    const { edad, distrito, fecha } = state.campanasFilters;
    el.innerHTML = `
      <span class="filter-tag">Edad: ${edad !== null && edad !== "" ? `${edad} años` : "Todas"}</span>
      <span class="filter-tag">Distrito: ${distrito}</span>
      <span class="filter-tag">Fecha: ${fecha === "Todas" ? "Todas" : formatDateEs(fecha)}</span>
    `;
  }

  function renderCampanas() {
    renderCalendarStrip();
    renderCampanasActiveSummary();

    const grid = document.getElementById("campanas-grid");
    const countEl = document.getElementById("campanas-count");
    const campanas = getFilteredCampanas();

    countEl.textContent = `${campanas.length} ${campanas.length === 1 ? "campaña disponible" : "campañas disponibles"}`;

    if (!campanas.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <strong>No hay campañas que coincidan con esa combinación de edad, distrito y fecha.</strong>
          <p class="muted-text">Pulsa "Ver todas" para consultar las campañas vigentes de diciembre de 2026.</p>
        </div>
      `;
      renderAiCampanas();
      return;
    }

    grid.innerHTML = campanas
      .map(
        (c) => `
          <article class="card item-card">
            <div>
              <div class="item-card-top">
                <div>
                  <h3 class="item-title">${c.titulo}</h3>
                  <div class="item-subtitle">${c.fechaTexto}</div>
                </div>
                <span class="badge ${c.cupos > 0 ? "badge-success" : "badge-warning"}">
                  ${c.cupos > 0 ? `${c.cupos} cupos` : "Sin cupos"}
                </span>
              </div>

              <ul class="metrics-list" style="margin-top: 0.85rem;">
                <li><span>Sede</span><strong>${c.sede}</strong></li>
                <li><span>Edad</span><strong>${c.edadTexto}</strong></li>
                <li><span>Cupos disponibles</span><strong>${c.cupos}</strong></li>
                <li><span>Acceso</span><strong>${c.costo}</strong></li>
              </ul>
            </div>

            <div class="card-footer-actions">
              <button type="button" class="btn btn-primary btn-ver-req" data-campana-id="${c.id}">
                Ver requisitos
              </button>
              <button type="button" class="btn btn-outline btn-compartir-campana" data-campana-id="${c.id}">
                Compartir
              </button>
            </div>
          </article>
        `
      )
      .join("");

    grid.querySelectorAll(".btn-ver-req").forEach((btn) => {
      btn.addEventListener("click", () => {
        const campana = state.campanas.find((c) => c.id === btn.dataset.campanaId);
        if (campana) openRequisitosModal(campana);
      });
    });

    grid.querySelectorAll(".btn-compartir-campana").forEach((btn) => {
      btn.addEventListener("click", () => {
        const campana = state.campanas.find((c) => c.id === btn.dataset.campanaId);
        if (campana) shareCampana(campana);
      });
    });

    renderAiCampanas();
  }

  function getRecommendedCampana() {
    const { edad, distrito } = state.campanasFilters;
    const edadNum = Number(edad);
    // Priorizar coincidencia de edad y distrito
    const scored = state.campanas
      .filter((c) => c.cupos > 0)
      .map((c) => {
        let score = 0;
        const edadValida = !Number.isNaN(edadNum) && edad !== "" && edadNum >= c.edadMin && edadNum <= c.edadMax;
        if (edadValida) score += c.edadMax < 110 ? 4 : 2;
        if (distrito !== "Todos" && c.sede === distrito) score += 3;
        return { campana: c, score, edadValida };
      })
      .sort((a, b) => b.score - a.score);

    return scored.length ? scored[0] : null;
  }

  function renderAiCampanas() {
    const bodyEl = document.getElementById("ai-campanas-body");
    const actionsEl = document.getElementById("ai-campanas-actions");

    if (state.aiCampanasDescartado) {
      bodyEl.innerHTML = `
        <p class="ai-rec-title">Sugerencia descartada</p>
        <p class="ai-rec-text">Puedes explorar todas las campañas directamente en el calendario o reactivar la recomendación.</p>
        <button type="button" class="btn btn-outline btn-sm" id="btn-reactivar-ai-campanas" style="margin-top: 0.75rem;">
          Reactivar recomendación
        </button>
      `;
      actionsEl.classList.add("hidden");
      document.getElementById("ai-edad-editor").classList.add("hidden");

      document.getElementById("btn-reactivar-ai-campanas").addEventListener("click", () => {
        state.aiCampanasDescartado = false;
        renderAiCampanas();
      });
      return;
    }

    actionsEl.classList.remove("hidden");
    const best = getRecommendedCampana();
    if (!best) {
      bodyEl.innerHTML = `<p class="ai-rec-text">No hay campañas con cupos disponibles en este momento.</p>`;
      return;
    }

    const { campana } = best;
    const edadText = state.campanasFilters.edad !== "" ? `${state.campanasFilters.edad} años` : "tu familiar";
    const distritoText =
      state.campanasFilters.distrito === "Todos"
        ? `sede ${campana.sede}`
        : state.campanasFilters.distrito === campana.sede
        ? `el distrito seleccionado (${campana.sede})`
        : `disponibilidad abierta en ${campana.sede}`;

    bodyEl.innerHTML = `
      <p class="ai-rec-title">${campana.titulo}</p>
      <p class="ai-rec-text">
        Coincide con <strong>${edadText}</strong> (${campana.edadTexto}) y <strong>${distritoText}</strong>.
        Cuenta con <strong>${campana.cupos} cupos disponibles</strong> para el ${campana.fechaTexto}.
      </p>
    `;
  }

  function openRequisitosModal(campana) {
    const edadNum = Number(state.campanasFilters.edad);
    const edadAplica =
      state.campanasFilters.edad === "" ||
      (!Number.isNaN(edadNum) && edadNum >= campana.edadMin && edadNum <= campana.edadMax);
    const yaApartado = state.campanasApartadas.includes(campana.id);

    openModal({
      title: `Requisitos — ${campana.titulo}`,
      bodyHTML: `
        <div class="summary-box" style="margin-top: 0;">
          <div class="summary-row"><span>Fecha y horario</span><strong>${campana.fechaTexto} · ${campana.horario}</strong></div>
          <div class="summary-row"><span>Sede</span><strong>${campana.direccion}</strong></div>
          <div class="summary-row"><span>Público objetivo</span><strong>${campana.edadTexto}</strong></div>
          <div class="summary-row"><span>Cupos disponibles</span><strong>${campana.cupos}</strong></div>
        </div>
        <div class="${edadAplica ? "success-banner" : "inline-alert"}" style="margin-top: 0;">
          ${
            edadAplica
              ? `Edad verificada: compatible con el rango (${campana.edadTexto}).`
              : `Atención: la edad ingresada (${edadNum} años) está fuera del rango de esta campaña (${campana.edadTexto}).`
          }
        </div>
        <h3 style="margin-top: 1rem; font-size: 1rem;">Requisitos para asistir:</h3>
        <ul class="req-list">
          ${campana.requisitos.map((req) => `<li>${req}</li>`).join("")}
        </ul>
      `,
      footerButtons: [
        { label: "Cerrar", className: "btn-ghost", onClick: closeModal },
        {
          label: "Compartir",
          className: "btn-outline",
          onClick: () => shareCampana(campana)
        },
        {
          label: yaApartado ? "Cupo ya separado" : "Separar cupo (demo)",
          className: "btn-primary",
          onClick: () => {
            if (yaApartado) {
              showToast("Ya separaste un cupo en esta campaña.", "error");
              return;
            }
            if (!edadAplica) {
              showToast("La edad ingresada no corresponde a esta campaña.", "error");
              return;
            }
            if (campana.cupos <= 0) {
              showToast("No quedan cupos disponibles en esta campaña.", "error");
              return;
            }
            campana.cupos -= 1;
            state.campanasApartadas.push(campana.id);
            const saved = safeGetStorage(STORAGE_KEYS.campanasCupos, {});
            saved[campana.id] = campana.cupos;
            safeSetStorage(STORAGE_KEYS.campanasCupos, saved);
            renderCampanas();
            closeModal();
            showToast(`Cupo separado en ${campana.titulo}. Quedan ${campana.cupos} cupos.`);
          }
        }
      ]
    });
  }

  function shareCampana(campana) {
    const texto = `Salud al Día — Campaña verificada: ${campana.titulo} | Fecha: ${campana.fechaTexto} (${campana.horario}) | Sede: ${campana.direccion} | Edad: ${campana.edadTexto} | Cupos: ${campana.cupos} (Datos de demostración).`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(texto)
        .then(() => showToast("Información de la campaña copiada para compartir."))
        .catch(() => openShareFallbackModal(campana, texto));
    } else {
      openShareFallbackModal(campana, texto);
    }
  }

  function openShareFallbackModal(campana, texto) {
    openModal({
      title: `Compartir — ${campana.titulo}`,
      bodyHTML: `
        <p class="muted-text">Copia el siguiente mensaje verificado para enviarlo a tu familia:</p>
        <textarea readonly style="width:100%;min-height:110px;padding:0.75rem;border:1.5px solid var(--color-border);border-radius:8px;margin-top:0.5rem;">${texto}</textarea>
      `,
      footerButtons: [{ label: "Listo", className: "btn-primary", onClick: closeModal }]
    });
  }

  // Eventos Segmento 2
  document.getElementById("campanas-filter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const edadInput = document.getElementById("filtro-edad");
    const edadError = document.getElementById("edad-error");
    const rawEdad = edadInput.value.trim();

    if (rawEdad !== "") {
      const parsed = Number(rawEdad);
      if (Number.isNaN(parsed) || parsed < 0 || parsed > 110) {
        edadError.textContent = "Ingresa una edad válida entre 0 y 110 años.";
        edadInput.focus();
        return;
      }
      state.campanasFilters.edad = parsed;
    } else {
      state.campanasFilters.edad = "";
    }

    edadError.textContent = "";
    state.campanasFilters.distrito = document.getElementById("filtro-distrito").value;
    state.campanasFilters.fecha = document.getElementById("filtro-fecha-campana").value;
    renderCampanas();
    showToast("Campañas actualizadas según tus filtros.");
  });

  document.getElementById("btn-limpiar-campanas").addEventListener("click", () => {
    document.getElementById("filtro-edad").value = "";
    document.getElementById("filtro-distrito").value = "Todos";
    document.getElementById("filtro-fecha-campana").value = "Todas";
    document.getElementById("edad-error").textContent = "";
    state.campanasFilters = { edad: "", distrito: "Todos", fecha: "Todas" };
    renderCampanas();
  });

  document.getElementById("btn-ver-campana-ai").addEventListener("click", () => {
    const best = getRecommendedCampana();
    if (best) openRequisitosModal(best.campana);
  });

  document.getElementById("btn-modificar-edad-ai").addEventListener("click", () => {
    const editor = document.getElementById("ai-edad-editor");
    editor.classList.toggle("hidden");
    const input = document.getElementById("ai-edad-input");
    input.value = state.campanasFilters.edad !== "" ? state.campanasFilters.edad : 8;
    input.focus();
  });

  document.getElementById("btn-guardar-ai-edad").addEventListener("click", () => {
    const val = Number(document.getElementById("ai-edad-input").value);
    if (Number.isNaN(val) || val < 0 || val > 110) {
      showToast("Ingresa una edad válida entre 0 y 110 años.", "error");
      return;
    }
    state.campanasFilters.edad = val;
    document.getElementById("filtro-edad").value = val;
    document.getElementById("ai-edad-editor").classList.add("hidden");
    renderCampanas();
    showToast(`Recomendación ajustada para ${val} años.`);
  });

  document.getElementById("btn-descartar-ai-campanas").addEventListener("click", () => {
    state.aiCampanasDescartado = true;
    renderAiCampanas();
    showToast("Sugerencia familiar descartada.");
  });

  /* -------------------------------------------------------
     7. SEGMENTO 3: ATENCIÓN GUIADA, ACCESIBILIDAD Y VOZ
     ------------------------------------------------------- */
  function applyAccessibility() {
    document.documentElement.style.setProperty("--font-scale", String(state.a11y.fontScale));
    document.body.classList.toggle("high-contrast", state.a11y.highContrast);

    const hcBtn = document.getElementById("btn-high-contrast");
    hcBtn.setAttribute("aria-pressed", String(state.a11y.highContrast));

    const pct = Math.round(state.a11y.fontScale * 100);
    const statusText = `Texto ${pct}%${state.a11y.highContrast ? " · Alto contraste activo" : ""}`;
    document.getElementById("a11y-status").textContent = statusText;
    safeSetStorage(STORAGE_KEYS.a11y, state.a11y);
  }

  document.getElementById("btn-font-inc").addEventListener("click", () => {
    if (state.a11y.fontScale < 1.3) {
      state.a11y.fontScale = Number((state.a11y.fontScale + 0.1).toFixed(2));
      applyAccessibility();
    } else {
      showToast("Tamaño máximo de texto alcanzado.");
    }
  });

  document.getElementById("btn-font-dec").addEventListener("click", () => {
    if (state.a11y.fontScale > 0.9) {
      state.a11y.fontScale = Number((state.a11y.fontScale - 0.1).toFixed(2));
      applyAccessibility();
    } else {
      showToast("Tamaño mínimo de texto alcanzado.");
    }
  });

  document.getElementById("btn-high-contrast").addEventListener("click", () => {
    state.a11y.highContrast = !state.a11y.highContrast;
    applyAccessibility();
    showToast(state.a11y.highContrast ? "Alto contraste activado." : "Alto contraste desactivado.");
  });

  function getCurrentStepInstruction() {
    if (state.wizardStep === 1) {
      return "Paso 1 de 3: ¿Qué servicio necesitas? Elige entre Consulta médica, Chequeo preventivo o Taller de bienestar, y luego pulsa Continuar.";
    }
    if (state.wizardStep === 2) {
      return "Paso 2 de 3: Selecciona tu centro médico, la fecha y el horario que prefieras, y luego pulsa Continuar.";
    }
    return "Paso 3 de 3: Revisa el resumen de tu cita. Si todo está correcto, pulsa Confirmar reserva. Si deseas cambiar algo, pulsa Anterior.";
  }

  function speakText(text) {
    const listenBtn = document.getElementById("btn-escuchar");
    if (!("speechSynthesis" in window)) {
      showToast("Tu navegador no admite lectura en voz alta. Mostrando instrucción en texto.");
      appendBotMessage(text);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-PE";
    utterance.rate = 0.95;

    utterance.onstart = () => {
      state.isSpeaking = true;
      listenBtn.setAttribute("aria-pressed", "true");
    };
    utterance.onend = () => {
      state.isSpeaking = false;
      listenBtn.setAttribute("aria-pressed", "false");
    };
    utterance.onerror = () => {
      state.isSpeaking = false;
      listenBtn.setAttribute("aria-pressed", "false");
    };

    window.speechSynthesis.speak(utterance);
  }

  document.getElementById("btn-escuchar").addEventListener("click", () => {
    if (state.isSpeaking && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      state.isSpeaking = false;
      document.getElementById("btn-escuchar").setAttribute("aria-pressed", "false");
      showToast("Lectura en voz alta detenida.");
    } else {
      speakText(getCurrentStepInstruction());
    }
  });

  // Wizard de 3 pasos
  function updateWizardUI() {
    const step = state.wizardStep;
    document.getElementById("wizard-error").classList.add("hidden");

    document.querySelectorAll(".step-item").forEach((item) => {
      const s = Number(item.dataset.step);
      item.classList.toggle("active", s === step);
      item.classList.toggle("completed", s < step);
      if (s === step) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });

    document.querySelectorAll(".wizard-step").forEach((panel) => {
      const isCurrent = Number(panel.dataset.stepPanel) === step;
      panel.classList.toggle("active", isCurrent);
      panel.hidden = !isCurrent;
    });

    const prevBtn = document.getElementById("btn-wizard-prev");
    const nextBtn = document.getElementById("btn-wizard-next");
    prevBtn.disabled = step === 1;
    nextBtn.textContent = step === 3 ? "Confirmar reserva" : "Continuar";

    if (step === 3) {
      renderWizardSummary();
    }
  }

  function renderWizardSummary() {
    const d = state.wizardData;
    document.getElementById("guiada-resumen").innerHTML = `
      <div class="summary-row"><span>Servicio elegido</span><strong>${d.servicio}</strong></div>
      <div class="summary-row"><span>Centro médico</span><strong>${d.sede}</strong></div>
      <div class="summary-row"><span>Fecha</span><strong>${formatDateEs(d.fecha)}</strong></div>
      <div class="summary-row"><span>Horario</span><strong>${d.horario}</strong></div>
      <div class="summary-row"><span>Costo referencial</span><strong>S/ ${d.costo}</strong></div>
    `;
  }

  document.querySelectorAll(".service-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".service-card").forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      state.wizardData.servicio = btn.dataset.service;
      state.wizardData.costo = Number(btn.dataset.cost);
      document.getElementById("wizard-error").classList.add("hidden");
    });
  });

  document.querySelectorAll(".slot-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".slot-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      state.wizardData.horario = btn.dataset.time;
      document.getElementById("wizard-error").classList.add("hidden");
    });
  });

  document.getElementById("btn-wizard-prev").addEventListener("click", () => {
    if (state.wizardStep > 1) {
      state.wizardStep -= 1;
      document.getElementById("guiada-confirm-banner").classList.add("hidden");
      updateWizardUI();
    }
  });

  document.getElementById("btn-wizard-cancel").addEventListener("click", () => {
    state.wizardStep = 1;
    state.wizardData = {
      servicio: "",
      costo: 30,
      sede: "Centro San José (San Miguel)",
      fecha: "2026-12-17",
      horario: "",
      nombre: ""
    };
    document.querySelectorAll(".service-card, .slot-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
    document.getElementById("guiada-nombre").value = "";
    document.getElementById("guiada-confirm-banner").classList.add("hidden");
    updateWizardUI();
    showToast("Proceso reiniciado. Puedes comenzar cuando desees.");
  });

  document.getElementById("btn-wizard-next").addEventListener("click", () => {
    const errEl = document.getElementById("wizard-error");

    if (state.wizardStep === 1) {
      if (!state.wizardData.servicio) {
        errEl.textContent = "Por favor, selecciona un servicio (Consulta médica, Chequeo preventivo o Taller de bienestar).";
        errEl.classList.remove("hidden");
        return;
      }
      state.wizardStep = 2;
      updateWizardUI();
      return;
    }

    if (state.wizardStep === 2) {
      const sedeVal = document.getElementById("guiada-sede").value;
      const fechaVal = document.getElementById("guiada-fecha").value;
      if (!fechaVal || !state.wizardData.horario) {
        errEl.textContent = "Por favor, elige una fecha y un horario disponible para continuar.";
        errEl.classList.remove("hidden");
        return;
      }
      state.wizardData.sede = sedeVal;
      state.wizardData.fecha = fechaVal;
      state.wizardStep = 3;
      updateWizardUI();
      return;
    }

    if (state.wizardStep === 3) {
      const d = state.wizardData;
      if (hasDuplicateReserva(d.fecha, d.horario)) {
        errEl.textContent = `Ya tienes una reserva el ${formatDateEs(d.fecha)} a las ${d.horario}. Pulsa Anterior para elegir otro horario.`;
        errEl.classList.remove("hidden");
        return;
      }

      const isSanJose = d.sede.includes("San José");
      state.reservas.unshift({
        id: `res-guiada-${Date.now()}`,
        centroId: isSanJose ? "san-jose" : "vida",
        centroNombre: isSanJose ? "Centro San José" : "Centro Vida",
        especialidad: d.servicio,
        sede: isSanJose ? "San Miguel" : "Chorrillos",
        fecha: d.fecha,
        horario: d.horario,
        costo: d.costo,
        origen: "Atención guiada"
      });

      safeSetStorage(STORAGE_KEYS.reservas, state.reservas);
      renderMisReservas();

      const banner = document.getElementById("guiada-confirm-banner");
      banner.innerHTML = `
        ¡Reserva confirmada! Te esperamos para tu <strong>${d.servicio}</strong> en <strong>${d.sede}</strong> el <strong>${formatDateEs(d.fecha)}</strong> a las <strong>${d.horario}</strong>. También puedes verla o modificarla en la sección Citas médicas.
      `;
      banner.classList.remove("hidden");
      showToast("Reserva guiada confirmada con éxito.");
      speakText(`Tu reserva de ${d.servicio} fue confirmada para el ${formatDateEs(d.fecha)} a las ${d.horario}.`);
    }
  });

  // Asistente virtual (IA simulada por voz y texto, sin diagnósticos médicos)
  const chatLog = document.getElementById("assistant-chat");

  function appendMessage(text, sender = "bot") {
    const div = document.createElement("div");
    div.className = `chat-msg ${sender}`;
    div.textContent = text;
    chatLog.appendChild(div);
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function appendBotMessage(text) {
    appendMessage(text, "bot");
  }

  function generateAssistantReply(query) {
    const q = query.toLowerCase();

    // Regla estricta: no realizar diagnósticos médicos
    if (
      q.includes("dolor") ||
      q.includes("fiebre") ||
      q.includes("síntoma") ||
      q.includes("sintoma") ||
      q.includes("diagnóstico") ||
      q.includes("diagnostico") ||
      q.includes("receta") ||
      q.includes("pastilla") ||
      q.includes("enfermedad")
    ) {
      return "No puedo realizar diagnósticos ni indicar medicamentos. Te recomiendo seleccionar 'Consulta médica' en el Paso 1 para que un profesional te evalúe. Si sientes una emergencia, acude de inmediato a urgencias.";
    }

    if (q.includes("chequeo") || q.includes("preventivo") || q.includes("presión") || q.includes("presion") || q.includes("glucosa")) {
      return "El 'Chequeo preventivo' incluye control de presión, glucosa y evaluación general (S/ 45). Puedes seleccionarlo directamente en el Paso 1 y pulsar Continuar.";
    }

    if (q.includes("taller") || q.includes("bienestar") || q.includes("gratis") || q.includes("gratuito")) {
      return "El 'Taller de bienestar' es gratuito (S/ 0) y ofrece actividades de movimiento, memoria y alimentación saludable. Selecciónalo en el Paso 1 para reservar tu cupo.";
    }

    if (q.includes("consulta") || q.includes("médico") || q.includes("medico") || q.includes("precio") || q.includes("costo")) {
      return "La 'Consulta médica' tiene un costo referencial desde S/ 30 en Centro San José (San Miguel) y S/ 40 en Centro Vida (Chorrillos).";
    }

    if (q.includes("horario") || q.includes("hora") || q.includes("sede") || q.includes("dónde") || q.includes("donde")) {
      return "Atendemos en Centro San José (San Miguel) y Centro Vida (Chorrillos), en horarios de mañana (09:00, 10:30) y tarde (15:00, 16:30).";
    }

    if (q.includes("ayuda") || q.includes("cómo") || q.includes("como") || q.includes("paso")) {
      return getCurrentStepInstruction();
    }

    return "Puedo orientarte sobre Consulta médica, Chequeo preventivo, Taller de bienestar, sedes y horarios. También puedes pulsar 'Repetir instrucción' para escuchar el paso actual.";
  }

  document.getElementById("assistant-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("assistant-input");
    const text = input.value.trim();
    if (!text) return;

    appendMessage(text, "user");
    input.value = "";

    setTimeout(() => {
      const reply = generateAssistantReply(text);
      appendBotMessage(reply);
    }, 250);
  });

  document.getElementById("btn-hablar").addEventListener("click", () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = document.getElementById("btn-hablar");

    if (!SpeechRec) {
      appendBotMessage(
        "El reconocimiento de voz no está disponible en este navegador. Puedes escribir tu consulta en el cuadro de texto de abajo."
      );
      document.getElementById("assistant-input").focus();
      showToast("Usa el campo de texto para enviar tu consulta.");
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = "es-PE";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    btn.setAttribute("aria-pressed", "true");
    btn.querySelector("span").textContent = "Escuchando...";

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      appendMessage(transcript, "user");
      const reply = generateAssistantReply(transcript);
      appendBotMessage(reply);
      speakText(reply);
    };

    recognition.onerror = () => {
      showToast("No se pudo escuchar el micrófono. Escribe tu consulta en el campo de texto.", "error");
    };

    recognition.onend = () => {
      btn.setAttribute("aria-pressed", "false");
      btn.querySelector("span").textContent = "Hablar";
    };

    recognition.start();
  });

  document.getElementById("btn-repetir-instruccion").addEventListener("click", () => {
    const msg = getCurrentStepInstruction();
    appendBotMessage(msg);
    speakText(msg);
  });

  document.getElementById("btn-continuar-manual").addEventListener("click", () => {
    const activePanel = document.querySelector(".wizard-step.active");
    if (activePanel) {
      activePanel.scrollIntoView({ behavior: "smooth", block: "center" });
      const firstFocusable = activePanel.querySelector("button, input, select");
      if (firstFocusable) firstFocusable.focus();
    }
    showToast("Modo manual activo. Avanza directamente en los pasos.");
  });

  /* -------------------------------------------------------
     8. INICIALIZACIÓN GENERAL
     ------------------------------------------------------- */
  applyAccessibility();
  renderCentros();
  renderMisReservas();
  renderCampanas();
  updateWizardUI();
})();