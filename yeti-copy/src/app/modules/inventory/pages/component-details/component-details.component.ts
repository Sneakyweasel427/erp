import { Component, OnDestroy, OnInit } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { LayoutService } from '../../../../layout/layout.service';
import { ItemsService } from '../../services';
import { AuthService } from '../../../../core/services';
import { ItemModel } from '../../models';
import { ComponentDetailsService } from './component-details.service';

@Component({
  selector: 'app-component-details',
  templateUrl: './component-details.component.html'
})
export class ComponentDetailsComponent implements OnInit, OnDestroy {

  navLinks: any[];

  paramsSubscription: Subscription;

  type: string;
  constructor(private router: Router, private route: ActivatedRoute, private layoutService: LayoutService, private itemsService: ItemsService, private pageService: ComponentDetailsService,
              private authService: AuthService) {
    this.navLinks = [
      {
        label: 'Component Info',
        path: './info'
      }
    ];
  }

  ngOnInit() {
    if (this.authService.isAllowed('activities.methods.read')) {
      this.navLinks.push(  {
        label: 'Documents & Activities',
        path: './documents-and-activities'
      });
    }
    // if (this.authService.isAllowed('items.methods.read')) {
    //   this.navLinks.push(  {
    //     label: 'Sales History',
    //     path: './sales-history'
    //   });
    // }
    // if (this.authService.isAllowed('orders.methods.read')) {
    //   this.navLinks.push(  {
    //     label: 'Open Orders',
    //     path: './open-orders'
    //   });
    // }
    if (this.authService.isAllowed('components.properties.assets.images.read')) {
      this.navLinks.push(  {
        label: 'Assets',
        path: './assets'
      });
    }

    this.layoutService.setPageDetails({
      pageTitle: [{label: 'Components', link: ['/inventory/components']}, {label: this.route.snapshot.parent.params.id}],
      createButton: this.authService.isAllowed('components.methods.create') ? { label: 'New Component', callback: () => this.router.navigate(['inventory', 'components', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for components',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'inventory', 'components', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    this.itemsService.getItem(this.route.snapshot.parent.params.id).toPromise().then((item: ItemModel) => {
      this.pageService.componentDetails.next(item);
    }).catch(e => {
      if (e instanceof HttpErrorResponse && e.status === 404) { this.router.navigate(['/404']); }
    });
  }

  ngOnDestroy() {
    this.pageService.componentDetails.next(null);
  }

}
