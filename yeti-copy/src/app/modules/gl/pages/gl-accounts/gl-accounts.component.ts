import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-gl-accounts',
  templateUrl: './gl-accounts.component.html'
})
export class AccountsListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      searchInput: {
        placeholder: 'Search for GL Accounts'
      }
    });
    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle(`GL Accounts`);
    }
  }

}
