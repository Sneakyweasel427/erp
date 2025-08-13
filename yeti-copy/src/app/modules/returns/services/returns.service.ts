import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ReturnModel } from '../models/return.model';
import { SettingsModel } from '../models/settings.model';


@Injectable({
  providedIn: 'root'
})
export class ReturnsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ReturnModel> {
    return new CollectionHandler(this.api, 'returns', ReturnModel);
  }

  getRma(id: string, options: { lock?: string } = {}) {
    return this.api.get(`returns/${id}`, {params: options}).pipe(
      map((value) => new ReturnModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('returns/stats', {params: {f: filter, s: search} }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('returns/stats' ).pipe(map(value => value.data));
  }

  @Cacheable()
  getRmaSettings() {
    return this.api.get('settings/returns').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  create(rma: ReturnModel) {
    return this.api.post('returns', rma).pipe(
      map(value => new ReturnModel().hydrate(value.data))
    );
  }

  update(rma: ReturnModel): Observable<ReturnModel> {
    return this.api.put(`returns/${rma._id}`, rma).pipe(
      map(value => new ReturnModel().hydrate(value.data))
    );
  }

  cancel(rma: ReturnModel): Observable<ReturnModel> {
    return this.api.delete(`returns/${rma._id}`).pipe(
      map(value => new ReturnModel().hydrate(value.data))
    );
  }

  reopen(rma: ReturnModel): Observable<ReturnModel> {
    return this.api.post(`returns/reopen/${rma._id}`, rma).pipe(
      map(value => new ReturnModel().hydrate(value.data))
    );
  }

  approve(rma: ReturnModel): Observable<ReturnModel> {
    return this.api.post(`returns/approve/${rma._id}`, rma).pipe(
      map(value => new ReturnModel().hydrate(value.data))
    );
  }

  receive(rma: ReturnModel) {
    return this.api.post(`returns/receive/${rma._id}`, rma).pipe(
      map(value => new ReturnModel().hydrate(value.data))
    );
  }
}
