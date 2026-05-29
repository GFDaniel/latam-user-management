# LATAM Airlines / Option — User Management System ✈️
### SPA de Administración de Usuarios con Angular (v21+), Signals y Tailwind CSS v4

Bienvenido al sistema de administración y control de usuarios diseñado para el desafío de desarrollo técnico de **LATAM Airlines** y **Option**. Este sistema es una Single Page Application (SPA) altamente optimizada, moderna y accesible (cumpliendo con la norma WCAG 2.1 AA) que interactúa con la API de simulación de **DummyJSON**.

---

## 🎨 Características Destacadas

*   **Arquitectura Standalone Limpia:** Construida 100% sobre componentes autónomos sin `NgModule` obsoletos.
*   **Gestión de Estado Reactiva con Angular Signals:** Un almacén de datos centralizado y granular (`UserStore`) libre de la complejidad y el boilerplate de NgRx.
*   **Persistencia Híbrida local (Mutation Overlay):** Dado que DummyJSON no persiste las operaciones de escritura (POST, PUT, DELETE), implementamos una capa en memoria en el frontend. El almacén combina mapas locales (`createdUsers`, `editedUsers`, `deletedUserIds`) con las consultas asíncronas del servidor en tiempo real. ¡Los usuarios creados y editados localmente se conservan durante la navegación, filtros y búsquedas!
*   **Búsqueda Debounced Eficiente:** Búsqueda en el listado principal con un retardo de `300ms` y filtrado local complementario de creaciones locales en caliente.
*   **Diseño Premium Estilo Dashboard (Tailwind CSS v4):** Tematización completa con soporte nativo para **Modo Oscuro / Claro** persistido en `localStorage`, transiciones fluidas de color, skeleton loaders y layouts responsivos de alta fidelidad.
*   **Accesibilidad WCAG 2.1 AA:** Soporte completo de navegación por teclado (incluyendo descarte de modales y paneles con `Esc`), contrastes de color validados y etiquetado semántico ARIA.
*   **Formularios Reactivos Reutilizables:** Validación interactiva de campos con mensajes contextuales bajo estado `touched`, validador de username sin espacios personalizado y guardias de seguridad `canDeactivate` contra pérdida accidental de datos.
*   **Pruebas Unitarias Robustas:** Suite de pruebas con Vitest enfocada en la robustez del Mutation Overlay, interceptores de red y flujos de datos asíncronos.

---

## 📁 Arquitectura de Carpetas

La estructura de la aplicación sigue una separación de responsabilidades limpia y modular por capas:

```text
src/app/
  ├── core/                     # Núcleo global de la aplicación (inmutable)
  │    ├── guards/              # can-deactivate.guard.ts (evita pérdida de datos)
  │    ├── interceptors/        # Interceptores funcionales (base-url, error handling)
  │    ├── models/              # Interfaces de datos y DTOs estrictos
  │    └── services/            # LoggerService (silenciable), NotificationService (toasts reactivos)
  │
  ├── features/users/           # Módulo de la funcionalidad de usuarios (Lazy-Loaded)
  │    ├── components/          # Componentes de presentación (tabla, confirm-dialog, user-detail)
  │    ├── data/                # Servicios HTTP de integración (user.service.ts, user.adapter.ts)
  │    ├── pages/               # Páginas contenedoras (smart) (user-list, user-form)
  │    ├── state/               # UserStore (gestión de estado de Signals y Mutation Overlay)
  │    └── users.routes.ts      # Definición de rutas del feature
  │
  ├── shared/                   # UI Compartida reutilizable
  │    └── ui/                  # ToastComponent reactivo global
  │
  ├── environments/             # Configuraciones por entorno (generado explícitamente)
  └── styles.css                # Estilos globales y personalización de Tailwind CSS v4
```

---

## ⚡ Gotchas de DummyJSON y Soluciones Implementadas

1.  **Idempotencia de ID en Creaciones:** El endpoint `/users/add` devuelve siempre `id: 209`. Si creas múltiples usuarios locales, colisionarán. **Solución:** Generamos números de ID negativos autoincrementales (`-1`, `-2`, etc.) en el frontend para registrar usuarios locales de manera única y marcar visualmente su estatus en la UI.
2.  **Rutas de DummyJSON:**
    *   **Obtener listado paginado:** `GET /users?limit=X&skip=Y`
    *   **Búsqueda de usuarios:** `GET /users/search?q=Query`
    *   **Filtrado de usuarios:** `GET /users/filter?key=Key&value=Value`
    *   **Creación de perfil:** `POST /users/add`
    *   **Edición de perfil:** `PUT /users/{id}` (devuelve `id` como `string` en vez de `number`). **Solución:** `UserAdapter` coerciona estrictamente el campo ID a número en la frontera de entrada del servicio HTTP.
    *   **Eliminación de perfil:** `DELETE /users/{id}`
3.  **Incompatibilidad de Roles:** El API utiliza `{admin, moderator, user}`. El challenge solicita `{admin, user, guest}`. **Solución:** En la capa de `UserAdapter`, interceptamos y traducimos `moderator ➡️ guest` de forma automática al recibir datos de red, y de vuelta al enviar payloads.

---

## 🛠️ Instalación y Configuración

Siga los siguientes pasos para clonar e iniciar la aplicación localmente:

### 1. Clonar el repositorio e instalar dependencias
```bash
git clone https://github.com/<su-usuario>/latam-user-management.git
cd latam-user-management
npm install
```

### 2. Configurar la Base URL del API
La dirección base del API está configurada de manera explícita en los archivos de entorno localizados en `src/environments/`:
*   `src/environments/environment.ts` (Producción)
*   `src/environments/environment.development.ts` (Desarrollo)

Ambos apuntan a `https://dummyjson.com` de manera predeterminada. Si desea modificarla:
```typescript
export const environment = {
  production: true,
  apiUrl: 'https://otra-api-de-ejemplo.com'
};
```

---

## 🚀 Comandos de Ejecución

### Servidor de Desarrollo
Para correr la aplicación localmente en modo desarrollo:
```bash
npm start
# O usando la CLI de Angular directamente:
ng serve
```
Abra [http://localhost:4200](http://localhost:4200) en su navegador para interactuar con la aplicación.

### Ejecución de Pruebas Unitarias
Para correr la suite de pruebas unitarias implementadas en **Vitest** con reporte de cobertura instantáneo:
```bash
npx ng test --watch=false
```
*Todas las pruebas deben finalizar en estado verde exitoso.*

### Compilación para Producción (Build)
Para compilar la aplicación aplicando optimizaciones de Ahead-of-Time (AOT) y tree-shaking:
```bash
npm run build
# O usando:
ng build
```
Los archivos de distribución optimizados se generarán en la carpeta `dist/latam-user-management/browser/`.

---

## 🧪 Pruebas Unitarias e Interceptores

La aplicación cuenta con una amplia cobertura en su lógica más compleja y propensa a fallas:
*   **`UserStore (Mutation Overlay Tests)`**: Valida la creación, actualización y eliminación híbrida local de registros. Asegura que los IDs negativos locales se prependen en la página 1, que los mapas locales sobrepongan los datos asíncronos y que las eliminaciones no generen API spamming innecesario.
*   **`UserService`**: Verifica la conversión e inyección de payloads utilizando un adaptador de dominio (`UserAdapter`) y el correcto procesamiento de búsquedas.
*   **`errorInterceptor`**: Comprueba la intercepción centralizada de fallas de red y HTTP (códigos 400, 401, 500, etc.) delegando alertas al `NotificationService` reactivo sin acoplar la interfaz del Toast a las llamadas HTTP.

---

## 🛡️ Guía de Defensa en la Entrevista

*   **¿Por qué Signals y no NgRx?**
    El alcance del challenge maneja un único agregado (`User`). NgRx agregaría un nivel de sobre-ingeniería innecesaria (acciones, selectores, efectos, reductores) que inflaría el tamaño del bundle sin aportar valor de negocio real. Signals nos provee reactividad nativa síncrona, granular y óptima para stores en memoria.
*   **¿Por qué un `UserAdapter` separado?**
    El adaptador aísla la UI de los cambios de contratos de DummyJSON. DummyJSON devuelve datos sensibles (contraseñas, datos bancarios) y campos con nombres en camelCase (`firstName`). `UserAdapter` filtra lo innecesario, mapea a snake_case y normaliza roles de manera centralizada.
*   **¿Cómo funciona la Paginación Híbrida con mutaciones locales?**
    Los usuarios creados en el frontend se inyectan en la primera página para dar respuesta visual inmediata. El total se calcula dinámicamente: `serverTotal + createdUsers.size - deletedUserIds.size`. Para las eliminaciones locales en páginas posteriores, simplemente filtramos los elementos correspondientes. Si un usuario elimina filas en la página actual, la tabla mostrará temporalmente menos registros (ej. 8 de 10) en lugar de jalar registros de la siguiente página, lo cual evita problemas de desbordamiento en caliente de la paginación del servidor.
