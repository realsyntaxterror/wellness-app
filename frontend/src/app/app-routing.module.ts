import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {LoginComponent} from "./components/pages/login/login.component";
import {HomeComponent} from "./components/pages/home/home.component";
import {authGuard} from "./utils/guards/auth.guard";
import {AdminpageComponent} from "./components/pages/adminpage/adminpage.component";
import {adminAuthGuard} from "./utils/guards/admin-auth.guard";
import {ServiceCreateComponent} from "./components/pages/adminpage/service-create/service-create.component";
import {ServiceListComponent} from "./components/pages/adminpage/service-list/service-list.component";
import {UserListComponent} from "./components/pages/adminpage/user-list/user-list.component";
import {servicerAuthGuard} from "./utils/guards/servicer-auth.guard";
import {SelectServiceComponent} from "./components/pages/booking/select-service/select-service.component";
import {SelectSessionComponent} from "./components/pages/booking/select-session/select-session.component";
import {ClientDataComponent} from "./components/pages/booking/client-data/client-data.component";
import {FinishComponent} from "./components/pages/booking/finish/finish.component";


const routes: Routes = [
  {path: '', redirectTo: 'login', pathMatch: 'full'},
  {path: 'login',component: LoginComponent},
  {path: 'home', component: HomeComponent, canActivate: [authGuard]},
  {path: 'admin', component: AdminpageComponent, canActivate: [adminAuthGuard]},
  {path: 'admin/services/create', component: ServiceCreateComponent,canActivate: [servicerAuthGuard]},
  {path: 'admin/services', component: ServiceListComponent, canActivate: [servicerAuthGuard]},
  {path: 'admin/users', component: UserListComponent, canActivate: [adminAuthGuard]},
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
