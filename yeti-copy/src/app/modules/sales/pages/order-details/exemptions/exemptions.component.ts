import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { OrderModel } from '../../../models';
import { OrderDetailsService } from '../order-details.service';

@Component({
  selector: 'app-order-exemptions',
  templateUrl: './exemptions.component.html',
})
export class OrderExemptionsComponent implements OnInit, OnDestroy {

  order: OrderModel;
  orderDetailsSubscription: Subscription;

  constructor(private pageService: OrderDetailsService) { }

  ngOnInit(): void {
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe(order => this.order = order);
  }

  ngOnDestroy() {
    this.orderDetailsSubscription.unsubscribe();
  }
}
