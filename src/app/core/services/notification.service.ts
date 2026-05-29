import { Injectable, signal, computed } from '@angular/core';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private notificationsSignal = signal<ToastMessage[]>([]);
  
  // Read-only signal exposed to Toast components
  readonly notifications = computed(() => this.notificationsSignal());

  showSuccess(message: string): void {
    this.addNotification('success', message);
  }

  showError(message: string): void {
    this.addNotification('error', message);
  }

  showInfo(message: string): void {
    this.addNotification('info', message);
  }

  private addNotification(type: 'success' | 'error' | 'info', message: string): void {
    const id = Math.random().toString(36).substring(2, 9);
    const newToast: ToastMessage = { id, type, message };
    
    this.notificationsSignal.update(toasts => [...toasts, newToast]);
    
    // Automatically auto-clear after 4 seconds
    setTimeout(() => {
      this.removeNotification(id);
    }, 4000);
  }

  removeNotification(id: string): void {
    this.notificationsSignal.update(toasts => toasts.filter(t => t.id !== id));
  }
}
