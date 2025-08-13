import { Component, Input, OnInit } from '@angular/core';

import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';

@Component({
  selector: 'app-purchase-order-status-icon',
  templateUrl: './purchase-order-status-icon.component.html'
})
export class PurchaseOrderStatusIconComponent implements OnInit {

  @Input() purchaseOrder: PurchaseOrderModel;

  statuses: Observable<any>;

  constructor(private poService: PurchaseOrdersService) {
    this.statuses = this.poService.getStatuses();
  }

  ngOnInit(): void { }

}
