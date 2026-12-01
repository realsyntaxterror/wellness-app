import {inject,Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {ServiceModel} from "../models/service";
import {Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class ServiceService {

  private httpClient = inject(HttpClient);

  createService(service: ServiceModel): Observable<ServiceModel> {
    return this.httpClient.post<ServiceModel>(
      "http://localhost:8080/api/services",
      service
    );
  }

  listServices(): Observable<ServiceModel[]> {
    return this.httpClient.get<ServiceModel[]>(
      "http://localhost:8080/api/services"
    );
  }
}
