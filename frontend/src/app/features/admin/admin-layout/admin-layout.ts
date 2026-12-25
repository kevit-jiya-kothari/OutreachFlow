import { Component, DestroyRef, HostListener, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-admin-layout',
  styleUrl: './admin-layout.css',
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  showLogoutConfirmation = false;
  showProfileMenu = false;
  adminName: string = this.authService.getUserName();

  constructor() {
    // Close the dropdown whenever navigation occurs.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.showProfileMenu = false;
      });
  }

  // Close the dropdown when clicking anywhere outside it.
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target;

    if (target instanceof Element && !target.closest('.profile-menu-container')) {
      this.showProfileMenu = false;
    }
  }

  toggleProfileMenu(): void {
    this.showProfileMenu = !this.showProfileMenu;
  }

  requestLogout(): void {
    this.showProfileMenu = false;
    this.showLogoutConfirmation = true;
  }

  logout(): void {
    this.authService.logout();
    this.showLogoutConfirmation = false;
    this.router.navigate(['/login']);
  }
}
