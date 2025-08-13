// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectionModel } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CollectionComponent, CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CountriesService } from 'src/app/shared/services';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { PaymentTermsService } from '../../../customers/services';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentMethodsService } from '../../services/payment-methods.service';
import { AuthService } from '../../../../core/services';
import { CreditApModel } from '../../models/creditsap.model';
import { CreditApService } from '../../services/creditsap.service';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { VendorGroupModel } from '../../../vendors/models';
import { VendorGroupsService } from '../../../vendors/services/vendor-groups.service';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';


@Component({
  selector: 'app-creditsap-collection',
  templateUrl: './creditsap-collection.component.html',
  styleUrls: ['./creditsap-collection.component.scss']
})
export class CreditsApCollectionComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) collectionComponent: CollectionComponent<CreditApModel>;

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() showCreate: boolean;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<CreditApModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[];

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  vendorGroups: VendorGroupModel[] = [];

  selectedCredits = new SelectionModel(true, []);

  currentFilter: string;
  currentSearch: string;
  downloading: boolean;
  loading: boolean;
  printTemplates: any[];

  tableColumns = ['status', 'creditno', 'vendno', 'date', 'ponumber', 'group', 'terms', 'amount', '_actions'];
  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private dialog: MatDialog, private snackBar: MatSnackBar, private route: ActivatedRoute, private printService: PrintService,
              private creditApService: CreditApService, private paymentTermsService: PaymentTermsService, private authService: AuthService,
              private vendorGroupsService: VendorGroupsService ) {}

  ngOnInit(): void {
    this.loading = true;
    this.collection = this.creditApService.getCollectionHandler();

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
      this.creditApService.getCreditApSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates)),
      this.creditApService.getStatuses().pipe(tap((statuses) => this.tabs = statuses))
    ];

    if (this.authService.isAllowed('creditsap.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }

    if (this.authService.isAllowed('creditsap.properties.idgrp.read')) {
      listOfDependencies.push(this.vendorGroupsService.getVendorGroups().pipe(tap((vendorGroups: VendorGroupModel[]) => this.vendorGroups = vendorGroups)));
    }

    return forkJoin(listOfDependencies);
  }

  onExport(){
    this.downloading = true;

    const url = this.router.createUrlTree(['exports/creditsap'], { queryParams:  { s: this.collection.getSearch() } });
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
        window.open('/payables/creditsap' + id, '_blank');
      } else {
        this.router.navigate(['payables', 'creditsap' , id], {});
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
    this.selectedCredits.clear();
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.creditApService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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
        this.tableColumns = ['check', 'status', 'creditno', 'vendno', 'date', 'ponumber', 'group', 'terms', 'amount', '_actions'];
      } else {
        this.tableColumns = ['status', 'creditno', 'vendno', 'date', 'ponumber', 'group', 'terms', 'amount', '_actions'];
      }
    }
  }

  showPostCreditsDialog() {
    this.dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Post Credits',
        pattern: 'post',
        patternLabel: 'Type "post" to post the selected credit(s)'
      },
      disableClose: true
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.postCredits();
      }
    });
  }

  postCredits() {
    this.collectionComponent.setLoadingState(true);
    let count = 0;
    this.selectedCredits.selected.forEach((credit) => {
      this.creditApService.postCreditAp(credit._id).toPromise().catch(() => {
        this.snackBar.open(`Credit ${credit._id} could not be updated`, null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
      }).finally(() => {
        this.snackBar.open(`Credit ${credit._id} was updated successfully`, null, {
          duration: 3000,
          panelClass: ['bg-success', 'text-white']
        });
        ++count;
        if (count === this.selectedCredits.selected.length) {
          this.selectedCredits.clear();
          forkJoin([
            this.collectionComponent.collection.request().then((res) => this.collectionComponent.resultsControl.setResults(res)),
            this.creditApService.getStats().toPromise().then((stats) => this.tabs = stats),
          ]).toPromise().catch(() => {
            this.snackBar.open('There was an error. Please try again later.', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
          }).finally(() => {
            this.collectionComponent.setLoadingState(false);
          });
        }
      });
    });
  }

  selectAllCredits(checked: boolean) {
    if (checked) {
      this.collection.getResults().forEach((credit: CreditApModel) => this.selectedCredits.select(credit));
    } else {
      this.selectedCredits.clear();
    }
  }

  selectCredit(credit: CreditApModel, checked) {
    checked ? this.selectedCredits.select(credit) : this.selectedCredits.deselect(credit);
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters = [];

    if (this.authService.isAllowed('creditsap.properties.vendno.read')) {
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

    if (this.authService.isAllowed('creditsap.properties.idgrp.read')) {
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

    if (this.authService.isAllowed('creditsap.properties.creditdate.read')) {
      filters.push({
        name: 'creditdate',
        label: 'Credit Date',
        type: FILTER_TYPE_RANGE,
        queries: ['creditdate ge {{value}}', 'creditdate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('creditsap.properties.podate.read')) {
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

    if (this.authService.isAllowed('creditsap.properties.terms.read')) {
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

    if (this.authService.isAllowed('creditsap.properties.amtbaldue.read')) {
      filters.push({
        name: 'amtbaldue',
        label: 'Amt. Balance Due',
        type: FILTER_TYPE_RANGE,
        queries: ['amtbalavail ge {{value}}', 'amtbalavail le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
