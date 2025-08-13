import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { WarehouseOrderDetailsService } from './order-details.service';
import { WarehouseOrdersService } from '../../services/warehouse-orders.service';
import { OrderModel } from '../../../sales/models';

@Component({
  selector: 'app-warehouse-order-details',
  templateUrl: './order-details.component.html'
})
export class OrderDetailsComponent implements OnInit, OnDestroy {

  navLinks = [
    {
      label: 'Order Info',
      path: './info'
    }
  ];

  notFound: boolean;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService,
              private pageService: WarehouseOrderDetailsService, private authService: AuthService, private warehouseOrdersService: WarehouseOrdersService) { }

  ngOnInit() {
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

    this.warehouseOrdersService.getWarehouseOrder(this.route.snapshot.parent.params.id).toPromise().then((order: OrderModel) => {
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
