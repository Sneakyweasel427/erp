import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services';
import { Cacheable } from 'ts-cacheable';
import { PurchaseOrderModel } from '../models/purchase-order.model';
import { ItemPurchaseOrderModel } from '../models/purchase-receipt/line-item.model';

@Injectable({
  providedIn: 'root'
})

export class PurchaseOrdersService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<PurchaseOrderModel> {
    return new CollectionHandler(this.api, 'purchases', PurchaseOrderModel);
  }

  getPurchaseOrder(id: string, options: { lock?: string } = {}) {
    return this.api.get(`purchases/${id}`, { params: options }).pipe(
      map((value) => new PurchaseOrderModel().hydrate(value.data))
    );
  }

  update(purchaseOrder: PurchaseOrderModel): Observable<PurchaseOrderModel> {
    return this.api.put(`purchases/${purchaseOrder._id}`, purchaseOrder).pipe(
      map(value => new PurchaseOrderModel().hydrate(value.data))
    );
  }

  create(purchaseOrder: PurchaseOrderModel) {
    return this.api.post('purchases', purchaseOrder.extract()).pipe(
      map((value) => new PurchaseOrderModel().hydrate(value.data))
    );
  }

  approve(purchaseOrder: PurchaseOrderModel): Observable<PurchaseOrderModel> {
    return this.api.post(`purchases/${purchaseOrder._id}/approve`).pipe(
      map((value) => new PurchaseOrderModel().hydrate(value.data))
    );
  }

  approveBulk(poIds: string[]): Observable<PurchaseOrderModel> {
    return this.api.post(`purchases/bulk/approve`, { ids: poIds }).pipe(
      map((value) => new PurchaseOrderModel().hydrate(value.data))
    );
  }

  cancel(purchaseOrder: PurchaseOrderModel): Observable<PurchaseOrderModel> {
    return this.api.post(`purchases/${purchaseOrder._id}/cancel`).pipe(
      map((value) => new PurchaseOrderModel().hydrate(value.data))
    );
  }

  reopen(purchaseOrder: PurchaseOrderModel): Observable<PurchaseOrderModel> {
    return this.api.post(`purchases/${purchaseOrder._id}/reopen`).pipe(
      map((value) => new PurchaseOrderModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('purchases/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getSettings(): Observable<any> {
    return this.api.get('settings/purchasing').pipe(
      // map(response => new SettingsModel().hydrate(response.data))
      map(response => response.data)
    );
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('purchases/stats').pipe(
      map(value => value.data)
    );
  }

  getItemPo(itemId: string, location?: string) {
    return this.api.get(`purchases/items/${itemId}${location ? '/' + location : ''}`).pipe(
      map(response => response.data.map((po) => new ItemPurchaseOrderModel().hydrate(po)))
    );
  }

  @Cacheable()
  getTags(): Observable<string[]> {
    return this.api.get('taglist/purchases').pipe(
      map((value) => (value && value.data && value.data.tags) || [])
    );
  }
}
