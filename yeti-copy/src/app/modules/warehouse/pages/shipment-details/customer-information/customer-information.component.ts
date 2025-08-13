import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

import { CustomerModel } from '../../../../customers/models';
import { CustomersService } from '../../../../customers/services';
import { ShipmentDetailsService } from '../shipment-details.service';
import { ShipmentModel } from '../../../models/shipment.model';

@Component({
  selector: 'app-shipment-customer-information',
  templateUrl: './customer-information.component.html'
})
export class ShipmentCustomerInformationComponent implements OnInit, OnDestroy {

  customer: CustomerModel;
  shipmentDetailsSubscription: Subscription;
  notFound: boolean;

  constructor(private customersService: CustomersService, private pageService: ShipmentDetailsService) { }

  ngOnInit() {
    this.shipmentDetailsSubscription = this.pageService.shipmentDetails.subscribe((shipment: ShipmentModel) => {
      if (shipment && !!shipment.custno) {
        this.customersService.getCustomer(shipment.custno).toPromise().then((customer: CustomerModel) => {
          this.customer = customer;
        }).catch((e) => {
          if (e instanceof HttpErrorResponse && e.status === 404) {
            this.notFound = true;
          }
        });
      }
    });
  }

  ngOnDestroy() {
    this.shipmentDetailsSubscription.unsubscribe();
  }

}
