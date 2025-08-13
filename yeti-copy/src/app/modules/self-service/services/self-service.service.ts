import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ApiService } from '../../../core/services';
import { SelfServiceModel } from '../models/self-service.model';

@Injectable({
  providedIn: 'root'
})
export class SsService {

  constructor(private api: ApiService) { }

  getSelfService(id: string, code: string) {
    return this.api.get(`self-service/process/${id}/${code}`).pipe(
      map((value) => new SelfServiceModel().hydrate(value.data))
    );
  }

  submitValues(id: string, code: string, data: any): Observable<void> {
    return this.api.post(`self-service/process/${id}/${code}`, data);
  }
}
