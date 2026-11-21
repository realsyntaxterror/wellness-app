import {ChangeDetectorRef, Component, inject} from '@angular/core';
import {RouterLink} from "@angular/router";
import {UserService} from "../../../services/user.service";

@Component({
    imports: [
        RouterLink
    ],
  selector: 'app-header',
  styleUrl: './header.component.scss',
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  private readonly userService: UserService = inject(UserService);
  private readonly cdr = inject(ChangeDetectorRef);

  protected message: string = '';

  protected get currentUserName(): string {
    const user = this.userService.loggedInUser.value;
    return `${user.firstName} ${user.lastName}`.trim() || user.email;
  }

  protected get currentUserEmail(): string {
    const user = this.userService.loggedInUser.value;
    return user.email;
  }

  protected logout(): void {
    this.userService.logout().subscribe({
      next: () => {

      },
      error: err => {

      }
    });
  }

  adminButton() {
    this.userService.adminButton().subscribe({
      next: (response: { message: string }) => {
        this.message = response.message;
        this.cdr.detectChanges();
      }
    });
  }
}
