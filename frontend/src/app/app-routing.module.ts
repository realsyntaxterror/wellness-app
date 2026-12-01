import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {LoginComponent} from "./components/pages/login/login.component";
import {HomeComponent} from "./components/pages/home/home.component";
import {authGuard} from "./utils/guards/auth.guard";
import {AdminpageComponent} from "./components/pages/adminpage/adminpage.component";
import {adminAuthGuard} from "./utils/guards/admin-auth.guard";
import {roleGuard} from "./utils/guards/role.guard";
import {GuestDemoComponent} from "./components/pages/guest-demo/guest-demo.component";
import {BookingDemoComponent} from "./components/pages/booking-demo/booking-demo.component";
import {ServiceCreateComponent} from "./components/pages/adminpage/service-create/service-create.component";
import {ServiceListComponent} from "./components/pages/adminpage/service-list/service-list.component";
import {UserListComponent} from "./components/pages/adminpage/user-list/user-list.component";
import {serviceListAccessGuard} from "./utils/guards/service-list-access.guard";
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
import {clientAuthGuard} from "./utils/guards/client-auth.guard";
import {PublicHomeComponent} from "./components/pages/public-home/public-home.component";


const routes: Routes = [
  {path: 'calendar', loadComponent: () => import('./components/pages/calendar/calendar-settings.component').then(m => m.CalendarSettingsComponent)},
  {path: 'booking/:token/calendar', loadComponent: () => import('./components/pages/calendar/booking-calendar.component').then(m => m.BookingCalendarComponent)},
  {path: '', component: PublicHomeComponent},
  {path: 'login/login', component: LoginComponent},
  {path: 'login',component: LoginComponent},
  {path: 'home', component: HomeComponent, canActivate: [authGuard]},
  {path: 'admin', component: AdminpageComponent, canActivate: [roleGuard], data: {roles: ['admin', 'servicer']}},
  {path: 'guest', component: GuestDemoComponent},
  {path: 'booking', component: BookingDemoComponent},
  {path: 'profile', component: MyProfileComponent, canActivate: [authGuard]},
  {path: 'my-reservations', component: MyreservationsListComponent, canActivate: [clientAuthGuard]},
  {path: 'dashboard', component: DashboardComponent, canActivate: [authGuard]},
  {path: 'admin', component: AdminpageComponent, canActivate: [adminAuthGuard]},
  {path: 'admin/holidays', component: HolidayListComponent, canActivate: [adminAuthGuard]},
  {path: 'admin/bookings', component: BookingListComponent, canActivate: [serviceListAccessGuard]},
  {path: 'guest', component: GuestDemoComponent},
  {path: 'admin/services/create', component: ServiceCreateComponent, canActivate: [adminAuthGuard]},
  {path: 'admin/services/:id/modify', component: ServiceModifyComponent, canActivate: [serviceListAccessGuard]},
  {path: 'admin/services', component: ServiceListComponent, canActivate: [serviceListAccessGuard]},
  {path: 'admin/users', component: UserListComponent, canActivate: [adminAuthGuard]},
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
