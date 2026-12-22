import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { WorkspaceContextService } from '../services/workspace-context.service';

export const workspaceGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const workspaceContext = inject(WorkspaceContextService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  if (authService.isSuperAdmin()) {
    router.navigate(['/admin']);
    return false;
  }

  if (!workspaceContext.getWorkspaceId()) {
    router.navigate(['/select-workspace']);
    return false;
  }

  return true;
};
