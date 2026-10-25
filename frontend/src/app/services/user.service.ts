import {inject, Service} from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {BehaviorSubject, Observable, Subject, tap} from "rxjs";
import {AuthenticatedUserDetailsModel} from "../models/authenticated-user-details.model";

@Service()
export class UserService {

  private http: HttpClient = inject(HttpClient);

  readonly INITIAL_USER_STATE: AuthenticatedUserDetailsModel = {
    id: 0,
    firstName: '',
    lastName: '',
    email: '',
    role: '',

    isAdmin(): boolean {
      return false;
    },
    isServicer() : boolean {
      return false;
    },

    isUser(): boolean {
      return false;
    },
    isLoggedIn(): boolean {
      return false;
    }
  }


  public loggedInUser: BehaviorSubject<AuthenticatedUserDetailsModel> = new BehaviorSubject<AuthenticatedUserDetailsModel>(this.INITIAL_USER_STATE);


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
        }),
      );
  }

  public handleUserData(user: AuthenticatedUserDetailsModel) {
    if (user) {
      const authUser: AuthenticatedUserDetailsModel = {
        ...user,
        isAdmin(): boolean {
          return this.role === 'ADMIN';
        },
        isServicer(): boolean {
          return this.role === 'SERVICER';
        },
        isUser(): boolean {
          return this.role === 'USER';
        },
        isLoggedIn(): boolean {
          return true;
        },
      };

      this.loggedInUser.next(authUser);
    }
  }

  //public logout(): Observable<void> {
    //return this.http.get<void>('http://localhost:8080/api/logout').pipe(
      //tap(() => this.loggedInUser.next(this.INITIAL_USER_STATE)),
   // );
  //};

}
