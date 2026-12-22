import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ApiService } from '../../../core/services/api.service';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

interface Workspace {
  _id: string;
  name: string;
  slug: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
}

@Component({
  selector: 'app-workspaces',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './workspaces.html',
  styleUrl: './workspaces.css',
})
export class Workspaces implements OnInit {
  private readonly apiService = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  workspaces: Workspace[] = [];
  isLoading = false;
  errorMessage = '';

  workspaceForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
  });

  isCreating = false;
  successMessage = '';

  ngOnInit(): void {
    // Remove the old workspace storage key.
    localStorage.removeItem('selectedWorkspaceId');

    this.loadWorkspaces();
  }

  loadWorkspaces(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.get<Workspace[]>('api/workspaces').subscribe({
      next: (response: Workspace[]) => {
        this.workspaces = response;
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

  createWorkspace(): void {
    if (this.workspaceForm.invalid) {
      this.workspaceForm.markAllAsTouched();
      return;
    }

    this.isCreating = true;
    this.errorMessage = '';
    this.successMessage = '';

    const workspaceData = this.workspaceForm.getRawValue();

    this.apiService.post<Workspace>('api/workspaces', workspaceData).subscribe({
      next: (response: Workspace) => {
        this.workspaces = [...this.workspaces, response];
        this.workspaceForm.reset();
        this.isCreating = false;
        this.successMessage = 'Workspace created successfully.';
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMessage = 'Failed to create workspace.';
        this.isCreating = false;
        this.cdr.markForCheck();
      },
    });
  }

  openOutreachHub(workspaceId: string): void {
    this.router.navigate(['/outreach-flow/home']);
  }
}
