import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthenticatedUserModel } from '../../../../models/authenticated-user.model';
import { UserService } from '../../../../services/user.service';
import { DEMO_SERVICERS, DEMO_SERVICES, DemoServicer, DemoService } from './service-demo-data';

type ServiceSortKey =
  | 'id'
  | 'servicerName'
  | 'name'
  | 'description'
  | 'price'
  | 'minParticipants'
  | 'maxParticipants';

@Component({
  imports: [DecimalPipe, FormsModule, RouterLink],
  selector: 'app-service-list',
  styleUrl: './service-list.component.scss',
  templateUrl: './service-list.component.html',
})
export class ServiceListComponent {
  private readonly userService = inject(UserService);

  protected selectedServicerId: number | 'ALL' = 'ALL';
  protected sortColumn: ServiceSortKey = 'name';
  protected sortDirection: 'asc' | 'desc' = 'asc';

  protected get currentUser(): AuthenticatedUserModel {
    return this.userService.loggedInUser.getValue();
  }

  protected get isAdmin(): boolean {
    return this.currentUser.isAdmin();
  }

  protected get isServicer(): boolean {
    return this.currentUser.isServicer();
  }

  protected get servicers(): DemoServicer[] {
    if (this.isAdmin) {
      return DEMO_SERVICERS;
    }

    return this.isServicer
      ? [{
          id: this.currentUser.id,
          name: `${this.currentUser.firstName} ${this.currentUser.lastName}`.trim(),
          email: this.currentUser.email,
        }]
      : [];
  }

  protected get services(): DemoService[] {
    let services: DemoService[];

    if (this.isAdmin) {
      services = this.selectedServicerId === 'ALL'
        ? DEMO_SERVICES
        : DEMO_SERVICES.filter((service) => service.servicerId === this.selectedServicerId);
    } else if (this.isServicer) {
      const ownServices = DEMO_SERVICES.filter((service) => service.servicerId === 101);
      services = ownServices.map((service) => ({
        ...service,
        servicerId: this.currentUser.id,
        servicerName: `${this.currentUser.firstName} ${this.currentUser.lastName}`.trim(),
      }));
    } else {
      services = [];
    }

    return services.sort((left, right) => {
      const leftValue = left[this.sortColumn];
      const rightValue = right[this.sortColumn];
      const comparison = typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : String(leftValue ?? '').localeCompare(
            String(rightValue ?? ''),
            'hu',
            { sensitivity: 'base', numeric: true },
          );

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  protected sortBy(column: ServiceSortKey): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      return;
    }

    this.sortColumn = column;
    this.sortDirection = 'asc';
  }
}
