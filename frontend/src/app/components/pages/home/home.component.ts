import {ChangeDetectorRef, Component, inject} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {UserService} from "../../../services/user.service";
import {RouterLink} from "@angular/router";

@Component({
  imports: [
    RouterLink
  ],
  selector: 'app-home',
  styleUrl: './home.component.scss',
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private userService: UserService = inject(UserService);
  private cdr = inject(ChangeDetectorRef);

  protected message: string = '';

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
