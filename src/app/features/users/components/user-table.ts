import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="relative w-full overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 shadow-xs select-none">
      
      <!-- Loading Skeleton Wrapper -->
      @if (loading) {
        <div class="overflow-x-auto w-full">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Usuario</th>
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider hidden md:table-cell">Correo</th>
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider hidden sm:table-cell">Rol</th>
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Estado</th>
                <th class="px-6 py-4 text-right text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (dummy of [1, 2, 3, 4, 5]; track dummy) {
                <tr class="border-b border-slate-50 dark:border-slate-800/30 animate-pulse">
                  <td class="px-6 py-4.5">
                    <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800"></div>
                      <div class="flex flex-col gap-1.5">
                        <div class="h-4 w-28 bg-slate-200 dark:bg-slate-800 rounded-sm"></div>
                        <div class="h-3 w-16 bg-slate-100 dark:bg-slate-800/60 rounded-sm"></div>
                      </div>
                    </div>
                  </td>
                  <td class="px-6 py-4.5 hidden md:table-cell">
                    <div class="h-4 w-44 bg-slate-100 dark:bg-slate-800 rounded-sm"></div>
                  </td>
                  <td class="px-6 py-4.5 hidden sm:table-cell">
                    <div class="h-5 w-16 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
                  </td>
                  <td class="px-6 py-4.5">
                    <div class="h-5 w-14 bg-slate-100 dark:bg-slate-800 rounded-full"></div>
                  </td>
                  <td class="px-6 py-4.5 text-right">
                    <div class="inline-flex gap-2 justify-end w-full">
                      <div class="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800"></div>
                      <div class="h-8 w-8 rounded-lg bg-slate-100 dark:bg-slate-800"></div>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      } @else if (users.length === 0) {
        <!-- Empty State Component -->
        <div class="flex flex-col items-center justify-center p-12 text-center">
          <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-full text-slate-400 dark:text-slate-500 mb-4">
            <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          </div>
          <h3 class="text-base font-bold text-slate-800 dark:text-slate-200">No se encontraron usuarios</h3>
          <p class="text-sm text-slate-500 dark:text-slate-400 max-w-xs mt-1">
            Intente cambiar los parámetros de búsqueda o los filtros seleccionados.
          </p>
        </div>
      } @else {
        <!-- Standard Responsive Table -->
        <div class="overflow-x-auto w-full">
          <table class="w-full text-left border-collapse table-auto">
            <thead>
              <tr class="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Usuario</th>
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider hidden md:table-cell">Correo</th>
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider hidden sm:table-cell">Rol</th>
                <th class="px-6 py-4 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Estado</th>
                <th class="px-6 py-4 text-right text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (user of users; track user.id) {
                <tr class="border-b border-slate-50 dark:border-slate-800/30 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <!-- User Info (Initials avatar + Names + Username) -->
                  <td class="px-6 py-4.5 whitespace-nowrap">
                    <div class="flex items-center gap-3">
                      <div 
                        [ngStyle]="{'background-image': 'linear-gradient(135deg, ' + getAvatarGradient(user.username) + ')'}"
                        class="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold uppercase shadow-sm select-none"
                      >
                        {{ user.first_name.charAt(0) }}{{ user.last_name.charAt(0) }}
                      </div>
                      <div class="flex flex-col">
                        <span class="text-sm font-bold text-slate-800 dark:text-slate-200">
                          {{ user.first_name }} {{ user.last_name }}
                        </span>
                        <span class="text-xs text-slate-400 dark:text-slate-500 font-medium">
                          &#64;{{ user.username }}
                        </span>
                      </div>
                    </div>
                  </td>
                  
                  <!-- Email -->
                  <td class="px-6 py-4.5 whitespace-nowrap hidden md:table-cell">
                    <span class="text-sm text-slate-600 dark:text-slate-400 select-all font-medium">
                      {{ user.email }}
                    </span>
                  </td>
                  
                  <!-- Role Badge -->
                  <td class="px-6 py-4.5 whitespace-nowrap hidden sm:table-cell">
                    <span
                      [ngClass]="{
                        'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900': user.role === 'admin',
                        'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-100 dark:border-sky-900': user.role === 'user',
                        'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-100 dark:border-amber-900': user.role === 'guest'
                      }"
                      class="px-2.5 py-0.5 text-xs font-semibold rounded-full select-none uppercase tracking-wide"
                    >
                      {{ user.role }}
                    </span>
                  </td>
                  
                  <!-- Active Badge with Local tag support -->
                  <td class="px-6 py-4.5 whitespace-nowrap">
                    <div class="flex items-center gap-2">
                      <button
                        (click)="onToggleActive(user)"
                        [attr.aria-label]="user.active ? 'Desactivar usuario' : 'Activar usuario'"
                        [ngClass]="{
                          'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900': user.active,
                          'bg-slate-50 hover:bg-slate-100 text-slate-600 dark:bg-slate-800 dark:hover:bg-slate-800/80 dark:text-slate-400 border border-slate-200 dark:border-slate-700': !user.active
                        }"
                        class="px-2.5 py-0.5 text-xs font-semibold rounded-full select-none transition-colors cursor-pointer"
                      >
                        {{ user.active ? 'Activo' : 'Inactivo' }}
                      </button>

                      @if (user.id < 0) {
                        <span class="bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-100 dark:border-purple-900 px-2 py-0.5 text-2xs font-semibold rounded-full select-none">
                          Local
                        </span>
                      }
                    </div>
                  </td>
                  
                  <!-- Actions Buttons -->
                  <td class="px-6 py-4.5 whitespace-nowrap text-right text-sm font-medium">
                    <div class="inline-flex gap-1.5">
                      <!-- View Button -->
                      <button
                        (click)="onView(user)"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Ver detalle"
                        aria-label="Ver detalles del usuario"
                      >
                        <svg class="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>

                      <!-- Edit Button -->
                      <button
                        (click)="onEdit(user)"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Editar"
                        aria-label="Editar usuario"
                      >
                        <svg class="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>

                      <!-- Delete Button -->
                      <button
                        (click)="onDelete(user)"
                        class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        title="Eliminar"
                        aria-label="Eliminar usuario"
                      >
                        <svg class="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `
})
export class UserTableComponent {
  @Input() users: User[] = [];
  @Input() loading: boolean = false;

  @Output() view = new EventEmitter<User>();
  @Output() edit = new EventEmitter<User>();
  @Output() delete = new EventEmitter<User>();
  @Output() toggleActive = new EventEmitter<User>();

  onView(user: User): void {
    this.view.emit(user);
  }

  onEdit(user: User): void {
    this.edit.emit(user);
  }

  onDelete(user: User): void {
    this.delete.emit(user);
  }

  onToggleActive(user: User): void {
    this.toggleActive.emit(user);
  }

  /**
   * Generates a deterministic cool-toned HSL gradient based on the username.
   */
  getAvatarGradient(username: string): string {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue1 = Math.abs(hash) % 360;
    const hue2 = (hue1 + 40) % 360;
    return `hsl(${hue1}, 70%, 55%), hsl(${hue2}, 75%, 45%)`;
  }
}
