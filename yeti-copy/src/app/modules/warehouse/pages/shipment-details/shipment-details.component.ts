import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { ShipmentDetailsService } from './shipment-details.service';
import { ShipmentsService } from '../../services/shipments.service';
import { ShipmentModel } from '../../models/shipment.model';

@Component({
  selector: 'app-shipment-details',
  templateUrl: './shipment-details.component.html'
})
export class ShipmentDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Shipment Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService,
              private pageService: ShipmentDetailsService, private authService: AuthService, private shipmentsService: ShipmentsService) { }

  ngOnInit(): void {
    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Shipping', link: ['/warehouse/shipping']}, {label: this.route.snapshot.parent.params.id}],
      searchInput: {
        placeholder: `Search for Shipments`,
        onSubmit: ((value: string) => {
          if (!!value) { this.router.navigate(['/', 'warehouse', 'shipping', 'list'], { queryParams: { search: value }}); }
        }).bind(this)
      }
    });

    if (this.authService.isAllowed('customers.methods.read')) {
      this.navLinks.push({
        label: 'Customer Info',
        path: './customer'
      });
    }
    if (this.authService.isAllowed('invoices.methods.read')) {
      this.navLinks.push({
        label: 'Receipts',
        path: './receipts'
      });
    }
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }

    this.shipmentsService.getShipment(this.route.snapshot.parent.params.id).toPromise().then((shipment: ShipmentModel) => {
      this.pageService.shipmentDetails.next(shipment);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.shipmentDetails.next(null);
  }

}
