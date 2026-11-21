import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

type DemoService = {
  id: number;
  name: string;
  weekdays: number[];
  times: string[];
  durationMinutes: number;
};

type CalendarDay = {
  date: Date;
  dateKey: string;
  hasAvailability: boolean;
};

type AvailableSlot = {
  time: string;
  remainingCapacity: number;
};

type SelectedAppointment = {
  serviceId: number;
  serviceName: string;
  dateKey: string;
  time: string;
  durationMinutes: number;
};

const DEMO_SERVICES: DemoService[] = [
  { id: 1, name: 'Frissítő masszázs', weekdays: [1, 2, 3, 4, 5], times: ['09:00', '11:00', '14:00', '16:00'], durationMinutes: 60 },
  { id: 2, name: 'Jóga kezdőknek', weekdays: [1, 3, 6], times: ['10:00', '17:00', '18:30'], durationMinutes: 90 },
  { id: 3, name: 'Szaunaprogram', weekdays: [2, 4, 5, 6], times: ['10:00', '13:00', '16:00'], durationMinutes: 120 },
  { id: 4, name: 'Aromaterápiás kezelés', weekdays: [1, 2, 3, 4, 5, 6], times: ['09:30', '12:00', '15:30'], durationMinutes: 60 },
];

@Component({
  imports: [],
  selector: 'app-select-session',
  styleUrl: './select-session.component.scss',
  templateUrl: './select-session.component.html',
})
export class SelectSessionComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly today = new Date();
  private readonly demoDayOffs = new Set([
    this.dateKey(this.addDays(this.today, 5)),
    this.dateKey(this.addDays(this.today, 16)),
  ]);
  private readonly monthFormatter = new Intl.DateTimeFormat('hu-HU', {
    year: 'numeric',
    month: 'long',
  });
  private readonly dateFormatter = new Intl.DateTimeFormat('hu-HU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  protected selectedServices: DemoService[] = [DEMO_SERVICES[0]];
  protected activeServiceIndex = 0;
  protected selectedAppointments: SelectedAppointment[] = [];
  protected displayMonth = new Date(this.today.getFullYear(), this.today.getMonth(), 1);
  protected selectedDateKey: string | null = null;
  protected warningMessage = '';

  ngOnInit(): void {
    const queryServiceIds = this.route.snapshot.queryParamMap.get('serviceIds');
    const requestedIds = queryServiceIds
      ? queryServiceIds.split(',').map(Number).filter(Number.isInteger)
      : [Number(this.route.snapshot.paramMap.get('serviceId'))];
    const uniqueIds = [...new Set(requestedIds)];
    const services = uniqueIds
      .map((id) => DEMO_SERVICES.find((service) => service.id === id))
      .filter((service): service is DemoService => service !== undefined);

    if (services.length > 0) {
      this.selectedServices = services;
    }
  }

  protected get selectedService(): DemoService {
    return this.selectedServices[this.activeServiceIndex];
  }

  protected get calendarDays(): (CalendarDay | null)[] {
    const year = this.displayMonth.getFullYear();
    const month = this.displayMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingEmptyDays = (new Date(year, month, 1).getDay() + 6) % 7;
    const days: (CalendarDay | null)[] = Array.from({ length: leadingEmptyDays }, () => null);

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      days.push({
        date,
        dateKey: this.dateKey(date),
        hasAvailability: this.getSlotsForDate(date).length > 0,
      });
    }

    while (days.length % 7 !== 0) {
      days.push(null);
    }

    return days;
  }

  protected get selectedDate(): Date | null {
    if (!this.selectedDateKey) {
      return null;
    }

    const [year, month, day] = this.selectedDateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  protected get selectedDateSlots(): AvailableSlot[] {
    const date = this.selectedDate;
    return date ? this.getSlotsForDate(date) : [];
  }

  protected get displayedMonth(): string {
    return this.monthFormatter.format(this.displayMonth);
  }

  protected get isCurrentMonth(): boolean {
    return this.displayMonth.getFullYear() === this.today.getFullYear()
      && this.displayMonth.getMonth() === this.today.getMonth();
  }

  protected get allServicesHaveAppointment(): boolean {
    return this.selectedServices.every((service) =>
      this.selectedAppointments.some((appointment) => appointment.serviceId === service.id),
    );
  }

  protected get selectedAppointmentsForDisplay(): (SelectedAppointment & { date: Date })[] {
    return this.selectedAppointments.map((appointment) => ({
      ...appointment,
      date: this.dateFromKey(appointment.dateKey),
    }));
  }

  protected changeMonth(offset: number): void {
    this.displayMonth = new Date(
      this.displayMonth.getFullYear(),
      this.displayMonth.getMonth() + offset,
      1,
    );
    this.selectedDateKey = null;
  }

  protected activateService(index: number): void {
    this.activeServiceIndex = index;
    this.selectedDateKey = null;
    this.warningMessage = '';
  }

  protected hasAppointment(serviceId: number): boolean {
    return this.selectedAppointments.some((appointment) => appointment.serviceId === serviceId);
  }

  protected selectDate(dateKey: string): void {
    this.selectedDateKey = dateKey;
    this.warningMessage = '';
  }

  protected selectSlot(slot: AvailableSlot): void {
    if (!this.selectedDateKey) {
      return;
    }

    const newStart = this.timeToMinutes(slot.time);
    const newEnd = newStart + this.selectedService.durationMinutes;
    const conflict = this.selectedAppointments.find((appointment) => {
      if (
        appointment.serviceId === this.selectedService.id
        || appointment.dateKey !== this.selectedDateKey
      ) {
        return false;
      }

      const existingStart = this.timeToMinutes(appointment.time);
      const existingEnd = existingStart + appointment.durationMinutes;
      return newStart < existingEnd && existingStart < newEnd;
    });

    if (conflict) {
      this.warningMessage =
        `Ez az időpont ütközik a korábban kiválasztott „${conflict.serviceName}” szolgáltatás időpontjával. Válassz másik alkalmat.`;
      return;
    }

    this.warningMessage = '';
    this.selectedAppointments = [
      ...this.selectedAppointments.filter(
        (appointment) => appointment.serviceId !== this.selectedService.id,
      ),
      {
        serviceId: this.selectedService.id,
        serviceName: this.selectedService.name,
        dateKey: this.selectedDateKey,
        time: slot.time,
        durationMinutes: this.selectedService.durationMinutes,
      },
    ];

    const nextServiceIndex = this.selectedServices.findIndex(
      (service) => !this.selectedAppointments.some(
        (appointment) => appointment.serviceId === service.id,
      ),
    );

    if (nextServiceIndex >= 0) {
      this.activeServiceIndex = nextServiceIndex;
      this.selectedDateKey = null;
    }
  }

  protected formatDate(date: Date): string {
    return this.dateFormatter.format(date);
  }

  protected continueToClientData(): void {
    if (!this.allServicesHaveAppointment) {
      return;
    }

    void this.router.navigate(['/booking/client-data'], {
      state: { bookingAppointments: this.selectedAppointments },
    });
  }

  private getSlotsForDate(date: Date): AvailableSlot[] {
    const dateKey = this.dateKey(date);
    const todayKey = this.dateKey(this.today);

    if (
      dateKey < todayKey
      || this.isHungarianHoliday(date)
      || this.demoDayOffs.has(dateKey)
      || !this.selectedService.weekdays.includes(date.getDay())
    ) {
      return [];
    }

    return this.selectedService.times
      .filter((time) => dateKey !== todayKey || time > this.today.toTimeString().slice(0, 5))
      .map((time, index) => ({
        time,
        remainingCapacity: ((date.getDate() + this.selectedService.id + index) % 4) + 1,
      }));
  }

  private isHungarianHoliday(date: Date): boolean {
    const year = date.getFullYear();
    const easterSunday = this.calculateEasterSunday(year);
    const holidays = new Set([
      this.dateKey(new Date(year, 0, 1)),
      this.dateKey(new Date(year, 2, 15)),
      this.dateKey(this.addDays(easterSunday, -2)),
      this.dateKey(easterSunday),
      this.dateKey(this.addDays(easterSunday, 1)),
      this.dateKey(new Date(year, 4, 1)),
      this.dateKey(this.addDays(easterSunday, 49)),
      this.dateKey(this.addDays(easterSunday, 50)),
      this.dateKey(new Date(year, 7, 20)),
      this.dateKey(new Date(year, 9, 23)),
      this.dateKey(new Date(year, 10, 1)),
      this.dateKey(new Date(year, 11, 25)),
      this.dateKey(new Date(year, 11, 26)),
    ]);

    return holidays.has(this.dateKey(date));
  }

  private calculateEasterSunday(year: number): Date {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(year, month - 1, day);
  }

  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  private dateFromKey(dateKey: string): Date {
    const [year, month, day] = dateKey.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  private dateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
}
