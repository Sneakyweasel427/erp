import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CommercialInvoiceModel } from '../../../models/commercial-invoice.model';
import { CommercialInvoiceDetailsService } from '../commercial-invoice-details.service';

@Component({
  selector: 'app-ci-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class DocumentsActivitiesComponent implements OnInit, OnDestroy {

  commercialInvoice: CommercialInvoiceModel;
  ciDetailsSubscription: Subscription;

  constructor(private pageService: CommercialInvoiceDetailsService) { }

  ngOnInit() {
    this.ciDetailsSubscription = this.pageService.commercialInvoiceDetails.subscribe(commercialInvoice => this.commercialInvoice = commercialInvoice);
  }

  ngOnDestroy() {
    this.ciDetailsSubscription.unsubscribe();
  }
}
