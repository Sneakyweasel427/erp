// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, from, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CustomerGroupModel, PaymentTermModel, SaleRepModel } from 'src/app/modules/customers/models';
import { CustomerGroupsService, PaymentTermsService, SalesRepsService } from 'src/app/modules/customers/services';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { Country, CountryState } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { OrderModel } from '../../models';
import { OrdersService } from '../../services';
import { OrderItemsPreviewComponent } from './items-preview/items-preview.component';
import { OrderStatusPreviewComponent } from '../order-status-preview/order-status-preview.component';
import { ItemPriceModel } from 'src/app/modules/inventory/models';
import { PriceListsService } from 'src/app/modules/inventory/services';
import { UserModel } from 'src/app/modules/settings/models';
import { UsersService } from 'src/app/modules/settings/services';
import { AuthService } from 'src/app/core/services/auth.service';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { LabelValue } from '../../models/order.model';
import { TradeshowModel } from 'src/app/modules/leads/models/tradeshow.model';
import { TradeshowsService } from 'src/app/modules/leads/services/tradeshows.service';

@Component({
  selector: 'app-orders-collection',
  templateUrl: './orders-collection.component.html',
  styleUrls: ['./orders-collection.component.scss']
})
export class OrdersCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;
  @Input() showCreate: boolean;
  @Input() createParams: { custno?: string };

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<OrderModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  itemPriceList: ItemPriceModel[] = [];
  paymentTerms: PaymentTermModel[] = [];
  saleReps: SaleRepModel[];
  countries: Country[];
  users: UserModel[];
  tags: string[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  downloading: boolean;
  printTemplates: any[];
  originSourceOptions: LabelValue[];
  tradeshows: TradeshowModel[] = [];
  holdCodes: LabelValue[];

  tableColumns: string[] = ['status', '_id', 'custno', 'ordtime', 'ponumber', 'idgrp', 'originsource', 'ordertotal', 'taxamt', 'audttime', '_actions'];

  private dialogRef: MatDialogRef<any>;

  constructor(private ordersService: OrdersService, private router: Router, private paymentTermsService: PaymentTermsService, private salesRepsService: SalesRepsService,
              private countriesService: CountriesService, private dialog: MatDialog, private customerGroupsService: CustomerGroupsService, private priceListsService: PriceListsService,
              private userService: UsersService, private authService: AuthService, private route: ActivatedRoute, private printService: PrintService,
              private tradeshowsService: TradeshowsService) { }

  ngOnInit():void {
    this.collection = this.ordersService.getCollectionHandler();

    if (!this.authService.isAllowed('orders.properties.taxamt.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'taxamt');
    }
    if (!this.authService.isAllowed('orders.properties.tracking.originsource.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'originsource');
    }
    if (!this.authService.isAllowed('orders.properties.ponumber.read') && !this.authService.isAllowed('orders.properties.project.projectname.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'ponumber');
    }
    if (!this.authService.isAllowed('orders.properties.idgrp.read') && !this.authService.isAllowed('orders.properties.salereps.reps.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'idgrp');
    }

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    let listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.ordersService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) =>  {
        this.printTemplates = orderSettings.printTemplates;
        this.originSourceOptions = orderSettings.originSourceOptions;
        this.holdCodes = orderSettings.holdCodes;
      }))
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


  onExport(){
    this.downloading = true;

    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);

    const url = this.router.createUrlTree(['exports/orders'], { queryParams:  { f: currentFilter, s: this.collection.getSearch() } });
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
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
          window.open('/sales/orders/' + id, '_blank');
      } else {
        this.router.navigate(['sales', 'orders', id], {});
      }
    }
  }

  addExtraFilter() {
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.collection.setFilter(currentFilter);
  }

  showShippingStatus(order: OrderModel) {
    this.dialogRef = this.dialog.open(OrderStatusPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '700px',
      panelClass: 'full-width-content',
      data: { orderId: order._id }
    });
  }

  showItemsPreview(order: OrderModel) {
    this.dialogRef = this.dialog.open(OrderItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      panelClass: 'full-width-content',
      data: { order }
    });
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.ordersService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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
    const filters = [];

    if (this.authService.isAllowed('orders.properties.type.read')){
      filters.push({
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_RADIO,
        queries: ['type eq {{value}}'],
        options: [{ label: 'Order', value: 'order' }, { label: 'Quote', value: 'quote' }, { label: 'Replacement', value: 'replacement' }]
      });
    }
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
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({label: `${customerGroup.description}`, value: customerGroup._id})).sort((a, b) => a.label.localeCompare(b.label))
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
          type: 'number',
          min: 0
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
          type: 'number',
          min: 0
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
          label: `${paymentTerm.description}`,
          value: paymentTerm._id
        })).sort((a, b) => a.label.localeCompare(b.label))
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
          label: `${saleRep.firstname} ${saleRep.lastname}`,
          value: saleRep._id
        })).sort((a, b) => a.label.localeCompare(b.label))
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
        options: this.itemPriceList.map((itemPrice: ItemPriceModel) => ({label: `${itemPrice.description}`, value: itemPrice._id})).sort((a, b) => a.label.localeCompare(b.label))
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
        options: this.tags.map((tag: string) => ({ label: tag, value: tag })).sort((a, b) => a.label.localeCompare(b.label))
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
    if (this.authService.isAllowed('orders.properties.tracking.originsource.read')){
      filters.push({
        name: 'orderSource',
        label: 'Order Source',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['tracking.originsource in \'{{value}}\''],
        mapValues: (values: any[]) => [values.join('\',\'')],
        options: this.originSourceOptions.map((originSource: any) => ({ label: originSource.label, value:originSource.value })).sort((a, b) => a.label.localeCompare(b.label))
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
        options: this.users.map((user: UserModel) => ({ label: user.name, value: user.name })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('orders.properties.tracking.showcode.read')) {
      filters.push( {
        name: 'showcode',
        label: 'Showcode',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['tracking.showcode in {{value}}'],
        input: {
          placeholder: 'Showcode'
        },
        options: this.tradeshows.map((tradeshow: TradeshowModel) => ({
          label: `${tradeshow.desc}`,
          value: tradeshow._id
        })).sort((a, b) => a.label.localeCompare(b.label))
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

  private appendExtraFilter(filter: string | null) {
    if (!this.extraFilter) { return filter; }

    if (filter) {
      return filter += ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }

  _hasPrint(order: OrderModel){
    return order.function !== 'CANCELED' && (order.type !== 'quote'  || (order.type === 'quote' && new Date().valueOf() / 1000 <= order.canceltime));
  }

}
