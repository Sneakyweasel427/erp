import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { PrintService } from '../../../print/services/print.service';
import { AuthService } from '../../../../core/services';
import { LayoutService } from '../../../../layout/layout.service';
import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';
import { CountriesService } from '../../../../shared/services';
import { CIItemsPreviewComponent } from './items-preview/items-preview.component';

@Component({
  selector: 'app-commercial-invoices-page',
  templateUrl: './commercial-invoices.component.html',
  styleUrls: ['./commercial-invoices.component.scss']
})
export class CommercialInvoicesPageComponent implements OnInit, OnDestroy {

  // Collection details
  collection: CollectionHandler<CommercialInvoiceModel>;
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  currentSearch: string;
  pageReady: boolean;
  downloading: boolean;
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private route: ActivatedRoute, private printService: PrintService, private router: Router, private commercialInvoicesService: CommercialInvoicesService,
              private dialog: MatDialog, private authService: AuthService, private layoutService: LayoutService, private countriesService: CountriesService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Commercial Invoices',
      createButton: this.authService.isAllowed('shipments.methods.create') ? {
        label: 'New Commercial Invoice',
        callback: () => this.router.navigate(['/', 'purchasing', 'shipments', 'create'])
      } : null,
      searchInput: { placeholder: 'Search for Commercial Invoices' }
    });

    this.searchComponent = this.layoutService.searchComponent;
    this.collection = this.commercialInvoicesService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.pageReady = true;
    });
  }


  fetchDependencies() {
    const listOfDependencies: any = [
      this.commercialInvoicesService.getStats().pipe(tap(response => this.tabs = response)),
      this.commercialInvoicesService.getSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates))
    ];

    return forkJoin(listOfDependencies);
  }

  ngOnDestroy() {
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Commercial Invoices');
    }
  }

  updateTabs(search: string) {
    if (this.currentSearch !== search) {
      this.commercialInvoicesService.getStats(null, search).toPromise().then((stats) => {
        this.tabs = stats;

        if (search) {
          const firstTab = this.tabs.find(tab => tab.count > 0);
          if (firstTab && firstTab !== this.tabs[0]) {
            this.router.navigate(['.'], {
              queryParams: { f__tab: firstTab.name },
              queryParamsHandling: 'merge',
              relativeTo: this.route
            });
          }
        }
      });

      this.currentSearch = search;
    }
  }

  getCountryName(iso: string) {
    return this.countriesService.getCountryByIso3(iso).countryName;
  }

  goToDetailsPage(event: PointerEvent, id: string) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('purchasing/shipments/' + id, '_blank');
      } else {
        this.router.navigate(['purchasing', 'shipments', id]);
      }
    }
  }

  showItemsPreview(commercialInvoice: CommercialInvoiceModel) {
    this.dialogRef = this.dialog.open(CIItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog-size-auto',
      data: { commercialInvoice }
    });
  }

  onExport() {
    this.downloading = true;
    const url = this.router.createUrlTree(['exports/poshipments'], { queryParams: { f: this.collection.getFilter(), s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() => this.downloading = false);
  }
}
