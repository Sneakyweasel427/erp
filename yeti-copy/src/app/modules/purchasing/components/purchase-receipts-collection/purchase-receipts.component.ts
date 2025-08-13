import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { PrintService } from '../../../print/services/print.service';
import { AuthService } from '../../../../core/services';
import { LayoutService } from '../../../../layout/layout.service';
import { forkJoin } from 'rxjs';
import { PurchaseReceiptsService } from '../../services/purchase-receipts.service';
import { PurchaseReceiptModel } from '../../models/purchase-receipt.model';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { SelectionModel } from '@angular/cdk/collections';
import { PurchaseReceiptsItemsPreviewComponent } from './items-preview/items-preview.component';
import { Validators } from '@angular/forms';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';



@Component({
  selector: 'app-purchase-receipts-collection',
  templateUrl: './purchase-receipts.component.html',
  styleUrls: ['./purchase-receipts.component.scss']
})
export class PurchaseReceiptsComponent implements OnInit, OnDestroy {


  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;
  @Input() showCreate: boolean;
  @Input() createParams: { custno?: string };
  @ViewChild(CollectionComponent) collectionComponent: CollectionComponent<PurchaseReceiptModel>;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<PurchaseReceiptModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  currentFilter: string;
  currentSearch: string;
  pageReady: boolean;
  downloading: boolean;
  printTemplates: any[];
  sendToShipping: boolean;

  selectedPrs = new SelectionModel(true, []);
  tableColumns: string[] = ['status', 'reqno', 'vendor', 'cinv', 'shipno', 'date', 'terms', 'total', '_actions'];

  private dialogRef: MatDialogRef<any>;

  constructor(private route: ActivatedRoute, private printService: PrintService, private router: Router,
              private dialog: MatDialog, private authService: AuthService, private layoutService: LayoutService,
              private purchaseReceiptsService: PurchaseReceiptsService, private snackBar: MatSnackBar) {}


  ngOnInit() {
    this.collection = this.purchaseReceiptsService.getCollectionHandler();
    this.fetchDependencies().toPromise().then(() => {
      if (this.authService.isAllowed('poreceipts.methods.update')) {
        this.tableColumns = ['check', 'status', 'reqno', 'vendor', 'cinv', 'shipno', 'date', 'terms', 'total', '_actions'];
      }
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
     this.purchaseReceiptsService.getStats().pipe(tap(response => this.tabs = response)),
      this.purchaseReceiptsService.getSettings().pipe(tap((receiptsSettings:any) => this.printTemplates = receiptsSettings.printTemplates))
    ];

    return forkJoin(listOfDependencies);
  }

  export() {
    this.downloading = true;
    let currentFilter = this.collection.getFilter();
    const url = this.router.createUrlTree(['exports/poreceipts'], { queryParams: { f: currentFilter, s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() => this.downloading = false);
  }

  ngOnDestroy() {
      if (this.dialogRef) {
          this.dialogRef.close();
      }
      if (this.searchControl) {
          this.searchControl.setSearch(null);
      }
  }

  onRequest() {
      this.requestEvent.emit();
  }

  onResponse() {
      this.responseEvent.emit();
  }

  onErrors() {
      this.errorsEvent.emit();
  }

  updateTabs(filter: string, search: string) {
    this.selectedPrs.clear();
    if (this.currentFilter !== filter || this.currentSearch !== search) {
        this.purchaseReceiptsService.getStats( filter, search).toPromise().then((stats) => {
            this.tabs = stats;

            if (search) {
                const firstTab = this.tabs.find(tab => tab.count > 0);
                if (firstTab && firstTab !== this.tabs[0]) {
                    this.router.navigate(['.'], { queryParams: { f__tab: firstTab.name }, queryParamsHandling: 'merge', relativeTo: this.route });
                }
            }
        });

          this.currentFilter = filter;
          this.currentSearch = search;
      }
  }

  // updateTableColumns() {
  //   if ((this.collection.getResults().length > 0)) {
  //     if ((this.collection.getResults())[0].status === 'ENTERED') {
  //       this.tableColumns = ['check', 'status','reqno','vendor','cinv','shipno','date','terms','total','_actions'];
  //     } else {
  //       this.tableColumns = ['status','reqno','vendor','cinv','shipno','date','terms','total','_actions'];
  //     }
  //   }
  // }


  showPostPrsDialog() {
    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-small'],
      data: {
        header: 'Post PR(s)',
        content: 'Type "post" to post the selected PR(s)',
        inputs: [{
          name: 'action',
          type: 'text',
          placeholder: 'Type \'post\' here',
          validators: [Validators.required, Validators.pattern(/^post$/i)]
        }],
        buttons: [{
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'bg-primary-100'
        },
        {
          text: 'Send to inventory',
          color: 'accent',
          role: 'submit',
          cssClass: 'fadeBtn',
          handler: () => { this.sendToShipping = false; }
        },
        {
          text: 'Send to shipping',
          color: 'accent',
          role: 'submit',
          handler: () => { this.sendToShipping = true; }
        }]
      }
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.postPrs();
      }
    });
  }

  postPrs() {
    this.collectionComponent.setLoadingState(true);
    this.purchaseReceiptsService.postBulk(this.selectedPrs.selected.map(receipt => receipt._id), this.sendToShipping ).toPromise().then((result: any) => {
        forkJoin([
            this.collection.request().then((res) => this.collectionComponent.resultsControl.setResults(res)),
            this.purchaseReceiptsService.getStats().toPromise().then((stats) => this.tabs = stats),
            ]).toPromise().catch(() => {
              this.snackBar.open('There was an error. Please try again later.', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
            }).finally(() => {
              this.sendToShipping = undefined;
              this.selectedPrs.clear();
              this.collectionComponent.setLoadingState(false);
            });
         }, (error) => {
            this.sendToShipping = undefined;
            this.snackBar.open('There was an error. Please try again later.', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
            this.collectionComponent.setLoadingState(false);
         });
  }

  selectAllPrs(checked: boolean) {
    if (checked) {
      this.collection.getResults().forEach((receipt: PurchaseReceiptModel) => this.selectedPrs.select(receipt));
    } else {
      this.selectedPrs.clear();
    }
  }

  selectPr(receipt: PurchaseReceiptModel, checked) {
    checked ? this.selectedPrs.select(receipt) : this.selectedPrs.deselect(receipt);
  }

  goToPurchaseReceipt(event: PointerEvent, id: string) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/receipts' + id + 'info', '_blank');
      } else {
        this.router.navigate(['purchasing', 'receipts', id, 'info']);
      }
    }
  }

  showItemsPreview(receipt: PurchaseReceiptModel) {
    this.dialogRef = this.dialog.open(PurchaseReceiptsItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog-size-auto',
      data: {receipt}
    });
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    filters.push({
      name: 'date',
        label: 'Date',
      type: FILTER_TYPE_RANGE,
      queries: ['invno ge {{value}}', 'invno le {{value}}'],
      range: {
        type: 'date'
      }
    });
    filters.push({
      name: 'vendor',
        label: 'Vendor',
      type: FILTER_TYPE_INPUT,
      queries: ['vendno eq {{value}}'],
      input: {
        placeholder: 'Contains',
      }
    });
    filters.push({
      name: 'amount',
        label: 'Amount',
      type: FILTER_TYPE_RANGE,
      queries: ['itemtotal ge {{value}}', 'itemtotal le {{value}}'],
      range: {
      type: 'number',
        min: 0
      }
    });
    filters.push({
      name: 'createdOn',
        label: 'Created on',
      type: FILTER_TYPE_RANGE,
      queries: ['recdate ge {{value}}', 'recdate le {{value}}'],
      range: {
        type: 'date'
      }
    });
    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
