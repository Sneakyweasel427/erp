import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

import { LayoutService } from 'src/app/layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';
import { PurchaseOrderDetailsService } from './purchase-order-details.service';
import { PurchaseOrderModel } from '../../models/purchase-order.model';

@Component({
    selector: 'app-purchase-order-details-page',
    templateUrl: './purchase-order-details.component.html',
    styleUrls: ['./purchase-order-details.component.scss']
})
export class PurchaseOrderDetailsComponent implements OnInit, OnDestroy {

    navLinks: any[] = [{ label: 'Purchase Order Info', path: './info' }];
    notFound: boolean;

    constructor(private router: Router, private route: ActivatedRoute, private authService: AuthService, private poService: PurchaseOrdersService,
                private pageService: PurchaseOrderDetailsService, private layoutService: LayoutService) { }

    ngOnInit() {
        this.layoutService.setPageDetails({
            pageTitle: [{ label: 'Purchase Order', link: ['/purchasing/purchase-orders'] }, { label: this.route.snapshot.parent.params.id }],
            createButton: this.authService.isAllowed('purchases.methods.create') ? { label: 'New Purchase Order', callback: () => this.router.navigate(['/', 'purchasing', 'purchase-orders', 'create']) } : null,
            searchInput: {
                placeholder: 'Search for purchase orders',
                onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'purchasing', 'purchase-orders'], { queryParams: { search: value } }); } }).bind(this)
            }
        });

        if (this.authService.isAllowed('vendors.methods.read')) {
            this.navLinks.push({ label: 'Vendor Info', path: './vendor' });
        }
        if (this.authService.isAllowed('activities.methods.read')) {
            this.navLinks.push({ label: 'Documents & Activities', path: './documents-and-activities' });
        }
        if (this.authService.isAllowed('bills.methods.read')) {
            this.navLinks.push({ label: 'Bills', path: './bills' });
        }
        if (this.authService.isAllowed('payments.methods.read')) {
            this.navLinks.push({ label: 'Payments', path: './payments' });
        }

        lastValueFrom(this.poService.getPurchaseOrder(this.route.snapshot.parent.params.id)).then((purchaseOrder: PurchaseOrderModel) => {
            this.pageService.purchaseOrderDetails.next(purchaseOrder);
        }).catch(e => {
            if (e instanceof HttpErrorResponse && e.status === 404) {
                this.notFound = true;
            }
        });
    }

    ngOnDestroy() {
        this.pageService.purchaseOrderDetails.next(null);
    }
}
