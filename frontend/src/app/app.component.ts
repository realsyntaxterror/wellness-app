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
    // weboldal betöltés esetén a felhasználói adatok lekérése
    this.userService.getUserInfo().subscribe();
  }
}
