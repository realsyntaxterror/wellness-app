import {inject,Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {ServiceListItemModel} from "../components/pages/adminpage/service-list/model/service-list-item-model";
import {Observable} from "rxjs";
import {environment} from "../../environments/environment";
import {CreateServiceWithSessionModel} from "../components/pages/adminpage/service-create/model/create-service-with-session-model";
import {ServicerOptionModel} from "../components/pages/adminpage/service-list/model/servicer-option-model";
import {ServiceOptionModel} from "../components/pages/adminpage/user-register/model/service-option-model";

@Injectable({
  providedIn: 'root'
})
export class ServiceService {

  private httpClient = inject(HttpClient);

  private BASE_URL: string = environment.serverUrl + '/api';

  createService(service: CreateServiceWithSessionModel): Observable<CreateServiceWithSessionModel> {
    return this.httpClient.post<CreateServiceWithSessionModel>(
      this.BASE_URL + "/services",
      service
    );
  }

  getServicers(): Observable<ServicerOptionModel[]> {
    return this.httpClient.get<ServicerOptionModel[]>(
      this.BASE_URL + "/services/servicers"
    );
  }

  getServices(): Observable<ServiceListItemModel[]> {
    return this.httpClient.get<ServiceListItemModel[]>(
      this.BASE_URL + "/services/list"
    );
  }

  getServiceOptions() : Observable<ServiceOptionModel[]> {
    return this.httpClient.get<ServiceOptionModel[]>(
      this.BASE_URL + "/service-options"
    );
  }
}
