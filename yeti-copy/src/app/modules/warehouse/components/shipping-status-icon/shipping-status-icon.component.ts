import { Component, Input, OnInit } from '@angular/core';

import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { ShipmentModel } from '../../models/shipment.model';
import { ShippingService } from '../../services/shipping.service';
import { OrderModel } from '../../../sales/models';

@Component({
  selector: 'app-shipping-status-icon',
  templateUrl: './shipping-status-icon.component.html'
})
export class ShippingStatusIconComponent implements OnInit {

  @Input() shipment: OrderModel | ShipmentModel;

  statuses: CollectionTabDetails[] = [];

  constructor(private shippingService: ShippingService) { }

  ngOnInit(): void {
    this.shippingService.getStatuses().toPromise().then((statuses) => this.statuses = statuses);
  }

}
