import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { CustomerModel } from '../../../../customers/models';
import { CustomersService } from '../../../../customers/services';
import { WarehouseOrderDetailsService } from '../order-details.service';
import { OrderModel } from '../../../../sales/models';

@Component({
  selector: 'app-warehouse-order-customer-information',
  templateUrl: './customer-information.component.html'
})
export class OrderCustomerInformationComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  orderDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private customersService: CustomersService, private pageService: WarehouseOrderDetailsService) { }

  ngOnInit() {
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe((order: OrderModel) => {
      if (order && !!order.custno) {
        this.customersService.getCustomer(order.custno).toPromise().then((customer: CustomerModel) => {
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
    this.orderDetailsSubscription.unsubscribe();
  }

}
