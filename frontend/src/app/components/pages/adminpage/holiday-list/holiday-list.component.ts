import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

type Holiday = {
  date: Date;
  name: string;
};

@Component({
  imports: [FormsModule],
  selector: 'app-holiday-list',
  styleUrl: './holiday-list.component.scss',
  templateUrl: './holiday-list.component.html',
})
export class HolidayListComponent {
  protected readonly currentYear = new Date().getFullYear();
  protected readonly years = Array.from(
    { length: 7 },
    (_, index) => this.currentYear - 2 + index,
  );
  protected selectedYear = this.currentYear;

  protected get holidays(): Holiday[] {
    const year = this.selectedYear;
    const easterSunday = this.calculateEasterSunday(year);
    const makeDate = (month: number, day: number): Date => new Date(year, month - 1, day);

    return [
      { date: makeDate(1, 1), name: 'Újév' },
      { date: makeDate(3, 15), name: 'Nemzeti ünnep' },
      { date: this.addDays(easterSunday, -2), name: 'Nagypéntek' },
      { date: easterSunday, name: 'Húsvétvasárnap' },
      { date: this.addDays(easterSunday, 1), name: 'Húsvéthétfő' },
      { date: makeDate(5, 1), name: 'A munka ünnepe' },
      { date: this.addDays(easterSunday, 49), name: 'Pünkösdvasárnap' },
      { date: this.addDays(easterSunday, 50), name: 'Pünkösdhétfő' },
      { date: makeDate(8, 20), name: 'Az államalapítás ünnepe' },
      { date: makeDate(10, 23), name: 'Nemzeti ünnep' },
      { date: makeDate(11, 1), name: 'Mindenszentek' },
      { date: makeDate(12, 25), name: 'Karácsony' },
      { date: makeDate(12, 26), name: 'Karácsony másnapja' },
    ].sort((left, right) => left.date.getTime() - right.date.getTime());
  }

  protected formatDate(date: Date): string {
    return new Intl.DateTimeFormat('hu-HU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long',
    }).format(date);
  }

  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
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
}
