import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { CustomerModel } from '../../../../customers/models';
import { ClaimDetailsService } from '../claim-details.service';
import { CustomersService } from 'src/app/modules/customers/services';
import { ClaimModel } from '../../../models/claim.model';

@Component({
  selector: 'app-claim-customer-info',
  templateUrl: './customer-info.component.html'
})
export class ClaimCustomerComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  claimDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private pageService: ClaimDetailsService, private customersService: CustomersService) { }

  ngOnInit() {
    this.claimDetailsSubscription = this.pageService.claimDetails.subscribe((claim: ClaimModel) => {
      if (claim && !!claim.custno) {
        this.customersService.getCustomer(claim.custno).toPromise().then((customer: CustomerModel) => {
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
    this.claimDetailsSubscription.unsubscribe();
  }
}
