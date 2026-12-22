import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
import { superAdminGuard } from './core/guards/super-admin.guard';
import { workspaceGuard } from './core/guards/workspace.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'activate-account',
    loadComponent: () =>
      import('./features/auth/activate-account/activate-account').then((m) => m.ActivateAccount),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./features/auth/forgot-password/forgot-password').then((m) => m.ForgotPassword),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./features/auth/reset-password/reset-password').then((m) => m.ResetPassword),
  },
  {
    path: 'select-workspace',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/workspaces/select-workspace/select-workspace').then(
        (m) => m.SelectWorkspace,
      ),
  },
  {
    path: 'admin',
    canActivate: [authGuard, superAdminGuard],
    loadComponent: () =>
      import('./features/admin/admin-layout/admin-layout').then((m) => m.AdminLayout),
    children: [
      {
        path: 'add-user',
        loadComponent: () => import('./features/admin/add-user/add-user').then((m) => m.AddUser),
      },
      {
        path: 'workspaces',
        loadComponent: () =>
          import('./features/admin/workspaces/workspaces').then((m) => m.Workspaces),
      },
      {
        path: 'workspace-users',
        loadComponent: () =>
          import('./features/admin/workspace-users/workspace-users').then((m) => m.WorkspaceUsers),
      },
      { path: '', redirectTo: 'workspaces', pathMatch: 'full' },
    ],
  },
  {
    path: 'outreach-flow',
    canActivate: [authGuard, workspaceGuard],
    loadComponent: () =>
      import('./features/outreach-flow/outreach-layout/outreach-layout').then(
        (m) => m.OutreachLayout,
      ),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./features/outreach-flow/home/home').then((m) => m.Home),
      },
      {
        path: 'contacts',
        loadComponent: () =>
          import('./features/outreach-flow/contacts/contacts').then((m) => m.Contacts),
      },
      {
        path: 'templates',
        loadComponent: () =>
          import('./features/outreach-flow/templates/templates').then((m) => m.Templates),
      },
      {
        path: 'campaigns',
        loadComponent: () =>
          import('./features/outreach-flow/campaigns/campaigns').then((m) => m.Campaigns),
      },
      { path: '', redirectTo: 'home', pathMatch: 'full' },
    ],
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' },
];
