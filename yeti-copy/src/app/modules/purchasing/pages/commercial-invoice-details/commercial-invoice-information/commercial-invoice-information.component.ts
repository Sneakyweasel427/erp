import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CommercialInvoiceModel } from '../../../models/commercial-invoice.model';
import { CommercialInvoiceDetailsService } from '../commercial-invoice-details.service';

@Component({
  selector: 'app-commercial-invoice-information',
  templateUrl: './commercial-invoice-information.component.html'
})
export class CommercialInvoiceInformationComponent implements OnInit, OnDestroy {

  commercialInvoice: CommercialInvoiceModel;
  ciDetailsSubscription: Subscription;

  constructor(private pageService: CommercialInvoiceDetailsService) { }

  ngOnInit() {
    this.ciDetailsSubscription = this.pageService.commercialInvoiceDetails.subscribe((poShipment) => {
      this.commercialInvoice = poShipment;
    });
  }

  ngOnDestroy() {
    this.ciDetailsSubscription.unsubscribe();
  }

  onChange(poShipment: CommercialInvoiceModel) {
    this.pageService.commercialInvoiceDetails.next(poShipment);
  }
}
