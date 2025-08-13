// tslint:disable: no-input-rename
// tslint:disable: no-output-rename

import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, from, tap } from 'rxjs';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ShipmentMethodModel} from '../../../customers/models';
import { UserModel } from '../../../settings/models';
import { ReturnModel } from '../../models/return.model';

import { AuthService } from '../../../../core/services';
import { UsersService } from '../../../settings/services';
import { ReturnsService } from '../../services/returns.service';

import {CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE} from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { ReturnItemsPreviewComponent } from './items-preview/return-items-preview.component';
import {LabelValue, SettingsModel} from '../../models/settings.model';
import { ShipmentMethodsService} from '../../../customers/services';
import {ItemLocationModel} from '../../../inventory/models';
import {LocationsService} from '../../../inventory/services';


@Component({
  selector: 'app-returns-collection',
  templateUrl: './returns-collection.component.html',
  styleUrls: ['./returns-collection.component.scss']
})
export class ReturnsCollectionComponent implements OnInit, OnDestroy {

  @Input() searchControl: CollectionSearchControl;
  @Input() extraFilter: string;
  @Input() hideSearch: boolean;

  @Output('request') requestEvent: EventEmitter<void> = new EventEmitter();
  @Output('response') responseEvent: EventEmitter<void> = new EventEmitter();
  @Output('errors') errorsEvent: EventEmitter<void> = new EventEmitter();

  collection: CollectionHandler<ReturnModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];

  // Dependencies
  users: UserModel[];
  types: LabelValue[];
  freightCharges: LabelValue[];
  returnLocations: ItemLocationModel[];
  shipMethods: ShipmentMethodModel[];

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  isReady: boolean;
  tableColumns: string[] = ['status', 'rmano', 'customer', 'audit', 'type', 'return_location', '_actions'];
  printTemplates: any[];

  private dialogRef: MatDialogRef<any>;

  constructor(private router: Router, private route: ActivatedRoute, public authService: AuthService, private usersService: UsersService,
              private rmasService: ReturnsService, private dialog: MatDialog, private locationsService: LocationsService,
              private shipMethodsService: ShipmentMethodsService) { }

  ngOnInit(): void {
    this.collection = this.rmasService.getCollectionHandler();
    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.isReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.rmasService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.rmasService.getRmaSettings().toPromise().then((rmatSettings: any) => {
        this.printTemplates = rmatSettings.printTemplates
      })
    ];

    if (this.authService.isAllowed('returns.properties.audit.created.by.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }
    if (this.authService.isAllowed('returns.properties.return_location.read')) {
      listOfDependencies.push(from(this.locationsService.getLocations().pipe(tap((locations: ItemLocationModel[]) => this.returnLocations = locations))));
    }
    if (this.authService.isAllowed('returns.properties.type.read')) {
      listOfDependencies.push(from(this.rmasService.getRmaSettings().pipe(tap((settings: SettingsModel) =>  this.types = settings.types))));
    }
    if (this.authService.isAllowed('returns.properties.freightcharges.read')) {
      listOfDependencies.push(from(this.rmasService.getRmaSettings().pipe(tap((settings: SettingsModel) =>  this.freightCharges = settings.freightcharges))));
    }
    if (this.authService.isAllowed('returns.properties.shipping.shipvia.read')) {
      listOfDependencies.push(from(this.shipMethodsService.getShipmentMethods().pipe(tap((shipments: ShipmentMethodModel[]) => this.shipMethods = shipments))));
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

  goToDetails(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/returns/' + id, '_blank');
      } else {
        this.router.navigate(['returns', id], {});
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

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.rmasService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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

  showItemsPreview(rma: ReturnModel) {
    this.dialogRef = this.dialog.open(ReturnItemsPreviewComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-medium', 'full-width-content'],
      data: { rma }
    });
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('returns.properties.custno.read')) {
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
    if (this.authService.isAllowed('returns.properties.audit.created.by')) {
      filters.push({
        name: 'enteredBy',
        label: 'Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['audit.created.by.id in {{value}}'],
        options: this.users.map((user: UserModel) => ({label: user.name, value: user._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('returns.properties.dates.document.timestamp.read')){
      filters.push({
        name: 'createdDate',
        label: 'Created Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['dates.document.timestamp ge {{value}}', 'dates.document.timestamp le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('returns.properties.freightcharges.read')){
      filters.push({
        name: 'freightcharges',
        label: 'Freight Charges',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['freightcharges in {{value}}'],
        options: this.freightCharges.map((charge: LabelValue) => ({
          label: `${charge.label}`,
          value: charge.value
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('returns.properties.return_location.read')){
      filters.push({
        name: 'return_location',
        label: 'Return Location',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['return_location in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.returnLocations.map((location: ItemLocationModel) => ({label: `${location.description}`, value: location._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('returns.properties.type.read')){
      filters.push({
        name: 'types',
        label: 'Type',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['type in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.types.map((type: LabelValue) => ({label: `${type.label}`, value: type.value})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('returns.properties.shipping.shipvia.read')){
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

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
