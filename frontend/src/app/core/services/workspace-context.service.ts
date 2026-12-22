import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface WorkspaceContext {
  workspaceId: string;
  role: 'editor' | 'viewer';
}

@Injectable({
  providedIn: 'root',
})
export class WorkspaceContextService {
  private readonly workspaceIdKey = 'selected_workspace_id';
  private readonly workspaceRoleKey = 'selected_workspace_role';

  private readonly workspaceSubject = new BehaviorSubject<WorkspaceContext | null>(
    this.getInitialWorkspace(),
  );

  // Observable that other components can subscribe to
  readonly workspace$ = this.workspaceSubject.asObservable();

  private getInitialWorkspace(): WorkspaceContext | null {
    const workspaceId = localStorage.getItem(this.workspaceIdKey);
    const role = localStorage.getItem(this.workspaceRoleKey) as 'editor' | 'viewer' | null;

    if (!workspaceId || !role) {
      return null;
    }

    return { workspaceId, role };
  }

  setWorkspace(workspaceId: string, role: 'editor' | 'viewer'): void {
    localStorage.setItem(this.workspaceIdKey, workspaceId);
    localStorage.setItem(this.workspaceRoleKey, role);

    this.workspaceSubject.next({ workspaceId, role });
  }

  getWorkspaceId(): string | null {
    return localStorage.getItem(this.workspaceIdKey);
  }

  getWorkspaceRole(): 'editor' | 'viewer' | null {
    return localStorage.getItem(this.workspaceRoleKey) as 'editor' | 'viewer' | null;
  }

  clearWorkspace(): void {
    localStorage.removeItem(this.workspaceIdKey);
    localStorage.removeItem(this.workspaceRoleKey);

    this.workspaceSubject.next(null);
  }
}
