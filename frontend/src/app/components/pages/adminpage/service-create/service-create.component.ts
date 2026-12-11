import {
  Component,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { ServiceService } from '../../../../services/service.service';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { ServiceListItemModel } from '../service-list/model/service-list-item-model';
import { HttpErrorResponse } from '@angular/common/http';
import { NgIf } from '@angular/common';
import {RouterLink} from "@angular/router";
import {CreateServiceWithSessionModel} from "./model/create-service-with-session-model";
@Component({
  selector: 'app-service-create',
  imports: [
    ReactiveFormsModule,
    NgIf,
    RouterLink
  ],
  templateUrl: './service-create.component.html',
  styleUrl: './service-create.component.scss'
})

export class ServiceCreateComponent {

  private serviceService = inject(ServiceService);
  private fb = inject(FormBuilder);
  private cdr = inject(ChangeDetectorRef);

  protected successMessage = '';
  protected errorMessage = '';

  protected form = this.fb.group({
    name: ['', Validators.required],

    description: ['', Validators.required],

    price: [
      1,
      [
        Validators.required,
        Validators.min(1)
      ]
    ],

    minParticipants: [
      1,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(30)
      ]
    ],

    maxParticipants: [
      30,
      [
        Validators.required,
        Validators.min(1),
        Validators.max(30)
      ]
    ],

    dayOfWeek: ['', Validators.required],
    startTime: ['', Validators.required],
    durationMinutes: [
      60,
      [
        Validators.required,
        Validators.min(1)
      ]
    ],
    extraordinary: [false],
    sessionDate: ['']
  });

  updateSessionDateValidator(): void {
    const sessionDateControl =
      this.form.controls.sessionDate;

    if (this.form.controls.extraordinary.value) {
      sessionDateControl.setValidators(Validators.required);
    } else {
      sessionDateControl.clearValidators();
      sessionDateControl.setValue('');
    }

    sessionDateControl.updateValueAndValidity();
  }

  save(): void {

    this.successMessage = '';
    this.errorMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const minParticipants =
      this.form.value.minParticipants ?? 1;

    const maxParticipants =
      this.form.value.maxParticipants ?? 30;

    if (minParticipants > maxParticipants) {
      this.showError(
        'A minimális résztvevői szám nem lehet nagyobb a maximálisnál!'
      );
      return;
    }

    const rawValue = this.form.getRawValue();
    const service: CreateServiceWithSessionModel = {
      name: rawValue.name?.trim() ?? '',
      description: rawValue.description?.trim() ?? '',
      price: rawValue.price ?? 1,
      minParticipants: rawValue.minParticipants ?? 1,
      maxParticipants: rawValue.maxParticipants ?? 30,
      schedule: {
        dayOfWeek: rawValue.dayOfWeek?.trim() ?? '',
        startTime: rawValue.startTime?.trim() ?? '',
        durationMinutes: rawValue.durationMinutes ?? 1,
      },
      extraOrdinarySession: {
        extraOrdinary: rawValue.extraordinary ?? false,
        extraSessionDate: rawValue.sessionDate?.trim() ?? '',
      }
    };

    this.serviceService
      .createService(service)
      .subscribe({

        next: () => {

          this.showSuccess(
            'A szolgáltatás sikeresen létrejött!'
          );

          this.form.reset({
            name: '',
            description: '',
            price: 1,
            minParticipants: 1,
            maxParticipants: 30,
            dayOfWeek: '',
            startTime: '',
            durationMinutes: 60,
            extraordinary: false,
            sessionDate: ''
          });

          this.form.markAsPristine();
          this.form.markAsUntouched();

        },

        error: (err: HttpErrorResponse) => {

          this.showError(
            typeof err.error === 'string'
              ? err.error
              : 'Nem sikerült létrehozni a szolgáltatást!'
          );
        }

      });
  }

  private showSuccess(message: string): void {

    this.successMessage = message;

    this.cdr.detectChanges();

    setTimeout(() => {
      this.successMessage = '';
      this.cdr.detectChanges();
    }, 10000);
  }

  private showError(message: string): void {

    this.errorMessage = message;

    this.cdr.detectChanges();

    setTimeout(() => {
      this.errorMessage = '';
      this.cdr.detectChanges();
    }, 10000);
  }
}
