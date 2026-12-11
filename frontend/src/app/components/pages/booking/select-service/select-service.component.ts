import {Component, inject, OnInit, signal} from '@angular/core';
import { Router } from '@angular/router';
import {BookingService} from "../../../../services/booking.service";
import {ServiceDisplayModel} from "./model/service-display-model";

@Component({
  imports: [],
  selector: 'app-select-service',
  styleUrl: './select-service.component.scss',
  templateUrl: './select-service.component.html',
})
export class SelectServiceComponent implements OnInit{
  private readonly router = inject(Router);
  protected readonly selectedServiceIds = new Set<number>();
  private readonly bookingService = inject(BookingService);


  protected services = signal<ServiceDisplayModel[]>([]);

  ngOnInit() {
    this.bookingService.getServiceDisplays().subscribe({
      next: services => {
        this.services.set(services);
      }
    });
  }

  private readonly priceFormatter = new Intl.NumberFormat('hu-HU', {
    maximumFractionDigits: 0,
  });

  protected formatPrice(price: number): string {
    return this.priceFormatter.format(price);
  }

  protected toggleService(serviceId: number): void {
    if (this.selectedServiceIds.has(serviceId)) {
      this.selectedServiceIds.delete(serviceId);
      return;
    }

    this.selectedServiceIds.add(serviceId);
  }

  protected isSelected(serviceId: number): boolean {
    return this.selectedServiceIds.has(serviceId);
  }

  protected continueToSessions(): void {
    const serviceIds = [...this.selectedServiceIds];
    if (serviceIds.length === 0) {
      return;
    }

    void this.router.navigate(
      ['/booking/select-session', serviceIds[0]],
      { queryParams: { serviceIds: serviceIds.join(',') } },
    );
  }
}
