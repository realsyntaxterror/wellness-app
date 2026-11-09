import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {LoginComponent} from "./components/pages/login/login.component";
import {HomeComponent} from "./components/pages/home/home.component";
import {authGuard} from "./utils/guards/auth.guard";
import {AdminpageComponent} from "./components/pages/adminpage/adminpage.component";
import {adminAuthGuard} from "./utils/guards/admin-auth.guard";
import {ServiceCreateComponent} from "./components/pages/adminpage/service-create/service-create.component";
import {ServiceListComponent} from "./components/pages/adminpage/service-list/service-list.component";


const routes: Routes = [
  {path: '', redirectTo: 'login', pathMatch: 'full'},
  {path: 'login',component: LoginComponent},
  {path: 'home', component: HomeComponent, canActivate: [authGuard]},
  {path: 'admin', component: AdminpageComponent, canActivate: [adminAuthGuard]},
  {path: 'admin/services/create', component: ServiceCreateComponent,canActivate: [adminAuthGuard]},
  {path: 'admin/services', component: ServiceListComponent, canActivate: [adminAuthGuard]},
]


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
