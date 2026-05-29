# Sesión de Prompting 3: Pruebas Unitarias Robustas y Resiliencia en Testbeds
**Fecha:** 2026-05-29

## 🎯 Objetivo de la Sesión
Implementar una suite de pruebas unitarias robusta enfocada en la lógica de negocio más crítica y compleja de la aplicación: el `UserStore` con su capa **Mutation Overlay**, el servicio `UserService` de integraciones asíncronas y el interceptor global de errores `errorInterceptor`. Solucionar gotchas de testing en entornos combinados de Vitest y Angular 21 (como la persistencia de Testbeds e interceptores omitidos).

---

## 💬 Prompts Enviados

### Prompt 1 (Estrategia de testing del Mutation Overlay)
> "Escribe pruebas unitarias robustas para `UserStore` en `user.store.spec.ts` usando Vitest. Quiero que testeemos a fondo el Mutation Overlay local. Necesitamos verificar que:
> 1. Al agregar un usuario local, se le asigne un ID negativo autoincremental determinista y se muestre en la lista fusionada en la Página 1.
> 2. Al actualizar un usuario local, los cambios se apliquen localmente y se actualice `updated_at`.
> 3. Al eliminar un usuario local, este desaparezca inmediatamente sin llamar al endpoint HTTP DELETE.
> 4. Al recibir listas del servidor, el store sobreponga las eliminaciones y ediciones locales en caliente de forma reactiva."

### Prompt 2 (Resolución de fugas en Vitest y dependencias HTTP)
> "Mis pruebas unitarias en `UserStore` fallan con: `Expected one matching request for criteria 'Match URL: https://dummyjson.com/users/add', found none` y `Cannot configure the test module when the test module has already been instantiated`.
> ¿Cómo soluciono esto en Angular con Vitest?"

---

## 📊 Resultados de la Sesión

### Aceptado
* Configuración de la suite de pruebas unitarias de `UserStore` registrando el `baseUrlInterceptor` con `provideHttpClient(withInterceptors([baseUrlInterceptor]))` para asegurar que las URLs relativas del servicio se intercepten y transformen adecuadamente en el backend simulado.
* Inclusión de un bloque `afterEach` con la llamada `TestBed.resetTestingModule()` para resetear completamente el compilador e inyectores de Angular entre ejecuciones de pruebas individuales en Vitest, eliminando fugas de estado ("Cannot configure the test module...").
* Mocking asíncrono robusto mediante `HttpTestingController` para simular respuestas REST realistas (incluyendo IDs numéricos vs IDs de texto retornados en PUT/PATCH).

### Descartado
* Descartadas las pruebas unitarias basadas únicamente en componentes visuales con dependencias frágiles de renderizado (se priorizó la cobertura del store y lógica de negocio, que aporta el mayor retorno de inversión / ROI en la entrevista).

### Modificado
* Adaptado el interceptor HTTP de base URL para evitar modificar peticiones absolutas que el propio `HttpTestingController` utiliza al interceptar rutas en la suite de pruebas.
