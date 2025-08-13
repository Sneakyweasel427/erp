import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CreditApModel } from '../models/creditsap.model';

@Injectable({
  providedIn: 'root'
})
export class CreditApService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CreditApModel> {
    return new CollectionHandler(this.api, 'creditsap', CreditApModel);
  }

  create(creditsAp: CreditApModel) {
    return this.api.post('creditsap', creditsAp).pipe(
      map((value) => new CreditApModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('creditsap/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('creditsap/stats').pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getCreditApSettings() {
    return this.api.get('settings/creditsap').pipe(
      map(response => response.data)
    );
  }

  getCreditAp(id: string, options: { lock?: string } = {}) {
    return this.api.get(`creditsap/${id}`, { params: options }).pipe(
      map((value) => new CreditApModel().hydrate(value.data))
    );
  }

  postCreditAp(creditId: string): Observable<CreditApModel> {
    return this.api.post(`creditsap/${creditId}/post`).pipe(
      map((value) => new CreditApModel().hydrate(value.data))
    );
  }

  update(credit: CreditApModel): Observable<CreditApModel> {
    return this.api.put(`creditsap/${credit._id}`, credit).pipe(map(value => new CreditApModel().hydrate(value.data)));
  }

  deleteCredit(credit: CreditApModel) {
    return this.api.delete(`creditsap/${credit._id}`);
  }
}
