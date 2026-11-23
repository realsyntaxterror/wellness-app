import {Component, inject, OnInit, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {ActivatedRoute} from '@angular/router';
import {environment} from '../../../../environments/environment';

interface CalendarLink { itemId: number; serviceName: string; url: string; }

@Component({
  selector: 'app-booking-calendar',
  template: `
    <main class="container py-4" style="max-width: 680px">
      <h1>Foglalás hozzáadása a Google Naptárhoz</h1>
      <p>Megnyitja a Google Naptárt, ahol elmentheted az időpontot.</p>
      @if (message()) { <p role="status">{{ message() }}</p> }
      @for (link of links(); track link.itemId) {
        <p><a class="btn btn-primary" [href]="link.url" target="_blank" rel="noopener noreferrer">
          {{ link.serviceName }} – Hozzáadás a Google Naptárhoz
        </a></p>
      }
    </main>
  `
})
export class BookingCalendarComponent implements OnInit {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  links = signal<CalendarLink[]>([]);
  message = signal('Betöltés');
  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token') ?? '';
    this.http.get<CalendarLink[]>(environment.serverUrl + '/api/public/bookings/' + encodeURIComponent(token) + '/calendar-links')
      .subscribe({next: links => { this.links.set(links); this.message.set(links.length ? '' : 'Jelenleg nincs foglalás.'); },
        error: () => this.message.set('A foglalás nem található vagy nem jeleníthető meg.')});
  }
}
