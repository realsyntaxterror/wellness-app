import {TestBed} from '@angular/core/testing';
import {HTTP_INTERCEPTORS, HttpClient, provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {HttpRequestInterceptor} from './http-request.interceptor';
import {environment} from '../../../environments/environment';

describe('HttpRequestInterceptor', () => {
  let http: HttpClient;
  let requests: HttpTestingController;
  const api = environment.serverUrl + '/api/';
  beforeEach(() => {
    TestBed.configureTestingModule({providers: [
      provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting(),
      {provide: HTTP_INTERCEPTORS, useClass: HttpRequestInterceptor, multi: true}
    ]});
    http = TestBed.inject(HttpClient);
    requests = TestBed.inject(HttpTestingController);
  });
  afterEach(() => requests.verify());
  it('fetches and submits the current CSRF token for login', () => {
    http.post(api + 'auth/login', {}).subscribe();
    const csrf = requests.expectOne(api + 'auth/csrf');
    expect(csrf.request.withCredentials).toBeTrue();
    csrf.flush({headerName: 'X-CSRF-TOKEN', token: 'fresh-token'});
    const login = requests.expectOne(api + 'auth/login');
    expect(login.request.headers.get('X-CSRF-TOKEN')).toBe('fresh-token');
    expect(login.request.withCredentials).toBeTrue();
    login.flush({});
  });
  it('never sends credentials or CSRF tokens to external URLs', () => {
    http.post('https://external.example/test', {}).subscribe();
    const request = requests.expectOne('https://external.example/test');
    expect(request.request.withCredentials).toBeFalse();
    expect(request.request.headers.has('X-CSRF-TOKEN')).toBeFalse();
    request.flush({});
  });
  it('uses the session for safe requests without fetching a token', () => {
    http.get(api + 'users/me').subscribe();
    const request = requests.expectOne(api + 'users/me');
    expect(request.request.withCredentials).toBeTrue();
    request.flush({});
  });
});
