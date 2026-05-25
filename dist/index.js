/**
 * sera-hello-world — Plugin de Demostración Oficial de SERA
 * Versión: 1.0.0 | Autor: WolfTeI
 *
 * Este plugin muestra cómo usar la API pública window.SeraAPI para:
 *   1. Registrar un botón en el Ribbon de la app.
 *   2. Registrar un widget interactivo en el Dashboard de inicio.
 *   3. Consultar datos de las tablas del operador.
 *   4. Enviar notificaciones desde el plugin.
 *
 * IMPORTANTE: No usar window.__TAURI__ ni invoke() directamente.
 * Todo debe pasar por window.SeraAPI (sandbox controlado).
 */

(function () {
  'use strict';

  // ─────────────────────────────────────────────
  // GUARD: verificar que SeraAPI esté disponible
  // ─────────────────────────────────────────────
  if (typeof window.SeraAPI === 'undefined') {
    console.error('[Hello SERA] window.SeraAPI no está disponible. ¿Estás ejecutando este plugin fuera de SERA?');
    return;
  }

  const api = window.SeraAPI;
  const PLUGIN_ID = 'sera-hello-world';

  // ─────────────────────────────────────────────
  // 1. BOTÓN EN EL RIBBON
  //    Solo visible cuando está activo el plugin.
  // ─────────────────────────────────────────────
  api.ui.registerRibbonButton({
    id: `${PLUGIN_ID}-ribbon-btn`,
    label: 'Hello SERA',
    icon: 'waving_hand',
    tooltip: 'Plugin de Demostración — ¡Hacer click para saludar!',
    action: async () => {
      // Obtener la cantidad de tablas para personalizar el saludo
      try {
        const tablas = await api.data.getTablas();
        const cantidad = Array.isArray(tablas) ? tablas.length : 0;
        api.env.showNotification(
          `👋 ¡Hola desde Hello SERA! Tenés ${cantidad} tabla${cantidad !== 1 ? 's' : ''} registrada${cantidad !== 1 ? 's' : ''}.`,
          'success'
        );
      } catch (e) {
        api.env.showNotification('👋 ¡Hola desde Hello SERA! (no se pudieron cargar las tablas)', 'info');
      }
    }
  });

  // ─────────────────────────────────────────────
  // 2. WIDGET EN EL DASHBOARD
  //    Tarjeta interactiva con stats en tiempo real.
  // ─────────────────────────────────────────────
  api.ui.registerDashboardWidget({
    id: `${PLUGIN_ID}-widget`,
    title: 'Hello SERA 👋',
    colSpan: 1,
    render: async (element) => {
      // Estado del widget
      let tablaCount = '...';
      let registroCount = '...';
      let horaActual = '';

      // Función para actualizar la hora en tiempo real
      const actualizarHora = () => {
        const ahora = new Date();
        horaActual = ahora.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const reloj = element.querySelector('.hw-reloj');
        if (reloj) reloj.textContent = horaActual;
      };

      // Render inicial del esqueleto
      element.innerHTML = `
        <div class="hello-widget">
          <div class="hw-greeting">
            <span class="hw-wave">👋</span>
            <div class="hw-texto">
              <p class="hw-titulo">Plugin activo</p>
              <p class="hw-sub">Hello SERA v1.0.0</p>
            </div>
          </div>
          <div class="hw-stats">
            <div class="hw-stat">
              <span class="hw-stat-val" id="hw-tablas">${tablaCount}</span>
              <span class="hw-stat-label">Tablas</span>
            </div>
            <div class="hw-divider"></div>
            <div class="hw-stat">
              <span class="hw-stat-val" id="hw-registros">${registroCount}</span>
              <span class="hw-stat-label">Registros</span>
            </div>
          </div>
          <div class="hw-footer">
            <span class="hw-reloj">${new Date().toLocaleTimeString('es-AR')}</span>
            <button class="hw-btn" id="hw-saludar">Saludar 🎉</button>
          </div>
        </div>
      `;

      // Botón de saludo interactivo
      const btnSaludar = element.querySelector('#hw-saludar');
      if (btnSaludar) {
        btnSaludar.addEventListener('click', () => {
          api.env.showNotification('🎉 ¡Todo funciona perfecto! Los plugins de SERA están activos.', 'success');
          btnSaludar.textContent = '¡Saludado! ✅';
          setTimeout(() => { btnSaludar.textContent = 'Saludar 🎉'; }, 2000);
        });
      }

      // Cargar estadísticas reales de forma asíncrona
      try {
        const tablas = await api.data.getTablas();
        const listaTablas = Array.isArray(tablas) ? tablas : [];
        tablaCount = listaTablas.length.toString();
        const elTablas = element.querySelector('#hw-tablas');
        if (elTablas) elTablas.textContent = tablaCount;

        // Sumar registros de todas las tablas (hasta 5 para no sobrecargar)
        let totalRegistros = 0;
        const tablasAContar = listaTablas.slice(0, 5);
        for (const t of tablasAContar) {
          try {
            const registros = await api.data.getContenido(t.nombre_tabla || t);
            totalRegistros += Array.isArray(registros) ? registros.length : 0;
          } catch (_) { /* tabla sin acceso */ }
        }
        registroCount = listaTablas.length > 5
          ? `${totalRegistros}+`
          : totalRegistros.toString();

        const elRegistros = element.querySelector('#hw-registros');
        if (elRegistros) elRegistros.textContent = registroCount;
      } catch (e) {
        console.warn('[Hello SERA] No se pudieron cargar las estadísticas:', e);
      }

      // Actualizar reloj cada segundo
      const intervalId = setInterval(actualizarHora, 1000);

      // Limpiar el intervalo si el elemento se quita del DOM
      const observer = new MutationObserver(() => {
        if (!document.contains(element)) {
          clearInterval(intervalId);
          observer.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  });

  // Notificación de carga exitosa (solo una vez)
  api.env.showNotification('🧩 Plugin "Hello SERA" cargado correctamente', 'info');
  console.log('[Hello SERA] Plugin inicializado correctamente ✅');

})();
