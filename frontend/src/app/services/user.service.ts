import {inject, Service} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {BehaviorSubject, catchError, map, Observable, of, tap} from "rxjs";
import {AuthenticatedUserModel} from "../models/authenticated-user.model";
import {environment} from "../../environments/environment";
import {Router} from '@angular/router';

@Service()
export class UserService {

  private http: HttpClient = inject(HttpClient);
  private router = inject(Router);

  private BASE_URL: string = environment.serverUrl + '/api';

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
    if (!user?.id || !user.role) return this.INITIAL_USER_STATE;
    const safeUser = user ?? {};

    return {
      id: safeUser.id ?? 0,
      firstName: safeUser.firstName ?? '',
      lastName: safeUser.lastName ?? '',
      email: safeUser.email ?? '',
      role: safeUser.role ?? '',

      isAdmin: () => (safeUser.role ?? '') === 'ADMIN',
      isServicer: () => (safeUser.role ?? '') === 'SERVICER',
      isUser: () => (safeUser.role ?? '') === 'CLIENT',
      isLoggedIn: () => true,
    };
  }

  public getUserInfo(): Observable<AuthenticatedUserModel> {
    return this.http.get<AuthenticatedUserModel | null>(this.BASE_URL + '/auth/session').pipe(
      map((user) => this.toAuthenticatedUser(user)),
      tap((user) => this.loggedInUser.next(user)),
      catchError(() => {
        this.loggedInUser.next(this.INITIAL_USER_STATE);
        return of(this.INITIAL_USER_STATE);
      }),
    );
  }

  basicLogin(userData: any) : Observable<AuthenticatedUserModel> {
    return this.http.post<AuthenticatedUserModel>(this.BASE_URL + '/auth/login', userData).pipe(
      map((user) => this.toAuthenticatedUser(user)),
      tap((user) => this.loggedInUser.next(user)),
    );
  }


  public logout(): Observable<void> {
    return this.http.post<void>(this.BASE_URL + '/logout', null).pipe(
      tap(() => { this.loggedInUser.next(this.INITIAL_USER_STATE); this.router.navigateByUrl('/login'); }),
    );
  };

  public register(data: {firstName: string; lastName: string; email: string; password: string; phoneNumber?: string}): Observable<AuthenticatedUserModel> {
    return this.http.post<AuthenticatedUserModel>(this.BASE_URL + '/auth/register', data);
  }

  public googleLogin(): void {
    window.location.assign(environment.serverUrl + '/api/oauth2/authorization/google');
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
}
