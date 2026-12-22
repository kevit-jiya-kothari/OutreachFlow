import { Component, OnInit, inject, ChangeDetectorRef, HostListener } from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { FormsModule } from '@angular/forms';

import { ApiService } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';
import { WorkspaceContextService } from '../../../core/services/workspace-context.service';

interface Workspace {
  _id: string;
  name: string;
  slug: string;
}

interface WorkspaceMember {
  _id: string;
  workspaceId: Workspace;
  role: 'admin' | 'editor' | 'viewer';
}

@Component({
  selector: 'app-outreach-layout',
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './outreach-layout.html',
  styleUrl: './outreach-layout.css',
})
export class OutreachLayout implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly authService = inject(AuthService);
  private readonly workspaceContextService = inject(WorkspaceContextService);

  workspaces: Workspace[] = [];
  private memberships: WorkspaceMember[] = [];

  selectedWorkspaceId = '';
  selectedWorkspace: Workspace | null = null;

  selectedRole: 'admin' | 'editor' | 'viewer' | null = null;

  isLoading = false;
  errorMessage = '';

  showProfileMenu = false;
  showLogoutConfirmation = false;

  get userName(): string {
    return this.authService.getUserName();
  }

  get userInitial(): string {
    return this.userName.charAt(0).toUpperCase() || 'U';
  }

  ngOnInit(): void {
    this.loadWorkspaces();
  }

  loadWorkspaces(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.get<WorkspaceMember[]>('api/workspace-members/my-workspaces').subscribe({
      next: (response: WorkspaceMember[]) => {
        this.memberships = response.filter(
          (item: WorkspaceMember) => item.workspaceId && item.workspaceId._id,
        );

        this.workspaces = this.memberships.map((item: WorkspaceMember) => item.workspaceId);

        const savedWorkspaceId = this.workspaceContextService.getWorkspaceId();

        const savedMembership = this.memberships.find(
          (item) => item.workspaceId._id === savedWorkspaceId,
        );

        const workspaceToSelect = savedMembership ?? this.memberships[0];

        if (workspaceToSelect) {
          this.selectWorkspace(workspaceToSelect.workspaceId._id);
        } else {
          this.selectedWorkspace = null;
          this.selectedWorkspaceId = '';
          this.selectedRole = null;
          this.workspaceContextService.clearWorkspace();
        }

        this.isLoading = false;
        this.cdr.detectChanges();
      },

      error: () => {
        this.errorMessage = 'Failed to load workspaces.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  selectWorkspace(workspaceId: string): void {
    const membership = this.findMembership(workspaceId);

    if (!membership) return;

    this.selectedWorkspaceId = membership.workspaceId._id;
    this.selectedWorkspace = membership.workspaceId;
    this.selectedRole = membership.role;

    this.workspaceContextService.setWorkspace(
      membership.workspaceId._id,
      membership.role as 'editor' | 'viewer',
    );

    this.cdr.detectChanges();
  }

  private findMembership(workspaceId: string): WorkspaceMember | undefined {
    return this.memberships.find((item) => item.workspaceId._id === workspaceId);
  }

  get isAdmin(): boolean {
    return this.selectedRole === 'admin';
  }

  goToAdminPortal(): void {
    if (!this.isAdmin) return;

    this.router.navigate(['/admin/workspaces']);
  }

  toggleProfileMenu(): void {
    this.showProfileMenu = !this.showProfileMenu;
  }

  openLogoutConfirmation(): void {
    this.showProfileMenu = false;
    this.showLogoutConfirmation = true;
  }

  cancelLogout(): void {
    this.showLogoutConfirmation = false;
  }

  confirmLogout(): void {
    this.showLogoutConfirmation = false;

    this.authService.logout();
    this.workspaceContextService.clearWorkspace();

    this.router.navigate(['/login']);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;

    if (target instanceof Element && !target.closest('.profile-menu-container')) {
      this.showProfileMenu = false;
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.showLogoutConfirmation) {
      this.cancelLogout();
    }
  }
}
