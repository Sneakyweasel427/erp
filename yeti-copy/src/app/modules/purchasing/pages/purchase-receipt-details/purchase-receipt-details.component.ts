import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from 'src/app/layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { PurchaseReceiptDetailsService } from './purchase-receipt-details.service';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';
import { PurchaseReceiptsService } from '../../services/purchase-receipts.service';

@Component({
  selector: 'app-purchase-receipt-details-page',
  templateUrl: './purchase-receipt-details.component.html'
})
export class  PurchaseReceiptDetailsComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private purchaseReceiptService: PurchaseReceiptsService ,
              private pageService: PurchaseReceiptDetailsService, private layoutService: LayoutService,
              private authService: AuthService) { }

  ngOnInit() {
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Purchase Order Receipts', link: ['/purchasing/receipts'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('poreceipts.methods.create') ? {
        label: 'New Purchase Receipt',
        callback: () => this.router.navigate(['/', 'purchasing', 'receipts', 'create'])
      } : null,
      searchInput: {
        placeholder: 'Search for Purchase Receipts',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'purchasing', 'poreceipt', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.purchaseReceiptService.getPurchaseReceipt(this.route.snapshot.parent.params.id).toPromise().then((purchasereceipt) => {
      this.pageService.purchaseReceiptDetails.next(purchasereceipt);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.purchaseReceiptDetails.next(null);
  }
}
