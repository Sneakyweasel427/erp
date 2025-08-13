import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from 'src/app/core/services/auth.service';

import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';

@Component({
  selector: 'app-returns',
  templateUrl: './returns.component.html'
})
export class ReturnsListComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute,
              private authService: AuthService) {
  }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('returns.methods.create') ? {
        label: 'New Return', callback: () =>
          this.router.navigate(['/', 'returns', 'create'])
      } : null,
      searchInput: {
        placeholder: `Search for Returns`
      }
    });
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle(`Returns`);
    }
  }
}
