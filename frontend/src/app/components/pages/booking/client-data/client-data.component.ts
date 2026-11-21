import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

type BookingAppointment = {
  serviceId: number;
  serviceName: string;
  dateKey: string;
  time: string;
  durationMinutes: number;
};

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-client-data',
  styleUrl: './client-data.component.scss',
  templateUrl: './client-data.component.html',
})
export class ClientDataComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  protected readonly bookingAppointments: BookingAppointment[] = this.readBookingAppointments();

  protected readonly form = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phoneNumber: ['', [
      Validators.required,
      Validators.pattern(/^\+?[0-9\s()-]{7,20}$/),
    ]],
    note: ['', Validators.maxLength(1000)],
  });

  protected continue(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    void this.router.navigate(['/booking/finish'], {
      state: {
        bookingAppointments: this.bookingAppointments,
        clientData: this.form.getRawValue(),
      },
    });
  }

  private readBookingAppointments(): BookingAppointment[] {
    const appointments: unknown = history.state?.bookingAppointments;
    if (!Array.isArray(appointments)) {
      return [];
    }

    return appointments.filter((appointment): appointment is BookingAppointment =>
      typeof appointment === 'object'
      && appointment !== null
      && 'serviceId' in appointment
      && typeof appointment.serviceId === 'number'
      && 'serviceName' in appointment
      && typeof appointment.serviceName === 'string'
      && 'dateKey' in appointment
      && typeof appointment.dateKey === 'string'
      && 'time' in appointment
      && typeof appointment.time === 'string'
      && 'durationMinutes' in appointment
      && typeof appointment.durationMinutes === 'number',
    );
  }
}
