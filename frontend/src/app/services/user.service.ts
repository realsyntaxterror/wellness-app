import {inject, Service} from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {Observable, Subject, tap} from "rxjs";
import {AuthenticatedUserDetailsModel} from "../models/authenticated-user-details.model";

@Service()
export class UserService {


  private http: HttpClient = inject(HttpClient);

  public basicLoginSubject: Subject<AuthenticatedUserDetailsModel> = new Subject<AuthenticatedUserDetailsModel>();

  constructor() { }

  public getUserInfo(): Observable<AuthenticatedUserDetailsModel> {
    return this.http.get<AuthenticatedUserDetailsModel>('http://localhost:8080/users/me');
  };

  basicLogin(userData: any) : Observable<AuthenticatedUserDetailsModel> {
    const headers = new HttpHeaders(userData ? {
      Authorization: 'Basic ' + btoa(userData.email + ':' + userData.password),
    } : {});
    return this.http.get<AuthenticatedUserDetailsModel>('http://localhost:8080/api/users/me', {headers: headers})
      .pipe(
        tap((user) => {
          this.handleUserData(user);
          this.basicLoginSubject.next(user);
        }),
      );
  }

  public handleUserData(user: AuthenticatedUserDetailsModel) {

  }
}
