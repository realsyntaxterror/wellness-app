import { Component } from '@angular/core';
import {BasicLoginComponent} from "./basic-login/basic-login.component";

@Component({
  imports: [
    BasicLoginComponent
  ],
  selector: 'app-login',
  styleUrl: './login.component.scss',
  templateUrl: './login.component.html',
})
export class LoginComponent {
}
