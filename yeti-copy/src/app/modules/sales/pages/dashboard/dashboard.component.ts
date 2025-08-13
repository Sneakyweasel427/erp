import { Component, OnInit } from '@angular/core';
import { forkJoin, from, of } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';

import { LayoutService } from '../../../../layout/layout.service';
import { CountriesService } from '../../../../shared/services';
import { OrdersService } from '../../services';
import { AuthService } from '../../../../core/services';
import { UsersService } from '../../../settings/services';
import { CustomerGroupsService, PaymentTermsService, SalesRepsService } from '../../../customers/services';
import { PriceListsService } from '../../../inventory/services';

import { OrderModel } from '../../models';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CustomerGroupModel, PaymentTermModel, SaleRepModel } from '../../../customers/models';
import { ItemPriceModel } from '../../../inventory/models';
import { SettingsDashboardModel, UserModel } from '../../../settings/models';
import { Country, CountryState } from '../../../../shared/interfaces';

import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { LabelValue } from '../../models/order.model';
import { TradeshowModel } from 'src/app/modules/leads/models/tradeshow.model';
import { TradeshowsService } from 'src/app/modules/leads/services/tradeshows.service';

@Component({
  selector: 'app-orders-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  pageReady: boolean;
  ordersCollections: CollectionHandler<OrderModel>[] = [];
  stats: {[key: string]: any};
  tableColumns: string[] = ['status', 'order', 'group', 'city'];
  dashboards: SettingsDashboardModel[];

  filters: CollectionFilterDetails[] = [];

  selectedCountryCode: string;

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  itemPriceList: ItemPriceModel[] = [];
  paymentTerms: PaymentTermModel[] = [];
  saleReps: SaleRepModel[];
  countries: Country[];
  users: UserModel[];
  tags: string[];
  originSourceOptions: LabelValue[];
  tradeshows: TradeshowModel[] = [];
  holdCodes: LabelValue[];

  constructor(private layoutService: LayoutService, private router: Router, private ordersService: OrdersService,
              private snackBar: MatSnackBar, private countriesService: CountriesService, public authService: AuthService,
              private paymentTermsService: PaymentTermsService, private priceListsService: PriceListsService, private customerGroupsService: CustomerGroupsService,
              private salesRepsService: SalesRepsService, private userService: UsersService,
              private tradeshowsService: TradeshowsService) {
  }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Orders',
      createButton: { label: 'New Order', callback: () => this.router.navigate(['sales', 'orders', 'create']) }
    });
    if (!this.authService.isAllowed('orders.properties.taxamt.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'taxamt');
    }
    if (!this.authService.isAllowed('orders.properties.terms.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'terms');
    }
    if (!this.authService.isAllowed('orders.properties.ponumber.read') && !this.authService.isAllowed('orders.properties.project.projectname.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'ponumber');
    }
    if (!this.authService.isAllowed('orders.properties.idgrp.read') && !this.authService.isAllowed('orders.properties.salereps.reps.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'idgrp');
    }

    forkJoin([
      this.fetchDependencies(),
      this.ordersService.getStats().pipe(tap(stats => this.stats = stats)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const orderCollection = this.ordersService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(orderCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (orderCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.ordersCollections.splice(index, 0 , orderCollection);
            }
            if (this.ordersCollections.length === this.dashboards.length) {
              this.pageReady = true;
            }
          }));
        });
      } else {
        this.pageReady = true;
      }

    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) => {
          this.originSourceOptions = orderSettings.originSourceOptions;
          this.holdCodes = orderSettings.holdCodes;
          this.dashboards = orderSettings.dashboards;
        }
      ))
    ];
    if (this.authService.isAllowed('orders.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('orders.properties.pricelist.read')) {
      listOfDependencies.push(this.priceListsService.getPriceLists().pipe(tap((priceLists: ItemPriceModel[]) => this.itemPriceList = priceLists)));
    }
    if (this.authService.isAllowed('orders.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('orders.properties.salereps.reps.read')) {
      listOfDependencies.push(this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)));
    }
    if (this.authService.isAllowed('orders.properties.tags.read')) {
      listOfDependencies.push(this.ordersService.getTags().pipe(tap((tags: string[]) => this.tags = tags)));
    }
    if (this.authService.isAllowed('orders.properties.tracking.user.read')) {
      listOfDependencies.push(from(this.userService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }
    if (this.authService.isAllowed('orders.properties.tracking.showcode.read')) {
      listOfDependencies.push(this.tradeshowsService.getTradeshows().pipe(tap((tradeshows: TradeshowModel[]) => this.tradeshows = tradeshows)));
    }
  
    return forkJoin(listOfDependencies);
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
  }

  goToOrderDetails(event, order: OrderModel) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/sales/orders/' + order._id, '_blank');
      } else {
        this.router.navigate(['/', 'sales', 'orders', order._id]);
      }
    }
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    if (this.authService.isAllowed('orders.properties.custno.read')){
      filters.push({
        name: 'custno',
        label: 'Customer Number',
        type: FILTER_TYPE_INPUT,
        queries: ['custno eq {{value}}'],
        input: {
          placeholder: 'Customer No.'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.idgrp.read')){
      filters.push( {
        name: 'group',
        label: 'Customer Group',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['idgrp in {{value}}'],
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({label: `${customerGroup._id} - ${customerGroup.description}`, value: customerGroup._id}))
      });
    }
    if (this.authService.isAllowed('orders.properties.ordtime.read')){
      filters.push({
        name: 'orderDate',
        label: 'Order Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['ordtime ge {{value}}', 'ordtime le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.statdate.read')){
      filters.push({
        name: 'statusChange',
        label: 'Last Status Update',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['statdate ge {{value}}', 'statdate le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.expshiptime.read')){
      filters.push({
        name: 'expshiptime',
        label: 'Expected Ship. Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['expshiptime ge {{value}}', 'expshiptime le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.canceltime.read')){
      filters.push({
        name: 'canceltime',
        label: 'Cancel Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['canceltime ge {{value}}', 'canceltime le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.ordertotal.read')){
      filters.push({
        name: 'ordertotal',
        label: 'Order Total',
        type: FILTER_TYPE_RANGE,
        queries: ['ordertotal ge {{value}}', 'ordertotal le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.backordtotal.read')){
      filters.push({
        name: 'backordtotal',
        label: 'Backorder Total',
        type: FILTER_TYPE_RANGE,
        queries: ['backordtotal ge {{value}}', 'backordtotal le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.items.itemno.read')){
      filters.push({
        name: 'itemno',
        label: 'Item Number',
        type: FILTER_TYPE_INPUT,
        queries: ['items.itemno eq {{value}}'],
        input: {
          placeholder: 'Item No.'
        }
      });
    }
    if (this.authService.isAllowed('orders.properties.discper.read')){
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
    if (this.authService.isAllowed('orders.properties.exemption.pass.read')){
      filters.push({
        name: 'exemption.pass',
        label: 'Exemption Status',
        type: FILTER_TYPE_RADIO,
        queries: ['exemption.pass eq {{value}}'],
        options: [{ label: 'Valid', value: true }, { label: 'Invalid', value: false }]
      });
    }
    if (this.authService.isAllowed('orders.properties.terms.read')){
      filters.push({
        name: 'paymentTerm',
        label: 'Terms',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['terms in {{value}}'],
        options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({
          label: `${paymentTerm._id} - ${paymentTerm.description}`,
          value: paymentTerm._id
        }))
      });
    }
    if (this.authService.isAllowed('orders.properties.salereps.reps.read')){
      filters.push({
        name: 'repCode',
        label: 'Sales Rep',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['salereps.reps.repcode in {{value}}'],
        options: this.saleReps.map((saleRep: SaleRepModel) => ({
          label: `${saleRep._id} - ${saleRep.firstname} ${saleRep.lastname}`,
          value: saleRep._id
        }))
      });
    }
    if (this.authService.isAllowed('orders.properties.pricelist.read')){
      filters.push({
        name: 'priceList',
        label: 'Price List',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['pricelist in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.itemPriceList.map((itemPrice: ItemPriceModel) => ({label: `${itemPrice._id} - ${itemPrice.description}`, value: itemPrice._id}))
      });
    }
    if (this.authService.isAllowed('orders.properties.billto.country.read')) {
      filters.push( {
        name: 'domestic',
        label: 'Domestic / International',
        type: FILTER_TYPE_RADIO,
        queries: ['{{value}}'],
        options: [{
          label: 'Domestic',
          value: 'billto.country eq USA'
        },
        {
          label: 'International',
          value: 'billto.country ne USA'
        }]
      });
    }
    if (this.authService.isAllowed('orders.properties.billto.city.read')){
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
    if (this.authService.isAllowed('orders.properties.billto.country.read')){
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
    if (this.authService.isAllowed('orders.properties.billto.zip.read')){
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
    if (this.authService.isAllowed('orders.properties.tracking.originsource.read')){
      filters.push({
        name: 'orderSource',
        label: 'Order Source',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['tracking.originsource in \'{{value}}\''],
        mapValues: (values: any[]) => [values.join('\',\'')],
        options: this.originSourceOptions.map((originSource: any) => ({ label: originSource.label, value: originSource.value })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('orders.properties.billto.state.read')){
      filters.push(this.getStatesFilter());
    }
    if (this.authService.isAllowed('orders.properties.tags.read')){
      filters.push( {
        name: 'tags',
        label: 'Tags',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['tags in \'{{value}}\''],
        mapValues: (values: any[]) => [values.join('\',\'')],
        searchEnabled: true,
        options: this.tags.map((tag: string) => ({ label: tag, value: tag }))
      });
    }
    if (this.authService.isAllowed('orders.properties.salestax.chargeSalestax.read')){
      filters.push({
        name: 'chargeSalestax',
        label: 'Charge Sales Tax',
        type: FILTER_TYPE_RADIO,
        queries: ['salestax.chargeSalestax eq {{value}}'],
        options: [{ label: 'Yes', value: true }, { label: 'No', value: false }]
      });
    }
    if (this.authService.isAllowed('orders.properties.tracking.user.read')){
      filters.push({
        name: 'trackingUser',
        label: 'Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['tracking.user in \'{{value}}\''],
        mapValues: (values: any[]) => [values.join('\',\'')],
        searchEnabled: true,
        options: this.users.map((user: UserModel) => ({ label: user.name, value: user.name }))
      });
    }
    if (this.authService.isAllowed('leads.properties.showcode.read')) {
      filters.push( {
        name: 'showcode',
        label: 'Showcode',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['showcode in {{value}}'],
        input: {
          placeholder: 'Showcode'
        },
        options: this.tradeshows.map((tradeshow: TradeshowModel) => ({
          label: `${tradeshow.desc}`,
          value: tradeshow._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('orders.properties.type.read')){
      filters.push({
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_RADIO,
        queries: ['type eq {{value}}'],
        options: [{ label: 'Order', value: 'order' }, { label: 'Quote', value: 'quote' }, { label: 'Replacement', value: 'replacement' }]
      });
    }
    if (this.authService.isAllowed('orders.properties.hold_code.read')) {
      filters.push( {
        name: 'hold_code',
        label: 'Hold Reason',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['hold_code in {{value}}'],
        input: {
          placeholder: 'Hold reason'
        },
        options: this.holdCodes.map((holdCod: LabelValue) => ({
          label: `${holdCod.label}`,
          value: holdCod.value
        })).sort((a, b) => a.label.localeCompare(b.label))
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
