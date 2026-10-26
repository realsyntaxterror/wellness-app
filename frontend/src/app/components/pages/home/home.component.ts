import {Component, inject} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {UserService} from "../../../services/user.service";

@Component({
  imports: [],
  selector: 'app-home',
  styleUrl: './home.component.scss',
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private http: HttpClient = inject(HttpClient);
  private userService: UserService = inject(UserService);

  logout(): void {
    this.userService.logout().subscribe({
      next: () => {

      },
      error: err => {

      }
    });
  }
}
