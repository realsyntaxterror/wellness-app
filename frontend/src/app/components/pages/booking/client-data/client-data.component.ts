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
    registerClient: [false],
    password: [''],
    passwordConfirmation: [''],
  });

  protected get passwordsDoNotMatch(): boolean {
    return this.form.controls.registerClient.value
      && this.form.controls.passwordConfirmation.touched
      && this.form.controls.password.value !== this.form.controls.passwordConfirmation.value;
  }

  protected updateClientRegistrationValidators(): void {
    const registrationEnabled = this.form.controls.registerClient.value;
    const passwordValidators = registrationEnabled
      ? [Validators.required, Validators.minLength(8)]
      : [];
    const confirmationValidators = registrationEnabled ? [Validators.required] : [];

    this.form.controls.password.setValidators(passwordValidators);
    this.form.controls.passwordConfirmation.setValidators(confirmationValidators);

    if (!registrationEnabled) {
      this.form.controls.password.reset('');
      this.form.controls.passwordConfirmation.reset('');
    }

    this.form.controls.password.updateValueAndValidity();
    this.form.controls.passwordConfirmation.updateValueAndValidity();
  }

  protected continue(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.passwordsDoNotMatch) {
      this.form.controls.passwordConfirmation.markAsTouched();
      return;
    }

    const { registerClient: _registerClient, password: _password,
      passwordConfirmation: _passwordConfirmation, ...clientData } = this.form.getRawValue();

    void this.router.navigate(['/booking/finish'], {
      state: {
        bookingAppointments: this.bookingAppointments,
        clientData,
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
