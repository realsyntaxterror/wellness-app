import {Component, inject} from '@angular/core';
import {UserService} from "../../../../services/user.service";
import {FormsModule, NgForm} from "@angular/forms";
import {ActivatedRoute, Router} from "@angular/router";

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
  private route = inject(ActivatedRoute);

  public form = {
    email: '',
    password: '',
  };

  public basicLogin(loginForm: NgForm) {
    this.userService.basicLogin(loginForm.value).subscribe({
      next: (user) => {
        if (!user.isLoggedIn()) return;
        if (this.route.snapshot.queryParamMap.get('reason') === 'google_link_required') {
          this.userService.googleLogin();
        } else {
          this.router.navigateByUrl('/home');
        }
      }
    });
  }

  public googleLogin(): void {
    this.userService.googleLogin();
  }
}
