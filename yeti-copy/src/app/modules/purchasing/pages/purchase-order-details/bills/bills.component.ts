import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { PurchaseOrderModel } from '../../../models/purchase-order.model';
import { PurchaseOrderDetailsService } from '../purchase-order-details.service';

@Component({
    selector: 'app-po-bills',
    templateUrl: './bills.component.html'
})
export class BillsComponent implements OnInit, OnDestroy {

    purchaseOrder: PurchaseOrderModel;
    poChanges: Subscription;

    constructor(private pageService: PurchaseOrderDetailsService) { }

    ngOnInit() {
        this.poChanges = this.pageService.purchaseOrderDetails.subscribe(purchaseOrder => this.purchaseOrder = purchaseOrder);
    }

    ngOnDestroy() {
        this.poChanges.unsubscribe();
    }
}
