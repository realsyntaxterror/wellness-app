import {Component, computed, inject} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../../services/user.service';
import {toSignal} from "@angular/core/rxjs-interop";
import {adminNavItems, clientNavItems, guestNavItems, NavItem, servicerNavItems} from "./navbar-routes/navbar-routes";

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})


export class NavbarComponent {

  private readonly userService = inject(UserService);
  private readonly router = inject(Router);
  protected isNavbarExpanded = false;
  protected isLoggingOut = false;
  protected logoutError = '';

  readonly currentUser = toSignal(
    this.userService.loggedInUser,
    { initialValue: this.userService.loggedInUser.value }
  );

  readonly NavBarItems = computed<NavItem[]>(() => {
    const user = this.currentUser();

    if (user.isAdmin()) return adminNavItems;
    if (user.isServicer()) return servicerNavItems;
    if (user.isClient()) return clientNavItems;
    return guestNavItems;
  });

  get homeRoute(): string {
    if (!this.currentUser().isLoggedIn()) {
      return '/public-home';
    }

    if (this.isAdmin) {
      return '/admin';
    }

    if (this.isClient) {
      return '/home';
    }

    if (this.isServicer) {
      return '/home'
    }

    return '/home';
  }

  get isAdmin(): boolean {
    return this.currentUser().isAdmin();
  }

  get isServicer(): boolean {
    return this.currentUser().isServicer();
  }

  get isClient(): boolean {
    return this.currentUser().isClient();
  }

  get userTypeLabel(): string {
    if (this.currentUser().isAdmin()) {
      return 'Admin';
    }
    if (this.currentUser().isServicer()) {
      return 'Szolgáltató';
    }
    if (this.currentUser().isClient()) {
      return 'Ügyfél';
    }
    return this.currentUser().role;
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
        this.isLoggingOut = false;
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

