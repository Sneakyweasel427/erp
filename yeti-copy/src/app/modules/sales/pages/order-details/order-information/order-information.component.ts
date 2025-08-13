import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { OrderModel } from '../../../models';
import { OrderDetailsService } from '../order-details.service';

@Component({
  selector: 'app-order-information',
  templateUrl: './order-information.component.html'
})
export class OrderInformationComponent implements OnInit, OnDestroy {

  order: OrderModel;
  orderDetailsSubscription: Subscription;

  constructor( private pageService: OrderDetailsService, private router: Router) { }

  ngOnInit() {
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe((order: OrderModel) => {
      if (this.order && order && this.order._id !== order._id) {
        this.router.routeReuseStrategy.shouldReuseRoute = () => false;
        this.router.navigate(['/', 'sales', 'orders', order._id]);
      } else {
        this.order = order;
      }
    });
  }

  ngOnDestroy() {
    this.orderDetailsSubscription.unsubscribe();
  }

  orderChanged(order: OrderModel) {
    this.pageService.orderDetails.next(order);
  }
}
