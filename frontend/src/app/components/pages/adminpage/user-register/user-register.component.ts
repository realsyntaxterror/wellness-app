import {Component, inject, OnInit, signal} from '@angular/core';
import {FormBuilder, FormControl, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import { UserService } from '../../../../services/user.service';
import { ServiceService } from '../../../../services/service.service';
import {ServiceOptionModel} from "./model/service-option-model";
import {UserRegisterModel} from "./model/user-register-model";
import {DayOffModel} from "./model/day-off-model";
import {AvailabilityWindowModel} from "./model/availability-window-model";


@Component({
  imports: [ReactiveFormsModule, FormsModule],
  selector: 'app-user-register',
  styleUrl: './user-register.component.scss',
  templateUrl: './user-register.component.html',
})
export class UserRegisterComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly serviceService = inject(ServiceService);

  protected readonly form = this.formBuilder.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    phoneNumber: ['', [
      Validators.required,
      Validators.pattern(/^\+?[0-9\s()-]{7,20}$/),
    ]],
    password: ['', [Validators.required, Validators.maxLength(30)]],
    userType: ['', Validators.required]
  });

  protected services = signal<ServiceOptionModel[]>([]);
  protected selectedServiceIds: number[] = [];
  protected dayOffs: DayOffModel[] = [];
  protected availabilityWindows: AvailabilityWindowModel[] = [];
  protected errorMessage = '';
  protected infoMessage = '';

  ngOnInit(): void {
    this.serviceService.getServiceOptions().subscribe({
      next: (services) => {
        this.services.set(services.filter(
          (service): service is ServiceOptionModel => typeof service.id === 'number',
        ));
      },
      error: () => {
        this.errorMessage = 'A szolgáltatások betöltése nem sikerült.';
      },
    });
  }

  protected toggleService(serviceId: number): void {
    this.selectedServiceIds = this.selectedServiceIds.includes(serviceId)
      ? this.selectedServiceIds.filter((id) => id !== serviceId)
      : [...this.selectedServiceIds, serviceId];
  }

  protected addDayOff(): void {
    this.dayOffs.push({ dayOffDate: '', reason: '' });
  }

  protected removeDayOff(index: number): void {
    this.dayOffs.splice(index, 1);
  }

  protected addAvailabilityWindow(): void {
    this.availabilityWindows.push({
      dayOfWeek: 'MONDAY',
      startTime: '09:00',
      endTime: '17:00',
    });
  }

  protected removeAvailabilityWindow(index: number): void {
    this.availabilityWindows.splice(index, 1);
  }

  protected submit(): void {
    this.errorMessage = '';
    this.infoMessage = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.dayOffs.some((dayOff) => !dayOff.dayOffDate)) {
      this.errorMessage = 'Minden felvett szabadnaphoz adj meg dátumot.';
      return;
    }

    if (this.availabilityWindows.some((window) =>
      !window.startTime || !window.endTime || window.endTime <= window.startTime
    )) {
      this.errorMessage = 'Az időtartam végének a kezdete után kell lennie.';
      return;
    }

    const formValue = this.form.getRawValue();

    const newUser: UserRegisterModel = {
      firstName: formValue.firstName.trim(),
      lastName: formValue.lastName.trim(),
      email: formValue.email.trim(),
      phoneNumber: formValue.phoneNumber.trim(),
      password: formValue.password,
      userType: formValue.userType,
      serviceIds: this.selectedServiceIds,
      dayOffs: this.dayOffs,
      availabilityWindows: this.availabilityWindows,
    };

    this.userService.createUser(newUser).subscribe({
        next: ()=> this.infoMessage = "Felhasználó sikeresen létrehozva!",
        error: () => this.errorMessage = "Sikertelen felhasználó létrehozás",
    });
  }
}
