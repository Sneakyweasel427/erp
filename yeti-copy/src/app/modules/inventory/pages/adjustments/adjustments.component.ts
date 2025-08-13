import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-adjustments-list',
  templateUrl: './adjustments.component.html'
})
export class PageAdjustmentsListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('inventory-adjustments.methods.create') ? { label: 'New Adjustment', callback: () => this.router.navigate(['/', 'inventory', 'adjustments', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for adjustments'
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Adjustments');
    }
  }
}
