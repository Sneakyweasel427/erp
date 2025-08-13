import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { ReceiptModel } from '../models/receipt.model';
import { Cacheable } from 'ts-cacheable';
import { SettingsModel } from '../../settings/models';

@Injectable({
  providedIn: 'root'
})
export class ReceiptsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<ReceiptModel> {
    return new CollectionHandler(this.api, 'receipts', ReceiptModel);
  }

  getReceipt(id: string, options: {lock?: string} = {}) {
    return this.api.get(`receipts/${id}`).pipe(
      map((value) => new ReceiptModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('receipts/stats', { params: { f: filter, s: search } }).pipe(map(value => value.data));
  }

  getStatuses() {
    return this.api.get('receipts/stats').pipe(map(value => value.data));
  }

  @Cacheable()
  getReceiptsSettings(): Observable<any> {
    return this.api.get('settings/receipts').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  create(receipt: ReceiptModel) {
    return this.api.post('receipts', receipt).pipe(
      map((value) => new ReceiptModel().hydrate(value.data))
    );
  }

  update(receipt: ReceiptModel): Observable<ReceiptModel> {
    return this.api.put(`receipts/${receipt._id}`, receipt).pipe(map(value => new ReceiptModel().hydrate(value.data)));
  }

  deletePayment(receipt: ReceiptModel) {
    return this.api.delete(`receipts/${receipt._id}`);
  }

  cancelPayment(receipt: ReceiptModel, payload: object) {
    return this.api.put(`receipts/${receipt._id}/cancel`, payload).pipe(map(value => new ReceiptModel().hydrate(value.data)));
  }

  releasPrepayment(receipt: ReceiptModel, orderId:string): Observable<ReceiptModel> {
    return this.api.put(`receipts/${receipt._id}/release/${orderId}`).pipe(map(value => new ReceiptModel().hydrate(value.data)));
  }
}
