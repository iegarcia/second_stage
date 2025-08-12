# Second Stage 🏆

## Descripción General

Este proyecto es una plataforma web para la gestión y evaluación de inscripciones al Premio BritCham Argentina al Liderazgo Sostenible. Permite a administradores, jueces y auditores gestionar usuarios, evaluar iniciativas y reportes, visualizar rankings y exportar resultados. Está desarrollado en React y utiliza Firebase para autenticación y almacenamiento de datos.

---

## Estructura Principal

```
src/
  App.jsx
  App.css
  index.css
  main.jsx
  assets/
    img/
    js/
  components/
  context/
  errors/
  firebase/
  pages/
  services/
```

---

## ¿Cómo funciona el proyecto?

### 1. Inicio y Autenticación

- El usuario accede a la plataforma y se autentica mediante correo y contraseña.
- El contexto de autenticación (`AuthContext`) gestiona el estado del usuario y sus permisos (admin, juez, auditor).

### 2. Navegación y Roles

- Según el rol, el usuario accede a diferentes secciones:
  - **Administrador:** Panel de control, gestión de jueces/auditores, rankings, exportaciones.
  - **Juez/Auditor:** Acceso a formularios de evaluación y reportes asignados.

### 3. Evaluación y Formularios

- Los jueces completan formularios de evaluación para distintas categorías:
  - Primera instancia (iniciativas)
  - Reporte de Sostenibilidad
  - Reporte Integrado
  - Innovación en Reporte de Sostenibilidad
- Cada formulario tiene criterios específicos y validaciones automáticas.
- Los datos se guardan en Firebase y se calculan puntajes automáticamente.

### 4. Visualización y Exportación

- Los administradores pueden ver rankings por categoría y exportar resultados en PDF o Excel.
- Los jueces pueden consultar el estado de sus evaluaciones y ver detalles de inscripciones.

### 5. Gestión de Usuarios

- El administrador puede registrar nuevos jueces/auditores y notificarles por email.
- Los usuarios pueden cambiar su contraseña y editar sus datos.

---

## Comunicación entre archivos

- **Componentes reutilizables:** En `components/` se encuentran alertas, modales, gráficos y botones usados en toda la app.
- **Contextos:** `context/AuthContext.jsx` y `context/DataContext.jsx` proveen datos y funciones globales.
- **Servicios:** En `services/` están las funciones para interactuar con Firebase, exportar datos y enviar emails.
- **Funciones utilitarias:** En `assets/js/functions.js` se centralizan helpers, validaciones y constantes.
- **Rutas:** Definidas en `App.jsx` usando React Router, con rutas protegidas según el rol.

---

## Principales archivos y carpetas

- **App.jsx:** Componente raíz, define rutas y contextos globales.
- **main.jsx:** Punto de entrada de React.
- **components/:** Componentes visuales y de lógica reutilizable.
- **context/:** Contextos de autenticación y datos globales.
- **pages/:** Páginas principales (formularios, panel admin, reportes, rankings).
- **services/:** Lógica de acceso a datos, exportación y notificaciones.
- **firebase/:** Configuración de Firebase.
- **errors/:** Mensajes de error centralizados.
- **assets/js/functions.js:** Helpers y constantes globales.

---

## Resumen del flujo

1. El usuario inicia sesión.
2. Accede a las secciones permitidas según su rol.
3. Completa evaluaciones o gestiona usuarios.
4. Los datos se almacenan en Firebase.
5. Los administradores pueden visualizar y exportar resultados.

---

## Tecnologías principales

- **React** (Vite)
- **React Bootstrap**
- **Firebase** (Auth, Firestore)
- **xlsx** y **jspdf** para exportación de datos

---

## Instalación y ejecución

1. Instalar dependencias:
   ```
   npm install
   ```
2. Iniciar el proyecto:
   ```
   npm start
   ```
3. Acceder a la app en el navegador en `http://localhost:5173` (o el puerto configurado).

---

## Notas

- El proyecto está pensado para la gestión segura y transparente de evaluaciones y reportes.
- El acceso a cada sección está protegido según el rol del usuario.
- La exportación de datos permite generar reportes para auditoría y comunicación de resultados.
- La lógica encargada del envió de correo a la que se comunica la app se encuentra dentro del archivo functions del tema Hello Elementor que se encuentra usando el sitio web

---
