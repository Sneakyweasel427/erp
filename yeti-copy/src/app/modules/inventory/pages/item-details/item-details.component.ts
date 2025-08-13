import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from 'src/app/core/services';

import { LayoutService } from '../../../../layout/layout.service';
import { ItemModel } from '../../models';
import { ItemsService } from '../../services';
import { ItemDetailsService } from './item-details.service';

@Component({
  selector: 'app-item-details',
  templateUrl: './item-details.component.html',
  encapsulation: ViewEncapsulation.None
})
export class ItemDetailsComponent implements OnInit, OnDestroy {
  navLinks: any[];

  paramsSubscription: Subscription;

  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService, private itemsService: ItemsService, private pageService: ItemDetailsService,
    private authService: AuthService) {
    this.navLinks = [
      {
        label: 'Item Info',
        path: './info'
      }
      // {
      //   label: 'Purchase History',
      //   path: './purchase-history'
      // },
      // {
      //   label: 'Item Transactions',
      //   path: './item-transactions'
      // }
    ];
  }

  ngOnInit() {
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push(  {
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }
    if (this.authService.isAllowed('items.methods.read')) {
      this.navLinks.push(  {
        label: 'Sales History',
        path: './sales-history'
      });
    }
    if (this.authService.isAllowed('orders.methods.read')) {
      this.navLinks.push(  {
        label: 'Open Orders',
        path: './open-orders'
      });
    }
    if (this.authService.isAllowed('items.properties.assets.images.read')) {
      this.navLinks.push(  {
        label: 'Assets',
        path: './assets'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Items', link: ['/inventory/items']}, {label: this.route.snapshot.parent.params.id}],
      createButton: this.authService.isAllowed('items.methods.create') ? { label: 'New Item', callback: () => this.router.navigate(['inventory', 'items', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for items',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'inventory', 'items', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.itemsService.getItem(this.route.snapshot.parent.params.id).toPromise().then((item: ItemModel) => {
      this.pageService.itemDetails.next(item);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) { this.router.navigate(['/404']); }
    });
  }

  ngOnDestroy() {
    this.pageService.itemDetails.next(null);
  }

}
