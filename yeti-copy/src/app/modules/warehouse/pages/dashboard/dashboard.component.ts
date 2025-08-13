import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { UsersService } from '../../../settings/services';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ShipmentModel } from '../../models/shipment.model';
import { OrderModel } from '../../../sales/models';
import { CustomerGroupModel, PaymentTermModel, ShipmentMethodModel } from '../../../customers/models';
import { ItemPriceModel } from '../../../inventory/models';
import { SettingsDashboardModel, UserModel } from '../../../settings/models';
import { Country, CountryState } from '../../../../shared/interfaces';
import { CountriesService } from '../../../../shared/services';
import { CustomerGroupsService, PaymentTermsService, ShipmentMethodsService } from '../../../customers/services';
import { PriceListsService } from '../../../inventory/services';
import { ShippingService } from '../../services/shipping.service';

@Component({
  selector: 'app-warehouse-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class WarehouseDashboardComponent implements OnInit {

  pageReady: boolean;
  shippingCollections: CollectionHandler<ShipmentModel | OrderModel>[] = [];
  statuses: CollectionTabDetails[] = [];
  tableColumns: string[] = ['status', 'customer', 'shipdate', 'shipping', 'order'];
  dashboards: SettingsDashboardModel[];
  filters: CollectionFilterDetails[] = [];

  selectedCountryCode: string;

  // Dependencies
  countries: Country[];
  paymentTerms: PaymentTermModel[];
  itemPriceList: ItemPriceModel[];
  customerGroups: CustomerGroupModel[];
  users: UserModel[];
  shipMethods: ShipmentMethodModel[];

  constructor(private layoutService: LayoutService, private authService: AuthService, private router: Router,
              private snackBar: MatSnackBar, private usersService: UsersService, private countriesService: CountriesService,
              private paymentTermsService: PaymentTermsService, private priceListsService: PriceListsService, private customerGroupsService: CustomerGroupsService,
              private shipmentMethodsService: ShipmentMethodsService, private shippingService: ShippingService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Shipments',
    });

    forkJoin([
      this.fetchDependencies(),
      this.shippingService.getStats().pipe(tap(statuses => this.statuses = statuses)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const shippingCollection = this.shippingService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(shippingCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (shippingCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.shippingCollections.push(shippingCollection);
            }
            if (this.shippingCollections.length === this.dashboards.length) {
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
      this.shippingService.getShippingSettings().pipe(tap((shippingSettings: any) => {
        this.dashboards = shippingSettings.dashboards;
      }))
    ];

    if (this.authService.isAllowed('warehouse-orders.properties.terms.read') || this.authService.isAllowed('shipments.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('warehouse-orders.properties.pricelist.read') || this.authService.isAllowed('shipments.properties.pricelist.read')) {
      listOfDependencies.push(this.priceListsService.getPriceLists().pipe(tap((priceLists: ItemPriceModel[]) => this.itemPriceList = priceLists)));
    }
    if (this.authService.isAllowed('warehouse-orders.properties.idgrp.read') || this.authService.isAllowed('shipments.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('warehouse-orders.properties.tracking.user.read') || this.authService.isAllowed('shipments.properties.audtuser.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }
    if (this.authService.isAllowed('warehouse-orders.properties.shipvia.read') || this.authService.isAllowed('shipments.properties.shipvia.read')) {
      listOfDependencies.push(from(this.shipmentMethodsService.getCollectionHandler().changeLimit(9999)).pipe(tap((shipMethods: ShipmentMethodModel[]) => this.shipMethods = shipMethods)));
    }

    return forkJoin(listOfDependencies);
  }

  getFilters() {
    const filters: any = [];
    if (this.authService.isAllowed('warehouse-orders.properties.custno.read') || this.authService.isAllowed('shipments.properties.custno.read')){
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
    if (this.authService.isAllowed('warehouse-orders.properties.idgrp.read') || this.authService.isAllowed('shipments.properties.idgrp.read')){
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
    if (this.authService.isAllowed('warehouse-orders.properties.ordtime.read') || this.authService.isAllowed('shipments.properties.ordtime.read')){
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
    if (this.authService.isAllowed('warehouse-orders.properties.statdate.read') || this.authService.isAllowed('shipments.properties.statdate.read')){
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
    if (this.authService.isAllowed('warehouse-orders.properties.shipvia.read') || this.authService.isAllowed('shipments.properties.shipvia.read')){
      filters.push({
        name: 'shipvia',
        label: 'Ship Via',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['shipvia in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.shipMethods.map((method: ShipmentMethodModel) => ({label: method.description, value: method._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('warehouse-orders.properties.expshiptime.read') || this.authService.isAllowed('shipments.properties.expshiptime.read')){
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
    if (this.authService.isAllowed('warehouse-orders.properties.backordtotal.read')){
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
    if (this.authService.isAllowed('shipments.properties.shiptotal.read')){
      filters.push({
        name: 'shiptotal',
        label: 'Shipment Value',
        type: FILTER_TYPE_RANGE,
        queries: ['shiptotal ge {{value}}', 'shiptotal le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }
    if (this.authService.isAllowed('warehouse-orders.properties.terms.read') || this.authService.isAllowed('shipments.properties.terms.read')){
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
    if (this.authService.isAllowed('warehouse-orders.properties.pricelist.read') || this.authService.isAllowed('shipments.properties.pricelist.read')){
      filters.push({
        name: 'priceList',
        label: 'Pricelist',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['pricelist in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.itemPriceList.map((itemPrice: ItemPriceModel) => ({label: `${itemPrice._id} - ${itemPrice.description}`, value: itemPrice._id}))
      });
    }
    if (this.authService.isAllowed('warehouse-orders.properties.shipto.city.read') || this.authService.isAllowed('shipments.properties.shipto.city.read')){
      filters.push({
        name: 'city',
        label: 'Bill to City',
        type: FILTER_TYPE_INPUT,
        queries: ['shipto.city.keyword eq {{value}}'],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('warehouse-orders.properties.shipto.country.read') || this.authService.isAllowed('shipments.properties.shipto.country.read')){
      filters.push({
        name: 'country',
        label: 'Bill to Country',
        type: FILTER_TYPE_RADIO,
        queries: ['shipto.country.keyword eq {{value}}'],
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
    if (this.authService.isAllowed('warehouse-orders.properties.shipto.zip.read') || this.authService.isAllowed('shipments.properties.shipto.zip.read')){
      filters.push({
        name: 'zip',
        label: 'Bill to Zip',
        type: FILTER_TYPE_INPUT,
        queries: ['shipto.zip eq {{value}}'],
        input: {
          placeholder: 'Zip'
        }
      });
    }
    if (this.authService.isAllowed('warehouse-orders.properties.shipto.state.read') || this.authService.isAllowed('shipments.properties.shipto.state.read')){
      filters.push(this.getStatesFilter());
    }
    if (this.authService.isAllowed('warehouse-orders.properties.tracking.user.read')){
      filters.push({
        name: 'trackingUser',
        label: 'Order Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['tracking.user in \'{{value}}\''],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.users.map((user: UserModel) => ({ label: user.name, value: user.name }))
      });
    }
    if (this.authService.isAllowed('shipments.properties.audtuser.read')){
      filters.push({
        name: 'trackingUser',
        label: 'Shipment Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['audtuser in \'{{value}}\''],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.users.map((user: UserModel) => ({ label: user.name, value: user.name }))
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

  goToShipmentDetails(event, shipment: ShipmentModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/warehouse/shipping/shipments' + shipment._id, '_blank');
      } else {
        this.router.navigate(['/', 'warehouse', 'shipping', 'shipments', shipment._id]);
      }
    }
  }

}
