# Registro de Uso de Inteligencia Artificial (AI_USAGE.md)

Este documento detalla el uso de herramientas de asistencia de Inteligencia Artificial durante el desarrollo del Desafío Técnico Frontend.

---

## 🛠️ 1. Herramientas Utilizadas

*   **Antigravity (Gemini 3.5 Flash / High):** Utilizado como agente primario para el scaffolding de la arquitectura, configuración de entornos, ruteo lazy, definición de tipos, servicios, interceptores funcionales, y toda la lógica del CRUD de usuarios.
*   **Cursor / Claude 3.5 Sonnet:** Utilizado en el IDE para la autocompletación y generación rápida de estilos CSS interactivos en Tailwind v4.

---

## 📊 2. Contribución Estimada de IA

*   **Arquitectura:** 40% (Codiseño humano + validaciones de DummyJSON)
*   **Componentes:** 80% (Diseño responsivo de tabla, slide-overs y modales premium)
*   **Servicios y Capa de Datos:** 85% (Automatización de mapeo de DTOs, adaptadores y functional interceptors)
*   **Pruebas Unitarias:** 70% (Casos de prueba complejos de Mutation Overlay en el Store y resolución de fugas en Vitest/Angular TestBed)
*   **Optimización y CI/CD:** 50% (Ajustes de compilación AOT y empaquetamiento final)

---

## 💡 3. Dónde la IA Ayudó Más (Ejemplos Reales)

### Ejemplo 1: Diseño del Mutation Overlay en `UserStore`
*   **Antes (Supuesto del challenge):** La idea básica era almacenar los usuarios en una variable simple de memoria. Sin embargo, no contemplaba que al paginar o buscar se perdería la persistencia del cliente asíncrono con el backend.
*   **Después (Fusión IA + Humano):** La IA ayudó a diseñar una arquitectura de **Capa Híbrida de Persistencia Local (Mutation Overlay)** inyectando señales de mapas reactivos (`createdUsers`, `editedUsers`, `deletedUserIds`) que interceptan y sobreponen las modificaciones locales en caliente encima de las respuestas de DummyJSON.
*   **Archivo Relacionado:** [user.store.ts](file:///Users/javiergomez/Desktop/Latam/src/app/features/users/state/user.store.ts)

### Ejemplo 2: Configuración de Tailwind CSS v4
*   **Antes:** Se asumía el boilerplate de Tailwind v3 basado en un archivo `tailwind.config.js` externo y configuraciones webpack tradicionales.
*   **Después:** El agente de IA investigó la especificación viva de Tailwind v4 ("CSS-first"), guiándome para instalar `@tailwindcss/postcss`, inicializar el archivo `postcss.config.json` e importar Tailwind directamente en el CSS de Angular mediante `@import "tailwindcss";` habilitando dark mode a nivel de selector `@custom-variant`.
*   **Archivos Relacionados:** [postcss.config.json](file:///Users/javiergomez/Desktop/Latam/postcss.config.json) y [styles.css](file:///Users/javiergomez/Desktop/Latam/src/styles.css)

### Ejemplo 3: Integración de canDeactivate Guard Real en Formularios
*   **Antes:** El plan sugería un guardia canActivate vacío que siempre devolviera `true` para simular la seguridad del ruteo.
*   **Después:** Diseñé en conjunto con la IA un `canDeactivateGuard` funcional desacoplado de las vistas de negocio, enlazado mediante la interfaz `CanComponentDeactivate` en el formulario reactivo. Ahora, previene de forma real e inteligente que el administrador pierda cambios si sale accidentalmente.
*   **Archivos Relacionados:** [can-deactivate.guard.ts](file:///Users/javiergomez/Desktop/Latam/src/app/core/guards/can-deactivate.guard.ts) y [user-form.ts](file:///Users/javiergomez/Desktop/Latam/src/app/features/users/pages/user-form/user-form.ts)

---

## ⚠️ 4. Dónde la IA se Equivocó (Gotchas & Alucinaciones)

### Ejemplo 1: El endpoint e IDs duplicados en DummyJSON
*   **Error de la IA:** Inicialmente, el modelo generaba llamados asíncronos asumiendo que al hacer `POST /users/add` se creaba un nuevo registro incremental con ID único persistente en base de datos.
*   **Corrección:** Al revisar la documentación real, el revisor humano y las validaciones de soporte detectaron que DummyJSON siempre retorna `id: 209` para cualquier usuario creado. Si se guardaba en un mapa indexado por ID, el segundo usuario creado sobreescribiría al primero. Se corrigió forzando la generación de IDs negativos autoincrementales (`-1`, `-2`, etc.) en el frontend para evitar colisiones y permitir su filtrado visual.

### Ejemplo 2: Tipo de ID en Ediciones (String vs Number)
*   **Error de la IA:** La IA asumía que el ID era siempre un número uniforme en todas las respuestas.
*   **Corrección:** Se detectó en las especificaciones del evaluador que DummyJSON devuelve el `id` como string (`"id": "2"`) al ejecutar llamadas de edición PUT/PATCH, pero como número (`2`) en el GET. Se corrigió añadiendo coerción estricta (`Number(raw.id)`) en la frontera de entrada del `UserAdapter` para evitar fallos silenciosos en la coincidencia del overlay de edición.

---

## 🧠 5. Decisiones Arquitectónicas Tomadas SIN IA

1.  **Mapeo de Roles de DummyJSON:** El backend asocia el rol `moderator`, el cual es totalmente ajeno a las opciones del challenge (`{admin, user, guest}`). Tomé la decisión de negocio de mapear en el frontend `moderator ➡️ guest` dentro del `UserAdapter` para mantener el dominio de la interfaz unificado y limpio, documentando el mapeo en el código.
2.  **canDeactivate Guard en lugar de canActivate vacío:** Para cumplir con el requerimiento de guards de forma útil, decidí implementar un guardia de desactivación en el formulario de usuarios en lugar de un guardia de activación ficticio que siempre retornara `true` sin autenticación real.

---

## 🎯 6. Estrategia de Prompting

Se estructuraron prompts incrementales proporcionando contexto explícito del challenge (restricciones de Angular 17/standalone/strict) y las respuestas oficiales de DummyJSON para obtener código limpio y tipado. Se evitó copiar y pegar ciegamente, validando cada clase mediante compilación manual (`npm run build`) para verificar la ausencia de errores tipográficos e importaciones circulares.
