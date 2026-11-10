import {ChangeDetectorRef, Component, inject} from '@angular/core';
import {UserService} from "../../../services/user.service";
import {RouterLink} from "@angular/router";
import {NgIf} from '@angular/common';
import {HeaderComponent} from "../../shared-components/header/header.component";

@Component({
  imports: [
    RouterLink,
    NgIf,
    HeaderComponent
  ],
  selector: 'app-home',
  styleUrl: './home.component.scss',
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private readonly userService: UserService = inject(UserService);
  private readonly cdr = inject(ChangeDetectorRef);

  protected message: string = '';

  get isAdmin():boolean {
    return this.userService.loggedInUser.getValue().isAdmin();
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
