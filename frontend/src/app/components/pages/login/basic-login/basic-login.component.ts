import {Component, inject} from '@angular/core';
import {UserService} from "../../../../services/user.service";
import {FormsModule, NgForm} from "@angular/forms";
import {Router} from "@angular/router";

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
  private router: Router = inject(Router);

  public form = {
    email: '',
    password: '',
  };

  public basicLogin(loginForm: NgForm) {
    this.userService.basicLogin(loginForm.value).subscribe({
      next: (user) => {
        this.userService.loggedInUser.next({
          ...user,
          isAdmin: () => user.role === 'ADMIN',
          isServicer: () => user.role === 'SERVICER',
          isUser: () => user.role === 'USER',
          isLoggedIn: () => true
        });

        const destination = user.isAdmin() || user.isServicer()
          ? '/dashboard'
          : user.role === 'CLIENT' || user.isUser()
            ? '/my-reservations'
            : '/home';
        this.router.navigateByUrl(destination);
      }
    });
  }
}
