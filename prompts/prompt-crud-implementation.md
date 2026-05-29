# Sesión de Prompting 2: Páginas de CRUD, Filtros y Notificaciones Decopladas
**Fecha:** 2026-05-29

## 🎯 Objetivo de la Sesión
Construir y acoplar las vistas del CRUD de usuarios. Incluye un listado interactivo con búsqueda asíncrona debounced, filtros por rol y estado activo, formulario reactivo con validaciones personalizadas (sin espacios) y route guards reales de desactivación.

---

## 💬 Prompts Enviados

### Prompt 1 (Diseño del listado principal)
> "Construye la página `UserListPage` como un smart component. Debe consumir las señales reactivas del `UserStore` (tales como `usersList()`, `loading()`, etc.). Enlaza la entrada de búsqueda de manera que use un `Subject` de RxJS y aplique un `debounceTime(300)` con `distinctUntilChanged()` antes de actualizar la señal de búsqueda del store. Esto evita API spamming. Rinde las vistas de apoyo como la tabla de usuarios presentacional, modales de diálogo reutilizables para borrar o desactivar, y un panel lateral deslizante (slide-over drawer) para el detalle del perfil."

### Prompt 2 (Formulario reactivo y canDeactivate)
> "Crea el componente `UserFormPage` de manera que maneje tanto la creación como la edición de perfiles en base a si se pasa el ID en la ruta. Usa un formulario reactivo con validaciones en tiempo real de email, rol y un validador personalizado `noSpacesValidator` para asegurar que el username no tenga espacios. Además, implementa la interfaz `CanComponentDeactivate` de manera que si el formulario está dirty (con cambios sin guardar) y el usuario intenta navegar fuera de la ruta, lance un prompt de confirmación."

---

## 📊 Resultados de la Sesión

### Aceptado
* Búsqueda asíncrona con debounce de 300ms integrada en `UserListPage` utilizando un `Subject` e integrando el overlay en caliente del store.
* Un formulario reactivo reutilizable para crear y editar, lo cual reduce la duplicación de código (DRY) y simplifica el mantenimiento.
* Guardia de desactivación `canDeactivate` real y completamente justificado para prevenir pérdida accidental de cambios.
* Soporte nativo y persistido para cambio de modo oscuro/claro inyectando clases de forma dinámica sobre el elemento HTML raíz y almacenándolo en el `localStorage` del cliente.

### Descartado
* Descartado el uso de un guardia `canActivate` ficticio que solo hiciera ruido en la base de código.
* Descartado el uso de Toasts directamente desde el interceptor de red o servicios HTTP, optando por el `NotificationService` desacoplado que expone señales consumidas por el `ToastComponent` global en la raíz.
