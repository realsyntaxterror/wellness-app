import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {Router} from '@angular/router';
import {UserService} from './user.service';
import {environment} from '../../environments/environment';

describe('UserService authentication', () => {
  let service: UserService;
  let requests: HttpTestingController;
  let router: jasmine.SpyObj<Router>;
  const api = environment.serverUrl + '/api';
  beforeEach(() => {
    router = jasmine.createSpyObj('Router', ['navigateByUrl']);
    TestBed.configureTestingModule({providers: [UserService, provideHttpClient(), provideHttpClientTesting(), {provide: Router, useValue: router}]});
    service = TestBed.inject(UserService);
    requests = TestBed.inject(HttpTestingController);
  });
  afterEach(() => requests.verify());
  it('does not treat empty or failed session responses as logged in', () => {
    service.getUserInfo().subscribe();
    requests.expectOne(api + '/auth/session').flush(null, {status: 204, statusText: 'No Content'});
    expect(service.loggedInUser.value.isLoggedIn()).toBeFalse();
    service.getUserInfo().subscribe();
    requests.expectOne(api + '/auth/session').flush({}, {status: 401, statusText: 'Unauthorized'});
    expect(service.loggedInUser.value.isLoggedIn()).toBeFalse();
  });
  it('logs in through JSON and recognizes the CLIENT role', () => {
    service.basicLogin({email: 'client@example.com', password: 'password'}).subscribe();
    const request = requests.expectOne(api + '/auth/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({id: 1, role: 'CLIENT', firstName: 'A', lastName: 'B', email: 'client@example.com'});
    expect(service.loggedInUser.value.isUser()).toBeTrue();
    expect(service.loggedInUser.value.isAdmin()).toBeFalse();
  });
  it('clears the local identity after successful server logout', () => {
    service.logout().subscribe();
    const request = requests.expectOne(api + '/logout');
    expect(request.request.method).toBe('POST');
    request.flush(null);
    expect(service.loggedInUser.value.isLoggedIn()).toBeFalse();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });
});
