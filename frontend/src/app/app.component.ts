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

      if (this.loggedInUser && (this.router.url === '/login' || this.router.url === '/login/login')) {
        this.router.navigateByUrl(this.getPostLoginRoute(this.loggedInUser));
      } else if (!this.loggedInUser && !this.isPublicRoute(this.router.url)) {
        this.router.navigateByUrl('/login');
      }
    });

    // only do this once on app startup
    this.userService.getUserInfo().subscribe({
      error: () => {
        this.userService.loggedInUser.next(this.userService.INITIAL_USER_STATE);
      }
    });
  }

  private getPostLoginRoute(user: AuthenticatedUserModel): string {
    if (user.isAdmin() || user.isServicer()) {
      return '/dashboard';
    }

    return user.role === 'CLIENT' || user.isUser() ? '/my-reservations' : '/home';
  }

  private isPublicRoute(url: string): boolean {
    return url === '/' || url === '/login' || url === '/login/login' || url.startsWith('/booking/');
  }
}
