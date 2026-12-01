import { Component, inject } from '@angular/core';
import { UserService } from '../../../../services/user.service';

@Component({
  selector: 'app-my-profile',
  styleUrl: './my-profile.component.scss',
  templateUrl: './my-profile.component.html',
})
export class MyProfileComponent {
  private readonly userService = inject(UserService);

  protected get user() {
    return this.userService.loggedInUser.getValue();
  }

  protected get displayName(): string {
    return `${this.user.firstName} ${this.user.lastName}`.trim() || this.user.email;
  }

  protected get initials(): string {
    const initials = `${this.user.firstName.charAt(0)}${this.user.lastName.charAt(0)}`.trim();
    return initials || this.user.email.charAt(0).toUpperCase();
  }

  protected get roleLabel(): string {
    switch (this.user.role) {
      case 'ADMIN':
        return 'Admin';
      case 'SERVICER':
        return 'Szolgáltató';
      case 'CLIENT':
      case 'USER':
        return 'Ügyfél';
      default:
        return this.user.role || 'Nincs megadva';
    }
  }
}
