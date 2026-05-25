# 🧩 Hello SERA — Plugin de Demostración Oficial

> Plugin de arranque oficial para desarrolladores de extensiones de **SERA**.

[![Versión](https://img.shields.io/badge/versión-1.0.0-blue?style=for-the-badge)](manifest.json)
[![SERA](https://img.shields.io/badge/SERA-v4.0%2B-purple?style=for-the-badge)](https://github.com/carlosprost/SERA)
[![Verificado](https://img.shields.io/badge/verificado-WolfTeI-green?style=for-the-badge)](#)

---

## 📸 ¿Qué hace este plugin?

Al instalarlo desde el Marketplace de SERA, este plugin:

1. **Botón en el Ribbon** (`Extensiones → Hello SERA`): Al hacerle click, muestra una notificación con la cantidad de tablas que tiene el operador en su base de datos.
2. **Widget en el Dashboard**: Tarjeta interactiva que muestra:
   - Emoji animado de saludo 👋
   - Contador de tablas y registros totales en tiempo real
   - Reloj digital actualizado cada segundo
   - Botón de prueba para enviar notificaciones

---

## 🚀 Instalación

### Desde el Marketplace de SERA
1. En SERA, ir a **Ajustes → Plugins → Marketplace**
2. Buscar "Hello SERA"
3. Hacer click en **Instalar**

### Manual (para desarrollo)
1. Cloná este repositorio
2. Copiá los archivos de `dist/` a `%APPDATA%\WolfTeI.SERADesktop\plugins\sera-hello-world\`
3. Usá el comando Tauri `instalar_plugin_local` para registrarlo

---

## 🛠️ Guía para Desarrolladores: Crear tu propio Plugin

### Estructura de archivos recomendada

```
mi-plugin/
├── dist/
│   ├── index.js      ← Bundle principal (requerido)
│   └── style.css     ← Hoja de estilos (opcional)
├── src/
│   └── index.js      ← Código fuente sin minificar
├── manifest.json     ← Metadatos del plugin
└── README.md
```

### Template mínimo de `dist/index.js`

```javascript
(function () {
  'use strict';

  // Guard de seguridad
  if (typeof window.SeraAPI === 'undefined') {
    console.error('[MiPlugin] SeraAPI no disponible.');
    return;
  }

  const api = window.SeraAPI;

  // Registrar un botón en el Ribbon
  api.ui.registerRibbonButton({
    id: 'mi-plugin-boton-unico',   // ← DEBE ser único en toda la app
    label: 'Mi Plugin',
    icon: 'star',
    tooltip: 'Descripción de mi plugin',
    action: () => {
      api.env.showNotification('¡Mi plugin funciona!', 'success');
    }
  });

  // Registrar un widget en el Dashboard
  api.ui.registerDashboardWidget({
    id: 'mi-plugin-widget-unico',   // ← DEBE ser único en toda la app
    title: 'Mi Widget',
    colSpan: 1,                     // 1, 2 o 3 columnas
    render: (element) => {
      element.innerHTML = '<p style="padding:16px">¡Hola desde mi plugin!</p>';
    }
  });

  console.log('[MiPlugin] Inicializado ✅');
})();
```

### API completa disponible

```javascript
const api = window.SeraAPI;

// ─── UI ───
api.ui.registerRibbonButton(config);    // Botón en el Ribbon superior
api.ui.registerDashboardWidget(config); // Widget en el Dashboard de inicio
api.ui.registerSidebarTab(config);      // Pestaña en el sidebar

// ─── DATOS ───
const tablas   = await api.data.getTablas();
const campos   = await api.data.getCampos('nombre_tabla');
const registros = await api.data.getContenido('nombre_tabla');

// Interceptar inserciones antes de que lleguen a SQLite
api.data.onBeforeInsert('nombre_tabla', async (record) => {
  record.campo_extra = 'valor automático';
  return record; // Devolver el record modificado
});

// ─── ENV ───
api.env.showNotification('Mensaje', 'info');     // Tipos: info|success|warning|error
```

### Publicar en el Marketplace

1. **Creá una release con tag en GitHub** (ej. `v1.0.0`)
2. **Tu URL de CDN gratuita es:**
   ```
   https://cdn.jsdelivr.net/gh/TU_USUARIO/TU_REPO@1.0.0/dist/index.js
   ```
3. **Abrí un PR** en [sera-plugins-marketplace](https://github.com/carlosprost/sera-plugins-marketplace) agregando tu plugin al `plugins.json`

---

## 🔒 Reglas de Seguridad (OWASP A01)

Los plugins de SERA corren en un **Sandbox estricto**. Está **prohibido**:

- ❌ Acceder a `window.__TAURI__` directamente
- ❌ Usar `invoke()` de Tauri
- ❌ Hacer `fetch()` a IPs locales de la red del operador
- ❌ Acceder a `localStorage` o `sessionStorage`
- ❌ Modificar el DOM fuera de los elementos asignados por SERA

---

## 📜 Licencia

MIT © WolfTeI — Libre uso, modificación y distribución.
