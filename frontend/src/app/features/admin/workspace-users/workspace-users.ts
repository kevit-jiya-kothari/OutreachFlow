import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

type WorkspaceRole = 'editor' | 'viewer';

interface Workspace {
  _id: string;
  name: string;
  slug: string;
}

interface WorkspaceMember {
  _id: string;
  workspaceId: Workspace;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  role: WorkspaceRole;
}

@Component({
  selector: 'app-workspace-users',
  imports: [],
  templateUrl: './workspace-users.html',
  styleUrl: './workspace-users.css',
})
export class WorkspaceUsers implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  workspaces: Workspace[] = [];
  members: WorkspaceMember[] = [];

  selectedWorkspaceId: string = '';
  isLoading: boolean = false;
  errorMessage: string = '';

  currentUserId: string | null = this.authService.getUserId();

  ngOnInit(): void {
    this.loadWorkspaces();
  }

  // Only Super Admin can manage workspace users.
  get canManageWorkspace(): boolean {
    return this.authService.isSuperAdmin();
  }

  // Load all workspaces for Super Admin.
  loadWorkspaces(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.get<Workspace[]>('api/workspaces').subscribe({
      next: (response: Workspace[]) => {
        this.workspaces = response;

        // Do not automatically select any workspace.
        this.selectedWorkspaceId = '';
        this.members = [];

        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load workspaces.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // Load members belonging to the selected workspace.
  loadMembers(workspaceId: string): void {
    if (!workspaceId) {
      this.selectedWorkspaceId = '';
      this.members = [];
      return;
    }

    this.selectedWorkspaceId = workspaceId;
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.get<WorkspaceMember[]>(`api/workspace-members/${workspaceId}`).subscribe({
      next: (response: WorkspaceMember[]) => {
        this.members = response;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load workspace members.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // Navigate to the separate Add User page.
  openAddUserPage(): void {
    if (!this.selectedWorkspaceId) return;

    this.router.navigate(['/admin/add-user'], {
      queryParams: { workspaceId: this.selectedWorkspaceId },
    });
  }

  // Update an existing member's role.
  updateMemberRole(memberId: string, role: WorkspaceRole): void {
    if (!this.selectedWorkspaceId || !this.canManageWorkspace) return;

    const targetMember = this.members.find((member) => member._id === memberId);

    if (!targetMember || targetMember.userId._id === this.currentUserId) return;

    this.apiService
      .patch<WorkspaceMember>(`api/workspace-members/${this.selectedWorkspaceId}/${memberId}`, {
        role,
      })
      .subscribe({
        next: () => this.loadMembers(this.selectedWorkspaceId),
        error: () => {
          this.errorMessage = 'Failed to update member role.';
          this.cdr.markForCheck();
        },
      });
  }

  // Remove a member from the selected workspace.
  removeMember(memberId: string): void {
    if (!this.selectedWorkspaceId || !this.canManageWorkspace) return;

    const targetMember = this.members.find((member) => member._id === memberId);

    if (!targetMember || targetMember.userId._id === this.currentUserId) return;

    if (!confirm('Are you sure you want to remove this member?')) return;

    this.apiService
      .delete<void>(`api/workspace-members/${this.selectedWorkspaceId}/${memberId}`)
      .subscribe({
        next: () => this.loadMembers(this.selectedWorkspaceId),
        error: () => {
          this.errorMessage = 'Failed to remove member.';
          this.cdr.markForCheck();
        },
      });
  }
}
