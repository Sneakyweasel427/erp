// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { ChangeDetectorRef, Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, from, of, tap } from 'rxjs';

import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails, CollectionTabsComponent } from '../../../../shared/components/collection/tabs/tabs.component';
import { OrderModel } from '../../../sales/models';
import { ShipmentModel } from '../../models/shipment.model';
import { AuthService } from '../../../../core/services';
import { UsersService } from '../../../settings/services';
import { LocationsService, PriceListsService } from '../../../inventory/services';
import { CustomerGroupsService, PaymentTermsService, ShipmentMethodsService } from '../../../customers/services';
import { WarehouseShippingItemsPreviewComponent } from './items-preview/warehouse-shipping-items-preview.component';
import { CustomerGroupModel, PaymentTermModel, ShipmentMethodModel } from '../../../customers/models';
import { ItemPriceModel } from '../../../inventory/models';
import { Country, CountryState } from '../../../../shared/interfaces';
import { UserModel } from '../../../settings/models';
import { CountriesService } from '../../../../shared/services';
import { ShippingService } from '../../services/shipping.service';
import { OrdersService } from '../../../sales/services';

@Component({
  selector: 'app-warehouse-shipping-collection',
  templateUrl: './warehouse-shipping-collection.component.html',
  styleUrls: ['./warehouse-shipping-collection.component.scss']
})
export class WarehouseShippingCollectionComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) listComponent: CollectionComponent<OrderModel | ShipmentModel>;
  @ViewChild(CollectionTabsComponent) tabsControl: CollectionTabsComponent;

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  shippingCollection: CollectionHandler<OrderModel | ShipmentModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  countries: Country[];
  paymentTerms: PaymentTermModel[];
  itemPriceList: ItemPriceModel[];
  customerGroups: CustomerGroupModel[];
  users: UserModel[];
  shipMethods: ShipmentMethodModel[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;

  orderTableColumns: string[] = ['status', 'id', 'customer', 'orderdate', 'value', 'terms', 'reference', 'shipping', 'expshiptime', 'statdate', '_actions'];
  shipmentTableColumns: string[] = ['status', 'id', 'customer', 'orderdate', 'value', 'terms', 'reference', 'bol', 'shipping', 'expshiptime', 'statdate', '_actions'];
  tableColumns: string[];

  orderPrintTemplates: any[];
  shipmentPrintTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private route: ActivatedRoute, public authService: AuthService, private usersService: UsersService,
              private dialog: MatDialog, private locationsService: LocationsService, private shipMethodsService: ShipmentMethodsService,
              private countriesService: CountriesService, private paymentTermsService: PaymentTermsService, private priceListsService: PriceListsService,
              private customerGroupsService: CustomerGroupsService, private changeDetectorRef: ChangeDetectorRef, private shipmentMethodsService: ShipmentMethodsService,
              private shippingService: ShippingService, private ordersService: OrdersService) { }

  ngOnInit(): void {
    this.shippingCollection = this.shippingService.getCollectionHandler();
    if (this.route.snapshot.queryParams.f__tab === 'shipped' ||
        this.route.snapshot.queryParams.f__tab === 'packed' ||
        this.route.snapshot.queryParams.f__tab === 'tobeinv') {
      this.tableColumns = this.shipmentTableColumns;
    } else {
      this.tableColumns = this.orderTableColumns;
    }
    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.shippingService.getStatuses().pipe(tap(stats => this.tabs = stats)),
      this.ordersService.getOrderSettings().toPromise().then((orderSettings: any) => {
        this.orderPrintTemplates = orderSettings.printTemplates;
      }),
      this.shippingService.getShippingSettings().toPromise().then((shippingSettings: any) => {
        this.shipmentPrintTemplates = shippingSettings.printTemplates;
      }),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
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

  ngOnDestroy() {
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

  goToDetails(event, item: OrderModel | ShipmentModel) {
    if (this.tableColumns === this.orderTableColumns) {
      if (window.getSelection().toString() === '' ) {
        if (event.ctrlKey || event.metaKey) {
          window.open('/warehouse/shipping/orders/' + item._id, '_blank');
        } else {
          this.router.navigate(['warehouse', 'shipping', 'orders', item._id], {});
        }
      }
    } else {
      if (window.getSelection().toString() === '' ) {
        if (event.ctrlKey || event.metaKey) {
          window.open('/warehouse/shipping/shipments/' + item._id, '_blank');
        } else {
          this.router.navigate(['warehouse', 'shipping', 'shipments', item._id], {});
        }
      }
    }
  }

  addExtraFilter() {
    let currentFilter = this.shippingCollection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.shippingCollection.setFilter(currentFilter);
  }

  private appendExtraFilter(filter: string | null) {
    if (!this.extraFilter) { return filter; }

    if (filter) {
      return filter += ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }

  setTableColumns() {
    if (this.route.snapshot.queryParams.f__tab === 'shipped' ||
    this.route.snapshot.queryParams.f__tab === 'packed' ||
    this.route.snapshot.queryParams.f__tab === 'tobeinv') {
      this.tableColumns = this.shipmentTableColumns;
    } else {
      this.tableColumns = this.orderTableColumns;
    }
  }

  onTabChange(e) {
    switch (true) {
      case (e.status === 'PACKED' || e.status === 'SHIPPED' || e.status === 'TOBEINV'):
        this.tableColumns = this.shipmentTableColumns;
        break;
      default:
        this.tableColumns = this.orderTableColumns;
    }
    this.changeDetectorRef.detectChanges();
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.shippingService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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
      this.changeDetectorRef.detectChanges();
    }
  }

  showItemsPreview(shipment: OrderModel | ShipmentModel) {
    let type;
    if (this.tableColumns === this.orderTableColumns) {
      type = 'order';
    } else {
      type = 'shipment';
    }
    this.dialogRef = this.dialog.open(WarehouseShippingItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { shipment, type }
    });
  }

  goToPrintPreview(item: OrderModel | ShipmentModel) {
    let url;
    if (this.tableColumns === this.orderTableColumns) {
      url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'orders', identifier: item._id } });
    } else {
      url = this.router.createUrlTree(['/', 'print', 'preview'], { queryParams: { resource: 'shipping', identifier: item._id } });
    }
    window.open(url.toString(), '_blank');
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
        queries: ['shipping.shipvia in {{value}}'],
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
}
