import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { ReturnModel } from '../../models/return.model';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import {CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE} from '../../../../shared/components/collection/filters/filters.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { ReturnsService } from '../../services/returns.service';
import { SettingsDashboardModel, UserModel } from '../../../settings/models';
import { LabelValue, SettingsModel } from '../../models/settings.model';
import { ItemLocationModel } from '../../../inventory/models';
import { ShipmentMethodModel } from '../../../customers/models';
import { UsersService } from '../../../settings/services';
import { LocationsService } from '../../../inventory/services';
import { ShipmentMethodsService } from '../../../customers/services';


@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  pageReady: boolean;
  returnsCollections: CollectionHandler<ReturnModel>[] = [];
  statuses: CollectionTabDetails[] = [];
  tableColumns: string[] = ['status', 'customer', 'date', 'type', 'returnlocation'];
  dashboards: SettingsDashboardModel[];
  filters: CollectionFilterDetails[] = [];

  selectedCountryCode: string;

  // Dependencies
  users: UserModel[];
  types: LabelValue[];
  freightCharges: LabelValue[];
  returnLocations: ItemLocationModel[];
  shipMethods: ShipmentMethodModel[];

  constructor(private layoutService: LayoutService, private authService: AuthService, private router: Router,
              private snackBar: MatSnackBar, private returnsService: ReturnsService, private usersService: UsersService,
              private locationsService: LocationsService, private rmasService: ReturnsService, private shipMethodsService: ShipmentMethodsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Returns',
      createButton: this.authService.isAllowed('returns.methods.create') ? { label: 'New Return', callback: () => this.router.navigate(['returns', 'create']) } : null
    });


    forkJoin([
      this.fetchDependencies(),
      this.returnsService.getStatuses().pipe(tap(statuses => this.statuses = statuses)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const returnsCollection = this.rmasService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(returnsCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (returnsCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.returnsCollections.push(returnsCollection);
            }
            if (this.returnsCollections.length === this.dashboards.length) {
              this.pageReady = true;
            }
          }));
        });
      } else {
        this.pageReady = true;
      }
    });
  }

  goToReturnDetails(event, rma: ReturnModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/returns' + rma._id, '_blank');
      } else {
        this.router.navigate(['/', 'returns', rma._id]);
      }
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.returnsService.getRmaSettings().pipe(tap((rmaSettings: any) => {
          this.dashboards = rmaSettings.dashboards;
        }
      ))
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

  getFilters() {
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
        queries: ['shipvia in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.shipMethods.map((method: ShipmentMethodModel) => ({label: method.description, value: method._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

}
