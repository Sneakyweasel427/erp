import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { LayoutService } from '../../../../layout/layout.service';
import { MatDialog } from '@angular/material/dialog';
import { BatchModel } from '../../models/batch.model';
import { BatchesService } from '../../services/batches.service';
import { BatchItemsPreviewComponent } from './batch-items-preview/batch-items-preview.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { tap, forkJoin } from 'rxjs';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { AuthService } from 'src/app/core/services';

@Component({
  selector: 'app-production-batches',
  templateUrl: './batches.component.html',
  styleUrls: ['./batches.component.scss']
})
export class BatchesListComponent implements OnInit, OnDestroy {

  // Collection details
  collection: CollectionHandler<BatchModel>;
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  pageReady: boolean;
  downloading: boolean;

  printTemplates: any = [];
  tableColumns: string[] = ['status', 'batchno', 'vendor','po','custname', 'orderno','createdon', 'lastmaintained','_actions'];


  constructor(private layoutService: LayoutService, private batchService: BatchesService, private router: Router, private dialog: MatDialog, 
             private route: ActivatedRoute, private printService: PrintService, private authService: AuthService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Production Batches',
      searchInput: { placeholder: 'Search for Production Batches' }
    });

    this.fetchDependencies().toPromise().then(() => {
      this.pageReady = true;
    });

    this.searchComponent = this.layoutService.searchComponent;
    this.collection = this.batchService.getCollectionHandler();
  }

  fetchDependencies() {
    const listOfDependencies: any = [
        this.batchService.getStats().pipe(tap((stats:any) => {
          this.tabs = stats;
        })),
        this.batchService.getSettings().pipe(tap((settings:any) =>   this.printTemplates = settings.printTemplates))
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
    this.layoutService.setPageTitle('Production batches');
  }
}


updateTabs(search: string) {
  if (this.currentSearch !== search) {
    this.batchService.getStats(null, search).toPromise().then((stats) => {
      this.tabs = stats;

      if (search) {
        const firstTab = this.tabs.find(tab => tab.count > 0);
        if (firstTab && firstTab !== this.tabs[0]) {
          this.router.navigate(['.'], {
            queryParams: {f__tab: firstTab.name},
            queryParamsHandling: 'merge',
            relativeTo: this.route
          });
        }
      }
    });

    this.currentSearch = search;
  }
}

onExport() {
    this.downloading = true;
    let currentFilter = this.collection.getFilter();

    const url = this.router.createUrlTree(['exports/production-batch'], { queryParams:  { f: currentFilter, s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
  }


  goToDetailsPage(event: PointerEvent, id: string) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('production/batches/' + id, '_blank');
      } else {
        this.router.navigate(['production', 'batches', id]);
      }
    }
  }

  exportBatch(batch){
      const url = this.printService.getExportUrl('production-batch', batch._id, {});
      this.printService.downloadFile(url.toString());
  }

  showItemsPreviewModal(batch:BatchModel){
     let dialogRef = this.dialog.open(BatchItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      panelClass: 'full-width-content',
      data: { batch: batch }
    });
  }

  getPoNumbers(batch){
    if (batch?.purchaseorders.length) {
      return batch?.purchaseorders.map(po => po.ponumber);
    } else {
      return 'N/A';
    }
  }
  getPoCustomer(batch){
    if (batch?.purchaseorders.length) {
      return batch?.purchaseorders.map(po => [po.custname, po.custno]);
    } else {
      return '';
    }
  }

  getPoOrder(batch){
    if (batch?.purchaseorders.length) {
      return batch?.purchaseorders.map(po => po.orderno);
    } else {
      return '';
    }
  }
  
}
