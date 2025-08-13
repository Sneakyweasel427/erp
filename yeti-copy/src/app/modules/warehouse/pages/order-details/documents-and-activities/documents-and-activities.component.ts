import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { OrderModel } from '../../../../sales/models';
import { WarehouseOrderDetailsService } from '../order-details.service';

@Component({
  selector: 'app-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class OrderDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  order: OrderModel;
  orderDetailsSubscription: Subscription;

  constructor(private pageService: WarehouseOrderDetailsService) { }

  ngOnInit() {
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe(order => this.order = order);
  }

  ngOnDestroy() {
    this.orderDetailsSubscription.unsubscribe();
  }

}
