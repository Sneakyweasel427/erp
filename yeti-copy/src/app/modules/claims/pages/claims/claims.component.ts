import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutService } from '../../../../layout/layout.service';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-claims',
  templateUrl: './claims.component.html'
})
export class ClaimsListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('claims.methods.create') ? { label: 'New Claim', callback: () => this.router.navigate(['/', 'claims', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for claims'
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Claims');
    }
  }
}
