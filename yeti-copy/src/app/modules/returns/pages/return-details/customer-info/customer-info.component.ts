import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { CustomerModel } from '../../../../customers/models';
import { ReturnModel } from '../../../models/return.model';

import { ReturnDetailsService } from '../return-details.service';
import { CustomersService } from '../../../../customers/services';

@Component({
  selector: 'app-return-customer-info',
  templateUrl: './customer-info.component.html'
})
export class ReturnCustomerComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  rmaDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private pageService: ReturnDetailsService, private customersService: CustomersService) { }

  ngOnInit() {
    this.rmaDetailsSubscription = this.pageService.rmaDetails.subscribe((rma: ReturnModel) => {
      if (rma && !!rma.custno) {
        this.customersService.getCustomer(rma.custno).toPromise().then((customer: CustomerModel) => {
          this.customer = customer;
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
