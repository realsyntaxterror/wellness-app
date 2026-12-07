import {Component, OnInit, inject} from '@angular/core';
import {AuthenticatedUserModel} from './models/authenticated-user.model';
import {UserService} from './services/user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {
  loggedInUser: AuthenticatedUserModel | null = null;

  private userService = inject(UserService);

  ngOnInit(): void {
    this.userService.loggedInUser.subscribe((user) => {
      this.loggedInUser = user && user.isLoggedIn() ? user : null;

    });

    // only do this once on app startup
    this.userService.getUserInfo().subscribe({
      error: () => {
        this.userService.loggedInUser.next(this.userService.INITIAL_USER_STATE);
      }
    });
  }
}
