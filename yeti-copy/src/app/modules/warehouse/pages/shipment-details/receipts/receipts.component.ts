import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { ReceiptModel } from '../../../../receivables/models';
import { ReceiptsService } from '../../../../receivables/services';
import { ShipmentDetailsService } from '../shipment-details.service';
import { ShipmentModel } from '../../../models/shipment.model';
import { AuthService } from 'src/app/core/services';

@Component({
  selector: 'app-shipment-receipts',
  templateUrl: './receipts.component.html'
})
export class ShipmentReceiptsComponent implements OnInit, OnDestroy {

  shipment: ShipmentModel;
  shipmentDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private pageService: ShipmentDetailsService, private authService: AuthService) { }

  ngOnInit() {
    this.shipmentDetailsSubscription = this.pageService.shipmentDetails.subscribe((shipment: ShipmentModel) => this.shipment = shipment);
  }

  ngOnDestroy() {
    this.shipmentDetailsSubscription.unsubscribe();
  }

}
