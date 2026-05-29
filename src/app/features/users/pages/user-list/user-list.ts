import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { UserStore } from '../../state/user.store';
import { User } from '../../../../core/models/user.model';
import { UserTableComponent } from '../../components/user-table';
import { UserDetailComponent } from '../../components/user-detail';
import { ConfirmDialogComponent } from '../../components/confirm-dialog';

@Component({
  selector: 'app-user-list-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    UserTableComponent,
    UserDetailComponent,
    ConfirmDialogComponent
  ],
  template: `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors duration-300">
      
      <!-- Top Premium Shell Navbar -->
      <header class="border-b border-slate-200/60 dark:border-slate-800/80 bg-white/70 dark:bg-slate-900/60 backdrop-blur-md sticky top-0 z-40 select-none">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-sm shadow-indigo-500/20">
              L
            </div>
            <h1 class="text-lg font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
              LATAM User Hub
            </h1>
          </div>

          <!-- Navigation right items (Dark Mode Toggle) -->
          <div class="flex items-center gap-4">
            <button
              (click)="toggleDarkMode()"
              class="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
              title="Cambiar tema"
              aria-label="Cambiar tema oscuro/claro"
            >
              @if (isDarkMode) {
                <!-- Sun Icon -->
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M14.25 12a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                </svg>
              } @else {
                <!-- Moon Icon -->
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
            </button>
          </div>
        </div>
      </header>

      <!-- Main Dashboard Container -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        
        <!-- Welcome Title & "Nuevo Usuario" Action -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
          <div>
            <h2 class="text-2xl font-black text-slate-900 dark:text-white leading-tight">
              Administración de Usuarios
            </h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Gestione perfiles, roles, estados de activación y CRUD asíncrono híbrido.
            </p>
          </div>
          <div>
            <a
              routerLink="new"
              class="inline-flex items-center gap-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:scale-102 transform transition-all cursor-pointer"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Nuevo Usuario
            </a>
          </div>
        </div>

        <!-- Filter Panel (Search + Dropdowns) -->
        <div class="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center gap-4 shadow-xs select-none">
          
          <!-- Search input -->
          <div class="relative flex-grow">
            <span class="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-slate-500">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Buscar por nombre, usuario o correo..."
              [value]="store.searchQuery()"
              (input)="onSearchChange($event)"
              class="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-slate-800 dark:text-slate-200 placeholder-slate-400"
            />
          </div>

          <!-- Filters Selectors -->
          <div class="flex flex-wrap items-center gap-3">
            <!-- Role Selector -->
            <div class="flex flex-col gap-1 w-36">
              <select
                [value]="store.selectedRole()"
                (change)="onRoleChange($event)"
                class="w-full py-2 px-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden focus:border-indigo-500 text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
              >
                <option value="all">Todos los Roles</option>
                <option value="admin">Administrador</option>
                <option value="user">Usuario</option>
                <option value="guest">Invitado</option>
              </select>
            </div>

            <!-- Active Status Selector -->
            <div class="flex flex-col gap-1 w-36">
              <select
                [value]="store.selectedActive()"
                (change)="onActiveChange($event)"
                class="w-full py-2 px-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-hidden focus:border-indigo-500 text-slate-700 dark:text-slate-300 font-medium cursor-pointer"
              >
                <option value="all">Todos los Estados</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
            </div>

            <!-- Reset Filters -->
            <button
              (click)="resetFilters()"
              class="px-3 py-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors cursor-pointer"
            >
              Limpiar
            </button>
          </div>
        </div>

        <!-- Server Error Notification -->
        @if (store.error()) {
          <div class="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-900 dark:text-rose-300 flex items-center gap-3">
            <svg class="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p class="text-sm font-semibold">{{ store.error() }}</p>
            <button
              (click)="store.loadUsers()"
              class="ml-auto text-xs font-bold underline cursor-pointer"
            >
              Reintentar
            </button>
          </div>
        }

        <!-- Table Component -->
        <app-user-table
          [users]="store.usersList()"
          [loading]="store.loading()"
          (view)="onViewUser($event)"
          (edit)="onEditUser($event)"
          (delete)="onDeleteUser($event)"
          (toggleActive)="onToggleActiveUser($event)"
        ></app-user-table>

        <!-- Pagination Panel -->
        @if (!store.loading() && store.usersList().length > 0) {
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 select-none">
            <span class="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Mostrando página {{ store.currentPage() }} de {{ store.totalPages() }} (Total: {{ store.displayedTotal() }} registros)
            </span>
            
            <div class="flex items-center gap-2">
              <button
                type="button"
                [disabled]="store.currentPage() === 1"
                (click)="store.setPage(store.currentPage() - 1)"
                class="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold disabled:opacity-50 disabled:hover:bg-transparent transition-colors cursor-pointer"
              >
                Anterior
              </button>
              
              <!-- Page number buttons -->
              <div class="flex items-center gap-1">
                @for (page of [].constructor(store.totalPages()); track $index) {
                  @if ($index + 1 === store.currentPage()) {
                    <span class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-black shadow-xs shadow-indigo-500/20 select-none">
                      {{ $index + 1 }}
                    </span>
                  } @else {
                    <button
                      (click)="store.setPage($index + 1)"
                      class="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center text-xs font-semibold cursor-pointer transition-colors"
                    >
                      {{ $index + 1 }}
                    </button>
                  }
                }
              </div>

              <button
                type="button"
                [disabled]="store.currentPage() === store.totalPages()"
                (click)="store.setPage(store.currentPage() + 1)"
                class="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold disabled:opacity-50 disabled:hover:bg-transparent transition-colors cursor-pointer"
              >
                Siguiente
              </button>
            </div>
          </div>
        }
      </main>

      <!-- Modals (Ver, Borrar, Desactivar) -->
      @if (viewingUser) {
        <app-user-detail
          [user]="viewingUser"
          (close)="viewingUser = null"
        ></app-user-detail>
      }

      @if (deactivatingUserTarget) {
        <app-confirm-dialog
          [title]="deactivatingUserTarget.active ? 'Desactivar Cuenta' : 'Activar Cuenta'"
          [message]="'¿Está seguro de que desea ' + (deactivatingUserTarget.active ? 'desactivar' : 'activar') + ' la cuenta del usuario @' + deactivatingUserTarget.username + '?'"
          [confirmText]="deactivatingUserTarget.active ? 'Desactivar' : 'Activar'"
          [confirmButtonClass]="deactivatingUserTarget.active ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'"
          (confirm)="onConfirmDeactivate()"
          (cancel)="deactivatingUserTarget = null"
        ></app-confirm-dialog>
      }

      @if (deletingUserTarget) {
        <app-confirm-dialog
          title="Eliminar Cuenta"
          [message]="'¿Está seguro de que desea eliminar permanentemente al usuario @' + deletingUserTarget.username + '? Esta acción es irreversible.'"
          confirmText="Eliminar permanentemente"
          confirmButtonClass="bg-rose-600 hover:bg-rose-500"
          (confirm)="onConfirmDelete()"
          (cancel)="deletingUserTarget = null"
        ></app-confirm-dialog>
      }
    </div>
  `
})
export class UserListPage implements OnInit, OnDestroy {
  readonly store = inject(UserStore);
  private router = inject(Router);

  // Modal visual targets
  viewingUser: User | null = null;
  deactivatingUserTarget: User | null = null;
  deletingUserTarget: User | null = null;

  // Search input debouncer subject
  private searchSubject = new Subject<string>();
  private searchSubscription!: Subscription;

  // Theme support
  isDarkMode = false;

  ngOnInit(): void {
    // Initial fetch of users
    this.store.loadUsers();

    // Persist and check local theme settings
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.isDarkMode = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
    this.applyTheme();

    // Bind debounced search updates
    this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged()
    ).subscribe(query => {
      this.store.setSearch(query);
    });
  }

  ngOnDestroy(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
    }
  }

  onSearchChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.searchSubject.next(input.value);
  }

  onRoleChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setRole(select.value as any);
  }

  onActiveChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setActive(select.value as any);
  }

  resetFilters(): void {
    this.store.searchQuery.set('');
    this.store.selectedRole.set('all');
    this.store.selectedActive.set('all');
    this.store.currentPage.set(1);
    this.store.loadUsers();
  }

  // Visual modal togglers
  onViewUser(user: User): void {
    this.viewingUser = user;
  }

  onEditUser(user: User): void {
    this.router.navigate(['users', user.id, 'edit']);
  }

  onDeleteUser(user: User): void {
    this.deletingUserTarget = user;
  }

  onToggleActiveUser(user: User): void {
    this.deactivatingUserTarget = user;
  }

  onConfirmDeactivate(): void {
    if (this.deactivatingUserTarget) {
      const u = this.deactivatingUserTarget;
      this.store.updateUser(u.id, { active: !u.active });
      this.deactivatingUserTarget = null;
    }
  }

  onConfirmDelete(): void {
    if (this.deletingUserTarget) {
      this.store.removeUser(this.deletingUserTarget.id);
      this.deletingUserTarget = null;
    }
  }

  // Premium Dark Mode class toggler
  toggleDarkMode(): void {
    this.isDarkMode = !this.isDarkMode;
    localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    this.applyTheme();
  }

  private applyTheme(): void {
    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
}
