# Sesión de Prompting 1: Scaffolding y Cimientos de la Arquitectura
**Fecha:** 2026-05-29

## 🎯 Objetivo de la Sesión
Inicializar un workspace limpio en Angular 17+ usando standalone components, TypeScript strict, enrutamiento lazy y configurar la integración moderna de Tailwind CSS v4.

---

## 💬 Prompts Enviados

### Prompt 1 (Configuración de Base de Datos y APIs)
> "Quiero inicializar un proyecto de Angular robusto y moderno con la CLI. Debe usar TypeScript strict, standalone components, e integrarse con Tailwind CSS v4. Explícame cómo se realiza la instalación de Tailwind CSS v4, ya que no utiliza el archivo tailwind.config.js clásico sino directivas CSS directas."

### Prompt 2 (Mapeadores y adaptadores)
> "Diseña una capa adaptadora llamada `UserAdapter` para mapear los datos que vienen del API de DummyJSON hacia el modelo requerido por el challenge. Toma en cuenta que DummyJSON usa camelCase en sus nombres, tiene un rol llamado 'moderator' que no calza con el challenge, y carece de campos de auditoría como 'created_at'. Además, blinda el adaptador para que los IDs siempre se manejen como numbers, ya que DummyJSON devuelve strings en PUT/PATCH."

---

## 📊 Resultados de la Sesión

### Aceptado
* Configuración de Tailwind CSS v4 mediante el plugin de PostCSS (`@tailwindcss/postcss`) y directivas `@import "tailwindcss"` en el CSS principal de Angular.
* Diseño desacoplado del `UserAdapter` que centraliza la normalización y limpieza de la respuesta del backend asíncrono, proyectando solo los campos requeridos por el dominio del negocio.

### Descartado
* Descartada la generación del archivo `tailwind.config.js` obsoleto de la v3.
* Descartados campos del servidor como `password`, `ssn` y `bank` que DummyJSON incluye por defecto en sus payloads, por razones de seguridad de datos.

### Modificado
* Se inyectó una lógica de **foco de fechas deterministas** basadas en el ID del usuario (`id % 365`) en lugar de usar números de fechas aleatorios o `Date.now()`, para evitar que la interfaz cambie en cada actualización y reload.
