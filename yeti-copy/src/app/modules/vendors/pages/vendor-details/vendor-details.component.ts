import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { VendorsService } from '../../services';
import { VendorDetailsService } from './vendor-details.service';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-vendor-details-page',
  templateUrl: './vendor-details.component.html'
})
export class VendorDetailsPageComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  activeLinkIndex = -1;
  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private vendorsService: VendorsService,
              private vendorDetailsService: VendorDetailsService, private layoutService: LayoutService, private authService: AuthService) {}

  ngOnInit() {

    if (this.authService.isAllowed('vendors.properties.addressbook.read')) {
      this.navLinks.push( {
        label: 'Addressbook',
        path: './address-book'
      });
    }
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }
    if (this.authService.isAllowed('purchases.methods.read')) {
      this.navLinks.push({
        label: 'Purchase Orders',
        path: './purchase-orders'
      });
    }
    if (this.authService.isAllowed('bills.methods.read')) {
      this.navLinks.push({
        label: 'Bills',
        path: './bills'
      });
    }

    if (this.authService.isAllowed('creditsap.methods.read')) {
      this.navLinks.push({
        label: 'Credits',
        path: './creditsap'
      });
    }
    if (this.authService.isAllowed('payments.methods.read')) {
      this.navLinks.push({
        label: 'Payments',
        path: './payments'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Vendor', link: ['/vendors'] }, {label: this.route.snapshot.parent.params.id}],
      createButton: this.authService.isAllowed('vendors.methods.create') ? { label: 'New Vendor', callback: () => this.router.navigate(['/', 'vendors', 'vendors', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for vendors',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'vendors', 'vendors', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.router.events.subscribe(() => {
      this.activeLinkIndex = this.navLinks.indexOf(this.navLinks.find( tab => tab.path === ',' + this.router.url));
    });

    this.vendorsService.getVendor(this.route.snapshot.parent.params.id).toPromise().then((vendor) => {
      this.vendorDetailsService.vendorDetails.next(vendor);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.vendorDetailsService.vendorDetails.next(null);
  }
}
