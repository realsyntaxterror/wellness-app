import { Component, inject } from '@angular/core';
import { UserService } from '../../../../services/user.service';

@Component({
  imports: [],
  selector: 'app-dashboard',
  styleUrl: './dashboard.component.scss',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  private readonly userService = inject(UserService);

  protected readonly user = this.userService.loggedInUser.getValue();
  protected readonly reportEndpointUnavailable =
    'A backend ReportController még nem érhető el. A riportadatokat nem lehet jelenleg lekérni.';
}
