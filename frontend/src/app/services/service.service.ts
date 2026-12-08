import {inject,Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {ServiceModel} from "../components/pages/adminpage/service-list/model/service-model";
import {Observable} from "rxjs";
import {environment} from "../../environments/environment";
import {CreateServiceModel} from "../models/create-service-model";
import {ServicerOptionModel} from "../components/pages/adminpage/service-list/model/servicer-option-model";
import {ServiceOptionModel} from "../components/pages/adminpage/user-register/model/service-option-model";

@Injectable({
  providedIn: 'root'
})
export class ServiceService {

  private httpClient = inject(HttpClient);

  private BASE_URL: string = environment.serverUrl + '/api';

  createService(service: CreateServiceModel): Observable<CreateServiceModel> {
    return this.httpClient.post<CreateServiceModel>(
      this.BASE_URL + "/services",
      service
    );
  }

  getServicers(): Observable<ServicerOptionModel[]> {
    return this.httpClient.get<ServicerOptionModel[]>(
      this.BASE_URL + "/services/servicers"
    );
  }

  getServices(): Observable<ServiceModel[]> {
    return this.httpClient.get<ServiceModel[]>(
      this.BASE_URL + "/services/list"
    );
  }

  getServiceOptions() : Observable<ServiceOptionModel[]> {
    return this.httpClient.get<ServiceOptionModel[]>(
      this.BASE_URL + "/service-options"
    );
  }
}
