import { Component, Input, OnInit } from '@angular/core';

import { OrderModel } from '../../models';
import { OrdersService } from '../../services';

@Component({
  selector: 'app-order-status-icon',
  templateUrl: './order-status-icon.component.html'
})
export class OrderStatusIconComponent implements OnInit {

  @Input() order: OrderModel;

  statuses: Observable<any>;

  constructor(private ordersService: OrdersService) { }

  ngOnInit(): void {
    this.statuses = this.ordersService.getStatuses();
  }

}
