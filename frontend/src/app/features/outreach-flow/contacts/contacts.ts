import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription, distinctUntilChanged } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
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

interface Contact {
  _id: string;
  name: string;
  email: string;
  phone: string;
  tags: ('lead' | 'premium' | 'VIP')[];
  workspaceId: string;
  createdBy: string;
}

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  tags: ('lead' | 'premium' | 'VIP')[];
}

@Component({
  selector: 'app-contacts',
  imports: [CommonModule, FormsModule],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css',
})
export class Contacts implements OnInit, OnDestroy {
  private readonly apiService = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly workspaceContextService = inject(WorkspaceContextService);

  private memberships: WorkspaceMember[] = [];
  private workspaceSubscription?: Subscription;

  workspaces: Workspace[] = [];
  contacts: Contact[] = [];

  selectedWorkspaceId = '';
  selectedRole: 'admin' | 'editor' | 'viewer' | null = null;

  isLoading = false;
  isSaving = false;

  errorMessage = '';
  successMessage = '';

  editingContactId: string | null = null;

  contactForm: ContactForm = {
    name: '',
    email: '',
    phone: '',
    tags: [],
  };

  ngOnInit(): void {
    this.loadWorkspaces();
  }

  ngOnDestroy(): void {
    this.workspaceSubscription?.unsubscribe();
  }

  // LOAD USER WORKSPACES
  loadWorkspaces(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.get<WorkspaceMember[]>('api/workspace-members/my-workspaces').subscribe({
      next: (response: WorkspaceMember[]) => {
        this.memberships = response.filter((item: WorkspaceMember) => item.workspaceId);

        this.workspaces = this.memberships.map((item: WorkspaceMember) => item.workspaceId);

        // SUBSCRIBE TO WORKSPACE CHANGES
        this.workspaceSubscription = this.workspaceContextService.workspace$
          .pipe(
            distinctUntilChanged(
              (previous, current) =>
                previous?.workspaceId === current?.workspaceId && previous?.role === current?.role,
            ),
          )
          .subscribe((workspace) => {
            if (workspace) {
              this.loadContacts(workspace.workspaceId);
            } else {
              this.selectedWorkspaceId = '';
              this.selectedRole = null;
              this.contacts = [];
              this.resetForm();
              this.isLoading = false;
              this.cdr.markForCheck();
            }
          });

        // VALIDATE CURRENT WORKSPACE
        const savedWorkspaceId = this.workspaceContextService.getWorkspaceId();

        const membership =
          this.memberships.find((item) => item.workspaceId._id === savedWorkspaceId) ??
          this.memberships[0];

        if (membership) {
          if (membership.workspaceId._id !== savedWorkspaceId) {
            this.workspaceContextService.setWorkspace(
              membership.workspaceId._id,
              membership.role as 'editor' | 'viewer',
            );
          }
        } else {
          this.workspaceContextService.clearWorkspace();
        }

        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load workspaces.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // LOAD CONTACTS
  loadContacts(workspaceId: string): void {
    const membership = this.memberships.find((item) => item.workspaceId._id === workspaceId);

    if (!membership) {
      this.errorMessage = 'You are not a member of this workspace.';
      this.contacts = [];
      this.selectedRole = null;
      this.isLoading = false;
      this.cdr.markForCheck();
      return;
    }

    this.selectedWorkspaceId = workspaceId;
    this.selectedRole = membership.role;

    this.contacts = [];
    this.errorMessage = '';
    this.successMessage = '';
    this.isLoading = true;

    this.resetForm();

    this.apiService.get<Contact[]>(`api/contacts?workspaceId=${workspaceId}`).subscribe({
      next: (response: Contact[]) => {
        this.contacts = response;
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to load contacts.';
        this.isLoading = false;
        this.cdr.markForCheck();
      },
    });
  }

  // CHECK CONTACT MANAGEMENT PERMISSION
  get canManageContacts(): boolean {
    return this.selectedRole === 'admin' || this.selectedRole === 'editor';
  }

  // CHECK VIEWER ROLE
  get isViewer(): boolean {
    return this.selectedRole === 'viewer';
  }

  // CREATE OR UPDATE CONTACT
  saveContact(): void {
    if (!this.canManageContacts) return;

    if (!this.selectedWorkspaceId) {
      this.errorMessage = 'Please select a workspace.';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    const request = this.editingContactId
      ? this.apiService.put<Contact>(
          `api/contacts/${this.editingContactId}?workspaceId=${this.selectedWorkspaceId}`,
          this.contactForm,
        )
      : this.apiService.post<Contact>(
          `api/contacts?workspaceId=${this.selectedWorkspaceId}`,
          this.contactForm,
        );

    request.subscribe({
      next: () => {
        this.successMessage = this.editingContactId
          ? 'Contact updated successfully.'
          : 'Contact created successfully.';

        this.resetForm();
        this.loadContacts(this.selectedWorkspaceId);
        this.isSaving = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to save contact.';
        this.isSaving = false;
        this.cdr.markForCheck();
      },
    });
  }

  // EDIT CONTACT
  editContact(contact: Contact): void {
    if (!this.canManageContacts) return;

    this.editingContactId = contact._id;

    this.contactForm = {
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      tags: [...contact.tags],
    };

    this.errorMessage = '';
    this.successMessage = '';
  }

  // DELETE CONTACT
  deleteContact(contactId: string): void {
    if (!this.canManageContacts || !this.selectedWorkspaceId) return;

    if (!confirm('Are you sure you want to delete this contact?')) {
      return;
    }

    this.apiService
      .delete<Contact>(`api/contacts/${contactId}?workspaceId=${this.selectedWorkspaceId}`)
      .subscribe({
        next: () => {
          this.successMessage = 'Contact deleted successfully.';
          this.loadContacts(this.selectedWorkspaceId);
          this.cdr.markForCheck();
        },
        error: () => {
          this.errorMessage = 'Failed to delete contact.';
          this.cdr.markForCheck();
        },
      });
  }

  // HANDLE TAG SELECTION
  toggleTag(tag: 'lead' | 'premium' | 'VIP'): void {
    if (!this.canManageContacts) return;

    if (this.contactForm.tags.includes(tag)) {
      this.contactForm.tags = this.contactForm.tags.filter((item: string) => item !== tag);
    } else {
      this.contactForm.tags.push(tag);
    }
  }

  // RESET FORM
  resetForm(): void {
    this.editingContactId = null;

    this.contactForm = {
      name: '',
      email: '',
      phone: '',
      tags: [],
    };
  }
}
