import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';

@Component({
  selector: 'app-transfers-list',
  templateUrl: './transfers.component.html'
})
export class PageTransfersListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }


  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('transfers.methods.create') ? { label: 'New Transfer', callback: () => this.router.navigate([ 'inventory', 'transfers', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for transfers'
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Transfers');
    }
  }



}
