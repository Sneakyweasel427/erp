import {Component, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, from, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import {CollectionComponent, CollectionSearchControl} from '../../../../shared/components/collection/collection.component';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CustomerGroupModel, SaleRepModel } from '../../../customers/models';
import { TradeshowModel } from '../../../leads/models/tradeshow.model';
import { Country, CountryState } from '../../../../shared/interfaces';
import { LeadListModel } from '../../../leads/models/lead-list.model';
import { ItemPriceModel } from '../../../inventory/models';
import { UserModel } from '../../../settings/models';
import { LabelValue, OrderModel } from '../../models/order.model';
import { OrderDraftsService } from '../../services/order-drafts.service';
import { LayoutService } from '../../../../layout/layout.service';
import { CustomerGroupsService, PaymentTermsService, SalesRepsService } from '../../../customers/services';
import { CountriesService} from '../../../../shared/services';
import { PriceListsService } from '../../../inventory/services';
import { UsersService } from '../../../settings/services';
import { AuthService } from '../../../../core/services';
import { OrdersService } from '../../services';
import { OrderItemsPreviewComponent } from '../orders-collection/items-preview/items-preview.component';
import { OrderDraftsAssignUserComponent } from './order-drafts-assign-user/order-drafts-assign-user.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import { TradeshowsService } from 'src/app/modules/leads/services/tradeshows.service';

@Component({
  selector: 'app-order-drafts-collection',
  templateUrl: './order-drafts-collection.component.html',
  styleUrls: ['./order-drafts-collection.component.scss']
})
export class OrderDraftsCollectionComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) collectionComponent: CollectionComponent<OrderModel>;

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  // tslint:disable: no-output-rename
  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  // Collection details
  collection: CollectionHandler<OrderModel>;
  filters: CollectionFilterDetails[] = [];
  tabs = [
    {
      name: 'active',
      query: 'status eq ACTIVE',
      matIcon: 'pending',
      label: 'Active',
      color: 'warn',
      status: 'ACTIVE',
      count: 100,
      disabled: false
    }
  ];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  pageReady: boolean;
  downloading: boolean;
  tabCountersChanged: boolean;
  tableColumns: string[] = ['status', '_id', 'custno', 'ordtime', 'idgrp', 'owner', 'ordertotal', 'audttime', '_actions'];

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[] = [];
  tradeshows: TradeshowModel[] = [];
  countries: Country[] = [];
  leadLists: LeadListModel[] = [];
  itemPriceList: ItemPriceModel[] = [];
  tags: string[];
  users: UserModel[];
  originSourceOptions: LabelValue[];

  private dialogRef: MatDialogRef<any>;

  constructor(private orderDraftsService: OrderDraftsService, private layoutService: LayoutService, private router: Router,
              private salesRepsService: SalesRepsService, private countriesService: CountriesService,
              private dialog: MatDialog, private customerGroupsService: CustomerGroupsService, private priceListsService: PriceListsService,
              private userService: UsersService, private authService: AuthService, private route: ActivatedRoute,
              private ordersService: OrdersService, private snackBar: MatSnackBar,
              private tradeshowsService: TradeshowsService) { }

  ngOnInit() {
    this.collection = this.orderDraftsService.getCollectionHandler().setPage(1).setLimit(10);
    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  fetchDependencies() {
    let listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings: any) =>  {
        this.originSourceOptions = orderSettings.originSourceOptions;
      }))
    ];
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

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Leads');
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

  ngOnDestroy(){
    if (this.dialogRef) {
      this.dialogRef.close();
    }
    if (this.searchControl) {
      this.searchControl.setSearch(null);
    }
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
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
      this.orderDraftsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
        // this.tabs = stats;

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

  addExtraFilter() {
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.collection.setFilter(currentFilter);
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
        options: this.originSourceOptions.map((originSource: any) => ({ label: originSource.label, value: originSource.value })).sort((a, b) => a.label.localeCompare(b.label))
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

  onAssignToNewUser(draft) {
    const dialogRef = this.dialog.open(OrderDraftsAssignUserComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {draft}
    });

    dialogRef.afterClosed().toPromise().then((newDraft?: OrderModel | undefined) => {
      if (newDraft) {
        this.collectionComponent.setLoadingState(true);
        this.orderDraftsService.update(newDraft).toPromise().then(() => {
          this.collectionComponent.request();
          this.snackBar.open(`The assigned user draft for ${ newDraft._id } was updated successfully.`, null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
        }).catch((res: any) => this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] }));
      }
    });
  }

}
