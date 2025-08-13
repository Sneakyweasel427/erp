import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { InvoiceDetailsService } from '../invoice-details.service';
import { InvoiceModel } from '../../../models';
import { CustomerModel } from '../../../../customers/models';
import { CustomersService } from 'src/app/modules/customers/services';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-invoice-customer-info',
  templateUrl: './customer-info.component.html'
})
export class InvoiceCustomerInfoComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  invoiceDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private pageService: InvoiceDetailsService, private customerService: CustomersService) { }

  ngOnInit() {
    this.invoiceDetailsSubscription = this.pageService.invoiceDetails.subscribe((invoice: InvoiceModel) => {
      if (invoice) {
        this.customerService.getCustomer(invoice.custno).toPromise().then((customer: CustomerModel) => {
          this.customer = customer;
        }).catch((e)=>{
          if (e instanceof HttpErrorResponse && e.status === 404) {
            this.notFound = true;
          }
        });
      }
    });
  }

  ngOnDestroy() {
    this.invoiceDetailsSubscription.unsubscribe();
  }
}
