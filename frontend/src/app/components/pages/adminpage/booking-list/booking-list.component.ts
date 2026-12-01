import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthenticatedUserModel } from '../../../../models/authenticated-user.model';
import { UserService } from '../../../../services/user.service';

type DemoServicer = {
  id: number;
  name: string;
  email: string;
};

type DemoClient = {
  name: string;
  email: string;
};

type BookingStatus = 'CONFIRMED' | 'PENDING' | 'CANCELLED';

type Booking = {
  id: number;
  servicerId: number;
  servicerName: string;
  clientName: string;
  clientEmail: string;
  serviceName: string;
  date: string;
  time: string;
  participants: number;
  price: number;
  status: BookingStatus;
};

type BookingSortKey =
  | 'id'
  | 'servicerName'
  | 'clientName'
  | 'serviceName'
  | 'date'
  | 'time'
  | 'participants'
  | 'price'
  | 'status';

const DEMO_SERVICERS: DemoServicer[] = [
  { id: 101, name: 'Péter Nagy', email: 'peter.nagy@example.com' },
  { id: 102, name: 'Eszter Tóth', email: 'eszter.toth@example.com' },
  { id: 103, name: 'Márk Szabó', email: 'mark.szabo@example.com' },
];

const DEMO_BOOKINGS: Booking[] = [
  {
    id: 1001,
    servicerId: 101,
    servicerName: 'Péter Nagy',
    clientName: 'Anna Kovács',
    clientEmail: 'anna.kovacs@example.com',
    serviceName: 'Frissítő masszázs',
    date: '2026-11-25',
    time: '10:00',
    participants: 1,
    price: 12000,
    status: 'CONFIRMED',
  },
  {
    id: 1002,
    servicerId: 102,
    servicerName: 'Eszter Tóth',
    clientName: 'Bence Horváth',
    clientEmail: 'bence.horvath@example.com',
    serviceName: 'Jóga kezdőknek',
    date: '2026-11-26',
    time: '17:30',
    participants: 2,
    price: 9000,
    status: 'PENDING',
  },
  {
    id: 1003,
    servicerId: 103,
    servicerName: 'Márk Szabó',
    clientName: 'Réka Varga',
    clientEmail: 'reka.varga@example.com',
    serviceName: 'Szaunaprogram',
    date: '2026-11-27',
    time: '19:00',
    participants: 2,
    price: 12000,
    status: 'CONFIRMED',
  },
  {
    id: 1004,
    servicerId: 101,
    servicerName: 'Péter Nagy',
    clientName: 'Dávid Kiss',
    clientEmail: 'david.kiss@example.com',
    serviceName: 'Aromaterápiás masszázs',
    date: '2026-11-28',
    time: '13:00',
    participants: 1,
    price: 15000,
    status: 'PENDING',
  },
  {
    id: 1005,
    servicerId: 102,
    servicerName: 'Eszter Tóth',
    clientName: 'Lilla Farkas',
    clientEmail: 'lilla.farkas@example.com',
    serviceName: 'Jóga kezdőknek',
    date: '2026-11-29',
    time: '09:00',
    participants: 3,
    price: 13500,
    status: 'CANCELLED',
  },
];

@Component({
  imports: [DecimalPipe, FormsModule],
  selector: 'app-booking-list',
  styleUrl: './booking-list.component.scss',
  templateUrl: './booking-list.component.html',
})
export class BookingListComponent {
  private readonly userService = inject(UserService);

  protected selectedServicerId: number | 'ALL' = 'ALL';
  protected selectedClientEmail = 'ALL';
  protected sortColumn: BookingSortKey = 'date';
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
    return this.isAdmin
      ? DEMO_SERVICERS
      : this.isServicer
        ? [{
            id: this.currentUser.id,
            name: `${this.currentUser.firstName} ${this.currentUser.lastName}`.trim(),
            email: this.currentUser.email,
          }]
        : [];
  }

  protected get clients(): DemoClient[] {
    const clientsByEmail = new Map<string, DemoClient>();
    for (const booking of DEMO_BOOKINGS) {
      clientsByEmail.set(booking.clientEmail, {
        name: booking.clientName,
        email: booking.clientEmail,
      });
    }

    return [...clientsByEmail.values()].sort((left, right) =>
      left.name.localeCompare(right.name, 'hu', { sensitivity: 'base' }),
    );
  }

  protected get bookings(): Booking[] {
    let bookings: Booking[];

    if (this.isAdmin) {
      bookings = this.selectedServicerId === 'ALL'
        ? DEMO_BOOKINGS
        : DEMO_BOOKINGS.filter((booking) => booking.servicerId === this.selectedServicerId);
      if (this.selectedClientEmail !== 'ALL') {
        bookings = bookings.filter((booking) => booking.clientEmail === this.selectedClientEmail);
      }
    } else if (this.isServicer) {
      bookings = DEMO_BOOKINGS
        .filter((booking) => booking.servicerId === 101)
        .map((booking) => ({
          ...booking,
          servicerId: this.currentUser.id,
          servicerName: `${this.currentUser.firstName} ${this.currentUser.lastName}`.trim(),
        }));
    } else {
      bookings = [];
    }

    return bookings.sort((left, right) => {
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

  protected sortBy(column: BookingSortKey): void {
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

  protected statusLabel(status: BookingStatus): string {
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
