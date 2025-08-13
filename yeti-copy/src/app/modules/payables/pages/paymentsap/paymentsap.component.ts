import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutService } from '../../../../layout/layout.service';
import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-paymentsap',
  templateUrl: './paymentsap.component.html',
  styleUrls: ['./paymentsap.component.scss']
})
export class PaymentsApComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private router: Router, private layoutService: LayoutService, private route: ActivatedRoute,
              private authService: AuthService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'AP Payments',
      createButton: this.authService.isAllowed('payments.methods.create') ? {
        label: 'New Payment AP',
        callback: () => this.router.navigate(['payables', 'payments', 'create'])
      } : null,
      searchInput: {placeholder: 'Search for payments'}
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle('AP Payments');
    }
  }
}
