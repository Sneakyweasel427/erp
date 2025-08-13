import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { RequisitionModel } from '../../models/requisition.model';
import { PrintService } from '../../../print/services/print.service';
import { AuthService } from '../../../../core/services';
import { LayoutService } from '../../../../layout/layout.service';
import { RequisitionsService } from '../../services/requisitions.service';
import { RequisitionItemsPreviewComponent } from './items-preview/items-preview.component';
import { forkJoin } from 'rxjs';



@Component({
  selector: 'app-requisitions',
  templateUrl: './requisitions.component.html',
  styleUrls: ['./requisitions.component.scss']
})
export class RequisitionsComponent implements OnInit, OnDestroy {

  // Collection details
  collection: CollectionHandler<RequisitionModel>;
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  currentSearch: string;
  pageReady: boolean;
  downloading: boolean;
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private route: ActivatedRoute, private printService: PrintService, private router: Router,
              private dialog: MatDialog, private authService: AuthService, private layoutService: LayoutService,
              private requisitionService: RequisitionsService, private snackBar: MatSnackBar) {}


  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Requisitions',
      createButton: this.authService.isAllowed('requisitions.methods.create') ? {
        label: 'New Requisition',
        callback: () => this.router.navigate(['/', 'purchasing', 'requisitions', 'create'])
      } : null,
      searchInput: {placeholder: 'Search for requisitions'}
    });

    this.fetchDependencies().toPromise().then(() => {
      this.pageReady = true;
    });

    this.searchComponent = this.layoutService.searchComponent;
    this.collection = this.requisitionService.getCollectionHandler();
  }

  fetchDependencies() {
    const listOfDependencies: any = [
     this.requisitionService.getStats().pipe(tap(response => this.tabs = response)),
      this.requisitionService.getRequisitionsSettings().pipe(tap((invoicesSettings:any) => this.printTemplates = invoicesSettings.printTemplates))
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
      this.layoutService.setPageTitle('Requisitions');
    }
  }

  updateTabs(search: string) {
    if (this.currentSearch !== search) {
      this.requisitionService.getStats(null, search).toPromise().then((stats) => {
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

  goToRequisition(event: PointerEvent, id: string) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/requisitons' + id + 'info', '_blank');
      } else {
        this.router.navigate(['purchasing', 'requisitions', id, 'info']);
      }
    }
  }

  showItemsPreview(requisition: RequisitionModel) {
    this.dialogRef = this.dialog.open(RequisitionItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog-size-auto',
      data: {requisition}
    });
  }

  onExport() {
    this.downloading = true;
    const url = this.router.createUrlTree(['exports/requisitions'], { queryParams:  { f: this.collection.getFilter(), s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
  }
}
