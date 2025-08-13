import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { InvoiceModel } from '../../../../receivables/models';
import { ReturnModel } from '../../../models/return.model';

import { ReturnDetailsService } from '../return-details.service';
import { ReceivablesService } from '../../../../receivables/services';

@Component({
  selector: 'app-return-invoice-info',
  templateUrl: './invoice-info.component.html'
})
export class ReturnInvoiceComponent implements OnInit, OnDestroy {

  invoice: InvoiceModel;
  rmaDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private pageService: ReturnDetailsService, private invoicesService: ReceivablesService) { }

  ngOnInit() {
    this.rmaDetailsSubscription = this.pageService.rmaDetails.subscribe((rma: ReturnModel) => {
      if (rma) {
        this.invoicesService.getInvoice(rma.linked.invoice.id).toPromise().then((invoice: InvoiceModel) => {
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
    this.rmaDetailsSubscription.unsubscribe();
  }

}
