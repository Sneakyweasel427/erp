import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { PurchaseReceiptModel } from '../../models/purchase-receipt.model';

@Injectable({
  providedIn: 'root'
})
export class PurchaseReceiptDetailsService {

  purchaseReceiptDetails: BehaviorSubject<PurchaseReceiptModel | null > = new BehaviorSubject(null);

  constructor() { }
}

