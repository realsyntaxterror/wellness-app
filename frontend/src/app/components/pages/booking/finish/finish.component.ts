import { Component } from '@angular/core';

type BookingAppointment = {
  serviceId: number;
  serviceName: string;
  dateKey: string;
  time: string;
  durationMinutes: number;
};

type ClientData = {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  note: string;
};

@Component({
  imports: [],
  selector: 'app-finish',
  styleUrl: './finish.component.scss',
  templateUrl: './finish.component.html',
})
export class FinishComponent {
  protected readonly bookingAppointments = this.readBookingAppointments();
  protected readonly clientData = this.readClientData();
  protected emailSimulated = false;

  protected get summary(): { appointments: BookingAppointment[]; client: ClientData } | null {
    if (this.bookingAppointments.length === 0 || !this.clientData) {
      return null;
    }

    return {
      appointments: this.bookingAppointments,
      client: this.clientData,
    };
  }

  protected formatDate(dateKey: string): string {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Intl.DateTimeFormat('hu-HU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(year, month - 1, day));
  }

  protected simulateEmail(): void {
    if (this.summary) {
      this.emailSimulated = true;
    }
  }

  private readBookingAppointments(): BookingAppointment[] {
    const value: unknown = history.state?.bookingAppointments;
    if (!Array.isArray(value)) {
      return [];
    }

    return value.filter((item): item is BookingAppointment =>
      typeof item === 'object'
      && item !== null
      && 'serviceId' in item && typeof item.serviceId === 'number'
      && 'serviceName' in item && typeof item.serviceName === 'string'
      && 'dateKey' in item && typeof item.dateKey === 'string'
      && 'time' in item && typeof item.time === 'string'
      && 'durationMinutes' in item && typeof item.durationMinutes === 'number',
    );
  }

  private readClientData(): ClientData | null {
    const value: unknown = history.state?.clientData;
    if (
      typeof value !== 'object'
      || value === null
      || !('firstName' in value) || typeof value.firstName !== 'string'
      || !('lastName' in value) || typeof value.lastName !== 'string'
      || !('email' in value) || typeof value.email !== 'string'
      || !('phoneNumber' in value) || typeof value.phoneNumber !== 'string'
      || !('note' in value) || typeof value.note !== 'string'
    ) {
      return null;
    }

    return {
      firstName: value.firstName,
      lastName: value.lastName,
      email: value.email,
      phoneNumber: value.phoneNumber,
      note: value.note,
    };
  }
}
