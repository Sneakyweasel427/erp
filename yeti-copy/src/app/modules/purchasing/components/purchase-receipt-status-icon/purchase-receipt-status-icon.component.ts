import { Component, Input, OnInit } from '@angular/core';

import { PurchaseReceiptModel } from '../../models/purchase-receipt.model';
import { PurchaseReceiptsService } from '../../services/purchase-receipts.service';

@Component({
  selector: 'app-purchase-receipt-status-icon',
  templateUrl: './purchase-receipt-status-icon.component.html'
})
export class PurchaseReceiptStatusIconComponent implements OnInit {

  @Input() purchaseReceipt: PurchaseReceiptModel;

  statuses: Observable<any>;

  constructor(private purchaseReceiptsService: PurchaseReceiptsService) {
    this.statuses = this.purchaseReceiptsService.getStatuses();
  }

  ngOnInit(): void {
   }

}
