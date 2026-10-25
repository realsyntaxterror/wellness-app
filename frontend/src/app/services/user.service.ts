import {inject, Service} from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {BehaviorSubject, Observable, Subject, tap} from "rxjs";
import {AuthenticatedUserModel} from "../models/authenticated-user.model";

@Service()
export class UserService {

  private http: HttpClient = inject(HttpClient);

  readonly INITIAL_USER_STATE: AuthenticatedUserModel = {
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


  public loggedInUser: BehaviorSubject<AuthenticatedUserModel> = new BehaviorSubject<AuthenticatedUserModel>(this.INITIAL_USER_STATE);

  public getUserInfo(): Observable<AuthenticatedUserModel> {
    return this.http.get<AuthenticatedUserModel>('http://localhost:8080/api/users/me');
  };

  basicLogin(userData: any) : Observable<AuthenticatedUserModel> {
    const headers = new HttpHeaders(userData ? {
      Authorization: 'Basic ' + btoa(userData.email + ':' + userData.password),
    } : {});
    return this.http.get<AuthenticatedUserModel>('http://localhost:8080/api/users/me', {headers: headers})
      .pipe(
        tap((user) => {
          this.handleUserData(user);
        }),
      );
  }

  public handleUserData(user: AuthenticatedUserModel) {
    if (user) {
      const authUser: AuthenticatedUserModel = {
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
