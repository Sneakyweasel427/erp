import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CustomerModel } from '../../../models';
import { CustomerDetailsService } from '../customer-details.service';

@Component({
  selector: 'app-customer-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class CustomerDocumentsActivitiesComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  customerDetailsSubscription: Subscription;

  constructor(private pageService: CustomerDetailsService) { }

  ngOnInit() {
    this.customerDetailsSubscription = this.pageService.customerDetails.subscribe(customer => this.customer = customer);
  }

  ngOnDestroy() {
    this.customerDetailsSubscription.unsubscribe();
  }
}
