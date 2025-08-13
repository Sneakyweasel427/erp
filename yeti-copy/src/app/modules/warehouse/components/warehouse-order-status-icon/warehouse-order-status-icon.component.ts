import { Component, Input, OnInit } from '@angular/core';

import { OrderModel } from '../../../sales/models';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { WarehouseOrdersService } from '../../services/warehouse-orders.service';
import {ShippingService} from '../../services/shipping.service';

@Component({
  selector: 'app-warehouse-order-status-icon',
  templateUrl: './warehouse-order-status-icon.component.html'
})
export class WarehouseOrderStatusIconComponent implements OnInit {

  @Input() order: OrderModel;

  statuses: CollectionTabDetails[] = [];

  constructor(private shippingService: ShippingService) { }

  ngOnInit(): void {
    this.shippingService.getStatuses().toPromise().then((statuses) => this.statuses = statuses);
  }

}
