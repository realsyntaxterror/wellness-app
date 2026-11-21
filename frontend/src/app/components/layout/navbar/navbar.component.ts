import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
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
  protected isNavbarExpanded = false;

  get isAdmin(): boolean {
    return this.userService
      .loggedInUser
      .getValue()
      .isAdmin();
  }

  get isServicer(): boolean {
    return this.userService
      .loggedInUser
      .getValue()
      .isServicer();
  }

  protected toggleNavbar(): void {
    this.isNavbarExpanded = !this.isNavbarExpanded;
  }

  protected closeNavbar(): void {
    this.isNavbarExpanded = false;
  }
}
