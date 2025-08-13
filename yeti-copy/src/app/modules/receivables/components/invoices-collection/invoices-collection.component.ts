// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CustomerGroupModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel } from 'src/app/modules/customers/models';
import { ItemPriceModel } from 'src/app/modules/inventory/models';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { Country, CountryState } from 'src/app/shared/interfaces';
import { InvoiceModel } from '../../models';
import { ReceivablesService } from '../../services';
import { CustomerGroupsService, PaymentTermsService, SalesRepsService, ShipmentMethodsService } from 'src/app/modules/customers/services';
import { CountriesService } from 'src/app/shared/services';
import { ItemsService } from 'src/app/modules/inventory/services';
import { InvoiceItemsPreviewComponent } from './items-preview/items-preview.component';
import { AuthService } from 'src/app/core/services/auth.service';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';

@Component({
  selector: 'app-invoices-collection',
  templateUrl: './invoices-collection.component.html',
  styleUrls: ['./invoices-collection.component.scss']
})
export class InvoicesCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<InvoiceModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  saleReps: SaleRepModel[] = [];
  countries: Country[] = [];
  customerGroups: CustomerGroupModel[];
  priceLists: ItemPriceModel[] = [];
  shipmentMethods: ShipmentMethodModel[] = [];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  downloading: boolean;
  tableColumns: string[] = ['status', 'invno', 'custno', 'invdate', 'shpno', 'salereps','terms',  'amount', 'shiptrack', '_actions'];
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private invoicesService: ReceivablesService, private paymentTermsService: PaymentTermsService, private salesRepsService: SalesRepsService,
              private countriesService: CountriesService, private customerGroupsService: CustomerGroupsService, private itemsService: ItemsService,
              private shipmentMethodsService: ShipmentMethodsService, private router: Router, private route: ActivatedRoute,
              private dialog: MatDialog, private authService: AuthService, private printService: PrintService) { }

  ngOnInit(): void {

    if (!this.authService.isAllowed('invoices.properties.terms.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'terms');
    }
    if (!this.authService.isAllowed('invoices.properties.salesreps.reps.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'salereps');
    }
    if (!this.authService.isAllowed('invoices.properties.shiptrack.read') && !this.authService.isAllowed('invoices.properties.shipviadesc.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'shiptrack');
    }

    this.collection = this.invoicesService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.invoicesService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.invoicesService.getReceivablesSettings().toPromise().then((invoiceSettings: any) => {
        this.printTemplates = invoiceSettings.printTemplates
      })
    ];
    if (this.authService.isAllowed('invoices.properties.shipvia.read')) {
     listOfDependencies.push(this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipmentMethods: ShipmentMethodModel[]) => this.shipmentMethods = shipmentMethods)));
    }
    if (this.authService.isAllowed('invoices.properties.pricelist.read')) {
      listOfDependencies.push(this.itemsService.getItemPriceList().pipe(tap((priceLists: ItemPriceModel[]) => this.priceLists = priceLists)));
    }
    if (this.authService.isAllowed('invoices.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('invoices.properties.salesreps.reps.read')) {
      listOfDependencies.push(this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)));
    }
    if (this.authService.isAllowed('invoices.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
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

  onExport() {
    this.downloading = true;

    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);

    const url = this.router.createUrlTree(['exports/invoices'], { queryParams:  { f: currentFilter, s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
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

  showItemsPreview(invoice: InvoiceModel) {
    this.dialogRef = this.dialog.open(InvoiceItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: 'full-width-content',
      data: { invoice }
    });
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.invoicesService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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
    const filters: any = [];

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
    if (this.authService.isAllowed('invoices.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['idgrp in {{value}}'],
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({ label: `${customerGroup.description}`, value: customerGroup._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('invoices.properties.invdate.read')) {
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
    if (this.authService.isAllowed('invoices.properties.orddate.read')) {
      filters.push({
        name: 'orddate',
        label: 'Order Date',
        type: FILTER_TYPE_RANGE,
        queries: ['orddate ge {{value}}', 'orddate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('invoices.properties.billto.city.read')) {
      filters.push({
        name: 'city',
        label: 'Bill to City',
        type: FILTER_TYPE_INPUT,
        queries: ['billto.city eq {{value}}'],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('invoices.properties.billto.country.read')) {
      filters.push({
        name: 'country',
        label: 'Bill to Country',
        type: FILTER_TYPE_RADIO,
        queries: ['billto.country eq {{value}}'],
        searchEnabled: true,
        input: {
          placeholder: 'Country'
        },
        mapValues: (values: any[]) => [values.join(',')],
        onApply: ((values: string[]) => this.countryFilterApplied(values[0])),
        onRemove: () => this.countryFilterRemoved(),
        options: this.countries.map((country: Country) => ({ label: country.countryName, value: country.iso3 }))
      });
    }
    if (this.authService.isAllowed('invoices.properties.billto.state.read')) {
      filters.push(this.getStatesFilter());
    }
    if (this.authService.isAllowed('invoices.properties.billto.zip.read')) {
      filters.push({
        name: 'zip',
        label: 'Bill to Zip',
        type: FILTER_TYPE_INPUT,
        queries: ['billto.zip eq \'{{value}}\''],
        input: {
          placeholder: 'Zip'
        }
      });
    }
    if (this.authService.isAllowed('invoices.properties.salesreps.reps.read')) {
      filters.push({
        name: 'repCode',
        label: 'Sales Rep',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['salesreps.reps.repcode in {{value}}'],
        options: this.saleReps.map((saleRep: SaleRepModel) => ({ label: `${saleRep.firstname} ${saleRep.lastname}`, value: saleRep._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('invoices.properties.pricelist.read')) {
      filters.push({
        name: 'priceList',
        label: 'Price List',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['pricelist in {{value}}'],
        options: this.priceLists.map((priceList: ItemPriceModel) => ({ label: `${priceList._id}`, value: priceList._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('invoices.properties.terms.read')) {
      filters.push({
        name: 'paymentTerm',
        label: 'Terms',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['terms in {{value}}'],
        options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({ label: `${paymentTerm.description}`, value: paymentTerm._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('invoices.properties.shipvia.read')) {
      filters.push({
        name: 'shipvia',
        label: 'Ship Via',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['shipvia in {{value}}'],
        options: this.shipmentMethods.map((shipmentMethod: ShipmentMethodModel) => ({ label: `${shipmentMethod.description}`, value: shipmentMethod._id })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('invoices.properties.items.read')) {
      filters.push({
        name: 'itemno',
        label: 'Items',
        type: FILTER_TYPE_INPUT,
        queries: ['items.itemno eq {{value}}'],
        input: {
          placeholder: 'Item No.',
        }
      });
    }
    if (this.authService.isAllowed('invoices.properties.discper.read')) {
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
    if (this.authService.isAllowed('invoices.properties.invoicetotal.read')) {
      filters.push({
        name: 'invoicetotal',
        label: 'Invoice Amount',
        type: FILTER_TYPE_RANGE,
        queries: ['invoicetotal ge {{value}}', 'invoicetotal le {{value}}'],
        range: {
          type: 'number',
          min: 0
        }
      });
    }
    if (this.authService.isAllowed('invoices.properties.amtbaldue.read')) {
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
    if (this.authService.isAllowed('invoices.properties.exemption.pass.read')) {
      filters.push({
        name: 'exemption',
        label: 'Exemption Status',
        type: FILTER_TYPE_RADIO,
        queries: ['exemption.pass eq {{value}}'],
        options: [{label: 'Valid', value: true}, {label: 'Invalid', value: false}]
      });
    }
    if (this.authService.isAllowed('invoices.properties.salestax.chargeSalestax.read')) {
      filters.push( {
        name: 'salestax',
        label: 'Charge Sales Tax',
        type: FILTER_TYPE_RADIO,
        queries: ['salestax.chargeSalestax eq {{value}}'],
        options: [{label: 'True', value: true}, {label: 'False', value: false}]
      });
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
      queries: ['billto.state eq {{value}}']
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
