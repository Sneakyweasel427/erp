import { Injectable } from '@angular/core';
import { map } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ApiService } from 'src/app/core/services';
import { Cacheable } from 'ts-cacheable';
import { SettingsModel } from '../../settings/models';
import { PurchaseReceiptModel } from '../models/purchase-receipt.model';
import { PurchaseMiscModel, PurchaseReceiptMiscModel } from '../models/purchase-receipt/line-item.model';

@Injectable({
  providedIn: 'root'
})

export class PurchaseReceiptsService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<PurchaseReceiptModel> {
    return new CollectionHandler(this.api, 'poreceipts', PurchaseReceiptModel);
  }

  getPurchaseReceipt(id: string, options: { lock?: string } = {}) {
    return this.api.get(`poreceipts/${id}`, { params: options }).pipe(
      map((value) => new PurchaseReceiptModel().hydrate(value.data))
    );
  }

  update(purchaseReceipt: PurchaseReceiptModel): Observable<PurchaseReceiptModel> {
    return this.api.put(`poreceipts/${purchaseReceipt._id}`, purchaseReceipt).pipe(
      map(value => new PurchaseReceiptModel().hydrate(value.data))
    );
  }

  create(purchaseReceipt: PurchaseReceiptModel) {
    return this.api.post('poreceipts', purchaseReceipt.extract()).pipe(
      map((value) => new PurchaseReceiptModel().hydrate(value.data))
    );
  }

  getStats(filter?: string, search?: string) {
    return this.api.get('poreceipts/stats', { params: { f: filter, s: search } }).pipe(
      map(value => value.data)
    );
  }
 
  post(id: string, sendToShipping?: boolean){
    const payload: any = {};
    if (sendToShipping) { payload.sendToShipping = true }
    return this.api.post(`poreceipts/${id}/approve`, payload).pipe(
      map(value => new PurchaseReceiptModel().hydrate(value.data))
    );
  }

  postBulk(poIds: string[], sendToShipping?: boolean): Observable<PurchaseReceiptModel> {
    let payload:any = {ids: poIds }
    if (sendToShipping) {
      payload.sendToShipping = true;
    }

    return this.api.post(`poreceipts/bulk/approve`, payload).pipe(
      map((value) => new PurchaseReceiptModel().hydrate(value.data))
    );
  }

  delete(id: string){
    return this.api.delete(`poreceipts/${id}`);
  }

  @Cacheable()
  getStatuses() {
    return this.api.get('poreceipts/stats').pipe(
      map(value => value.data)
    );
  }

  @Cacheable()
  getSettings(): Observable<any> {
    return this.api.get('settings/poreceipts').pipe(
      map(response => new SettingsModel().hydrate(response.data))
    );
  }

  @Cacheable()
  getPurchaseMiscs(): Observable<PurchaseMiscModel[]> {
    return this.api.get('purchase-miscs').pipe(
      map(value => value.data)
    );
  }
}
