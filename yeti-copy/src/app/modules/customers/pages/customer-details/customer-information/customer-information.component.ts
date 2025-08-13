import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CustomerModel } from '../../../models';
import { CustomerDetailsService } from '../customer-details.service';

@Component({
  selector: 'app-customer-information',
  templateUrl: './customer-information.component.html'
})
export class CustomerInformationComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  customerDetailsSubscription: Subscription;

  constructor(private pageService: CustomerDetailsService) { }

  ngOnInit() {
    this.customerDetailsSubscription = this.pageService.customerDetails.subscribe((customer: CustomerModel) => {
      this.customer = customer;
    });
  }

  ngOnDestroy() {
    this.customerDetailsSubscription.unsubscribe();
  }

  customerChanged(customer: CustomerModel) {
    this.pageService.customerDetails.next(customer);
  }
}
