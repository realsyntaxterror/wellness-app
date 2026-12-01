import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIf } from '@angular/common';
import { UserService } from '../../../services/user.service';

@Component({
  selector: 'app-navbar',
  imports: [
    RouterLink,
    NgIf
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  protected isNavbarExpanded = false;
  protected isLoggingOut = false;
  protected logoutError = '';

  get currentUser() {
    return this.userService.loggedInUser.getValue();
  }

  get isAdmin(): boolean {
    return this.currentUser.isAdmin();
  }

  get isServicer(): boolean {
    return this.currentUser.isServicer();
  }

  get isClient(): boolean {
    return this.currentUser.role === 'CLIENT' || this.currentUser.isUser();
  }

  get userTypeLabel(): string {
    if (this.currentUser.isAdmin()) {
      return 'Admin';
    }
    if (this.currentUser.isServicer()) {
      return 'Szolgáltató';
    }
    return this.currentUser.role;
  }

  protected logout(): void {
    if (this.isLoggingOut) {
      return;
    }

    this.isLoggingOut = true;
    this.logoutError = '';

    this.userService.logout().subscribe({
      next: () => {
        this.closeNavbar();
        void this.router.navigateByUrl('/login');
      },
      error: () => {
        this.logoutError = 'A kijelentkezés nem sikerült. Próbáld újra.';
        this.isLoggingOut = false;
      },
    });
  }

  protected toggleNavbar(): void {
    this.isNavbarExpanded = !this.isNavbarExpanded;
  }

  protected closeNavbar(): void {
    this.isNavbarExpanded = false;
  }
}
