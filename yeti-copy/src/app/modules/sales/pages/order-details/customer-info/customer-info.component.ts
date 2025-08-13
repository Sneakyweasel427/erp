import { Component, OnInit } from '@angular/core';

import { CustomerModel } from '../../../../customers/models';
import { OrderDetailsService } from '../order-details.service';
import { CustomersService } from 'src/app/modules/customers/services';
import { OrderModel } from '../../../models';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-order-customer-info',
  templateUrl: './customer-info.component.html'
})
export class CustomerInfoComponent implements OnInit {

  customer: CustomerModel;
  notFound: boolean;

  constructor(private pageService: OrderDetailsService, private customersService: CustomersService) { }

  ngOnInit() {
    this.pageService.orderDetails.subscribe((order: OrderModel) => {
      if (order && !!order.custno) {
        this.customersService.getCustomer(order.custno).toPromise().then((customer: CustomerModel) => {
          this.customer = customer;
        }).catch((e)=>{
          if (e instanceof HttpErrorResponse && e.status === 404) {
            this.notFound = true;
          }
        });
      }
    });
  }
}
