import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-purchase-orders-page',
  templateUrl: './purchase-orders.component.html'
})
export class PurchaseOrdersPageComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('purchases.methods.create') ? { label: 'New Purchase Order', callback: () => this.router.navigate(['/', 'purchasing', 'purchase-orders', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for purchase orders'
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Purchase Orders');
    }
  }
}
