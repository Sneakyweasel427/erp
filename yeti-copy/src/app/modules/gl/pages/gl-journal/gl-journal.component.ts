import { Component, OnInit } from '@angular/core';
import {CollectionSearchControl} from '../../../../shared/components/collection/collection.component';
import {LayoutService} from '../../../../layout/layout.service';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthService} from '../../../../core/services';

@Component({
  selector: 'app-gl-journal',
  templateUrl: './gl-journal.component.html'
})
export class GlJournalListComponent implements OnInit {

  searchComponent: CollectionSearchControl;
  constructor(private layoutService: LayoutService, private router: Router, private route: ActivatedRoute, private authService: AuthService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('gljournal.methods.create') ? {
        label: 'New Journal Entry', callback: () =>
          this.router.navigate(['/', 'gl', 'journal', 'create'])
      } : null,
      searchInput: {
        placeholder: `Search for GL Journal Entries`
      }
    });
    this.searchComponent = this.layoutService.searchComponent;
  }

  updatePageTitle() {
    if (this.route.snapshot.queryParamMap.has('search')) {
      this.layoutService.setPageTitle(`Your search results for: '${ this.route.snapshot.queryParamMap.get('search')}'`);
    } else {
      this.layoutService.setPageTitle(`GL Journal`);
    }
  }

}
