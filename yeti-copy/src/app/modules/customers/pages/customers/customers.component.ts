import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { CountriesService } from 'src/app/shared/services';
import { Country, CountryState } from 'src/app/shared/interfaces';
import { LayoutService } from 'src/app/layout/layout.service';
import { CustomerGroupsService, CustomersService, PaymentTermsService, SalesRepsService, ShipmentMethodsService } from '../../services';
import { CustomerGroupModel, CustomerModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel } from '../../models';
import { ItemPriceModel } from 'src/app/modules/inventory/models';
import { PriceListsService } from 'src/app/modules/inventory/services/price-lists.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { PrintService } from 'src/app/modules/print/services/print.service';

@Component({
  selector: 'app-customers',
  templateUrl: './customers.component.html',
  styleUrls: ['./customers.component.scss']
})
export class CustomersListComponent implements OnInit, OnDestroy {

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  itemPriceList: ItemPriceModel[] = [];
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[] = [];
  countries: Country[] = [];
  shipmentMethods: ShipmentMethodModel[] = [];

  // Collection details
  collection: CollectionHandler<CustomerModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  pageReady: boolean;
  downloading: boolean;

  constructor(private customersService: CustomersService, private priceListsService: PriceListsService, private router: Router, private paymentTermsService: PaymentTermsService,
              private countriesService: CountriesService, private layoutService: LayoutService, private salesRepsService: SalesRepsService,
              private customerGroupsService: CustomerGroupsService, private shipmentMethodsService: ShipmentMethodsService, private authService: AuthService,
              private route: ActivatedRoute,  private printService: PrintService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Customers',
      createButton: this.authService.isAllowed('customers.methods.create') ? { label: 'New Customer', callback: () => this.router.navigate(['/', 'customers', 'customers', 'create']) } : null,
      searchInput: { placeholder: 'Search for customers' }
    });

    this.searchComponent = this.layoutService.searchComponent;
    this.collection = this.customersService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  ngOnDestroy() {
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.customersService.getStats().pipe(tap(response => this.tabs = response))
    ];

    if (this.authService.isAllowed('customers.properties.payment.terms.read')) {
     listOfDependencies.push( this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('customers.properties.payment.pricelist.read')) {
      listOfDependencies.push(this.priceListsService.getPriceLists().pipe(tap((priceLists: ItemPriceModel[]) => this.itemPriceList = priceLists)));
    }
    if (this.authService.isAllowed('customers.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('customers.properties.salereps.reps.read')) {
      listOfDependencies.push(this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)));
    }
    if (this.authService.isAllowed('customers.properties.options.shipvia.read')) {
      listOfDependencies.push(this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipments) => this.shipmentMethods = shipments)));
    }

    return forkJoin(listOfDependencies);
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Customers');
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.customersService.getStats(filter, search).toPromise().then((stats) => {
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

  goToItem(event: PointerEvent, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/customers/customers/' + id, '_blank');
      } else {
        this.router.navigate(['customers', 'customers', id]);
      }
    }
  }

  onExport() {
    this.downloading = true;
    const url = this.router.createUrlTree(['exports/customers'], { queryParams:  { f: this.currentFilter, s: this.currentSearch } });
    this.printService.downloadFile(url.toString()).finally(() => this.downloading = false);
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('customers.properties.options.shipvia.read')) {
      filters.push(
        {
          name: 'shipVia',
          label: 'Shipping method',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['options.shipvia in {{value}}'],
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          options: this.shipmentMethods.map((shipmentMethods: ShipmentMethodModel) => ({label: `${shipmentMethods.description}`, value: shipmentMethods._id})).sort((a, b) => a.label.localeCompare(b.label))
        },
      );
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
    if (this.authService.isAllowed('customers.properties.payment.pricelist.read')) {
      filters.push({
        name: 'priceList',
        label: 'Price List',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['payment.pricelist in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.itemPriceList.map((itemPrice: ItemPriceModel) => ({label: `${itemPrice.description}`, value: itemPrice._id})).sort((a, b) => a.label.localeCompare(b.label))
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
    if (this.authService.isAllowed('customers.properties.creditratings.cbdate.read')) {
      filters.push({
        name: 'creditRating',
        label: 'Credit Rating Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['creditratings.cbdate ge {{value}}', 'creditratings.cbdate le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('customers.properties.stats.datelastord.read')) {
      filters.push({
        name: 'lastOrder',
        label: 'Last order',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['stats.datelastord ge {{value}}', 'stats.datelastord le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('customers.properties.datelastmn.read')) {
      filters.push({
        name: 'datelastmn',
        label: 'Last maintained',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['datelastmn ge {{value}}', 'datelastmn le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('customers.properties.datestart.read')) {
      filters.push({
        name: 'dateStart',
        label: 'Created on',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['datestart ge {{value}}', 'datestart le {{value}}'],
        range: {
          type: 'date'
        }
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
    if (this.authService.isAllowed('customers.properties.payment.discount.read')) {
      filters.push({
        name: 'discount',
        label: 'Discount %',
        type: FILTER_TYPE_RANGE,
        queries: ['payment.discount ge {{value}}', 'payment.discount le {{value}}'],
        range: {
          type: 'number',
          min: 0,
          max: 100
        }
      });
    }
    if (this.authService.isAllowed('customers.properties.payment.creditlimit.read')) {
      filters.push({
        name: 'creditLimit',
        label: 'Credit limit',
        type: FILTER_TYPE_RANGE,
        queries: ['payment.creditlimit ge {{value}}', 'payment.creditlimit le {{value}}'],
        range: {
          type: 'number',
          min: 0
        }
      });
    }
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
    if (this.authService.isAllowed('customers.properties.billing.country.read')) {
      filters.push( {
        name: 'domestic',
        label: 'Domestic / International',
        type: FILTER_TYPE_RADIO,
        queries: ['{{value}}'],
        options: [{
          label: 'Domestic',
          value: 'billing.country eq USA'
        },
        {
          label: 'International',
          value: 'billing.country ne USA'
        }]
      });
    }
    if (this.authService.isAllowed('customers.properties.billing.city.read')) {
      filters.push( {
        name: 'city',
        label: 'Bill to City',
        type: FILTER_TYPE_INPUT,
        queries: ['billing.city eq {{value}}'],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('customers.properties.billing.zip.read')) {
      filters.push({
        name: 'zip',
        label: 'Bill to Zip',
        type: FILTER_TYPE_INPUT,
        queries: ['billing.zip eq \'{{value}}\''],
        input: {
          placeholder: 'Zip'
        }
      });
    }
    if (this.authService.isAllowed('customers.properties.billing.country.read')) {
      filters.push({
        name: 'country',
        label: 'Bill to Country',
        type: FILTER_TYPE_RADIO,
        queries: ['billing.country eq {{value}}'],
        searchEnabled: true,
        input: {
          placeholder: 'Country'
        },
        mapValues: (values: any[]) => [values.join(',')],
        onApply: ((values: string[]) => this.countryFilterApplied(values[0])),
        onRemove: () => this.countryFilterRemoved(),
        options: this.countries.map((country: Country) => ({label: country.countryName, value: country.iso3}))
      });
    }
    if (this.authService.isAllowed('customers.properties.billing.state.read')){
      filters.push( this.getStatesFilter());
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
}

  private countryFilterApplied(countryCode: string) {
    this.selectedCountryCode = countryCode;
    this.filters = this.filters.map((filter: CollectionFilterDetails) => filter.name === 'state' ? this.getStatesFilter() : filter);
  }

  private countryFilterRemoved() {
    this.selectedCountryCode = '';
    this.filters = this.filters.map((filter: CollectionFilterDetails) => filter.name === 'state' ? this.getStatesFilter() : filter);
  }

  private getStatesFilter() {
    const selectedCountry = this.countries.find((country: Country) => country.iso3 === this.selectedCountryCode);

    const filter = {
      name: 'state',
      label: 'Bill to State',
      queries: ['billing.state eq {{value}}']
    };

    if (selectedCountry && selectedCountry.states && selectedCountry.states.length) {
      return {
        ...filter,
        type: FILTER_TYPE_RADIO,
        input: {
          placeholder: 'State'
        },
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        options: selectedCountry.states.map((state: CountryState) => ({label: state.name, value: state.code}))
      };
    } else {
      return {
        ...filter,
        type: FILTER_TYPE_INPUT,
        input: {
          placeholder: 'Contains'
        }
      };
    }
  }
}
