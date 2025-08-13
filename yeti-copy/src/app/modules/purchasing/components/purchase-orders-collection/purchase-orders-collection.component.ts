// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { PaymentTermModel } from 'src/app/modules/customers/models';
import { PaymentTermsService } from 'src/app/modules/customers/services';
import { CollectionComponent, CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { PurchaseOrdersService } from '../../services/purchase-orders.service';
import { POItemsPreviewComponent } from './items-preview/items-preview.component';
import { POShippingStatusComponent } from '../purchase-order-shipping-status/purchase-order-shipping-status.component';
import { UserModel } from 'src/app/modules/settings/models';
import { UsersService } from 'src/app/modules/settings/services';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { SelectionModel } from '@angular/cdk/collections';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import {AuthService} from '../../../../core/services';

@Component({
    selector: 'app-purchase-orders-collection',
    templateUrl: './purchase-orders-collection.component.html',
    styleUrls: ['./purchase-orders-collection.component.scss']
})
export class PurchaseOrdersCollectionComponent implements OnInit, OnDestroy {

    @Input() searchControl: CollectionSearchControl;
    @Input() extraFilter: string;
    @Input() hideSearch: boolean;
    @Input() showCreate: boolean;
    @Input() createParams: { custno?: string };
    @ViewChild(CollectionComponent) collectionComponent: CollectionComponent<PurchaseOrderModel>;

    @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
    @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
    @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

    // Collection details
    collection: CollectionHandler<PurchaseOrderModel>;
    filters: CollectionFilterDetails[] = [];
    tabs: CollectionTabDetails[] = [];

    // Dependencies
    paymentTerms: PaymentTermModel[] = [];
    users: UserModel[];

    currentFilter: string;
    currentSearch: string;
    isReady: boolean;
    downloading: boolean;
    printTemplates: any[];

    selectedPos = new SelectionModel(true, []);

    tableColumns: string[] = ['status', '_id', 'vendor', 'orderno', 'audit', 'values', 'last_update', '_actions'];

    private dialogRef: MatDialogRef<any>;

    constructor(private poService: PurchaseOrdersService, private router: Router, private paymentTermsService: PaymentTermsService, private dialog: MatDialog,
                private userService: UsersService, private route: ActivatedRoute, private printService: PrintService, private snackBar: MatSnackBar,
                public authService: AuthService) { }

    ngOnInit() {
        this.collection = this.poService.getCollectionHandler();

        this.fetchDependencies().toPromise().then(() => {
            this.filters = this.getFilters();
            this.isReady = true;
        });
    }

    fetchDependencies() {
        const listOfDependencies: any = [
            this.poService.getStats().pipe(tap(stats => this.tabs = stats)),
            from(this.userService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)),
            this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)),
            this.poService.getSettings().pipe(tap((poSettings: any) => this.printTemplates = poSettings.printTemplates))
        ];

        return forkJoin(listOfDependencies);
    }


    export() {
        this.downloading = true;

        let currentFilter = this.collection.getFilter();
        currentFilter = this.appendExtraFilter(currentFilter);

        const url = this.router.createUrlTree(['exports/purchases'], { queryParams: { f: currentFilter, s: this.collection.getSearch() } });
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

    goToDetails(event, id: string) {
        if (window.getSelection().toString() === '') {
            if (event.ctrlKey || event.metaKey) {
                window.open('/purchasing/purchase-orders/' + id, '_blank');
            } else {
                this.router.navigate(['purchasing', 'purchase-orders', id], {});
            }
        }
    }

    addExtraFilter() {
        let currentFilter = this.collection.getFilter();
        currentFilter = this.appendExtraFilter(currentFilter);
        this.collection.setFilter(currentFilter);
    }

    showShippingStatus(purchaseOrder: PurchaseOrderModel) {
        this.dialogRef = this.dialog.open(POShippingStatusComponent, {
          disableClose: true,
          autoFocus: false,
          panelClass: ['dialog-size-medium', 'full-width-content'],
          data: { purchaseOrderId: purchaseOrder._id }
        });
    }

    showItemsPreview(purchaseOrder: PurchaseOrderModel) {
        this.dialogRef = this.dialog.open(POItemsPreviewComponent, {
            disableClose: true,
            autoFocus: false,
            panelClass: ['dialog-size-large', 'full-width-content'],
            data: { purchaseOrder }
        });
    }

    updateTabs(filter: string, search: string) {
        this.selectedPos.clear();
        if (this.currentFilter !== filter || this.currentSearch !== search) {
            this.poService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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
    updateTableColumns() {
        if ((this.collection.getResults().length > 0)) {
          if ((this.collection.getResults())[0].status === 'PENDING') {
            this.tableColumns = ['check','status', '_id', 'vendor', 'orderno', 'audit', 'values', 'last_update', '_actions'];
          } else {
            this.tableColumns = ['status', '_id', 'vendor', 'orderno', 'audit', 'values', 'last_update', '_actions'];
          }
        }
      }

      showPostPosDialog() {
        this.dialogRef = this.dialog.open(ConfirmActionComponent, {
          data: {
            header: 'Post PO(s)',
            pattern: 'post',
            patternLabel: 'Type "post" to post the selected PO(s)'
          },
          disableClose: true
        });
        this.dialogRef.afterClosed().subscribe((data) => {
          if (data) {
            this.postPos();
          }
        });
      }
    
      postPos() {
        this.collectionComponent.setLoadingState(true);
        this.poService.approveBulk(this.selectedPos.selected.map(po => po._id)).toPromise().then((res:any)=>{
            forkJoin([
                this.collectionComponent.collection.request().then((res) => this.collectionComponent.resultsControl.setResults(res)),
                this.poService.getStats().toPromise().then((stats) => this.tabs = stats),
                ]).toPromise().catch(() => {
                this.snackBar.open('There was an error. Please try again later.', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
                }).finally(() => {
                this.selectedPos.clear();
                this.collectionComponent.setLoadingState(false);
                });
             });
      }

      selectAllPos(checked: boolean) {
        if (checked) {
          this.collection.getResults().forEach((bill: PurchaseOrderModel) => this.selectedPos.select(bill));
        } else {
          this.selectedPos.clear();
        }
      }
    
      selectPo(po: PurchaseOrderModel, checked) {
        checked ? this.selectedPos.select(po) : this.selectedPos.deselect(po);
      }

    private getFilters(): CollectionFilterDetails[] {
        const filters: CollectionFilterDetails[] = [{
            name: 'vendno',
            label: 'Vendor Number',
            type: FILTER_TYPE_INPUT,
            queries: ['vendno eq {{value}}'],
            input: {
                placeholder: 'Vendor No.'
            }
        }, {
            name: 'enteredBy',
            label: 'Entered By',
            type: FILTER_TYPE_MULTI_SELECT,
            queries: ['placedby in \'{{value}}\''],
            mapValues: (values: any[]) => [values.join('\',\'')],
            searchEnabled: true,
            options: this.users.map((user: UserModel) => ({ label: user.name, value: user.name })).sort((a, b) => a.label.localeCompare(b.label))
        }, {
            name: 'poDate',
            label: 'PO Date',
            type: FILTER_TYPE_RANGE,
            mapValues: (values: any[]) => values.map(date => date / 1000),
            queries: ['podate ge {{value}}', 'podate le {{value}}'],
            range: {
                type: 'date'
            }
        }, {
            name: 'poValue',
            label: 'PO Value',
            type: FILTER_TYPE_RANGE,
            queries: ['pototal ge {{value}}', 'pototal le {{value}}'],
            range: {
                type: 'number',
                min: 0
            }
        }, {
            name: 'backordtotal',
            label: 'Outstand. Value',
            type: FILTER_TYPE_RANGE,
            queries: ['backordtotal ge {{value}}', 'backordtotal le {{value}}'],
            range: {
                type: 'number',
                min: 0
            }
        }, {
            name: 'itemno',
            label: 'Item Number',
            type: FILTER_TYPE_INPUT,
            queries: ['items.itemno eq {{value}}'],
            input: {
                placeholder: 'Item No.'
            }
        }, {
            name: 'terms',
            label: 'Terms',
            type: FILTER_TYPE_MULTI_SELECT,
            searchEnabled: true,
            mapValues: (values: any[]) => [values.join(',')],
            queries: ['terms in {{value}}'],
            options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({
                label: `${paymentTerm.description}`,
                value: paymentTerm._id
            })).sort((a, b) => a.label.localeCompare(b.label))
        }];

        return filters.sort((a, b) => a.label.localeCompare(b.label));
    }

    private appendExtraFilter(filter: string | null) {
        if (!this.extraFilter) { return filter; }

        if (filter) {
            return filter += ' and ' + this.extraFilter;
        } else {
            return this.extraFilter;
        }
    }
}
