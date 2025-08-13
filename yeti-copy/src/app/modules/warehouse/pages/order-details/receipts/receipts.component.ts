import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { ReceiptModel } from '../../../../receivables/models';
import { WarehouseOrderDetailsService } from '../order-details.service';
import { ReceiptsService } from '../../../../receivables/services';
import { OrderModel } from '../../../../sales/models';
import { Order } from 'src/app/modules/receivables/models/receipt.model';
import { AuthService } from 'src/app/core/services';

@Component({
  selector: 'app-receipts',
  templateUrl: './receipts.component.html'
})
export class OrderReceiptsComponent implements OnInit, OnDestroy {

  receipt: ReceiptModel;
  orderDetailsSubscription: Subscription;
  notFound: boolean;
  order: OrderModel;

  constructor(private pageService: WarehouseOrderDetailsService, public authService: AuthService) { }

  ngOnInit() {
    this.orderDetailsSubscription = this.pageService.orderDetails.subscribe(order => this.order = order);
  }

  ngOnDestroy() {
    this.orderDetailsSubscription.unsubscribe();
  }

}
