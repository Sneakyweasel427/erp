import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutService } from '../../../../layout/layout.service';
import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-receipts-list',
  templateUrl: './receipts.component.html'
})
export class ReceiptsListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private route: ActivatedRoute, private router: Router,
              private authService: AuthService) { }


  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'AR Receipts',
      createButton: this.authService.isAllowed('receipts.methods.create') ? { label: 'New Receipt', callback: () => this.router.navigate(['/', 'receivables', 'receipts', 'create']) } : null,
      searchInput: { placeholder: 'Search for receipts' }
    });

    this.searchComponent = this.layoutService.searchComponent;

  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle('AR Receipts');
    }
  }
}
