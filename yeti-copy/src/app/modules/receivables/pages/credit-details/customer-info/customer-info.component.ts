import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { CreditsDetailsService } from '../credit-details.service';
import { CreditModel } from '../../../models';
import { CustomerModel } from '../../../../customers/models';
import { CustomersService } from 'src/app/modules/customers/services';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-credit-customer-info',
  templateUrl: './customer-info.component.html'
})
export class CreditCustomerInfoComponent implements OnInit {

  customer: CustomerModel;
  loading: boolean;
  creditDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private pageService: CreditsDetailsService, private customerService: CustomersService) { }

  ngOnInit() {
    this.creditDetailsSubscription = this.pageService.creditDetails.subscribe((credit: CreditModel) => {
      if (credit) {
        this.customerService.getCustomer(credit.custno).toPromise().then((customer: CustomerModel) => {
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
    this.creditDetailsSubscription.unsubscribe();
  }
}
