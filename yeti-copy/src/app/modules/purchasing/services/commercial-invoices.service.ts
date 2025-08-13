import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';
import { Observable } from 'rxjs';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ApiService } from '../../../core/services';
import { CommercialInvoiceModel } from '../models/commercial-invoice.model';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class CommercialInvoicesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<CommercialInvoiceModel> {
    return new CollectionHandler(this.api, 'poshipments', CommercialInvoiceModel);
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('poshipments/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  getCommercialInvoice(id: string, options: { lock?: string } = {}) {
    return this.api.get(`poshipments/${id}`, { params: options }).pipe(
      map((value) => new CommercialInvoiceModel().hydrate(value.data))
    );
  }

  update(commercialInvoice: CommercialInvoiceModel): Observable<CommercialInvoiceModel> {
    return this.api.put(`poshipments/${commercialInvoice._id}`, commercialInvoice).pipe(
      map(value => new CommercialInvoiceModel().hydrate(value.data))
    );
  }

  create(commercialInvoice: CommercialInvoiceModel) {
    return this.api.post('poshipments', commercialInvoice.extract()).pipe(
      map((value) => new CommercialInvoiceModel().hydrate(value.data))
    );
  }

  delete(id: string) {
    return this.api.delete(`poshipments/${id}`);
  }

  @Cacheable()
  getSettings(): Observable<any> {
    return this.api.get('settings/poshipments').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('poshipments/stats').pipe(
      map(value => value.data)
    );
  }
}
