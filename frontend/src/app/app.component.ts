import {Component, OnInit, inject} from '@angular/core';
import {AuthenticatedUserModel} from './models/authenticated-user.model';
import {UserService} from './services/user.service';
import {Router} from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {
  loggedInUser: AuthenticatedUserModel | null = null;

  private userService = inject(UserService);
  private router = inject(Router);

  ngOnInit(): void {
    this.userService.loggedInUser.subscribe((user) => {
      this.loggedInUser = user && user.isLoggedIn() ? user : null;

      if (this.loggedInUser) {
        if (this.router.url === '/login' || this.router.url === '/') {
          this.router.navigateByUrl('/home');
        }
      } else {
        if (this.router.url !== '/login') {
          this.router.navigateByUrl('/login');
        }
      }
    });

    this.getUserInfo();
  }

  public getUserInfo(): void {
    this.userService.getUserInfo().subscribe({
      next: (user) => {
        const authUser: AuthenticatedUserModel = {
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

        this.userService.loggedInUser.next(authUser);
      },
      error: () => {
        this.userService.loggedInUser.next(this.userService.INITIAL_USER_STATE);
      }
    });
  }
}
