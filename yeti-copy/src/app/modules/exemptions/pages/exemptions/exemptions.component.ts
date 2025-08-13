import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from 'src/app/core/services';
import { LayoutService } from 'src/app/layout/layout.service';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';

@Component({
  selector: 'app-exemptions-page',
  templateUrl: './exemptions.component.html'
})
export class ExemptionsPageComponent implements OnInit {

  searchComponent: CollectionSearchControl;

  constructor(private layoutService: LayoutService, private route: ActivatedRoute, private authService: AuthService, private router: Router) { }

  ngOnInit(): void {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('exemptions.methods.create') ? { label: 'New Exemption', callback: () => this.router.navigate(['exemptions', 'create']) } : null,
      searchInput: { placeholder: 'Search for exemptions' }
    });

    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search') }'`);
    } else {
      this.layoutService.setPageTitle('Exemption Certificates');
    }
  }
}
