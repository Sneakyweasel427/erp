// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import {forkJoin, from} from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import {CollectionComponent, CollectionSearchControl} from 'src/app/shared/components/collection/collection.component';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { PaymentTermsService } from '../../../customers/services';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentMethodsService } from '../../services/payment-methods.service';
import { AuthService } from '../../../../core/services';
import { BillModel } from '../../models/bill.model';
import { BillsService } from '../../services/bills.service';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { VendorGroupModel } from '../../../vendors/models';
import { VendorGroupsService } from '../../../vendors/services/vendor-groups.service';
import { SelectionModel } from '@angular/cdk/collections';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';

@Component({
  selector: 'app-bills-collection',
  templateUrl: './bills-collection.component.html',
  styleUrls: ['./bills-collection.component.scss']
})
export class BillsCollectionComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) collectionComponent: CollectionComponent<BillModel>;

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() showCreate: boolean;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<BillModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[];

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  vendorGroups: VendorGroupModel[] = [];

  selectedBills = new SelectionModel(true, []);

  currentFilter: string;
  currentSearch: string;
  downloading: boolean;
  loading: boolean;
  printTemplates: any[];

  tableColumns = ['status', 'billno', 'vendno', 'billdate', 'ponumber', 'group', 'terms', 'billtotal', '_actions'];
  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private dialog: MatDialog, private snackBar: MatSnackBar, private vendorGroupsService: VendorGroupsService,
              private route: ActivatedRoute, private printService: PrintService, private paymentTermsService: PaymentTermsService,
              private billsService: BillsService, private authService: AuthService) {}

  ngOnInit(): void {
    this.loading = true;
    this.collection = this.billsService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.loading = false;
    });
  }

  ngOnDestroy() {
    if (this.dialogRef) {
      this.dialogRef.close();
    }
    if (this.searchControl) {
      this.searchControl.setSearch(null);
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.billsService.getBillSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates)),
      this.billsService.getStatuses().pipe(tap((statuses) => this.tabs = statuses))
    ];

    if (this.authService.isAllowed('bills.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('bills.properties.idgrp.read')) {
      listOfDependencies.push(this.vendorGroupsService.getVendorGroups().pipe(tap((vendorGroups: VendorGroupModel[]) => this.vendorGroups = vendorGroups)));

    }
    return forkJoin(listOfDependencies);
  }


  onExport(){
    this.downloading = true;

    const url = this.router.createUrlTree(['exports/bills'], { queryParams:  { s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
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
        window.open('/payables/bills' + id, '_blank');
      } else {
        this.router.navigate(['payables', 'bills', id], {});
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
      return filter += ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }

  updateTabs(filter: string, search: string) {
    this.selectedBills.clear();
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.billsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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

  updateTableColumns() {
    if ((this.collection.getResults().length > 0)) {
      if ((this.collection.getResults())[0].status === 'ENTERED') {
        this.tableColumns = ['check', 'status', 'billno', 'vendno', 'billdate', 'ponumber', 'group', 'terms', 'billtotal', '_actions'];
      } else {
        this.tableColumns = ['status', 'billno', 'vendno', 'billdate', 'ponumber', 'group', 'terms', 'billtotal', '_actions'];
      }
    }
  }

  showPostBillsDialog() {
    this.dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Post Bills',
        pattern: 'post',
        patternLabel: 'Type "post" to post the selected bill(s)'
      },
      disableClose: true
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.postBills();
      }
    });
  }

  postBills() {
    this.collectionComponent.setLoadingState(true);
    let count = 0;
    this.selectedBills.selected.forEach((bill) => {
      this.billsService.postBill(bill._id).toPromise().catch(() => {
        this.snackBar.open(`Bill ${bill._id} could not be updated`, null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
      }).finally(() => {
        this.snackBar.open(`Bill ${bill._id} was updated successfully`, null, {
          duration: 3000,
          panelClass: ['bg-success', 'text-white']
        });
        ++count;
        if (count === this.selectedBills.selected.length) {
          this.selectedBills.clear();
          forkJoin([
            this.collectionComponent.collection.request().then((res) => this.collectionComponent.resultsControl.setResults(res)),
            this.billsService.getStats().toPromise().then((stats) => this.tabs = stats),
          ]).toPromise().catch(() => {
            this.snackBar.open('There was an error. Please try again later.', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
          }).finally(() => {
            this.collectionComponent.setLoadingState(false);
          });
        }
      });
    });
  }

  selectAllBills(checked: boolean) {
    if (checked) {
      this.collection.getResults().forEach((bill: BillModel) => this.selectedBills.select(bill));
    } else {
      this.selectedBills.clear();
    }
  }

  selectBill(bill: BillModel, checked) {
    checked ? this.selectedBills.select(bill) : this.selectedBills.deselect(bill);
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('bills.properties.vendno.read')) {
      filters.push({
        name: 'vendno',
        label: 'Vendno ',
        type: FILTER_TYPE_INPUT,
        queries: ['vendno eq {{value}}'],
        input: {
          placeholder: 'Vendno'
        }
      });
    }

    if (this.authService.isAllowed('bills.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['idgrp in {{value}}'],
        options: this.vendorGroups.map((vendorGroup: VendorGroupModel) => ({
          label: `${vendorGroup.description}`,
          value: vendorGroup._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('bills.properties.billdate.read')) {
      filters.push({
        name: 'billdate',
        label: 'Bill Date',
        type: FILTER_TYPE_RANGE,
        queries: ['billdate ge {{value}}', 'billdate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('bills.properties.podate.read')) {
      filters.push({
        name: 'podate',
        label: 'PO Date',
        type: FILTER_TYPE_RANGE,
        queries: ['podate ge {{value}}', 'podate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('bills.properties.terms.read')) {
      filters.push({
        name: 'paymentTerm',
        label: 'Terms',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['terms in {{value}}'],
        options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({
          label: `${paymentTerm.description}`,
          value: paymentTerm._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('bills.properties.amtbaldue.read')) {
      filters.push({
        name: 'amtbaldue',
        label: 'Amt. Balance Due',
        type: FILTER_TYPE_RANGE,
        queries: ['amtbaldue ge {{value}}', 'amtbaldue le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
