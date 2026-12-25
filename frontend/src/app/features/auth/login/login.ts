import { Component, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { EMPTY, catchError, finalize, switchMap, tap } from 'rxjs';
import { AuthService, LoginRequest } from '../../../core/services/auth.service';
import { WorkspaceMemberService } from '../../../core/services/workspace-member.service';
import { WorkspaceContextService } from '../../../core/services/workspace-context.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly workspaceMemberService = inject(WorkspaceMemberService);
  private readonly workspaceContextService = inject(WorkspaceContextService);

  errorMessage = '';
  isLoading = false;
  showPassword = false;

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    const loginData: LoginRequest = this.loginForm.getRawValue();

    this.authService
      .login(loginData)
      .pipe(
        switchMap((response) => {
          if (response.user.isSuperAdmin) {
            this.router.navigate(['/admin']);
            return EMPTY;
          }

          return this.workspaceMemberService.getMyWorkspaces().pipe(
            tap((workspaces) => {
              if (workspaces.length === 0) {
                this.errorMessage = 'No workspace access assigned. Contact your administrator.';
                return;
              }

              if (workspaces.length === 1) {
                const membership = workspaces[0];

                this.workspaceContextService.setWorkspace(
                  membership.workspaceId._id,
                  membership.role,
                );

                this.router.navigate(['/outreach-flow/home']);
                return;
              }

              sessionStorage.setItem('workspace_memberships', JSON.stringify(workspaces));

              this.router.navigate(['/select-workspace']);
            }),
            catchError(() => {
              this.errorMessage = 'Unable to retrieve your workspaces.';
              return EMPTY;
            }),
          );
        }),
        catchError((error: HttpErrorResponse) => {
          if (error.status === 401) {
            this.errorMessage = 'Invalid email or password.';
          } else if (error.status === 403) {
            this.errorMessage =
              error.error?.message || 'Please activate your account before logging in.';
          } else if (error.status === 0) {
            this.errorMessage = 'Unable to connect to the server. Please try again.';
          } else if (error.status >= 500) {
            this.errorMessage = 'Something went wrong on the server. Please try again.';
          } else {
            this.errorMessage = error.error?.message || 'Something went wrong. Please try again.';
          }

          return EMPTY;
        }),
        finalize(() => {
          this.isLoading = false;
        }),
      )
      .subscribe();
  }
}
