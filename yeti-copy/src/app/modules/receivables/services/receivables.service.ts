import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { InvoiceModel } from '../models';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class ReceivablesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<InvoiceModel> {
    return new CollectionHandler(this.api, 'invoices', InvoiceModel);
  }

  getInvoice(id: string) {
    return this.api.get(`invoices/${id}`).pipe(
      map((value) => new InvoiceModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('invoices/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('invoices/stats').pipe(map(value => value.data));
  }

  getHistoryByItem(id: string) {
    return this.api.get(`invoices/searchitem/${id}`).pipe(map(value => value.data));
  }

  sendConfirmation(id: string, options: {to?: string, others?: string[]}) {
    return this.api.post(`invoices/${id}/email`, { options }).pipe(map(value => value.data));
  }

  @Cacheable()
  getReceivablesSettings(): Observable<any> {
    return this.api.get('settings/invoices').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  create(invoice: InvoiceModel, options: {send_email?: boolean, type?: string} = {}) {
    return this.api.post('invoices', invoice, {params: options}).pipe(
      map((value) => new InvoiceModel().hydrate(value.data))
    );
  }

}
