import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { OrderModel } from '../../../models';
import { OrderDetailsService } from '../order-details.service';
import {AuthService} from '../../../../../core/services';

@Component({
  selector: 'app-order-receipts',
  templateUrl: './receipts.component.html',
})
export class OrderReceiptsComponent implements OnInit, OnDestroy {

  order: OrderModel;
  orderDetailsSubscription: Subscription;

  constructor(private pageService: OrderDetailsService, public authService: AuthService) { }

  ngOnInit(): void {
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe(order => this.order = order);
  }

  ngOnDestroy() {
    this.orderDetailsSubscription.unsubscribe();
  }
}
