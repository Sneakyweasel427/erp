// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CustomerGroupModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel } from 'src/app/modules/customers/models';
import { CustomerGroupsService, PaymentTermsService, SalesRepsService, ShipmentMethodsService } from 'src/app/modules/customers/services';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { CreditItemsPreviewComponent } from './items-preview/items-preview.component';
import { CreditModel } from '../../models';
import { CreditsService } from '../../services';
import { Country, CountryState } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { ItemPriceModel } from 'src/app/modules/inventory/models';
import { PriceListsService } from 'src/app/modules/inventory/services';
import { AuthService } from 'src/app/core/services/auth.service';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';

@Component({
  selector: 'app-credits-collection',
  templateUrl: './credits-collection.component.html',
  styleUrls: ['./credits-collection.component.scss']
})
export class CreditsCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<CreditModel>;
  filters: CollectionFilterDetails[] = [];

  tabs: CollectionTabDetails[] = [];

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[] = [];
  countries: Country[] = [];
  itemPriceList: ItemPriceModel[] = [];
  paymentTerms: PaymentTermModel[] = [];
  shipmentMethods: ShipmentMethodModel[];

  selectedCountryCode: string;
  currentFilter: string;
  currentSearch: string;
  isReady: boolean;
  downloading: boolean;
  tableColumns: string[] = ['status', 'credno', 'custno', 'crddate',  'invno', 'salereps', 'terms', 'amount', '_actions'];
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private dialog: MatDialog, private salesRepsService: SalesRepsService, private customerGroupsService: CustomerGroupsService,
              private creditsService: CreditsService, private countriesService: CountriesService,
              private priceListsService: PriceListsService, private paymentTermsService: PaymentTermsService,
              private shipmentMethodsService: ShipmentMethodsService, private authService: AuthService, private printService: PrintService,
              private route: ActivatedRoute) { }

  ngOnInit(): void {

    if (!this.authService.isAllowed('credits.properties.salesreps.reps.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'salereps');
    }

    this.collection = this.creditsService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    let listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.creditsService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.creditsService.getCreditsSettings().pipe(tap((creditsSettings:any) => this.printTemplates = creditsSettings.printTemplates))
    ];
    if (this.authService.isAllowed('credits.properties.idgrp.read')) {
     listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('credits.properties.pricelist.read')) {
      listOfDependencies.push(this.priceListsService.getPriceLists().pipe(tap((priceLists: ItemPriceModel[]) => this.itemPriceList = priceLists)));
    }
    if (this.authService.isAllowed('credits.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('credits.properties.shipvia.read')) {
      listOfDependencies.push(this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipments) => this.shipmentMethods = shipments)));
    }

    return forkJoin(listOfDependencies);
  }

  onExport(){
    this.downloading = true;

    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);

    const url = this.router.createUrlTree(['exports/credits'], { queryParams:  { f: currentFilter, s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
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
    if (this.searchControl) {
      this.searchControl.setSearch(null);
    }

    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
          window.open('/receivables/credits/' + id, '_blank');
      } else {
        this.router.navigate(['receivables', 'credits', id], {});
      }
    }
  }

  addExtraFilter() {
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.collection.setFilter(currentFilter);
  }

  showItemsPreview(credit: CreditModel) {
    this.dialogRef = this.dialog.open(CreditItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      panelClass: 'full-width-content',
      data: { credit }
    });
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.creditsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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

  private getFilters(): CollectionFilterDetails[] {
    let filters: any = [];

    if (this.authService.isAllowed('credits.properties.status.read')){
      filters.push({
        name: 'status',
        label: 'Status',
        type: FILTER_TYPE_RADIO,
        queries: ['status eq {{value}}'],
        options: [{label: 'Sent', value: 'SENT'}, {label: 'Not Sent', value: 'NOTSENT'}]
      });
    }

    if (this.authService.isAllowed('credits.properties.custno.read')) {
      filters.push({
        name: 'custno',
        label: 'Customer',
        type: FILTER_TYPE_INPUT,
        queries: ['custno eq \'{{value}}\''],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['idgrp in {{value}}'],
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({
          label: `${customerGroup.description}`,
          value: customerGroup._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.type.read')) {
      filters.push({
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['type in {{value}}'],
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        options: [
          {
          label: 'Return',
          value: 'RETURN'
        },
        {
          label: 'Adjustment',
          value: 'ADJUSTMENT'
        }]
      });
    }
    if (this.authService.isAllowed('credits.properties.salesreps.reps.read')) {
      filters.push({
        name: 'repCode',
        label: 'Sales Rep',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        queries: ['salereps.reps.repcode in {{value}}'],
        options: this.saleReps.map((saleRep: SaleRepModel) => ({
          label: `${saleRep.firstname} ${saleRep.lastname}`,
          value: saleRep._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.shipvia.read')) {
      filters.push({
        name: 'shipVia',
        label: 'Shipping method',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['shipvia in {{value}}'],
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        options: this.shipmentMethods.map((shipmentMethods: ShipmentMethodModel) => ({label: `${shipmentMethods.description}`, value: shipmentMethods._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.crddate.read')) {
      filters.push({
        name: 'creditDate',
        label: 'Credit Date',
        type: FILTER_TYPE_RANGE,
        queries: ['crddate ge {{value}}', 'crddate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.invdate.read')) {
      filters.push({
        name: 'invdate',
        label: 'Invoice Date',
        type: FILTER_TYPE_RANGE,
        queries: ['invdate ge {{value}}', 'invdate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.pricelist.read')) {
      filters.push({
        name: 'priceList',
        label: 'Price List',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['pricelist in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.itemPriceList.map((itemPrice: ItemPriceModel) => ({label: `${itemPrice.description}`, value: itemPrice._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.terms.read')) {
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
    if (this.authService.isAllowed('credits.properties.discper.read')) {
      filters.push({
        name: 'discper',
        label: 'Discount %',
        type: FILTER_TYPE_RANGE,
        queries: ['discper ge {{value}}', 'discper le {{value}}'],
        range: {
          type: 'number',
          min: 0,
          max: 100
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.exemption.pass.read')) {
      filters.push({
        name: 'excemption',
        label: 'Excemption past',
        type: FILTER_TYPE_RADIO,
        queries: ['excemption.pass eq {{value}}'],
        options: [{
          label: 'Yes',
          value: true
        },
        {
          label: 'No',
          value: false
        }]
      });
    }
    // if (this.authService.isAllowed('credits.properties.salestax.chargeSalestax.read')) {
    //   filters.push({
    //     name: 'chargesalestax',
    //     label: 'Charge sales tax',
    //     type: FILTER_TYPE_RADIO,
    //     queries: ['salestax.chargesalestax eq {{value}}'],
    //     options: [{
    //       label: 'Yes',
    //       value: true
    //     },
    //     {
    //       label: 'No',
    //       value: false
    //     }]
    //   });
    // }
    if (this.authService.isAllowed('credits.properties.items.read')) {
      filters.push({
        name: 'itemno',
        label: 'Item number',
        type: FILTER_TYPE_INPUT,
        queries: ['items.itemno eq \'{{value}}\''],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.billto.city.read')) {
      filters.push({
        name: 'city',
        label: 'Bill to City',
        type: FILTER_TYPE_INPUT,
        queries: ['billing.city eq {{value}}'],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.billto.zip.read')) {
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
    if (this.authService.isAllowed('credits.properties.billto.country.read')) {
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
    if (this.authService.isAllowed('credits.properties.billto.state.read')) {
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

  private appendExtraFilter(filter: string | null) {
    if (!this.extraFilter) { return filter; }

    if (filter) {
      return filter += ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }
}
