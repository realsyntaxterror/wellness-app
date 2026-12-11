import {ChangeDetectorRef, Component, inject, OnInit, signal} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthenticatedUserModel } from '../../../../models/authenticated-user.model';
import { UserService } from '../../../../services/user.service';
import {ServiceListItemModel} from "./model/service-list-item-model";
import {ServiceService} from "../../../../services/service.service";
import {ServicerOptionModel} from "./model/servicer-option-model";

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
export class ServiceListComponent implements OnInit{
  private readonly userService = inject(UserService);
  private readonly serviceService = inject(ServiceService);

  protected serviceList = signal<ServiceListItemModel[]>([]);
  protected servicerOptions = signal<ServicerOptionModel[]>([]);
  protected selectedServicerId: number | 'ALL' = 'ALL';
  protected sortColumn: ServiceSortKey = 'name';
  protected sortDirection: 'asc' | 'desc' = 'asc';

  ngOnInit() {
    this.getServices();
    this.getServicers();
  }

  protected getServices() {
    this.serviceService.getServices().subscribe({
      next: data => {
        this.serviceList.set(data);
      },
      error: error => console.error('Failed to load services', error),
    });
  }

  protected getServicers() {
    this.serviceService.getServicers().subscribe({
      next: data => {
        this.servicerOptions.set(data);
      },
      error: error => console.error('Failed to load servicers', error),
    });
  }

  protected get currentUser(): AuthenticatedUserModel {
    return this.userService.loggedInUser.getValue();
  }

  protected get isAdmin(): boolean {
    return this.currentUser.isAdmin();
  }

  protected get isServicer(): boolean {
    return this.currentUser.isServicer();
  }

  protected get services(): ServiceListItemModel[] {
    const services =
      this.selectedServicerId === 'ALL'
        ? this.serviceList()
        : this.serviceList().filter(
          (service) => service.servicer.id === this.selectedServicerId,
        );

    return [...services].sort((left, right) => {
      let comparison: number;

      if (this.sortColumn === 'servicerName') {
        comparison = (left.servicer.name ?? '').localeCompare(
          right.servicer.name ?? '',
          'hu',
          { sensitivity: 'base', numeric: true },
        );
      } else {
        const leftValue = left[this.sortColumn as Exclude<ServiceSortKey, 'servicerName'>];
        const rightValue = right[this.sortColumn as Exclude<ServiceSortKey, 'servicerName'>];

        comparison =
          typeof leftValue === 'number' && typeof rightValue === 'number'
            ? leftValue - rightValue
            : String(leftValue ?? '').localeCompare(
              String(rightValue ?? ''),
              'hu',
              { sensitivity: 'base', numeric: true },
            );
      }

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
