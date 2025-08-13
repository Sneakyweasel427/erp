import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';

import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { LayoutService } from '../../../../layout/layout.service';

@Component({
  selector: 'app-credits-page',
  templateUrl: './credits.component.html',
  styleUrls: ['./credits.component.scss']
})
export class CreditsPageComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute,  private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('credits.methods.create') ? { label: 'New Credit', callback: () => this.router.navigate(['/', 'receivables', 'credits', 'create']) } : null,
      searchInput: {
        placeholder: 'Search for credits'
      }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('AR Credits');
    }
  }
}
