import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, lastValueFrom, tap } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { LayoutService } from 'src/app/layout/layout.service';
import { SalesRepsService } from '../../services/sales-reps.service';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { SalesRepModel } from '../../models/sales-rep.model';

@Component({
    selector: 'app-sales-reps-page',
    templateUrl: './sales-reps.component.html',
    styleUrls: ['./sales-reps.component.scss']
})
export class SalesRepsComponent implements OnInit, OnDestroy {

    @ViewChild(CollectionComponent) listComponent: CollectionComponent<SalesRepModel>;

    // Collection details
    collection: CollectionHandler<SalesRepModel>;
    tabs: CollectionTabDetails[] = [];
    searchComponent: CollectionSearchControl;

    currentFilter: string;
    currentSearch: string;
    pageReady: boolean;
    downloading: boolean;

    constructor(private salesRepsService: SalesRepsService, private router: Router, private layoutService: LayoutService, private route: ActivatedRoute) { }

    ngOnInit(): void {
        this.layoutService.setPageDetails({
            createButton: { label: 'New Sales Rep', callback: () => this.router.navigate(['/', 'settings', 'sales-reps', 'create']) },
            searchInput: {
                placeholder: 'Search for sales reps'
            }
        });

        this.collection = this.salesRepsService.getCollectionHandler();
        this.searchComponent = this.layoutService.searchComponent;

        lastValueFrom(forkJoin([
          this.salesRepsService.getStats().pipe(tap(response => this.tabs = response))
        ])).then(() => {
          this.pageReady = true;
        });
    }

    ngOnDestroy() {
        this.searchComponent.setSearch(null);
    }

    updatePageTitle() {
        if (this.collection.getSearch()) {
            this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
        } else {
            this.layoutService.setPageTitle('Sales Reps');
        }
    }

    updateTabs(filter: string, search: string) {
        if (this.currentFilter !== filter || this.currentSearch !== search) {
          lastValueFrom(this.salesRepsService.getStats(filter, search)).then((stats) => {
            this.tabs = stats;

            if (search) {
              const firstTab = this.tabs.find(tab => tab.count > 0);
              if (firstTab && firstTab !== this.tabs[0]) {
                this.router.navigate(['.'], { queryParams: { f__tab: firstTab.name }, queryParamsHandling: 'merge', relativeTo: this.route } );
              }
            }
          });

          this.currentFilter = filter;
          this.currentSearch = search;
        }
    }

    goToDetails(event, id: string) {
        if (window.getSelection().toString() === '') {
            if (event.ctrlKey || event.metaKey) {
                window.open('/settings/sales-reps/' + id, '_blank');
            } else {
                this.router.navigate(['settings', 'sales-reps', id], {});
            }
        }
    }
}
