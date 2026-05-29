import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UserStore } from '../../state/user.store';
import { User, CreateUserDTO, UpdateUserDTO } from '../../../../core/models/user.model';
import { CanComponentDeactivate } from '../../../../core/guards/can-deactivate.guard';

// Custom Validator: Validates no spaces inside string
export function noSpacesValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;
  const hasSpaces = /\s/.test(value);
  return hasSpaces ? { hasSpaces: true } : null;
}

@Component({
  selector: 'app-user-form-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-300 py-8 select-none">
      <div class="max-w-2xl mx-auto px-4">
        
        <!-- Breadcrumb navigation -->
        <nav class="flex items-center gap-2 mb-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          <a routerLink="/users" class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer">Usuarios</a>
          <span>/</span>
          <span class="text-slate-700 dark:text-slate-300">
            {{ isEditMode ? 'Editar Perfil' : 'Nuevo Usuario' }}
          </span>
        </nav>

        <!-- Main Card Form -->
        <div class="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden">
          
          <!-- Card Header -->
          <div class="px-6 py-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between">
            <div>
              <h2 class="text-lg font-bold text-slate-900 dark:text-white leading-tight">
                {{ isEditMode ? 'Editar Perfil de Usuario' : 'Crear Nuevo Perfil' }}
              </h2>
              <p class="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">
                {{ isEditMode ? 'Modifique los campos correspondientes del usuario.' : 'Rellene los datos para agregar un perfil al hub.' }}
              </p>
            </div>
            
            <!-- Local state tag if applicable -->
            @if (isEditMode && userId < 0) {
              <span class="bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-100 dark:border-purple-900 px-2 py-0.5 text-xs font-semibold rounded-full select-none">
                Usuario Local
              </span>
            }
          </div>

          <!-- Loading state overlay -->
          @if (store.loading()) {
            <div class="p-6 flex flex-col items-center justify-center gap-2 min-h-64 animate-pulse">
              <div class="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
              <span class="text-sm font-semibold text-slate-500 dark:text-slate-400">Procesando...</span>
            </div>
          } @else {
            <!-- Form body -->
            <form [formGroup]="userForm" (ngSubmit)="onSubmit()" class="p-6 flex flex-col gap-5">
              
              <!-- Names Grid (First & Last Name) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- First Name -->
                <div class="flex flex-col gap-1.5">
                  <label for="first_name" class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Nombres <span class="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="first_name"
                    formControlName="first_name"
                    placeholder="Ej: Emily"
                    [ngClass]="{
                      'border-rose-400 focus:border-rose-500 focus:ring-rose-500': isFieldInvalid('first_name'),
                      'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500': !isFieldInvalid('first_name')
                    }"
                    class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-hidden focus:ring-1 text-slate-800 dark:text-slate-200 placeholder-slate-400"
                  />
                  <!-- Field Validation Message -->
                  @if (isFieldInvalid('first_name')) {
                    <span class="text-xs text-rose-600 dark:text-rose-400 font-medium">El nombre es requerido.</span>
                  }
                </div>

                <!-- Last Name -->
                <div class="flex flex-col gap-1.5">
                  <label for="last_name" class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Apellidos <span class="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="last_name"
                    formControlName="last_name"
                    placeholder="Ej: Johnson"
                    [ngClass]="{
                      'border-rose-400 focus:border-rose-500 focus:ring-rose-500': isFieldInvalid('last_name'),
                      'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500': !isFieldInvalid('last_name')
                    }"
                    class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-hidden focus:ring-1 text-slate-800 dark:text-slate-200 placeholder-slate-400"
                  />
                  <!-- Field Validation Message -->
                  @if (isFieldInvalid('last_name')) {
                    <span class="text-xs text-rose-600 dark:text-rose-400 font-medium">El apellido es requerido.</span>
                  }
                </div>
              </div>

              <!-- Username & Email Grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <!-- Username -->
                <div class="flex flex-col gap-1.5">
                  <label for="username" class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Nombre de Usuario (Username) <span class="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="username"
                    formControlName="username"
                    placeholder="Ej: emilyj"
                    [ngClass]="{
                      'border-rose-400 focus:border-rose-500 focus:ring-rose-500': isFieldInvalid('username'),
                      'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500': !isFieldInvalid('username')
                    }"
                    class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-hidden focus:ring-1 text-slate-800 dark:text-slate-200 placeholder-slate-400"
                  />
                  <!-- Field Validation Message -->
                  @if (isFieldInvalid('username')) {
                    <span class="text-xs text-rose-600 dark:text-rose-400 font-medium">
                      @if (userForm.get('username')?.hasError('required')) {
                        El nombre de usuario es requerido.
                      } @else if (userForm.get('username')?.hasError('minlength')) {
                        Debe tener al menos 3 caracteres.
                      } @else if (userForm.get('username')?.hasError('hasSpaces')) {
                        No debe contener espacios en blanco.
                      }
                    </span>
                  }
                </div>

                <!-- Email -->
                <div class="flex flex-col gap-1.5">
                  <label for="email" class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Correo Electrónico <span class="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    formControlName="email"
                    placeholder="Ej: emily.johnson&#64;x.dummyjson.com"
                    [ngClass]="{
                      'border-rose-400 focus:border-rose-500 focus:ring-rose-500': isFieldInvalid('email'),
                      'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-indigo-500': !isFieldInvalid('email')
                    }"
                    class="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-hidden focus:ring-1 text-slate-800 dark:text-slate-200 placeholder-slate-400"
                  />
                  <!-- Field Validation Message -->
                  @if (isFieldInvalid('email')) {
                    <span class="text-xs text-rose-600 dark:text-rose-400 font-medium">
                      @if (userForm.get('email')?.hasError('required')) {
                        El correo es requerido.
                      } @else if (userForm.get('email')?.hasError('email')) {
                        Formato de correo inválido (ej: correo&#64;dominio.com).
                      }
                    </span>
                  }
                </div>
              </div>

              <!-- Role Selector & Active Toggle Switch -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <!-- Role -->
                <div class="flex flex-col gap-1.5 w-full">
                  <label for="role" class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                    Rol de Sistema <span class="text-rose-500">*</span>
                  </label>
                  <select
                    id="role"
                    formControlName="role"
                    [ngClass]="{
                      'border-rose-400 focus:border-rose-500': isFieldInvalid('role'),
                      'border-slate-200 dark:border-slate-800 focus:border-indigo-500': !isFieldInvalid('role')
                    }"
                    class="w-full py-2 px-3 text-sm bg-slate-50 dark:bg-slate-950 border rounded-xl focus:outline-hidden text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
                  >
                    <option value="" disabled selected>Seleccione un rol</option>
                    <option value="admin">Administrador</option>
                    <option value="user">Usuario</option>
                    <option value="guest">Invitado (Guest)</option>
                  </select>
                  <!-- Field Validation Message -->
                  @if (isFieldInvalid('role')) {
                    <span class="text-xs text-rose-600 dark:text-rose-400 font-medium">Debe seleccionar un rol.</span>
                  }
                </div>

                <!-- Active Toggle -->
                <div class="flex items-center gap-3 mt-6 sm:mt-0 px-2 select-none">
                  <div class="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      id="active"
                      formControlName="active"
                      class="sr-only peer"
                    />
                    <div class="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:after:border-slate-600 peer-checked:bg-emerald-600"></div>
                  </div>
                  <label for="active" class="flex flex-col cursor-pointer select-none">
                    <span class="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight">Estado Activo</span>
                    <span class="text-2xs text-slate-400 dark:text-slate-500 mt-0.5">Define si la cuenta se encuentra activa de inmediato.</span>
                  </label>
                </div>
              </div>

              <!-- Footer Buttons (Cancel & Submit) -->
              <div class="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3 select-none">
                <a
                  routerLink="/users"
                  class="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancelar
                </a>
                <button
                  type="submit"
                  [disabled]="userForm.invalid || store.loading()"
                  class="px-4 py-2 text-sm font-semibold rounded-xl text-white shadow-sm bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 disabled:opacity-50 disabled:hover:from-sky-500 disabled:hover:to-indigo-600 transition-colors cursor-pointer"
                >
                  {{ isEditMode ? 'Guardar Cambios' : 'Crear Usuario' }}
                </button>
              </div>
            </form>
          }
        </div>
      </div>
    </div>
  `
})
export class UserFormPage implements OnInit, CanComponentDeactivate {
  readonly store = inject(UserStore);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  userForm!: FormGroup;
  isEditMode = false;
  userId!: number;
  private isSubmitted = false;

  ngOnInit(): void {
    // 1. Initialize empty form with validation rules
    this.userForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.maxLength(50)]],
      last_name: ['', [Validators.required, Validators.maxLength(50)]],
      username: ['', [Validators.required, Validators.minLength(3), noSpacesValidator]],
      email: ['', [Validators.required, Validators.email]],
      role: ['', [Validators.required]],
      active: [true]
    });

    // 2. Resolve Route Parameter to check if we are in Edit Mode
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.userId = Number(idParam);
      this.loadUserData(this.userId);
    }
  }

  /**
   * Helper to check if a specific form field is invalid (has errors and has been touched).
   */
  isFieldInvalid(fieldName: string): boolean {
    const control = this.userForm.get(fieldName);
    return !!(control && control.invalid && (control.touched || control.dirty));
  }

  /**
   * Pre-populates the form with existing user data during Edit Mode.
   */
  private loadUserData(id: number): void {
    // Attempt to locate the user in our local Signal list first
    const existingUser = this.store.usersList().find(u => u.id === id);
    
    if (existingUser) {
      this.userForm.patchValue({
        first_name: existingUser.first_name,
        last_name: existingUser.last_name,
        username: existingUser.username,
        email: existingUser.email,
        role: existingUser.role,
        active: existingUser.active
      });
    } else {
      // Fallback: If page was reloaded, fetch it from store (which triggers API) or go back
      this.store.loading.set(true);
      this.store.loadUsers(); // Fetch list
      
      // Let's set a timeout to check if users loaded, otherwise redirect
      setTimeout(() => {
        const loadedUser = this.store.usersList().find(u => u.id === id);
        if (loadedUser) {
          this.userForm.patchValue({
            first_name: loadedUser.first_name,
            last_name: loadedUser.last_name,
            username: loadedUser.username,
            email: loadedUser.email,
            role: loadedUser.role,
            active: loadedUser.active
          });
          this.store.loading.set(false);
        } else {
          this.store.loading.set(false);
          this.router.navigate(['/users']);
        }
      }, 1000);
    }
  }

  /**
   * Safe submission triggers.
   */
  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const formData = this.userForm.value;
    this.isSubmitted = true; // Bypasses canDeactivate dirty dialog check

    if (this.isEditMode) {
      const dto: UpdateUserDTO = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        username: formData.username,
        email: formData.email,
        role: formData.role,
        active: formData.active
      };
      this.store.updateUser(this.userId, dto);
    } else {
      const dto: CreateUserDTO = {
        first_name: formData.first_name,
        last_name: formData.last_name,
        username: formData.username,
        email: formData.email,
        role: formData.role,
        active: formData.active
      };
      this.store.addUser(dto);
    }

    // Wait short delay to display Toasts successfully and redirect to users dashboard
    setTimeout(() => {
      this.router.navigate(['/users']);
    }, 800);
  }

  /**
   * canDeactivate route guard implementation:
   * - Prevents the administrator from losing unsaved changes if they click back accidentally.
   */
  canDeactivate(): boolean {
    if (this.userForm.dirty && !this.isSubmitted) {
      return confirm('Tiene cambios sin guardar en el formulario. ¿Está seguro de que desea salir?');
    }
    return true;
  }
}
