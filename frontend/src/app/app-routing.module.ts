import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {LoginComponent} from "./components/pages/login/login.component";
import {HomeComponent} from "./components/pages/home/home.component";
import {authGuard} from "./utils/guards/auth.guard";
import {AdminpageComponent} from "./components/pages/adminpage/adminpage.component";
import {roleGuard} from "./utils/guards/role.guard";
import {GuestDemoComponent} from "./components/pages/guest-demo/guest-demo.component";
import {BookingDemoComponent} from "./components/pages/booking-demo/booking-demo.component";
import {ServiceCreateComponent} from "./components/pages/adminpage/service-create/service-create.component";
import {ServiceListComponent} from "./components/pages/adminpage/service-list/service-list.component";
import {UserListComponent} from "./components/pages/adminpage/user-list/user-list.component";
import {SelectServiceComponent} from "./components/pages/booking/select-service/select-service.component";
import {SelectSessionComponent} from "./components/pages/booking/select-session/select-session.component";
import {ClientDataComponent} from "./components/pages/booking/client-data/client-data.component";
import {FinishComponent} from "./components/pages/booking/finish/finish.component";
import {UserRegisterComponent} from "./components/pages/adminpage/user-register/user-register.component";
import {DashboardComponent} from "./components/pages/adminpage/dashboard/dashboard.component";
import {MyProfileComponent} from "./components/pages/adminpage/my-profile/my-profile.component";
import {HolidayListComponent} from "./components/pages/adminpage/holiday-list/holiday-list.component";
import {BookingListComponent} from "./components/pages/adminpage/booking-list/booking-list.component";
import {ServiceModifyComponent} from "./components/pages/adminpage/service-modify/service-modify.component";
import {MyreservationsListComponent} from "./components/pages/adminpage/myreservations-list/myreservations-list.component";
import {PublicHomeComponent} from "./components/pages/public-home/public-home.component";
import {loginGuard} from "./utils/guards/login.guard";


const routes: Routes = [
  {path: '', redirectTo: 'public-home', pathMatch: 'full'},
  {path: 'calendar', loadComponent: () => import('./components/pages/calendar/calendar-settings.component').then(m => m.CalendarSettingsComponent)},
  {path: 'booking/:token/calendar', loadComponent: () => import('./components/pages/calendar/booking-calendar.component').then(m => m.BookingCalendarComponent)},
  {path: 'public-home', component: PublicHomeComponent},
  {path: 'login',component: LoginComponent, canActivate: [loginGuard]},
  {path: 'home', component: HomeComponent, canActivate: [authGuard]},
  {path: 'guest', component: GuestDemoComponent},
  {path: 'booking', component: BookingDemoComponent},
  {path: 'profile', component: MyProfileComponent, canActivate: [authGuard]},
  {path: 'my-reservations', component: MyreservationsListComponent, canActivate: [roleGuard], data: {roles: ['CLIENT']}},
  {path: 'dashboard', component: DashboardComponent, canActivate: [authGuard]},

  {path: 'admin', component: AdminpageComponent, canActivate: [roleGuard], data: {roles: ['ADMIN']}},
  {path: 'admin/holidays', component: HolidayListComponent, canActivate: [roleGuard], data: {roles: ['ADMIN']}},
  {path: 'admin/bookings', component: BookingListComponent, canActivate: [roleGuard], data: {roles: ['ADMIN', 'SERVICER']}},
  {path: 'guest', component: GuestDemoComponent},
  {path: 'admin/services/create', component: ServiceCreateComponent, canActivate: [roleGuard], data: {roles: ['ADMIN']}},
  {path: 'admin/services/:id/modify', component: ServiceModifyComponent, canActivate: [roleGuard], data: {roles: ['ADMIN', 'SERVICER']}},
  {path: 'admin/services', component: ServiceListComponent, canActivate: [roleGuard], data: {roles: ['ADMIN', 'SERVICER']}},
  {path: 'admin/users', component: UserListComponent, canActivate: [roleGuard], data: {roles: ['ADMIN']}},
  {path: 'admin/user-register', component: UserRegisterComponent, canActivate: [authGuard]},

  {path: 'booking/selectService', component: SelectServiceComponent},
  {path: 'booking/select-session/:serviceId', component: SelectSessionComponent},
  {path: 'booking/client-data', component: ClientDataComponent},
  {path: 'booking/finish', component: FinishComponent}
]


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
