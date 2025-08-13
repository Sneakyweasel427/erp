import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { lastValueFrom, Subscription } from 'rxjs';

import { VendorModel } from 'src/app/modules/vendors/models';
import { VendorsService } from 'src/app/modules/vendors/services';
import { PurchaseOrderDetailsService } from '../purchase-order-details.service';

@Component({
    selector: 'app-po-vendor-info',
    templateUrl: './vendor-information.component.html'
})
export class VendorInformationComponent implements OnInit, OnDestroy {

    notFound: boolean;
    vendor: VendorModel;
    poChanges: Subscription;

    constructor(private pageService: PurchaseOrderDetailsService, private vendorsService: VendorsService) { }

    ngOnInit() {
        this.poChanges = this.pageService.purchaseOrderDetails.subscribe(purchaseOrder => {
            if (purchaseOrder && !!purchaseOrder.vendno) {
                lastValueFrom(this.vendorsService.getVendor(purchaseOrder.vendno))
                .then(vendor => this.vendor = vendor)
                .catch((e) => {
                    if (e instanceof HttpErrorResponse && e.status === 404) {
                        this.notFound = true;
                    }
                });
            }
        });
    }

    ngOnDestroy() {
        this.poChanges.unsubscribe();
    }
}
