import { Injectable, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  user: {
    id: string;
    name: string;
    email: string;
    isSuperAdmin: boolean;
  };
}

export interface ActivateAccountRequest {
  token: string;
  password: string;
}

export interface ActivateAccountResponse {
  message: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface AuthMessageResponse {
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiService = inject(ApiService);
  private readonly tokenKey: string = 'access_token';

  login(data: LoginRequest): Observable<LoginResponse> {
    return this.apiService.post<LoginResponse>('api/auth/login', data).pipe(
      tap((response) => {
        localStorage.setItem(this.tokenKey, response.access_token);
        localStorage.setItem('is_super_admin', String(response.user.isSuperAdmin));
        localStorage.setItem('user_name', response.user.name);
        localStorage.setItem('user_email', response.user.email);
      }),
    );
  }

  activateAccount(data: ActivateAccountRequest): Observable<ActivateAccountResponse> {
    return this.apiService.post<ActivateAccountResponse>('api/auth/activate-account', data);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem('is_super_admin');
    localStorage.removeItem('user_name');
    localStorage.removeItem('user_email');
    localStorage.removeItem('selected_workspace_id');
    localStorage.removeItem('selected_workspace_role');
    sessionStorage.removeItem('workspace_memberships');
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUserName(): string {
    return localStorage.getItem('user_name') ?? 'Admin';
  }

  getUserEmail(): string {
    return localStorage.getItem('user_email') ?? '';
  }

  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  getUserId(): string | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return payload.sub ?? null;
    } catch {
      return null;
    }
  }

  forgotPassword(data: ForgotPasswordRequest): Observable<AuthMessageResponse> {
    return this.apiService.post<AuthMessageResponse>('api/auth/forgot-password', data);
  }

  resetPassword(data: ResetPasswordRequest): Observable<AuthMessageResponse> {
    return this.apiService.post<AuthMessageResponse>('api/auth/reset-password', data);
  }

  isSuperAdmin(): boolean {
    return localStorage.getItem('is_super_admin') === 'true';
  }
}
