import { Routes } from '@angular/router';
import { canDeactivateGuard } from '../../core/guards/can-deactivate.guard';

export const usersRoutes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/user-list/user-list').then(c => c.UserListPage)
  },
  {
    path: 'new',
    loadComponent: () => import('./pages/user-form/user-form').then(c => c.UserFormPage),
    canDeactivate: [canDeactivateGuard]
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./pages/user-form/user-form').then(c => c.UserFormPage),
    canDeactivate: [canDeactivateGuard]
  }
];
