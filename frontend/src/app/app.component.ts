import { Component, ChangeDetectionStrategy } from '@angular/core';
import {NgForm} from "@angular/forms";
import {UserService} from "./services/user.service";

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent {
  title = 'frontend';

  constructor(
    private userService: UserService,
  ) {
  }

  public form = {
    email: '',
    password: '',
  };

  public basicLogin(loginForm: NgForm) {
    this.userService.basicLogin(loginForm.value).subscribe();
  }
}
