// tslint:disable: no-input-rename
// tslint:disable: no-output-rename
import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { forkJoin, from, of, tap } from 'rxjs';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { PaymentTermModel, SaleRepModel } from '../../models';
import { InvoiceModel } from '../../../receivables/models';
import { Country } from '../../../../shared/interfaces';
import { CountriesService } from '../../../../shared/services';
import { PaymentTermsService, SalesRepsService } from '../../services';
import { ReceivablesService } from '../../../receivables/services';
import { AuthService } from '../../../../core/services';
import { LayoutService } from '../../../../layout/layout.service';

import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { InvoiceItemsPreviewComponent } from '../../../receivables/components/invoices-collection/items-preview/items-preview.component';



@Component({
  selector: 'app-customers-aging',
  templateUrl: './aging.component.html',
  styleUrls: ['./aging.component.scss']
})
export class CustomersAgingComponent implements OnInit, OnDestroy {

  collection: CollectionHandler<InvoiceModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;
  stats: any;

  // Dependencies
  salesReps: SaleRepModel[];
  paymentTerms: PaymentTermModel[];
  countries: Country[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  tableColumns: string[] = ['status', '_id', 'customer', 'salereps', 'invdate', 'shipno', 'amount', 'terms', 'amtbaldue', 'duedate', '_actions'];

  private dialogRef: MatDialogRef<any>;

  today: number;

  constructor(private receivablesService: ReceivablesService, private router: Router, private route: ActivatedRoute,
              private authService: AuthService, private dialog: MatDialog, private salesRepsService: SalesRepsService,
              private layoutService: LayoutService, private paymentTermsService: PaymentTermsService,
              private countriesService: CountriesService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Customer Aging',
      createButton: this.authService.isAllowed('customers.methods.create') ? { label: 'New Customer', callback: () => this.router.navigate(['/', 'customers', 'customers', 'create']) } : null,
      searchInput: { placeholder: 'Search customer aging' }
    });

    this.searchComponent = this.layoutService.searchComponent;
    this.collection = this.receivablesService.getCollectionHandler();
    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.today = Math.floor(new Date().getTime() / 1000);
      this.tabs = this.prepareTabs();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.receivablesService.getStats().pipe(tap(stats => this.stats = stats)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ];
    if (this.authService.isAllowed('invoices.properties.salesreps.reps.read')) {
      listOfDependencies.push(from(this.salesRepsService.getSalesReps().pipe(tap((salesReps: SaleRepModel[]) => this.salesReps = salesReps))));
    }
    if (this.authService.isAllowed('invoices.properties.terms.read')) {
      listOfDependencies.push(from(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms))));
    }
    return forkJoin(listOfDependencies);
  }

  ngOnDestroy() {
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
  }

  goToDetails(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/receivables/invoices/' + id, '_blank');
      } else {
        this.router.navigate(['receivables', 'invoices', id], {});
      }
    }
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Customer Aging');
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.receivablesService.getStats(filter, search).toPromise().then((stats) => {
        this.stats = stats;
        this.tabs = this.prepareTabs();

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

  showItemsPreview(invoice: InvoiceModel) {
    this.dialogRef = this.dialog.open(InvoiceItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { invoice }
    });
  }

  goToPrintPreview(invoice: InvoiceModel) {
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'invoices', identifier: invoice._id } });
    window.open(url.toString(), '_blank');
  }

  private prepareTabs(): CollectionTabDetails[] {
    const tabs = [
      {
        name: 'all',
        query: 'amtbaldue gt 0.001',
        matIcon: 'watch_later',
        label: 'All',
        color: 'info',
      },
      {
        name: '30',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('30') ,
        matIcon: 'watch_later',
        label: '1 - 30 Days',
        color: 'success',
      },
      {
        name: '60',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('60'),
        matIcon: 'watch_later',
        label: '31 - 60 Days',
        color: 'blue',
      },
      {
        name: '90',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('90'),
        matIcon: 'watch_later',
        label: '61 - 90 Days',
        color: 'warn',
      },
      {
        name: '90o',
        query: 'amtbaldue gt 0.001 and ' + this.computeDueDateFilter('90o'),
        matIcon: 'watch_later',
        label: 'Over 90 Days',
        color: 'error',
      }
    ];
    return tabs;
  }

  private computeDueDateFilter(days: string) {
    const now = this.today;
    let filter = '';

    const day30: number = (now - (30 * 3600 * 24));
    const day60: number = (now - (60 * 3600 * 24));
    const day90: number = (now - (90 * 3600 * 24));
    const day900: number = (now - (900 * 3600 * 24));

    switch (days) {
      case '30':
        filter = 'duedates.duedate ge ' + day30 + ' and duedates.duedate lt ' + now;
        break;
      case '60':
        filter = 'duedates.duedate ge ' + day60 + ' and duedates.duedate lt ' + day30;
        break;
      case '90':
        filter = 'duedates.duedate ge ' + day90 + ' and duedates.duedate lt ' + day60;
        break;
      case '90o':
        filter = 'duedates.duedate ge ' + day900 + ' and duedates.duedate lt ' + day90;
        break;
      default: {
        filter = 'amtbaldue gt 0.001';
        break;
      }
    }
    return filter;

  }

  private computeDueDays(duedates) {
    const now = new Date().getTime();
    let dueDays = 0;
    const due = new Date(duedates * 1000).getTime();
    const diff = (now - due);
    const diffDays = Math.ceil(diff / (1000 * 3600 * 24));
    if (diffDays > dueDays) {
      dueDays = diffDays;
    }

    return dueDays;
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    // TODO add permissions for filters
    if (this.authService.isAllowed('customers.properties.payment.terms.read')) {
      filters.push(
        {
          name: 'paymentTerm',
          label: 'Terms',
          type: FILTER_TYPE_MULTI_SELECT,
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          queries: ['terms in {{value}}'],
          options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({label: `${paymentTerm._id} - ${paymentTerm.description}`, value: paymentTerm._id})).sort((a, b) => a.label.localeCompare(b.label))
        },
      );
    }
    if (this.authService.isAllowed('invoices.properties.custno.read')) {
      filters.push({
        name: 'custno',
        label: 'Customer No.',
        type: FILTER_TYPE_INPUT,
        queries: ['custno eq {{value}}'],
        input: {
          placeholder: 'Customer No.'
        }
      });
    }
    if (this.authService.isAllowed('invoices.properties.status.read')) {
      filters.push(
        {
          name: 'status',
          label: 'Status',
          type: FILTER_TYPE_MULTI_SELECT,
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          queries: ['status in {{value}}'],
          options: [
            {
              label: 'Open',
              value: 'OPEN'
            },
            {
              label: 'Paid',
              value: 'PAID'
            },
            {
              label: 'Due',
              value: 'DUE'
            },
            {
              label: 'Overdue',
              value: 'OVERDUE'
            }
          ]
        },
      );
    }
    if (this.authService.isAllowed('invoices.properties.salesreps.reps.read')) {
      filters.push(
        {
          name: 'repCode',
          label: 'Sales Rep',
          type: FILTER_TYPE_MULTI_SELECT,
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          queries: ['salesreps.reps.repcode in {{value}}'],
          options: this.salesReps.map((saleRep: SaleRepModel) => ({label: `${saleRep.firstname} ${saleRep.lastname}`, value: saleRep._id})).sort((a, b) => a.label.localeCompare(b.label))
        },
      );
    }
    if (this.authService.isAllowed('invoices.properties.invdate.read')) {
      filters.push(
        {
          name: 'invDate',
          label: 'Invoice Date',
          type: FILTER_TYPE_RANGE,
          mapValues: (values: any[]) => values.map(date => date / 1000),
          queries: ['invdate ge {{value}}', 'invdate le {{value}}'],
          range: {
            type: 'date'
          }
        },
      );
    }
    if (this.authService.isAllowed('invoices.properties.invoicetotal.read')) {
      filters.push(
        {
          name: 'amount',
          label: 'Amount',
          type: FILTER_TYPE_RANGE,
          queries: ['invoicetotal ge {{value}}', 'invoicetotal le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        },
      );
    }
    if (this.authService.isAllowed('invoices.properties.amtbaldue.read')) {
      filters.push(
        {
          name: 'balanceDue',
          label: 'Balance Due',
          type: FILTER_TYPE_RANGE,
          queries: ['amtbaldue ge {{value}}', 'amtbaldue le {{value}}'],
          range: {
            type: 'number'
          }
        }
      );
    }
    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
