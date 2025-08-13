import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CustomerModel } from '../../../models';
import { CustomerDetailsService } from '../customer-details.service';

@Component({
  selector: 'app-customer-invoices',
  templateUrl: './invoices.component.html'
})
export class CustomerInvoicesComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  customerDetailsSubscription: Subscription;

  constructor(private pageService: CustomerDetailsService) { }

  ngOnInit(): void {
    this.customerDetailsSubscription = this.pageService.customerDetails.subscribe(customer => this.customer = customer);
  }

  ngOnDestroy() {
    this.customerDetailsSubscription.unsubscribe();
  }
}
