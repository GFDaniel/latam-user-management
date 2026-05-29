import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-x-hidden overflow-y-auto">
      <!-- Backdrop with blur -->
      <div 
        class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 animate-fade-in"
        (click)="onCancel()"
      ></div>

      <!-- Modal panel -->
      <div 
        class="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-800 p-6 z-10 transform scale-100 transition-all duration-300 animate-zoom-in"
        role="dialog"
        aria-modal="true"
      >
        <!-- Header -->
        <div class="flex items-center gap-3">
          <div class="p-3 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400">
            <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-slate-900 dark:text-white leading-tight">
            {{ title }}
          </h3>
        </div>

        <!-- Body -->
        <div class="mt-4">
          <p class="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {{ message }}
          </p>
        </div>

        <!-- Footer -->
        <div class="mt-6 flex justify-end gap-3">
          <button
            type="button"
            (click)="onCancel()"
            class="px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            (click)="onConfirm()"
            [ngClass]="confirmButtonClass"
            class="px-4 py-2 text-sm font-semibold rounded-xl text-white shadow-sm transition-colors cursor-pointer"
          >
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes zoomIn {
      from { opacity: 0; transform: scale(0.95); }
      to { opacity: 1; transform: scale(1); }
    }
    .animate-fade-in {
      animation: fadeIn 0.2s ease-out forwards;
    }
    .animate-zoom-in {
      animation: zoomIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() title: string = 'Confirmar Acción';
  @Input() message: string = '¿Está seguro de que desea realizar esta acción?';
  @Input() confirmText: string = 'Confirmar';
  @Input() confirmButtonClass: string = 'bg-rose-600 hover:bg-rose-500';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  onConfirm(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  // Keyboard navigation for WCAG 2.1 AA
  @HostListener('window:keydown.escape', [])
  onEscapeKeydown(): void {
    this.onCancel();
  }
}
