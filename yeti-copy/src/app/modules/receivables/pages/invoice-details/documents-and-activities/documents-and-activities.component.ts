import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { InvoiceModel } from '../../../models';
import { InvoiceDetailsService } from '../invoice-details.service';

@Component({
  selector: 'app-invoice-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class InvoiceDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  invoice: InvoiceModel;
  invoiceDetailsSubscription: Subscription;

  constructor(private pageService: InvoiceDetailsService) { }

  ngOnInit() {
    this.invoiceDetailsSubscription = this.pageService.invoiceDetails.subscribe(invoice => {
        this.invoice = invoice;
    });
   
  }

  ngOnDestroy() {
    this.invoiceDetailsSubscription.unsubscribe();
  }

}
