import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { CustomersService } from '../../services';
import { CustomerModel } from '../../models';
import { CustomerDetailsService } from './customer-details.service';
import { LayoutService } from 'src/app/layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { RESOURCE_TYPE } from 'src/app/layout/components/timeline/timeline.component';

@Component({
  selector: 'app-customer-details-page',
  templateUrl: './customer-details.component.html',
  styleUrls: ['./customer-details.component.scss']
})
export class CustomerDetailsComponent implements OnInit, OnDestroy {

  navLinks: any[] = [
    {
      label: 'Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private customersService: CustomersService, private pageService: CustomerDetailsService,
              private layoutService: LayoutService, private authService: AuthService) { }

  ngOnInit() {
    if (this.authService.isAllowed('customers.properties.addressbook.read')) {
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
    if (this.authService.isAllowed('orders.methods.read')) {
      this.navLinks.push({
        label: 'Orders',
        path: './orders'
      });
    }
    if (this.authService.isAllowed('invoices.methods.read')) {
      this.navLinks.push({
        label: 'Invoices',
        path: './invoices'
      });
    }
    if (this.authService.isAllowed('credits.methods.read')) {
      this.navLinks.push({
        label: 'Credits',
        path: './credits'
      });
    }
    if (this.authService.isAllowed('receipts.methods.read')) {
      this.navLinks.push({
        label: 'Receipts',
        path: './receipts'
      });
    }
    if (this.authService.isAllowed('items.methods.read')) {
      this.navLinks.push( {
        label: 'Item History',
        path: './item-history'
      });
    }
    if (this.authService.isAllowed('items.methods.read')) {
      this.navLinks.push( {
        label: 'Exemptions',
        path: './exemptions'
      });
    }
    if (this.authService.isAllowed('shipments.methods.read')) {
      this.navLinks.push( {
        label: 'Shipments',
        path: './shipments'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{ label: 'Customer', link: ['/customers'] },  { label: this.route.snapshot.parent.params.id }],
      createButton: this.authService.isAllowed('customers.methods.create') ? { label: 'New Customer', callback: () => this.router.navigate(['/', 'customers', 'customers', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for customers',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'customers', 'customers', 'list'], { queryParams: { search: value } }); } }).bind(this)
      },
      timelinePanel: {
        resource: RESOURCE_TYPE.CUSTOMER,
        id: this.route.snapshot.parent.params.id
      }
    });

    this.customersService.getCustomer(this.route.snapshot.parent.params.id).toPromise().then((customer: CustomerModel) => {
      this.pageService.customerDetails.next(customer);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
        this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.customerDetails.next(null);
  }
}
