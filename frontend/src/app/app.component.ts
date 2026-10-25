import {Component, ChangeDetectionStrategy, OnInit, inject} from '@angular/core';
import {AuthenticatedUserDetailsModel} from "./models/authenticated-user-details.model";
import {UserService} from "./services/user.service";
import {Router} from "@angular/router";

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent implements OnInit {
  title = 'wellness-app';

  public loggedInUser: AuthenticatedUserDetailsModel | null = null;

  private userService: UserService = inject(UserService);
  private router: Router = inject(Router);

  ngOnInit(): void {
    this.getUserInfo();

    this.userService.loggedInUser.subscribe(
      (user) => {
        this.checkUser(user);
      },
    );
  }

  public getUserInfo(): void {
    this.userService.getUserInfo().subscribe({
      next: (user) => {
        this.checkUser(user);
      },
      error: () => {
        //users/me elszáll, ha nem vagyok bejelentkezve
        this.loggedInUser = null;
        this.router.navigate(['']);
      }
    });
  }

  private checkUser(user: AuthenticatedUserDetailsModel): void {
    if (user) {
      this.loggedInUser = {
        ...user,
        isAdmin(): boolean {
          return this.role === 'ADMIN';
        },
        isServicer(): boolean {
          return this.role === 'SERVICER';
        },
        isUser(): boolean {
          return this.role === 'USER';
        },
        isLoggedIn(): boolean {
          return true;
        },
      };

      this.userService.loggedInUser.next(this.loggedInUser);
      if (this.router.url === '/login') {
        this.router.navigate(['home']);
      }
    }
  }

}
