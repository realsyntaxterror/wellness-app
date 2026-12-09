import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {BehaviorSubject, catchError, finalize, map, Observable, of, Subject, tap} from "rxjs";
import {AuthenticatedUserModel} from "../models/authenticated-user.model";
import {CreateGuestBookingModel} from "../components/pages/booking-demo/models/create-guest-booking-model";
import {environment} from "../../environments/environment";
import {UserRegisterModel} from "../components/pages/adminpage/user-register/model/user-register-model";

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private http: HttpClient = inject(HttpClient);

  private BASE_URL: string = environment.serverUrl + '/api';

  readonly INITIAL_USER_STATE: AuthenticatedUserModel = {
    id: 0,
    firstName: '',
    lastName: '',
    email: '',
    role: '',
    isAdmin: () => false,
    isServicer: () => false,
    isClient: () => false,
    isLoggedIn: () => false,
    };


  public loggedInUser: BehaviorSubject<AuthenticatedUserModel> =
    new BehaviorSubject<AuthenticatedUserModel>(this.INITIAL_USER_STATE);

  private readonly sessionReadySubject =
    new BehaviorSubject<boolean>(false);

  readonly sessionReady$ = this.sessionReadySubject.asObservable();

  private toAuthenticatedUser(user: AuthenticatedUserModel): AuthenticatedUserModel {
    return {
      id: user.id,
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      email: user.email ?? '',
      role: user.role ?? '',

      isAdmin: () => (user.role ?? '') === 'ADMIN',
      isServicer: () => (user.role ?? '') === 'SERVICER',
      isClient: () => (user.role ?? '') === 'CLIENT',
      isLoggedIn: () => true,
    };
  }

  public getUserInfo(): Observable<AuthenticatedUserModel> {
    return this.http.get<AuthenticatedUserModel>(this.BASE_URL + '/users/me').pipe(
      map((user) => this.toAuthenticatedUser(user)),
      tap((user) => this.loggedInUser.next(user)),
      catchError(() => {
        this.loggedInUser.next(this.INITIAL_USER_STATE);
        return of(this.INITIAL_USER_STATE);
      }),
      finalize(() => this.sessionReadySubject.next(true))
    );
  }

  basicLogin(userData: any) : Observable<AuthenticatedUserModel> {
    const headers = new HttpHeaders(userData ? {
      Authorization: 'Basic ' + btoa(userData.email + ':' + userData.password),
    } : {});

    return this.http.get<AuthenticatedUserModel>(this.BASE_URL + '/users/me', { headers }).pipe(
      map((user) => this.toAuthenticatedUser(user)),
      tap((user) => {
        this.loggedInUser.next(user);
      })
    );
  }


  public logout(): Observable<void> {
    return this.http.get<void>(this.BASE_URL + '/logout').pipe(
      tap(() => this.loggedInUser.next(this.INITIAL_USER_STATE)),
    );
  };

  public createUser(newUser: UserRegisterModel) {
      return this.http.post<void>(this.BASE_URL + '/admin/createUser', newUser);
  }


  //innen minden csak teszt/demo
  public adminButton() : Observable<{ message: string }> {
    return this.http.get<{ message: string }>(this.BASE_URL + '/adminButton');
  }

  public publicButton() : Observable<{ message: string }> {
    return this.http.get<{ message: string }>(this.BASE_URL + '/public');
  }

  public saveGuestData(data: string) : Observable<void> {
    return this.http.post<void>(this.BASE_URL + '/public/guest', data);
  }

  public getGuestData() : Observable<{ message: string }> {
    return this.http.get<{ message: string }>(this.BASE_URL + '/public/guest');
  }

  whoAmI() {
    return this.http.get<{ message: string }>(this.BASE_URL +'/public/me');
  }

  public submitBookingForm(booking : CreateGuestBookingModel) {
    return this.http.post<void>(this.BASE_URL + '/public/booking', booking);
  }
}
