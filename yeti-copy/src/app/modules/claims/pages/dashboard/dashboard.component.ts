import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CountriesService } from '../../../../shared/services';
import { ClaimModel } from '../../models/claim.model';
import { LayoutService } from '../../../../layout/layout.service';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { AuthService } from '../../../../core/services';
import { ClaimsService } from '../../services/claim.service';
import { SaleRepModel, ShipmentMethodModel } from '../../../customers/models';
import { SalesRepsService, ShipmentMethodsService } from '../../../customers/services';
import { SettingsDashboardModel, UserModel } from '../../../settings/models';
import { UsersService } from '../../../settings/services';
import { LocationsService } from '../../../inventory/services';
import { ItemLocationModel } from '../../../inventory/models';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';


@Component({
  selector: 'app-orders-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  pageReady: boolean;
  claimsCollections: CollectionHandler<ClaimModel>[] = [];
  statuses: {[key: string]: any};
  tableColumns = ['status', 'claim', 'customer', 'invoice', 'value'];
  dashboards: SettingsDashboardModel[];

  filters;

  // Dependencies
  saleReps: SaleRepModel[];
  users: UserModel[];
  locations: ItemLocationModel[];
  shipMethods: ShipmentMethodModel[];

  constructor(private countriesService: CountriesService, private router: Router, private layoutService: LayoutService,
              private authService: AuthService, private claimsService: ClaimsService, private snackBar: MatSnackBar,
              private salesRepsService: SalesRepsService, private usersService: UsersService, private locationsService: LocationsService,
              private shipMethodsService: ShipmentMethodsService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Claims',
      createButton: {label: 'New Claim', callback: () => this.router.navigate(['/', 'claims', 'create'])},
      searchInput: {
        placeholder: 'Search for claims',
        onSubmit: ((value: string) => { if (!!value) { this.router.navigate(['/', 'claims', 'list'], { queryParams: { search: value } }); } }).bind(this)
      }
    });

    // TODO see if view needs to be restricted based on permissions for any displayed data

    forkJoin([
      this.fetchDependencies(),
      this.claimsService.getStatuses().pipe(tap(statuses => this.statuses = statuses)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const claimsCollection = this.claimsService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(claimsCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (claimsCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.claimsCollections.push(claimsCollection);
            }
            if (this.claimsCollections.length === this.dashboards.length) {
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
      this.claimsService.getClaimSettings().pipe(tap((claimSettings: any) => {
          this.dashboards = claimSettings.dashboards;
        }
      ))
    ];

    if (this.authService.isAllowed('claims.properties.salesreps.read')) {
      listOfDependencies.push(this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)));
    }

    if (this.authService.isAllowed('claims.properties.audit.created.by.read')) {
      listOfDependencies.push(from(this.usersService.getCollectionHandler().changeLimit(9999)).pipe(tap((users: UserModel[]) => this.users = users)));
    }

    if (this.authService.isAllowed('claims.properties.shipfrom.read')) {
      listOfDependencies.push(from(this.locationsService.getCollectionHandler().changeLimit(9999)).pipe(tap((locations: ItemLocationModel[]) => this.locations = locations)));
    }

    if (this.authService.isAllowed('claims.properties.shipvia.read')) {
      listOfDependencies.push(from(this.shipMethodsService.getCollectionHandler().changeLimit(9999)).pipe(tap((methods: ShipmentMethodModel[]) => this.shipMethods = methods)));
    }

    return forkJoin(listOfDependencies);
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    if (this.authService.isAllowed('claims.properties.custno.read')) {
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
    if (this.authService.isAllowed('claims.properties.idgrp.read')){
      filters.push( {
        name: 'group',
        label: 'Customer Group',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['idgrp in {{value}}'],
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
      });
    }
    if (this.authService.isAllowed('claims.properties.dates.document.timestamp')){
      filters.push({
        name: 'claimDate',
        label: 'Claim Date',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['dates.document.timestamp ge {{value}}', 'dates.document.timestamp le {{value}}'],
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('claims.properties.salesreps.read')){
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
    if (this.authService.isAllowed('claims.properties.shipfrom.read')){
      filters.push({
        name: 'shipFrom',
        label: 'Shipped From',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['shipfrom in {{value}}'],
        options: this.locations.map((location: ItemLocationModel) => ({
          label: `${location._id} - ${location.description}`,
          value: location._id
        }))
      });
    }
    if (this.authService.isAllowed('claims.properties.shipvia.read')){
      filters.push({
        name: 'shipVia',
        label: 'Shipped Via',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['shipvia in {{value}}'],
        options: this.shipMethods.map((method: ShipmentMethodModel) => ({
          label: `${method._id} - ${method.description}`,
          value: method._id
        }))
      });
    }
    if (this.authService.isAllowed('claims.properties.audit.created.by.read')){
      filters.push({
        name: 'enteredBy',
        label: 'Entered By',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['tracking.user in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.users.map((user: UserModel) => ({ label: user.name, value: user.name }))
      });
    }
    return filters;
  }


  goToClaimDetails(event, claim: ClaimModel) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/claims/' + claim._id, '_blank');
      } else {
        this.router.navigate(['/', 'claims', claim._id]);
      }
    }
  }
}
