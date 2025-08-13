import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { forkJoin, of } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { VendorsService } from '../../services';
import { VendorGroupModel, VendorModel } from '../../models';
import { LayoutService } from '../../../../layout/layout.service';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { Country, CountryState } from '../../../../shared/interfaces';
import { CountriesService } from '../../../../shared/services';
import { PaymentTermsService } from '../../../customers/services';
import { PaymentTermModel } from '../../../customers/models';
import { AuthService } from '../../../../core/services';
import { VendorGroupsService } from '../../services/vendor-groups.service';
import { PrintService } from '../../../print/services/print.service';

@Component({
  selector: 'app-vendors-list',
  templateUrl: './vendors.component.html',
  styleUrls: ['./vendors.component.scss']
})
export class VendorsComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) listComponent: CollectionComponent<VendorModel>;

  collection: CollectionHandler<VendorModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  pageReady: boolean;
  downloading: boolean;

  // Dependencies
  paymentTerms: PaymentTermModel[] = [];
  vendorGroups: VendorGroupModel[] = [];
  countries: Country[] = [];

  constructor(private vendorsService: VendorsService, private router: Router, private paymentTermsService: PaymentTermsService,
              private layoutService: LayoutService, private countriesService: CountriesService, private route: ActivatedRoute,
              private vendorGroupsService: VendorGroupsService, private snackBar: MatSnackBar, private authService: AuthService,
              private printService: PrintService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Vendors',
      createButton: this.authService.isAllowed('vendors.methods.create') ? { label: 'New Vendor', callback: () => this.router.navigate(['/', 'vendors', 'vendors', 'create']) } : null,
      searchInput: {placeholder: 'Search for vendors...'}
    });

    this.searchComponent = this.layoutService.searchComponent;
    this.collection = this.vendorsService.getCollectionHandler();

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  ngOnDestroy() {
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.vendorsService.getStats().pipe(tap(response => this.tabs = response))
    ];
    if (this.authService.isAllowed('vendors.properties.payment.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('vendors.properties.idgrp.read')) {
      listOfDependencies.push(this.vendorGroupsService.getVendorGroups().pipe(tap((vendorGroups: VendorGroupModel[]) => this.vendorGroups = vendorGroups)));
    }
    return forkJoin(listOfDependencies);
  }

  goToVendors(event, id: string) {
    if (window.getSelection().toString() === '') {
      if (event.ctrlKey || event.metaKey) {
        window.open('/vendors/vendors/' + id, '_blank');
      } else {
        this.router.navigate([`vendors/vendors/${id}`], {});
      }
    }
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
  }

  downloadVendors() {

    this.snackBar.open(`Feature coming soon.`, null, { duration: 3000, panelClass: ['bg-white', 'text-black'] });
  }

  onExport(){
    this.downloading = true;
    const currentFilter = this.collection.getFilter();
    const url = this.router.createUrlTree(['exports/vendors'], { queryParams:  { f: currentFilter, s: this.collection.getSearch() } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Vendors');
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.vendorsService.getStats(filter, search).toPromise().then((stats) => {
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
    const filters: any = [];
    if (this.authService.isAllowed('vendors.properties.payment.terms.read')) {
      filters.push({
        name: 'terms',
        label: 'Terms',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['payment.terms in {{value}}'],
        options: this.paymentTerms.map((paymentTerm: PaymentTermModel) => ({label: `${paymentTerm.description}`, value: paymentTerm._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('vendors.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['idgrp in {{value}}'],
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        options: this.vendorGroups.map((vendorGroup: VendorGroupModel) => ({label: `${vendorGroup.description}`, value: vendorGroup._id})).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('vendors.properties.stats.read')) {
      filters.push({
        name: 'outstandingBalance',
        label: 'Outstanding Balance',
        type: FILTER_TYPE_RANGE,
        queries: ['stats.amtbaldue ge {{value}}', 'stats.amtbaldue le {{value}}'],
        range: {
          type: 'number'
        }
      });
    }

    if (this.authService.isAllowed('vendors.properties.datelastmn.read')) {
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
    }

    if (this.authService.isAllowed('vendors.properties.datestart.read')) {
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
    }
    if (this.authService.isAllowed('vendors.properties.address.city.read')) {
      filters.push({
        name: 'city',
        label: 'City',
        type: FILTER_TYPE_INPUT,
        queries: ['address.city eq {{value}}'],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('vendors.properties.address.zip.read')) {
      filters.push({
        name: 'zip',
        label: 'Zip',
        type: FILTER_TYPE_INPUT,
        queries: ['address.zip eq \'{{value}}\''],
        input: {
          placeholder: 'Zip'
        }
      });
    }
    if (this.authService.isAllowed('vendors.properties.address.country.read')) {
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
    }

    filters.push( this.getStatesFilter());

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
