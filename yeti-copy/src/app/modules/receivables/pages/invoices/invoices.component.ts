import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

import { LayoutService } from 'src/app/layout/layout.service';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';

@Component({
  selector: 'app-invoices-page',
  templateUrl: './invoices.component.html',
  styleUrls: ['./invoices.component.scss']
})
export class InvoicesPageComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute,  private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('invoices.methods.create') ? { label: 'New Invoice', callback: () => this.router.navigate(['/', 'receivables', 'invoices', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for invoices',
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Invoices');
    }
  }
}
