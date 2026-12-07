import {HttpBackend, HttpClient, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, switchMap } from 'rxjs';
import {environment} from '../../../environments/environment';

@Injectable()
export class HttpRequestInterceptor implements HttpInterceptor {
  private rawHttp: HttpClient;
  constructor(backend: HttpBackend) { this.rawHttp = new HttpClient(backend); }
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const api = environment.serverUrl + '/api/';
    if (!req.url.startsWith(api)) return next.handle(req);
    const cloned = req.clone({
      withCredentials: true
    });

    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next.handle(cloned);
    return this.rawHttp.get<{headerName: string; token: string}>(api + 'auth/csrf', {withCredentials: true}).pipe(
      switchMap(csrf => next.handle(cloned.clone({setHeaders: {[csrf.headerName]: csrf.token}})))
    );
  }
}
