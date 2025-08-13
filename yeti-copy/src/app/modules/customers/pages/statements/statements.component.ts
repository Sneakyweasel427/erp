import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CustomerGroupModel, CustomerModel, PaymentTermModel, SaleRepModel } from '../../models';
import { CustomerGroupsService, CustomersService, PaymentTermsService, SalesRepsService } from '../../services';
import { CountriesService } from '../../../../shared/services';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionFilterDetails, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { LayoutService } from 'src/app/layout/layout.service';
import { StatementItemsPreviewComponent } from './items-preview/items-preview.component';
import { AuthService } from 'src/app/core/services';
import { forkJoin, of, tap } from 'rxjs';


@Component({
  selector: 'app-customers-statements',
  templateUrl: './statements.component.html',
  styleUrls: ['./statements.component.scss']
})
export class CustomersStatementsComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) listComponent: CollectionComponent<CustomerModel>;

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[] = [];

  collection: CollectionHandler<CustomerModel>;
  filters: CollectionFilterDetails[] = [];
  searchComponent: CollectionSearchControl;
  extraFilter = 'stats.amtbaldue ne 0';
  pageReady: boolean;

  constructor(private customersService: CustomersService, private router: Router, private dialog: MatDialog, private snackBar: MatSnackBar,
              private countriesService: CountriesService, private layoutService: LayoutService,
              private authService: AuthService, private paymentTermsService: PaymentTermsService,
              private salesRepsService: SalesRepsService, private customerGroupsService: CustomerGroupsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Customer Statements',
      searchInput: { placeholder: 'Search for customer statements...' }
    });
    this.searchComponent = this.layoutService.searchComponent;
    this.collection = this.customersService.getCollectionHandler();
    this.filters = this.getFilters();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });

  }

  fetchDependencies() {
    const listOfDependencies: any = [];

    if (this.authService.isAllowed('customers.properties.payment.terms.read')) {
     listOfDependencies.push( this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('customers.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('customers.properties.salereps.reps.read')) {
      listOfDependencies.push(this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)));
    }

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
      this.layoutService.setPageTitle('Customer Statements');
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

  goToItem(event: PointerEvent, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/customers/customers/' + id, '_blank');
      } else {
        this.router.navigate(['customers', 'customers', id]);
      }
    }
  }

  showItemsPreview(customer: CustomerModel) {
    this.dialog.open(StatementItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: 'dialog-size-auto',
      data: { customer }
    });
  }

  goToPrintPreview(customer) {
    const url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'reports', identifier: 'customer-statement', custno: customer._id } });
    window.open(url.toString(), '_blank');
  }

  downloadStatements() {
    this.snackBar.open(`Feature coming soon.`, null, { duration: 3000, panelClass: ['bg-white', 'text-black'] });
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

      if (this.authService.isAllowed('customers.properties.stats.amtbaldue.read')) {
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
      if (this.authService.isAllowed('customers.properties.idgrp.read')) {
        filters.push({
          name: 'group',
          label: 'Group',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['idgrp in {{value}}'],
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({label: `${customerGroup.description}`, value: customerGroup._id})).sort((a, b) => a.label.localeCompare(b.label))
        });
      }
      if (this.authService.isAllowed('customers.properties.stats.datelaststmt.read')) {
        filters.push({
          name: 'datelaststmt',
          label: 'Last statement',
          type: FILTER_TYPE_RANGE,
          mapValues: (values: any[]) => values.map(date => date / 1000),
          queries: ['stats.datelaststmt ge {{value}}', 'stats.datelaststmt le {{value}}'],
          range: {
            type: 'date'
          }
        });
      }
      if (this.authService.isAllowed('customers.properties.salereps.reps.read')) {
        filters.push({
          name: 'repCode',
          label: 'Sales Rep',
          type: FILTER_TYPE_MULTI_SELECT,
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          queries: ['salereps.reps.repcode in {{value}}'],
          options: this.saleReps.map((saleRep: SaleRepModel) => ({label: `${saleRep.firstname} ${saleRep.lastname}`, value: saleRep._id})).sort((a, b) => a.label.localeCompare(b.label))
        });
      }
      if (this.authService.isAllowed('customers.properties.payment.terms.read')) {
        filters.push({
          name: 'paymentTerm',
          label: 'Payment Terms',
          type: FILTER_TYPE_MULTI_SELECT,
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          queries: ['payment.terms in {{value}}'],
          options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({label: `${paymentTerm.description}`, value: paymentTerm._id})).sort((a, b) => a.label.localeCompare(b.label))
        });
      }

      return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
