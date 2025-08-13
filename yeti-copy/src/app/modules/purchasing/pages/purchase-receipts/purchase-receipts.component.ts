import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-purchase-receipts-page',
  templateUrl: './purchase-receipts.component.html'
})
export class PurchasereceiptsPageComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('purchases.methods.create') ? { label: 'New Purchase Receipt', callback: () => this.router.navigate(['/', 'purchasing', 'receipts', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for purchase receipt'
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Purchase Receipts');
    }
  }
}
