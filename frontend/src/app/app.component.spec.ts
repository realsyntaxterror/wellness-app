import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AppComponent } from './app.component';
import {UserService} from './services/user.service';
import {BehaviorSubject, of} from 'rxjs';
import {Router} from '@angular/router';

describe('AppComponent', () => {
  const guest = {id: 0, role: '', firstName: '', lastName: '', email: '',
    isLoggedIn: () => false, isAdmin: () => false, isServicer: () => false, isUser: () => false};
  let identity: BehaviorSubject<typeof guest>;
  beforeEach(() => {
    identity = new BehaviorSubject(guest);
    TestBed.configureTestingModule({
      imports: [RouterTestingModule], declarations: [AppComponent],
      providers: [{provide: UserService, useValue: {loggedInUser: identity, INITIAL_USER_STATE: guest, getUserInfo: () => of(guest)}}]
    });
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('starts without an authenticated identity', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.loggedInUser).toBeNull();
  });

  it('does not redirect guests before the session check finishes', () => {
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('does not start another navigation when a route guard restores the authenticated user', () => {
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.resolveTo(true);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    identity.next({...guest, id: 1, role: 'ADMIN', isLoggedIn: () => true});
    expect(fixture.componentInstance.loggedInUser?.id).toBe(1);
    expect(navigate).not.toHaveBeenCalled();
  });
});
