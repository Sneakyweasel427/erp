import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { PurchaseReceiptModel } from '../../../models/purchase-receipt.model';
import { PurchaseReceiptDetailsService } from '../purchase-receipt-details.service';

@Component({
  selector: 'app-eta-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class DocumentsActivitiesComponent implements OnInit, OnDestroy {

  purchaseReceipt: PurchaseReceiptModel;
  purchaseReceiptDetailsSubscription: Subscription;

  constructor(private pageService: PurchaseReceiptDetailsService) { }

  ngOnInit() {
    this.purchaseReceiptDetailsSubscription = this.pageService.purchaseReceiptDetails.subscribe(purchaseReceipt => this.purchaseReceipt = purchaseReceipt);
  }

  ngOnDestroy() {
    this.purchaseReceiptDetailsSubscription.unsubscribe();
  }
}
