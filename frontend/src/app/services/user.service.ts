import {inject, Service} from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {BehaviorSubject, catchError, map, Observable, of, Subject, tap} from "rxjs";
import {AuthenticatedUserModel} from "../models/authenticated-user.model";
import {CreateGuestBookingModel} from "../components/pages/booking-demo/models/create-guest-booking-model";

@Service()
export class UserService {

  private http: HttpClient = inject(HttpClient);

  readonly INITIAL_USER_STATE: AuthenticatedUserModel = {
    id: 0,
    firstName: '',
    lastName: '',
    email: '',
    role: '',
    isAdmin: () => false,
    isServicer: () => false,
    isUser: () => false,
    isLoggedIn: () => false,
    };


  public loggedInUser: BehaviorSubject<AuthenticatedUserModel> = new BehaviorSubject<AuthenticatedUserModel>(this.INITIAL_USER_STATE);


  private toAuthenticatedUser(user: Partial<AuthenticatedUserModel> | null): AuthenticatedUserModel {
    const safeUser = user ?? {};

    return {
      id: safeUser.id ?? 0,
      firstName: safeUser.firstName ?? '',
      lastName: safeUser.lastName ?? '',
      email: safeUser.email ?? '',
      role: safeUser.role ?? '',

      isAdmin: () => (safeUser.role ?? '') === 'ADMIN',
      isServicer: () => (safeUser.role ?? '') === 'SERVICER',
      isUser: () => (safeUser.role ?? '') === 'USER',
      isLoggedIn: () => true,
    };
  }

  public getUserInfo(): Observable<AuthenticatedUserModel> {
    return this.http.get<AuthenticatedUserModel>('http://localhost:8080/api/users/me').pipe(
      map((user) => this.toAuthenticatedUser(user)),
      tap((user) => this.loggedInUser.next(user)),
      catchError(() => {
        this.loggedInUser.next(this.INITIAL_USER_STATE);
        return of(this.INITIAL_USER_STATE);
      }),
    );
  }

  basicLogin(userData: any) : Observable<AuthenticatedUserModel> {
    const headers = new HttpHeaders(userData ? {
      Authorization: 'Basic ' + btoa(userData.email + ':' + userData.password),
    } : {});

    return this.http.get<AuthenticatedUserModel>('http://localhost:8080/api/users/me', { headers }).pipe(
      map((user) => this.toAuthenticatedUser(user)),
      tap((user) => this.loggedInUser.next(user)),
    );
  }


  public logout(): Observable<void> {
    return this.http.get<void>('http://localhost:8080/api/logout').pipe(
      tap(() => this.loggedInUser.next(this.INITIAL_USER_STATE)),
    );
  };


  //innen minden csak teszt/demo
  public adminButton() : Observable<{ message: string }> {
    return this.http.get<{ message: string }>('http://localhost:8080/api/adminButton');
  }

  public publicButton() : Observable<{ message: string }> {
    return this.http.get<{ message: string }>('http://localhost:8080/api/public');
  }

  public saveGuestData(data: string) : Observable<void> {
    return this.http.post<void>('http://localhost:8080/api/public/guest', data);
  }

  public getGuestData() : Observable<{ message: string }> {
    return this.http.get<{ message: string }>('http://localhost:8080/api/public/guest');
  }

  public whoAmI() {
    return this.http.get<{ message: string }>('http://localhost:8080/api/public/me');
  }

  public getBookingItems() {

  }

  public submitBookingForm(booking : CreateGuestBookingModel) {
    return this.http.post<void>('http://localhost:8080/api/public/booking', booking);
  }

}
