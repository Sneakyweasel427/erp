import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { ShipmentModel } from '../../../models/shipment.model';
import { ShipmentDetailsService } from '../shipment-details.service';

@Component({
  selector: 'app-shipment-documents-and-activities',
  templateUrl: './documents-and-activities.component.html'
})
export class ShipmentDocumentsAndActivitiesComponent implements OnInit, OnDestroy {

  shipment: ShipmentModel;
  shipmentDetailsSubscription: Subscription;

  constructor(private pageService: ShipmentDetailsService) { }

  ngOnInit() {
    this.shipmentDetailsSubscription = this.pageService.shipmentDetails.subscribe(shipment => this.shipment = shipment);
  }

  ngOnDestroy() {
    this.shipmentDetailsSubscription.unsubscribe();
  }

}
