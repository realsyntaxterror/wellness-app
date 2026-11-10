import {Component, inject} from '@angular/core';
import {ServiceService} from "../../../../services/service.service";
import {FormBuilder, ReactiveFormsModule, Validators} from "@angular/forms";
import {ServiceModel} from "../../../../models/service";
import {HttpErrorResponse} from "@angular/common/http";
import {NgIf} from "@angular/common";

@Component({
  selector: 'app-service-create',
  imports: [
    ReactiveFormsModule,
    NgIf
  ],
  templateUrl: './service-create.component.html',
  styleUrl: './service-create.component.scss'
})

export class ServiceCreateComponent {

  private serviceService = inject(ServiceService);
  private fb = inject(FormBuilder);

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
    ]
  });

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

    this.serviceService
      .createService(
        this.form.getRawValue() as ServiceModel
      )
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
            maxParticipants: 30
          });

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

    setTimeout(() => {
      this.successMessage = '';
    }, 10000);
  }

  private showError(message: string): void {

    this.errorMessage = message;

    setTimeout(() => {
      this.errorMessage = '';
    }, 10000);
  }
}
