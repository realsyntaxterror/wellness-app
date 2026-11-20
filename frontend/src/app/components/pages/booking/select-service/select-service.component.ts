import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

type PublicService = {
  id: number;
  name: string;
  description: string;
  price: number;
};

@Component({
  imports: [],
  selector: 'app-select-service',
  styleUrl: './select-service.component.scss',
  templateUrl: './select-service.component.html',
})
export class SelectServiceComponent {
  private readonly router = inject(Router);
  protected readonly selectedServiceIds = new Set<number>();

  protected readonly services: PublicService[] = [
    {
      id: 1,
      name: 'Frissítő masszázs',
      description: 'Teljes testet átmozgató, frissítő masszázs a mindennapi feszültség oldására.',
      price: 12000,
    },
    {
      id: 2,
      name: 'Jóga kezdőknek',
      description: 'Nyugodt tempójú, bevezető jógaóra kezdők számára.',
      price: 4500,
    },
    {
      id: 3,
      name: 'Szaunaprogram',
      description: 'Vezetett szaunaprogram pihentető illóolajokkal.',
      price: 6000,
    },
    {
      id: 4,
      name: 'Aromaterápiás kezelés',
      description: 'Relaxáló kezelés természetes illóolajok felhasználásával.',
      price: 15000,
    },
  ];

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
