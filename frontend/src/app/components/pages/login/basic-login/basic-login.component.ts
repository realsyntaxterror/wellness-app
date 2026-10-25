import {Component, inject} from '@angular/core';
import {UserService} from "../../../../services/user.service";
import {FormsModule, NgForm} from "@angular/forms";

@Component({
  imports: [
    FormsModule
  ],
  selector: 'app-basic-login',
  styleUrl: './basic-login.component.scss',
  templateUrl: './basic-login.component.html',
})
export class BasicLoginComponent {
  private userService: UserService = inject(UserService);

  public form = {
    email: '',
    password: '',
  };

  public basicLogin(loginForm: NgForm) {
    this.userService.basicLogin(loginForm.value).subscribe();
  }
}
