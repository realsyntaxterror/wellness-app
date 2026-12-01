import {inject, Service} from '@angular/core';
import {Observable} from "rxjs";
import {HttpClient} from "@angular/common/http";
import {environment} from "../../environments/environment";
import {UserModel} from "../components/pages/adminpage/user-list/user-model/user-model";

@Service()
export class AdminService {

  private http: HttpClient = inject(HttpClient);

  private BASE_URL: string = environment.serverUrl + '/api';

  public getUserTypes() {
    return this.http.get<string[]>(this.BASE_URL + '/admin/userTypes');
  }

  public getUserList() {
    return this.http.get<UserModel[]>(this.BASE_URL + '/admin/userList');
  }
}
