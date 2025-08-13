import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutService } from '../../../../layout/layout.service';
import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-bills',
  templateUrl: './bills.component.html',
  styleUrls: ['./bills.component.scss']
})
export class BillsComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private router: Router, private layoutService: LayoutService, private route: ActivatedRoute,
              private authService: AuthService) {
  }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Bills',
      createButton: this.authService.isAllowed('bills.methods.create') ? {
        label: 'New Bill',
        callback: () => this.router.navigate(['/', 'payables', 'bills', 'create'])
      } : null,
      searchInput: {placeholder: 'Search for bills'}
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle('Bills');
    }
  }
}
