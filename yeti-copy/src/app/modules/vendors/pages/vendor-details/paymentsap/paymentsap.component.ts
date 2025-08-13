import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { VendorModel } from '../../../models';
import { VendorDetailsService } from '../vendor-details.service';





@Component({
  selector: 'app-vendor-paymentsap',
  templateUrl: './paymentsap.component.html',
})
export class VendorPaymentsApComponent implements OnInit, OnDestroy {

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
