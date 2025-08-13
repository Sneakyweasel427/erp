import { Injectable } from '@angular/core';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { Cacheable } from 'ts-cacheable';

import { ApiService } from '../../../core/services';
import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { BillModel } from '../models/bill.model';

@Injectable({
  providedIn: 'root'
})

export class BillsService {
  constructor(private api: ApiService) {}

  getCollectionHandler(): CollectionHandler<BillModel> {
    return new CollectionHandler(this.api, 'bills', BillModel);
  }

  create(bill: BillModel) {
    return this.api.post('bills', bill).pipe(
      map((value) => new BillModel().hydrate(value.data))
    );
  }

  getBill(id: string, options: { lock?: string } = {}) {
    return this.api.get(`bills/${id}`, { params: options }).pipe(
      map((value) => new BillModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('bills/stats', {params: {f: filter, s: search}}).pipe(map(value => value.data));
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('bills/stats').pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getBillSettings() {
    return this.api.get('settings/bills').pipe(
      map(response => response.data)
    );
  }

  update(bill: BillModel): Observable<BillModel> {
    return this.api.put(`bills/${bill._id}`, bill).pipe(map(value => new BillModel().hydrate(value.data)));
  }

  postBill(billId: string): Observable<BillModel> {
    return this.api.post(`bills/${billId}/post`).pipe(
      map((value) => new BillModel().hydrate(value.data))
    );
  }

  deleteBill(bill: BillModel) {
    return this.api.delete(`bills/${bill._id}`);
  }
}
