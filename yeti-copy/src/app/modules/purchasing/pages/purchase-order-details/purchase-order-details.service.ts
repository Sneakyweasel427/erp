import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { PurchaseOrderModel } from '../../models/purchase-order.model';

@Injectable({
  providedIn: 'root'
})
export class PurchaseOrderDetailsService {

  purchaseOrderDetails: BehaviorSubject<PurchaseOrderModel | null > = new BehaviorSubject(null);

  constructor() { }
}
