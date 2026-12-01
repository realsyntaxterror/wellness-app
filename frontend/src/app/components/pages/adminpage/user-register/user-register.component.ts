import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserService } from '../../../../services/user.service';
import { ServiceService } from '../../../../services/service.service';
import { ServiceModel } from '../service-list/model/service-model';

type ServiceOption = ServiceModel & { id: number };

type DayOff = {
  dayOffDate: string;
  reason: string;
};

type AvailabilityWindow = {
  dayOfWeek: string;
  startTime: string;
  endTime: string;
};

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
  });

  protected services: ServiceOption[] = [];
  protected selectedServiceIds: number[] = [];
  protected dayOffs: DayOff[] = [];
  protected availabilityWindows: AvailabilityWindow[] = [];
  protected errorMessage = '';
  protected infoMessage = '';

  protected get targetRole(): 'ADMIN' | 'SERVICER' | null {
    const role = this.userService.loggedInUser.getValue().role;
    if (role === 'ADMIN') {
      return 'SERVICER';
    }
    return role === 'SERVICER' ? 'ADMIN' : null;
  }

  ngOnInit(): void {
    if (this.targetRole !== 'SERVICER') {
      return;
    }

    this.serviceService.getServices().subscribe({
      next: (services) => {
        this.services = services.filter(
          (service): service is ServiceOption => typeof service.id === 'number',
        );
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

    if (!this.targetRole) {
      this.errorMessage = 'Ehhez a művelethez Admin vagy Servicer jogosultság szükséges.';
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.targetRole === 'SERVICER' && this.selectedServiceIds.length === 0) {
      this.errorMessage = 'Válassz legalább egy szolgáltatást a szolgáltatóhoz.';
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

    this.infoMessage =
      'Az űrlap adatai érvényesek, de a felhasználó-regisztrációhoz és a szolgáltatói beállítások mentéséhez még nincs backend végpont. Az adatok nem kerültek mentésre.';
  }
}
