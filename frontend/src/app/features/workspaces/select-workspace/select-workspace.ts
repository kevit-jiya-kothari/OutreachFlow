import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { UserWorkspace } from '../../../core/services/workspace-member.service';
import { TitleCasePipe } from '@angular/common';
import { WorkspaceContextService } from '../../../core/services/workspace-context.service';

@Component({
  selector: 'app-select-workspace',
  standalone: true,
  imports: [TitleCasePipe],
  templateUrl: './select-workspace.html',
  styleUrl: './select-workspace.css',
})
export class SelectWorkspace {
  workspaces: UserWorkspace[] = [];
  private readonly workspaceContextService = inject(WorkspaceContextService);

  constructor(private readonly router: Router) {
    const storedWorkspaces = sessionStorage.getItem('workspace_memberships');

    if (storedWorkspaces) {
      this.workspaces = JSON.parse(storedWorkspaces) as UserWorkspace[];
    }
  }

  selectWorkspace(membership: UserWorkspace): void {
    this.workspaceContextService.setWorkspace(membership.workspaceId._id, membership.role);

    sessionStorage.removeItem('workspace_memberships');

    this.router.navigate(['/outreach-flow/home']);
  }
}
