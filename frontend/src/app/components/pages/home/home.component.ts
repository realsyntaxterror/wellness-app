import {ChangeDetectorRef, Component, inject} from '@angular/core';
import {UserService} from "../../../services/user.service";
import {RouterLink} from "@angular/router";
import {NgIf} from '@angular/common';
import {DashboardComponent} from "../adminpage/dashboard/dashboard.component";
import {MyreservationsListComponent} from "../adminpage/myreservations-list/myreservations-list.component";

@Component({
  imports: [
    DashboardComponent,
    MyreservationsListComponent
  ],
  selector: 'app-home',
  styleUrl: './home.component.scss',
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private readonly userService: UserService = inject(UserService);

  protected readonly user = this.userService.loggedInUser.getValue();
}
