import { Component, inject } from '@angular/core';
import { UserService } from '../../../../services/user.service';

type DummyClient = {
  clientId: number;
  firstName: string;
  lastName: string;
  email: string;
  note: string;
};

type DummyServicerSession = {
  serviceSessionId: number;
  serviceName: string;
  sessionDate: string;
  startTime: string;
  clients: DummyClient[];
};

type DummyAdminBooking = {
  bookingId: number;
  clientName: string;
  serviceName: string;
  servicerName: string | null;
  sessionDate: string;
  startTime: string;
  status: string;
};

@Component({
  imports: [],
  selector: 'app-dashboard',
  styleUrl: './dashboard.component.scss',
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  private readonly userService = inject(UserService);

  protected readonly user = this.userService.loggedInUser.getValue();
  protected readonly reportEndpointUnavailable =
    'A backend ReportController még nem érhető el. A riportadatokat nem lehet jelenleg lekérni.';

  protected readonly dummyServicerSessions: DummyServicerSession[] = [
    {
      serviceSessionId: 101,
      serviceName: 'Frissítő masszázs',
      sessionDate: '2026-12-03',
      startTime: '09:00',
      clients: [
        {
          clientId: 201,
          firstName: 'Anna',
          lastName: 'Kovács',
          email: 'anna.kovacs@example.com',
          note: 'Első alkalom.',
        },
        {
          clientId: 202,
          firstName: 'Péter',
          lastName: 'Nagy',
          email: 'peter.nagy@example.com',
          note: '',
        },
      ],
    },
    {
      serviceSessionId: 102,
      serviceName: 'Aromaterápiás kezelés',
      sessionDate: '2026-12-04',
      startTime: '14:30',
      clients: [
        {
          clientId: 203,
          firstName: 'Eszter',
          lastName: 'Tóth',
          email: 'eszter.toth@example.com',
          note: 'Levendulaolajat preferál.',
        },
      ],
    },
  ];

  protected readonly dummyAdminBookings: DummyAdminBooking[] = [
    {
      bookingId: 501,
      clientName: 'Anna Kovács',
      serviceName: 'Frissítő masszázs',
      servicerName: 'Péter Nagy',
      sessionDate: '2026-12-03',
      startTime: '09:00',
      status: 'CONFIRMED',
    },
    {
      bookingId: 502,
      clientName: 'Eszter Tóth',
      serviceName: 'Aromaterápiás kezelés',
      servicerName: 'Júlia Szabó',
      sessionDate: '2026-12-04',
      startTime: '14:30',
      status: 'PENDING',
    },
    {
      bookingId: 503,
      clientName: 'Márk Horváth',
      serviceName: 'Jóga kezdőknek',
      servicerName: null,
      sessionDate: '2026-12-05',
      startTime: '10:00',
      status: 'CONFIRMED',
    },
  ];
}
