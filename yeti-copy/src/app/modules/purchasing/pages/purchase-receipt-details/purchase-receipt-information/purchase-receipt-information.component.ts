import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { PurchaseReceiptModel } from '../../../models/purchase-receipt.model';
import {  PurchaseReceiptDetailsService } from '../purchase-receipt-details.service';


@Component({
  selector: 'app-purchase-receipt-information',
  templateUrl: './purchase-receipt-information.component.html'
})
export class  PurchaseReceiptInformationComponent implements OnInit, OnDestroy {

  purchaseReceipt: PurchaseReceiptModel;
  purchaseReceiptDetailsSubscription: Subscription;

  constructor(private pageService:  PurchaseReceiptDetailsService) { }

  ngOnInit() {
    this.purchaseReceiptDetailsSubscription = this.pageService.purchaseReceiptDetails.subscribe((purchaseReceipt) => {
      this.purchaseReceipt = purchaseReceipt;
    });
  }

  ngOnDestroy() {
    this.purchaseReceiptDetailsSubscription.unsubscribe();
  }

  purchaseReceiptChanged(purchaseReceipt: PurchaseReceiptModel) {
    this.pageService.purchaseReceiptDetails.next(this.purchaseReceipt);
  }
}
