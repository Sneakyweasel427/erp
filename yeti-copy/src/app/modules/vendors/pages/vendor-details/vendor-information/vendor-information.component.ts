import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { VendorModel } from '../../../models';
import { VendorDetailsService } from '../vendor-details.service';


@Component({
  selector: 'app-vendor-information',
  templateUrl: './vendor-information.component.html'
})
export class VendorInformationComponent implements OnInit, OnDestroy {

  vendor: VendorModel;
  vendorDetailsSubscription: Subscription;

  constructor(private pageService: VendorDetailsService) {}

  ngOnInit() {
    this.vendorDetailsSubscription = this.pageService.vendorDetails.subscribe((vendor: VendorModel) => {
      this.vendor = vendor;
    });
  }

  ngOnDestroy() {
    this.vendorDetailsSubscription.unsubscribe();
  }

  vendorChanged(vendor: VendorModel) {
    this.pageService.vendorDetails.next(vendor);
  }
}
