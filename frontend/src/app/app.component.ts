import {Component, OnInit, inject} from '@angular/core';
import {UserService} from './services/user.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: false
})
export class AppComponent implements OnInit {

  private userService = inject(UserService);

  ngOnInit(): void {
    // weboldal újratöltés esetén a felhasználó betöltése
    this.userService.getUserInfo().subscribe({
      error: () => {
        this.userService.loggedInUser.next(this.userService.INITIAL_USER_STATE);
      }
    });
  }
}
