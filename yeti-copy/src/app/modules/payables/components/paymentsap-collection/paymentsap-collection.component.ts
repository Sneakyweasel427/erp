// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectionModel } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CollectionComponent, CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { PaymentApModel } from '../../models/paymentap.model';
import { PaymentApService } from '../../services/paymentsap.service';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { PaymentTermsService } from '../../../customers/services';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentMethodModel } from '../../models/payment-method.model';
import { PaymentMethodsService } from '../../services/payment-methods.service';
import { AuthService } from '../../../../core/services';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';
import { BankModel } from '../../../banking/models/bank.model';
import { BanksService } from '../../../banking/services/banks.service';

@Component({
  selector: 'app-paymentsap-collection',
  templateUrl: './paymentsap-collection.component.html',
  styleUrls: ['./paymentsap-collection.component.scss']
})
export class PaymentsApCollectionComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) collectionComponent: CollectionComponent<PaymentApModel>;

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() showCreate: boolean;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<PaymentApModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[];

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  banks: BankModel[];
  paymentMethods: PaymentMethodModel[];

  selectedPayments = new SelectionModel(true, []);

  currentFilter: string;
  currentSearch: string;
  downloading: boolean;
  loading: boolean;
  printTemplates: any[];

  tableColumns = ['status', 'paymentno', 'date', 'vendno', 'document', 'amount', 'applied', 'unapplied', 'createdon', '_actions'];
  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private dialog: MatDialog, private snackBar: MatSnackBar, private authService: AuthService,
              private paymentMethodService: PaymentMethodsService, private route: ActivatedRoute, private printService: PrintService,
              private paymentApService: PaymentApService, private banksService: BanksService, private paymentTermsService: PaymentTermsService) {}

  ngOnInit(): void {
    this.loading = true;
    this.collection = this.paymentApService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.loading = false;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.paymentApService.getPaymentSettings().pipe(tap((settings: any) => this.printTemplates = settings.printTemplates)),
      this.paymentApService.getStatuses().pipe(tap((statuses) => this.tabs = statuses))
    ];
    if (this.authService.isAllowed('payments.properties.payments.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('payments.properties.method.read')) {
      listOfDependencies.push(this.paymentMethodService.getPaymentMethods().pipe(tap((paymentMethods) => this.paymentMethods = paymentMethods)));
    }
    if (this.authService.isAllowed('payments.properties.bankcode.read')) {
      listOfDependencies.push(this.banksService.getBanks().pipe(tap((banks) => this.banks = banks)));
    }
    return forkJoin(listOfDependencies);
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

  onExport(){
    this.downloading = true;

    const url = this.router.createUrlTree(['exports/payments'], { queryParams:  { s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
  }

  goToDetails(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
          window.open('/payables/payments/' + id, '_blank');
      } else {
        this.router.navigate(['payables', 'payments', id], {});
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
    this.selectedPayments.clear();
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.paymentApService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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
        this.tableColumns = ['check', 'status', 'paymentno', 'date', 'vendno', 'document', 'amount', 'applied', 'unapplied', 'createdon', '_actions'];
      } else {
        this.tableColumns = ['status', 'paymentno', 'date', 'vendno', 'document', 'amount', 'applied', 'unapplied', 'createdon', '_actions'];
      }
    }
  }

  showPostPaymentsDialog() {
    this.dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Post Payments',
        pattern: 'post',
        patternLabel: 'Type "post" to post the selected payment(s)'
      },
      disableClose: true
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.postPayments();
      }
    });
  }

  postPayments() {
    this.collectionComponent.setLoadingState(true);
    let count = 0;
    this.selectedPayments.selected.forEach((bill) => {
      this.paymentApService.postPayment(bill._id).toPromise().catch(() => {
        this.snackBar.open(`Payment ${bill._id} could not be updated`, null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
      }).finally(() => {
        this.snackBar.open(`Payment ${bill._id} was updated successfully`, null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
        ++count;
        if (count === this.selectedPayments.selected.length) {
          this.selectedPayments.clear();
          forkJoin([
            this.collectionComponent.collection.request().then((res) => this.collectionComponent.resultsControl.setResults(res)),
            this.paymentApService.getStats().toPromise().then((stats) => this.tabs = stats),
          ]).toPromise().catch(() => {
            this.snackBar.open('There was an error. Please try again later.', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
          }).finally(() => {
            this.collectionComponent.setLoadingState(false);
          });
        }
      });
    });
  }

  selectAllPayments(checked: boolean) {
    if (checked) {
      this.collection.getResults().forEach((payment: PaymentApModel) => this.selectedPayments.select(payment));
    } else {
      this.selectedPayments.clear();
    }
  }

  selectPayment(payment: PaymentApModel, checked) {
    checked ? this.selectedPayments.select(payment) : this.selectedPayments.deselect(payment);
  }

  private getFilters(): CollectionFilterDetails[] {

    const filters: any = [];

    if (this.authService.isAllowed('payments.properties.vendno.read')) {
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

    if (this.authService.isAllowed('payments.properties.type.read')) {
      filters.push({
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['type in {{value}}'],
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        options: [
          {
            label: 'Payment',
            value: 'PAYMENT'
          },
          {
            label: 'Refund',
            value: 'REFUND'
          },
          {
            label: 'Apply',
            value: 'APPLY'
          }]
      });
    }

    if (this.authService.isAllowed('payments.properties.date.read')) {
      filters.push({
        name: 'date',
        label: 'Date',
        type: FILTER_TYPE_RANGE,
        queries: ['date ge {{value}}', 'date le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }

    if (this.authService.isAllowed('payments.properties.bankcode.read')) {
      filters.push({
        name: 'banks',
        label: 'Banks',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['bankcode in {{value}}'],
        options: this.banks.map((bank) => ({
          label: `${bank.name}`,
          value: bank._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('payments.properties.method.read')) {
      filters.push({
        name: 'paymentMethod',
        label: 'Payment Method',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['method in {{value}}'],
        options: this.paymentMethods.map((paymentMethod) => ({
          label: `${paymentMethod.description}`,
          value: paymentMethod._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    if (this.authService.isAllowed('payments.properties.amount.read')) {
      filters.push({
        name: 'amtbetween',
        label: 'Amount Between',
        type: FILTER_TYPE_RANGE,
        queries: ['amount ge {{value}}', 'amount le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    if (this.authService.isAllowed('payments.properties.unapplied.read')) {
      filters.push({
        name: 'unapplied',
        label: 'Unapplied Between',
        type: FILTER_TYPE_RANGE,
        queries: ['unapplied ge {{value}}', 'unapplied le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
