import {ChangeDetectorRef, Component, inject} from '@angular/core';
import {BasicLoginComponent} from "./basic-login/basic-login.component";
import {UserService} from "../../../services/user.service";
import {RouterLink} from "@angular/router";

@Component({
  imports: [
    BasicLoginComponent,
    RouterLink
  ],
  selector: 'app-login',
  styleUrl: './login.component.scss',
  templateUrl: './login.component.html',
})
export class LoginComponent {
  message : string = "";
  private cdr = inject(ChangeDetectorRef);

  userService: UserService = inject(UserService)

  publicButton() {
    this.userService.publicButton().subscribe({
      next: (response: { message: string }) => {
        this.message = response.message;
        this.cdr.detectChanges();
      }
    });
  }
}
