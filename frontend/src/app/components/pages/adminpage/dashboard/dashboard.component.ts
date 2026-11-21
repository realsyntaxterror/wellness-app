import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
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
  serviceId: number;
  serviceName: string;
  sessionDate: string;
  startTime: string;
  clients: DummyClient[];
};

type DummyAdminBooking = {
  bookingId: number;
  serviceId: number;
  clientName: string;
  serviceName: string;
  servicerName: string | null;
  sessionDate: string;
  startTime: string;
  status: string;
};

@Component({
  imports: [RouterLink],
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
      serviceId: 1,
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
      serviceId: 4,
      serviceName: 'Aromaterápiás masszázs',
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
      serviceId: 1,
      clientName: 'Anna Kovács',
      serviceName: 'Frissítő masszázs',
      servicerName: 'Péter Nagy',
      sessionDate: '2026-12-03',
      startTime: '09:00',
      status: 'CONFIRMED',
    },
    {
      bookingId: 502,
      serviceId: 4,
      clientName: 'Eszter Tóth',
      serviceName: 'Aromaterápiás masszázs',
      servicerName: 'Júlia Szabó',
      sessionDate: '2026-12-04',
      startTime: '14:30',
      status: 'PENDING',
    },
    {
      bookingId: 503,
      serviceId: 2,
      clientName: 'Márk Horváth',
      serviceName: 'Jóga kezdőknek',
      servicerName: null,
      sessionDate: '2026-12-05',
      startTime: '10:00',
      status: 'CONFIRMED',
    },
    {
      bookingId: 504,
      serviceId: 3,
      clientName: 'Júlia Szabó',
      serviceName: 'Szaunaprogram',
      servicerName: 'Márk Szabó',
      sessionDate: '2026-12-06',
      startTime: '18:00',
      status: 'PENDING',
    },
  ];
}
