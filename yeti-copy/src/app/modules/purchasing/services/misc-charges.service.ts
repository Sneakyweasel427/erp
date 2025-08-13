import { Injectable } from '@angular/core';

import { CollectionHandler } from '../../../core/models/collection-handler.model';
import { PurchaseReceiptMiscModel } from '../../purchasing/models/purchase-receipt/line-item.model';
import { ApiService } from '../../../core/services';

@Injectable({
  providedIn: 'root'
})
export class PurchasingMiscChargesService {

  constructor(private api: ApiService) { }

  getCollectionHandler(): CollectionHandler<PurchaseReceiptMiscModel> {
    return new CollectionHandler(this.api, 'purchase-miscs', PurchaseReceiptMiscModel);
  }
}
