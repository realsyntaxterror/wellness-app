import {Component, inject, OnInit, signal} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {FormsModule} from '@angular/forms';
import {ActivatedRoute, RouterLink} from '@angular/router';
import {environment} from '../../../../environments/environment';
import {UserService} from '../../../services/user.service';

interface CalendarStatus {
  enabled: boolean;
  connected: boolean;
  calendarId: string | null;
  pending: number;
  failing: number;
}

@Component({
  selector: 'app-calendar-settings',
  imports: [FormsModule, RouterLink],
  template: `
    <main class="container py-4" style="max-width: 680px">
      <a routerLink="/home">Vissza a főoldalra</a>
      <h1 class="mt-3">Google Naptár</h1>
      <p>A foglalások automatikusan megjelennek a csatlakoztatott naptárban.</p>
      @if (message()) { <p role="status">{{ message() }}</p> }
      @if (allowed()) {
        @if (shared()) { <h2>Üzleti naptár</h2> }
        @else { <h2>Szolgáltatói naptár</h2> }
        @if (status(); as s) {
          @if (!s.enabled) { <p>A Google Naptár integráció még nincs engedélyezve.</p> }
          @else if (s.connected) {
            <p>Csatlakoztatva: {{ s.calendarId }}</p>
            <p>Függőben: {{ s.pending }} · Újrapróbálkozásra vár: {{ s.failing }}</p>
            <button class="btn btn-outline-danger" [disabled]="busy()" (click)="disconnect()">Leválasztás</button>
            <p class="mt-2">A leválasztás eltávolítja a létrehozott eseményeket.</p>
          } @else {
            <label for="calendar-id">Naptár azonosítója</label>
            <input id="calendar-id" class="form-control mb-3" [(ngModel)]="calendarId" maxlength="1024">
            <p>A „primary” az elsődleges naptár. Másik naptár azonosítóját a Google Naptár beállításaiban találod.</p>
            <button class="btn btn-primary" [disabled]="busy() || !calendarId.trim()" (click)="connect()">Csatlakozás a Google Naptárhoz</button>
          }
          <button class="btn btn-link" [disabled]="busy()" (click)="load()">Állapot frissítése</button>
        }
      } @else { <p>A naptár csatlakoztatása szolgáltatók és adminisztrátorok számára érhető el.</p> }
    </main>
  `
})
export class CalendarSettingsComponent implements OnInit {
  private http = inject(HttpClient);
  private userService = inject(UserService);
  private route = inject(ActivatedRoute);
  private base = environment.serverUrl + '/api/calendar';
  status = signal<CalendarStatus | null>(null);
  shared = signal(false);
  allowed = signal(false);
  busy = signal(false);
  message = signal('');
  calendarId = 'primary';

  ngOnInit(): void {
    const result = this.route.snapshot.queryParamMap.get('result');
    if (result) this.message.set(result === 'connected' ? 'A naptár csatlakoztatva.' :
      result === 'denied' ? 'A Google bejelentkezés megszakadt.' : 'A csatlakozás sikertelen. Ellenőrizd a naptárhoz tartozó jogosultságokat.');
    this.userService.getUserInfo().subscribe(user => {
      this.shared.set(user.isAdmin());
      this.allowed.set(user.isAdmin() || user.isServicer());
      if (this.allowed()) this.load();
    });
  }

  private params(): HttpParams { return new HttpParams().set('shared', this.shared()); }

  load(): void {
    this.http.get<CalendarStatus>(this.base + '/status', {params: this.params()}).subscribe({
      next: s => this.status.set(s), error: () => this.message.set('A naptár nem tölt be.')
    });
  }

  connect(): void {
    this.busy.set(true);
    this.http.post<{url: string}>(this.base + '/connect', null,
      {params: this.params().set('calendarId', this.calendarId.trim())}).subscribe({
      next: response => window.location.assign(response.url),
      error: () => { this.busy.set(false); this.message.set('Nem lehet csatlakozni.'); }
    });
  }

  disconnect(): void {
    this.busy.set(true);
    this.http.delete(this.base + '/connection', {params: this.params()}).subscribe({
      next: () => { this.busy.set(false); this.message.set('A naptár leválasztva.'); this.load(); },
      error: () => { this.busy.set(false); this.message.set('A leválasztás sikertelen. Ellenőrizd a Google hozzáférést, majd próbáld újra.'); }
    });
  }
}
