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


const routes: Routes = [
  {path: 'calendar', loadComponent: () => import('./components/pages/calendar/calendar-settings.component').then(m => m.CalendarSettingsComponent)},
  {path: 'booking/:token/calendar', loadComponent: () => import('./components/pages/calendar/booking-calendar.component').then(m => m.BookingCalendarComponent)},
  {path: '', redirectTo: 'login', pathMatch: 'full'},
  {path: 'login', component: LoginComponent},
  {path: 'home', component: HomeComponent, canActivate: [authGuard]},
  {path: 'admin', component: AdminpageComponent, canActivate: [roleGuard], data: {roles: ['admin', 'servicer']}},
  {path: 'guest', component: GuestDemoComponent},
  {path: 'booking', component: BookingDemoComponent}
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
