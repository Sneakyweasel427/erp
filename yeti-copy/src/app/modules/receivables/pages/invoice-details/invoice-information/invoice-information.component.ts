import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { InvoiceModel } from '../../../models';
import { InvoiceDetailsService } from '../invoice-details.service';

@Component({
  selector: 'app-invoice-information',
  templateUrl: './invoice-information.component.html'
})
export class InvoiceInformationComponent implements OnInit, OnDestroy {

  invoice: InvoiceModel;
  invoiceDetailsSubscription: Subscription;

  constructor(private pageService: InvoiceDetailsService) { }

  ngOnInit() {
    this.invoiceDetailsSubscription = this.pageService.invoiceDetails.subscribe((invoice: InvoiceModel) => {
      this.invoice = invoice;
    });
  }

  ngOnDestroy() {
    this.invoiceDetailsSubscription.unsubscribe();
  }

  invoiceChanged(invoice: InvoiceModel) {
    this.pageService.invoiceDetails.next(invoice);
  }

}
