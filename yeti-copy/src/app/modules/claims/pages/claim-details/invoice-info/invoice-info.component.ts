import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { ClaimModel } from '../../../models/claim.model';
import { InvoiceModel } from 'src/app/modules/receivables/models';
import { ReceivablesService } from 'src/app/modules/receivables/services';
import { ClaimDetailsService } from '../claim-details.service';

@Component({
  selector: 'app-claim-invoice',
  templateUrl: './invoice-info.component.html',
})
export class ClaimInvoiceComponent implements OnInit, OnDestroy {

  invoice: InvoiceModel;
  claimDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private pageService: ClaimDetailsService, private invoicesService: ReceivablesService) { }

  ngOnInit(): void {
    this.claimDetailsSubscription = this.pageService.claimDetails.subscribe((claim: ClaimModel) => {
      if (claim) {
        this.invoicesService.getInvoice(claim.linked.invoice.id).toPromise().then((invoice: InvoiceModel) => {
          this.invoice = invoice;
        }).catch((e) => {
          if (e instanceof HttpErrorResponse && e.status === 404) {
            this.notFound = true;
          }
        });
      }
    });
  }

  ngOnDestroy() {
    this.claimDetailsSubscription.unsubscribe();
  }
}
