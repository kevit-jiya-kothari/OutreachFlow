import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

type WorkspaceRole = 'editor' | 'viewer';

@Component({
  selector: 'app-add-user',
  imports: [ReactiveFormsModule],
  templateUrl: './add-user.html',
  styleUrl: './add-user.css',
})
export class AddUser {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);

  workspaceId: string = this.route.snapshot.queryParamMap.get('workspaceId') ?? '';

  isSubmitting: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  userForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['viewer' as WorkspaceRole, Validators.required],
  });

  addUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    if (!this.workspaceId) {
      this.errorMessage = 'Workspace not selected.';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    const userData = this.userForm.getRawValue();

    this.apiService.post<unknown>(`api/workspace-members/${this.workspaceId}`, userData).subscribe({
      next: () => {
        this.successMessage = 'User added successfully.';
        this.isSubmitting = false;

        setTimeout(() => {
          this.router.navigate(['/admin/workspace-users']);
        }, 1000);
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to add user. Please try again.';
        this.isSubmitting = false;
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/admin/workspace-users']);
  }
}
