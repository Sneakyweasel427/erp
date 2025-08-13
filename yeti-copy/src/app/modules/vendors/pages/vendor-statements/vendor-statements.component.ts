import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { VendorModel } from '../../models';
import { VendorsService } from '../../services';
import { LayoutService } from '../../../../layout/layout.service';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CountriesService } from '../../../../shared/services';
import { StatementDetailsPreviewComponent } from '../../components/statement-details-preview/statement-details-preview.component';
import { AuthService } from '../../../../core/services';


@Component({
  selector: 'app-vendor-statements',
  templateUrl: './vendor-statements.component.html',
  styleUrls: ['./vendor-statements.component.scss']
})
export class VendorStatementsComponent implements OnInit, OnDestroy {
  @ViewChild(CollectionComponent) listComponent: CollectionComponent<VendorModel>;

  collection: CollectionHandler<VendorModel>;
  filters: CollectionFilterDetails[] = [];
  searchComponent: CollectionSearchControl;

  currentFilter: string;
  currentSearch: string;
  pageReady: boolean;
  extraFilter = 'stats.amtbaldue ne 0';

  private dialogRef: MatDialogRef<any>;

  constructor(private vendorsService: VendorsService, private router: Router, private layoutService: LayoutService,
              private dialog: MatDialog, private snackBar: MatSnackBar, private countriesService: CountriesService, private authService: AuthService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Vendors Statements',
      searchInput: {placeholder: 'Search for vendor statements'}
    });
    this.searchComponent = this.layoutService.searchComponent;

    this.collection = this.vendorsService.getCollectionHandler();
    this.filters = this.getFilters();
    // TODO quickfix, investigate the events passed from layoutService to searchComponent (placeholder does not arrive)
    setTimeout(() => {
      this.pageReady = true;
    }, 500);
  }

  ngOnDestroy() {
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
    if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  goToItem(event, id: string) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/vendors/list' + id + '/info', '_blank');
      } else {
        this.router.navigate([`vendors/list/${id}/info`], {});
      }
    }
  }

  addExtraFilter() {
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.collection.setFilter(currentFilter);
  }

  private appendExtraFilter(filter: string | null) {
    if (!this.extraFilter) { return filter; }

    if (filter) {
      return filter + ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Vendor Statements');
    }
  }

  onExport(){
    this.snackBar.open(`Feature coming soon.`, null, { duration: 3000, panelClass: ['bg-white', 'text-black'] });
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
  }

  showItemsPreview(vendor: VendorModel) {
    const _id = vendor._id;
    this.dialogRef = this.dialog.open(StatementDetailsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog-size-auto',
      data: { _id }
    });
  }

  goToPrintPreview(vendor) {
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'reports', identifier: 'vendor-statement', vendno: vendor._id } });
    window.open(url.toString(), '_blank');
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('vendors.properties.stats.read')) {
      filters.push({
        name: 'outstandingBalance',
        label: 'Outstanding Balance',
        type: FILTER_TYPE_RANGE,
        queries: ['stats.amtbaldue ge {{value}}', 'stats.amtbaldue le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }
    return filters;

  }
}
