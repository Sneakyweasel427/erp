import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from 'src/app/layout/layout.service';
import { OrdersService } from '../../services';
import { OrderModel } from '../../models';
import { OrderDetailsService } from './order-details.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { RESOURCE_TYPE } from 'src/app/layout/components/timeline/timeline.component';

@Component({
  selector: 'app-order-details-page',
  templateUrl: './order-details.component.html'
})
export class OrderDetailsComponent implements OnInit, OnDestroy {

  navLinks = [{ label: '... Info', path: './info' }];
  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService, private ordersService: OrdersService,
              private pageService: OrderDetailsService, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: [{ label: '...' }],
      createButton: this.authService.isAllowed('orders.methods.create') ? { label: 'New Order', callback: () => this.router.navigate(['/', 'sales', 'orders', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for orders',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'sales', 'orders', 'list'], { queryParams: { search: value } }); } }).bind(this)
      },
      timelinePanel: {
        resource: RESOURCE_TYPE.ORDER,
        id: this.route.snapshot.parent.params.id
      }
    });

    if (this.authService.isAllowed('customers.methods.read')) {
      this.navLinks.push({ label: 'Customer Info', path: './customer-info' });
    }
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push({ label: 'Documents & Activities', path: './documents-and-activities' });
    }
    if (this.authService.isAllowed('invoices.methods.read')) {
      this.navLinks.push({ label: 'Invoices', path: './invoices' });
    }
    if (this.authService.isAllowed('credits.methods.read')) {
      this.navLinks.push({ label: 'Credits', path: './credits' });
    }
    if (this.authService.isAllowed('receipts.methods.read')) {
      this.navLinks.push({ label: 'Receipts', path: './receipts' });
    }
    if (this.authService.isAllowed('exemptions.methods.read')) {
      this.navLinks.push({ label: 'Exemptions', path: './exemptions' });
    }

    this.ordersService.getOrder(this.route.snapshot.parent.params.id).toPromise().then((order: OrderModel) => {
      this.layoutService.setPageTitle([{ label: order.type.charAt(0).toUpperCase() + order.type.slice(1), link: ['/sales/orders'] }, { label: this.route.snapshot.parent.params.id }]);
      this.navLinks[0].label = order.type.charAt(0).toUpperCase() + order.type.slice(1) + ' Info';
      this.pageService.orderDetails.next(order);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) {
       this.notFound = true;
      }
    });
  }

  ngOnDestroy() {
    this.pageService.orderDetails.next(null);
  }
}
