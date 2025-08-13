import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin, from, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CustomerGroupModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel } from '../../../customers/models';
import { InvoiceModel } from '../../models';
import { ItemPriceModel } from '../../../inventory/models';
import { Country, CountryState } from '../../../../shared/interfaces';

import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { ReceivablesService } from '../../services';
import { CustomerGroupsService, PaymentTermsService, SalesRepsService, ShipmentMethodsService } from '../../../customers/services';
import { CountriesService } from '../../../../shared/services';
import { ItemsService } from '../../../inventory/services';

import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { SettingsDashboardModel } from '../../../settings/models';

@Component({
  selector: 'app-invoices-dashboard',
  templateUrl: './invoices-dashboard.component.html',
  styleUrls: ['./invoices-dashboard.component.scss']
})
export class InvoicesDashboardComponent implements OnInit {

  pageReady: boolean;
  invoicesCollections: CollectionHandler<InvoiceModel>[] =[];
  stats: CollectionTabDetails[] = [];
  tableColumns: string[] = [ 'invno', 'customer', 'shipno', 'amount'];
  dashboards: SettingsDashboardModel[];

  filters: CollectionFilterDetails[] = [];

  selectedCountryCode: string;

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  saleReps: SaleRepModel[] = [];
  countries: Country[] = [];
  customerGroups: CustomerGroupModel[];
  priceLists: ItemPriceModel[] = [];
  shipmentMethods: ShipmentMethodModel[] = [];

  constructor(private invoicesService: ReceivablesService, private paymentTermsService: PaymentTermsService, private salesRepsService: SalesRepsService, private countriesService: CountriesService,
              private customerGroupsService: CustomerGroupsService, private itemsService: ItemsService, private shipmentMethodsService: ShipmentMethodsService, private router: Router,
              private dialog: MatDialog, private authService: AuthService, private layoutService: LayoutService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'AR Invoices',
      createButton: this.authService.isAllowed('invoices.methods.create') ? { label: 'New Invoice', callback: () => this.router.navigate(['receivables', 'invoices', 'create']) } : null
    });

    if (!this.authService.isAllowed('invoices.properties.idgrp.read') && !this.authService.isAllowed('invoices.properties.salesreps.reps.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'group');
    }


    forkJoin([
      this.fetchDependencies(),
      this.invoicesService.getStats().pipe(tap(stats => this.stats = stats)),
    ]).toPromise().catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const invoicesCollection = this.invoicesService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(invoicesCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (invoicesCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.invoicesCollections.push(invoicesCollection);
            }
            if (this.invoicesCollections.length === this.dashboards.length) {
              this.pageReady = true;
            }
          }));
        });
      } else {
        this.pageReady = true;
      }
    });
  }

  goToInvoiceDetails(event, invoice: InvoiceModel) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/receivables/invoices/' + invoice._id, '_blank');
      } else {
        this.router.navigate(['/', 'receivables', 'invoices', invoice._id]);
      }
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.invoicesService.getReceivablesSettings().pipe(tap((invoiceSettings: any) => {
        this.dashboards = invoiceSettings.dashboards;
      }))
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

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('invoices.properties.status.read')){
      filters.push({
        name: 'status',
        label: 'Status',
        type: FILTER_TYPE_RADIO,
        queries: ['status eq {{value}}'],
        options: [{label: 'Sent', value: 'SENT'}, {label: 'Not Sent', value: 'NOTSENT'}]
      });
    }

    if (this.authService.isAllowed('invoices.properties.custno.read')){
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
    if (this.authService.isAllowed('invoices.properties.custno.read')){
      filters.push();
    }
    if (this.authService.isAllowed('invoices.properties.idgrp.read')){
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['idgrp in {{value}}'],
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({
          label: `${customerGroup.description}`,
          value: customerGroup._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('invoices.properties.invdate.read')){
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
    if (this.authService.isAllowed('invoices.properties.orddate.read')){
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
    if (this.authService.isAllowed('invoices.properties.billto.city.read')){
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
    if (this.authService.isAllowed('invoices.properties.billto.country.read')){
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
    if (this.authService.isAllowed('invoices.properties.billto.state.read')){
      filters.push(this.getStatesFilter());
    }
    if (this.authService.isAllowed('invoices.properties.billto.zip.read')){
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
    if (this.authService.isAllowed('invoices.properties.salesreps.reps.read')){
      filters.push({
        name: 'repCode',
        label: 'Sales Rep',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['salereps.reps.repcode in {{value}}'],
        options: this.saleReps.map((saleRep: SaleRepModel) => ({ label: `${saleRep._id} - ${saleRep.firstname} ${saleRep.lastname}`, value: saleRep._id }))
      });
    }
    if (this.authService.isAllowed('invoices.properties.pricelist.read')){
      filters.push({
        name: 'priceList',
        label: 'Price List',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['pricelist in {{value}}'],
        options: this.priceLists.map((priceList: ItemPriceModel) => ({ label: `${priceList._id}`, value: priceList._id }))
      });
    }
    if (this.authService.isAllowed('invoices.properties.terms.read')){
      filters.push({
        name: 'paymentTerm',
        label: 'Terms',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['terms in {{value}}'],
        options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({ label: `${paymentTerm._id} - ${paymentTerm.description}`, value: paymentTerm._id }))
      });
    }
    if (this.authService.isAllowed('invoices.properties.shipvia.read')){
      filters.push({
        name: 'shipvia',
        label: 'Ship Via',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['shipvia in {{value}}'],
        options: this.shipmentMethods.map((shipmentMethod: ShipmentMethodModel) => ({ label: `${shipmentMethod._id} - ${shipmentMethod.description}`, value: shipmentMethod._id }))
      });
    }
    if (this.authService.isAllowed('invoices.properties.items.read')){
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
    if (this.authService.isAllowed('invoices.properties.discper.read')){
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
    if (this.authService.isAllowed('invoices.properties.invoicetotal.read')){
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
    if (this.authService.isAllowed('invoices.properties.amtbaldue.read')){
      filters.push({
        name: 'amtbaldue',
        label: 'Amt. Balance Due',
        type: FILTER_TYPE_RANGE,
        queries: ['amtbaldue {{value}}', 'amtbaldue le {{value}}'],
        range: {
          type: 'number',
          min: 0
        }
      });
    }
    if (this.authService.isAllowed('invoices.properties.exemption.pass.read')){
      filters.push({
        name: 'exemption',
        label: 'Exemption Status',
        type: FILTER_TYPE_RADIO,
        queries: ['exemption.pass eq {{value}}'],
        options: [{label: 'Valid', value: true}, {label: 'Invalid', value: false}]
      });
    }
    // if (this.authService.isAllowed('invoices.properties.salestax.chargeSalestax.read')){
    //   filters.push( {
    //     name: 'salestax',
    //     label: 'Charge Sales Tax',
    //     type: FILTER_TYPE_RADIO,
    //     queries: ['salestax.chargeSalestax eq {{value}}'],
    //     options: [{label: 'True', value: true}, {label: 'False', value: false}]
    //   });
    // }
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
        options: selectedCountry.states.map((state: CountryState) => ({
          label: state.name, value: state.code
        })).sort((a, b) => a.label.localeCompare(b.label))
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
