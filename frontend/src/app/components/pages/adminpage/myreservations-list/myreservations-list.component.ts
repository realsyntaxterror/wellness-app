import { Component } from '@angular/core';
import { DecimalPipe } from '@angular/common';

type ReservationStatus = 'CONFIRMED' | 'PENDING' | 'CANCELLED';

type Reservation = {
  id: number;
  date: string;
  serviceName: string;
  time: string;
  price: number;
  status: ReservationStatus;
};

type ReservationSortKey = 'date' | 'serviceName' | 'time' | 'price' | 'status';

@Component({
  imports: [DecimalPipe],
  selector: 'app-myreservations-list',
  styleUrl: './myreservations-list.component.scss',
  templateUrl: './myreservations-list.component.html',
})
export class MyreservationsListComponent {
  protected sortColumn: ReservationSortKey = 'date';
  protected sortDirection: 'asc' | 'desc' = 'desc';

  protected get reservations(): Reservation[] {
    const demoReservations: Reservation[] = [
      {
        id: 2001,
        date: '2026-12-03',
        serviceName: 'Frissítő masszázs',
        time: '09:00',
        price: 12000,
        status: 'CONFIRMED',
      },
      {
        id: 2002,
        date: '2026-12-10',
        serviceName: 'Jóga kezdőknek',
        time: '17:30',
        price: 4500,
        status: 'PENDING',
      },
    ];

    return demoReservations.sort((left, right) => {
      const leftValue = left[this.sortColumn];
      const rightValue = right[this.sortColumn];
      const comparison = typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : String(leftValue).localeCompare(String(rightValue), 'hu', {
            sensitivity: 'base',
            numeric: true,
          });

      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  protected sortBy(column: ReservationSortKey): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      return;
    }

    this.sortColumn = column;
    this.sortDirection = 'asc';
  }

  protected formatDate(date: string): string {
    const [year, month, day] = date.split('-').map(Number);
    return new Intl.DateTimeFormat('hu-HU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    }).format(new Date(year, month - 1, day));
  }

  protected statusLabel(status: ReservationStatus): string {
    switch (status) {
      case 'CONFIRMED':
        return 'Visszaigazolva';
      case 'PENDING':
        return 'Függőben';
      case 'CANCELLED':
        return 'Lemondva';
    }
  }
}
