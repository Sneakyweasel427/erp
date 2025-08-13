import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, from, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { VendorGroupModel, VendorModel } from '../../models';
import { LayoutService } from '../../../../layout/layout.service';
import { VendorsService } from '../../services';
import { CountriesService } from '../../../../shared/services';
import { AuthService } from '../../../../core/services';
import { UsersService } from '../../../settings/services';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { Country, CountryState } from '../../../../shared/interfaces';
import { PaymentTermModel } from '../../../customers/models';
import { PaymentTermsService } from '../../../customers/services';
import { VendorGroupsService } from '../../services/vendor-groups.service';
import { SettingsDashboardModel } from '../../../settings/models';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  pageReady: boolean;
  vendorsCollections: CollectionHandler<VendorModel>[] = [];
  stats: {[key: string]: any};
  tableColumns: string[] = ['status', 'vendor', 'group', 'address'];
  dashboards: SettingsDashboardModel[];
  filters: CollectionFilterDetails[] = [];
  selectedCountryCode: string;

  // Dependencies
  countries: Country[] = [];
  paymentTerms: PaymentTermModel[] = [];
  vendorGroups: VendorGroupModel[] = [];

  constructor(private layoutService: LayoutService, private router: Router, private vendorsService: VendorsService,
              private snackBar: MatSnackBar, private countriesService: CountriesService, private authService: AuthService,
              private usersService: UsersService, private paymentTermsService: PaymentTermsService, private vendorGroupsService: VendorGroupsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Vendors',
      createButton: { label: 'New Vendor', callback: () => this.router.navigate(['vendors', 'vendors', 'create']) }
    });

    if (!this.authService.isAllowed('vendors.properties.idgrp.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'group');
    }

    forkJoin([
      this.fetchDependencies(),
      this.vendorsService.getStatuses().pipe(tap(stats => this.stats = stats)),
    ]).toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const vendorsCollection = this.vendorsService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(vendorsCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (vendorsCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.vendorsCollections.splice(index, 0, vendorsCollection);
            }
            if (this.vendorsCollections.length === this.dashboards.length) {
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
      this.vendorsService.getVendorSettings().pipe(tap((vendorSettings: any) => {
        this.dashboards = vendorSettings.dashboards;
      }))
    ];
    listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    listOfDependencies.push(this.vendorGroupsService.getVendorGroups().pipe(tap((vendorGroups: VendorGroupModel[]) => this.vendorGroups = vendorGroups)));

    return forkJoin(listOfDependencies);
  }

  goToVendorDetails(event, vendor: VendorModel) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/vendors/list/' + vendor._id, '_blank');
      } else {
        this.router.navigate(['/', 'vendors', 'vendors', vendor._id]);
      }
    }
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];
    filters.push({
      name: 'terms',
      label: 'Terms',
      type: FILTER_TYPE_MULTI_SELECT,
      searchEnabled: true,
      mapValues: (values: any[]) => [values.join(',')],
      queries: ['terms in {{value}}'],
      options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({label: `${paymentTerm.description}`, value: paymentTerm._id})).sort((a, b) => a.label.localeCompare(b.label))
    });
    filters.push({
      name: 'group',
      label: 'Group',
      type: FILTER_TYPE_MULTI_SELECT,
      queries: ['idgrp in {{value}}'],
      searchEnabled: true,
      mapValues: (values: any[]) => [values.join(',')],
      options: this.vendorGroups.map((vendorGroup: VendorGroupModel) => ({label: `${vendorGroup.description}`, value: vendorGroup._id})).sort((a, b) => a.label.localeCompare(b.label))
    });

    filters.push({
      name: 'outstandingBalance',
      label: 'Outstanding Balance',
      type: FILTER_TYPE_RANGE,
      mapValues: (values: any[]) => [values.join(',')],
      queries: ['stats.amtbaldue ge {{value}}', 'stats.amtbaldue le {{value}}'],
      range: {
        type: 'number'
      }
    });

    filters.push({
      name: 'datelastmn',
      label: 'Last maintained',
      type: FILTER_TYPE_RANGE,
      mapValues: (values: any[]) => values.map(date => date / 1000),
      queries: ['datelastmn ge {{value}}', 'datelastmn le {{value}}'],
      range: {
        type: 'date'
      }
    });

    filters.push({
      name: 'dateStart',
      label: 'Created on',
      type: FILTER_TYPE_RANGE,
      mapValues: (values: any[]) => values.map(date => date / 1000),
      queries: ['datestart ge {{value}}', 'datestart le {{value}}'],
      range: {
        type: 'date'
      }
    });
    filters.push( {
      name: 'city',
      label: 'City',
      type: FILTER_TYPE_INPUT,
      queries: ['address.city eq {{value}}'],
      input: {
        placeholder: 'Contains'
      }
    });

    filters.push({
      name: 'zip',
      label: 'Zip',
      type: FILTER_TYPE_INPUT,
      queries: ['address.zip eq \'{{value}}\''],
      input: {
        placeholder: 'Zip'
      }
    });
    filters.push({
      name: 'country',
      label: 'Country',
      type: FILTER_TYPE_RADIO,
      queries: ['address.country eq {{value}}'],
      searchEnabled: true,
      input: {
        placeholder: 'Country'
      },
      mapValues: (values: any[]) => [values.join(',')],
      onApply: ((values: string[]) => this.countryFilterApplied(values[0])),
      onRemove: () => this.countryFilterRemoved(),
      options: this.countries.map((country: Country) => ({label: country.countryName, value: country.iso3}))
    });

    filters.push( this.getStatesFilter());

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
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
      label: 'State',
      queries: ['address.state eq {{value}}']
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
