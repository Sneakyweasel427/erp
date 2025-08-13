import {Component, OnDestroy, OnInit} from '@angular/core';
import {VendorModel} from '../../../models';
import {Subscription} from 'rxjs';
import {VendorDetailsService} from '../vendor-details.service';

@Component({
  selector: 'app-vendor-purchase-orders',
  templateUrl: './purchase-orders.component.html'
})
export class VendorPurchaseOrdersComponent implements OnInit, OnDestroy {

  vendor: VendorModel;
  vendorDetailsSubscription: Subscription;

  constructor(private pageService: VendorDetailsService) { }

  ngOnInit() {
    this.vendorDetailsSubscription = this.pageService.vendorDetails.subscribe(vendor => this.vendor = vendor);
  }

  ngOnDestroy() {
    this.vendorDetailsSubscription.unsubscribe();
  }

}
