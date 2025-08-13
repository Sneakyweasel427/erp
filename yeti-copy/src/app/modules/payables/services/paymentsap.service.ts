import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from 'src/app/core/services/api.service';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { PaymentApModel } from '../models/paymentap.model';


@Injectable({
  providedIn: 'root'
})

export class PaymentApService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<PaymentApModel> {
    return new CollectionHandler(this.api, 'payments', PaymentApModel);
  }

  create(payment: PaymentApModel) {
    return this.api.post('payments', payment).pipe(
      map((value) => new PaymentApModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('payments/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('payments/stats').pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getPaymentSettings() {
    return this.api.get('settings/payments').pipe(
      map(response => response.data)
    );
  }

  getPayment(id: string, options: { lock?: string } = {}) {
    return this.api.get(`payments/${id}`, { params: options }).pipe(
      map((value) => new PaymentApModel().hydrate(value.data))
    );
  }

  postPayment(paymentId: string): Observable<PaymentApModel> {
    return this.api.post(`payments/${paymentId}/post`).pipe(
      map((value) => new PaymentApModel().hydrate(value.data))
    );
  }

  update(payment: PaymentApModel): Observable<PaymentApModel> {
    return this.api.put(`payments/${payment._id}`, payment).pipe(map(value => new PaymentApModel().hydrate(value.data)));
  }

  deletePayment(payment: PaymentApModel) {
    return this.api.delete(`payments/${payment._id}`);
  }

  cancelPayment(payment: PaymentApModel, payload: object) {
    return this.api.put(`payments/${payment._id}/cancel`, payload);
  }
}
