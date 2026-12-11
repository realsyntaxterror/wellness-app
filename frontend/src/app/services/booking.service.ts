import {inject, Service} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {environment} from "../../environments/environment";
import {Observable} from "rxjs";
import {ServiceDisplayModel} from "../components/pages/booking/select-service/model/service-display-model";

@Service()
export class BookingService {
  private httpClient = inject(HttpClient);

  private BASE_URL: string = environment.serverUrl + '/api';

  getServiceDisplays() : Observable<ServiceDisplayModel[]> {
      return this.httpClient.get<ServiceDisplayModel[]>(this.BASE_URL + '/public/services');
  }
}
