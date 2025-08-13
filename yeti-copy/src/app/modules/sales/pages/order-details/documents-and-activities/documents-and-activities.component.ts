import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { OrderDetailsService } from '../order-details.service';

@Component({
  selector: 'app-order-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class DocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  references: string[];
  createWithRefs: string[];
  orderDetailsSubscription: Subscription;

  constructor(private pageService: OrderDetailsService) { }

  ngOnInit() {
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe(order => {
      if (order) {
        this.references = [order._id];
        this.createWithRefs = [order._id, order.custno].filter(el => !!el);
      }
    });
  }

  ngOnDestroy() {
    this.orderDetailsSubscription.unsubscribe();
  }

}
