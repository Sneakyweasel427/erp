import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-drafts',
  templateUrl: './order-drafts.component.html'
})
export class OrderDraftsComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      searchInput: {
        placeholder: 'Search for drafts'
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Drafts');
    }
  }

}
