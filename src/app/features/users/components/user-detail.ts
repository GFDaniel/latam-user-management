import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../core/models/user.model';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div class="absolute inset-0 overflow-hidden">
        <!-- Backdrop with soft blur -->
        <div 
          class="absolute inset-0 bg-slate-900/30 backdrop-blur-xs transition-opacity duration-300 animate-fade-in"
          (click)="onClose()"
        ></div>

        <!-- Slide-over container -->
        <div class="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div 
            class="pointer-events-auto w-screen max-w-md transform bg-white dark:bg-slate-900 shadow-2xl border-l border-slate-100 dark:border-slate-800 transition-transform duration-300 ease-in-out animate-slide-over"
          >
            <div class="flex h-full flex-col overflow-y-scroll py-6">
              <!-- Header -->
              <div class="px-6 flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-5">
                <h2 class="text-xl font-bold text-slate-900 dark:text-white" id="slide-over-title">
                  Perfil de Usuario
                </h2>
                <div class="ml-3 flex h-7 items-center">
                  <button
                    type="button"
                    (click)="onClose()"
                    class="relative rounded-lg p-1 text-slate-400 hover:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                  >
                    <span class="sr-only">Cerrar panel</span>
                    <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Content Body -->
              @if (user) {
                <div class="relative mt-6 flex-1 px-6">
                  <!-- Profile Header with Avatar -->
                  <div class="flex flex-col items-center gap-3 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div 
                      [ngStyle]="{'background-image': 'linear-gradient(135deg, ' + getAvatarGradient(user.username) + ')'}"
                      class="w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-md uppercase select-none"
                    >
                      {{ user.first_name.charAt(0) }}{{ user.last_name.charAt(0) }}
                    </div>
                    <div class="text-center">
                      <h3 class="text-lg font-bold text-slate-950 dark:text-white leading-tight">
                        {{ user.first_name }} {{ user.last_name }}
                      </h3>
                      <p class="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                        &#64;{{ user.username }}
                      </p>
                    </div>

                    <!-- Active and Role Status Badges -->
                    <div class="flex gap-2 mt-1">
                      <!-- Active Badge -->
                      <span
                        [ngClass]="{
                          'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-900': user.active,
                          'bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700': !user.active
                        }"
                        class="px-2.5 py-0.5 text-xs font-semibold rounded-full select-none"
                      >
                        {{ user.active ? 'Activo' : 'Inactivo' }}
                      </span>

                      <!-- Role Badge -->
                      <span
                        [ngClass]="{
                          'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900': user.role === 'admin',
                          'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-100 dark:border-sky-900': user.role === 'user',
                          'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-100 dark:border-amber-900': user.role === 'guest'
                        }"
                        class="px-2.5 py-0.5 text-xs font-semibold rounded-full select-none uppercase"
                      >
                        {{ user.role }}
                      </span>

                      <!-- Local tag if applicable -->
                      @if (user.id < 0) {
                        <span class="bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-100 dark:border-purple-900 px-2.5 py-0.5 text-xs font-semibold rounded-full select-none">
                          Local
                        </span>
                      }
                    </div>
                  </div>

                  <!-- Profile Attributes List -->
                  <div class="mt-6 flex flex-col gap-4">
                    <!-- ID Attribute -->
                    <div class="flex flex-col gap-1">
                      <span class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">ID de Usuario</span>
                      <span class="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {{ user.id < 0 ? 'Sin guardar (' + user.id + ')' : user.id }}
                      </span>
                    </div>

                    <!-- Email Attribute -->
                    <div class="flex flex-col gap-1">
                      <span class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Correo Electrónico</span>
                      <span class="text-sm font-medium text-slate-800 dark:text-slate-200 break-all select-all">
                        {{ user.email }}
                      </span>
                    </div>

                    <!-- Nombres Attribute -->
                    <div class="flex flex-col gap-1">
                      <span class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Nombres</span>
                      <span class="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {{ user.first_name }}
                      </span>
                    </div>

                    <!-- Apellidos Attribute -->
                    <div class="flex flex-col gap-1">
                      <span class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Apellidos</span>
                      <span class="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {{ user.last_name }}
                      </span>
                    </div>

                    <!-- Created At Attribute -->
                    <div class="flex flex-col gap-1">
                      <span class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Fecha de Creación</span>
                      <span class="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {{ user.created_at | date:'medium' }}
                      </span>
                    </div>

                    <!-- Updated At Attribute -->
                    <div class="flex flex-col gap-1">
                      <span class="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Última Actualización</span>
                      <span class="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {{ user.updated_at | date:'medium' }}
                      </span>
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes slideOver {
      from { transform: translateX(100%); }
      to { transform: translateX(0); }
    }
    .animate-fade-in {
      animation: fadeIn 0.2s ease-out forwards;
    }
    .animate-slide-over {
      animation: slideOver 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  `]
})
export class UserDetailComponent {
  @Input() user: User | null = null;
  @Output() close = new EventEmitter<void>();

  onClose(): void {
    this.close.emit();
  }

  // Keyboard navigation for WCAG 2.1 AA
  @HostListener('window:keydown.escape', [])
  onEscapeKeydown(): void {
    this.onClose();
  }

  /**
   * Generates a deterministic high-contrast HSL color gradient based on the username string
   * to ensure beautiful, unique, and brand-consistent initials avatars.
   */
  getAvatarGradient(username: string): string {
    let hash = 0;
    for (let i = 0; i < username.length; i++) {
      hash = username.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Choose hue boundaries to stay in premium cool ranges (blue, violet, indigo, rose)
    const hue1 = Math.abs(hash) % 360;
    const hue2 = (hue1 + 40) % 360;
    
    return `hsl(${hue1}, 70%, 55%), hsl(${hue2}, 75%, 45%)`;
  }
}
