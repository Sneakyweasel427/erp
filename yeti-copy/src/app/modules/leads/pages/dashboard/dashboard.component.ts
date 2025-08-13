import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { forkJoin, from, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { LayoutService } from '../../../../layout/layout.service';
import { TradeshowsService } from '../../services/tradeshows.service';
import { LeadsService } from '../../services/leads.service';
import { AuthService } from '../../../../core/services';
import { CustomerGroupsService, SalesRepsService } from '../../../customers/services';
import { CountriesService } from '../../../../shared/services';

import { LeadListModel } from '../../models/lead-list.model';
import { CustomerGroupModel, SaleRepModel } from '../../../customers/models';
import { TradeshowModel } from '../../models/tradeshow.model';
import { Country, CountryState } from '../../../../shared/interfaces';

import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { SettingsDashboardModel } from '../../../settings/models';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  pageReady: boolean;
  leadsCollections: CollectionHandler<LeadListModel>[] = [];
  stats: {[key: string]: any};
  tableColumns = ['created', 'name', 'leadcount'];
  dashboards: SettingsDashboardModel[];

  filters: CollectionFilterDetails[] = [];

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[] = [];
  tradeshows: TradeshowModel[] = [];
  countries: Country[] = [];
  leadLists: LeadListModel[] = [];

  selectedCountryCode: string;

  constructor(private layoutService: LayoutService, private router: Router, private leadsService: LeadsService,
              private snackBar: MatSnackBar, private authService: AuthService, private countriesService: CountriesService,
              private customerGroupsService: CustomerGroupsService, private salesRepsService: SalesRepsService,
              private tradeshowsService: TradeshowsService) {}

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Leads',
      createButton: { label: 'New Lead', callback: () => this.router.navigate(['leads', 'create']) }
    });

    if (!this.authService.isAllowed('lead-lists.properties.listdate.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'created');
    }
    if (!this.authService.isAllowed('lead-lists.properties.name.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'name');
    }
    if (!this.authService.isAllowed('lead-lists.properties.showcode.read') && !this.authService.isAllowed('orders.properties.project.projectname.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'showcode');
    }
    if (!this.authService.isAllowed('lead-lists.properties.leadcount.read') && !this.authService.isAllowed('orders.properties.salereps.reps.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'leadcount');
    }

    this.fetchDependencies().toPromise().catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.authService.isAllowed('leads.properties.listno.read') && this.authService.isAllowed('lead-lists.methods.read')) {
        if (this.dashboards.length) {
          this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
            const leadsCollection = this.leadsService.getLeadLists().setFilter(dashboard.filter).setLimit(10).setSort(dashboard.sort);
            from(leadsCollection.request().catch((res: any) => {
              this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
            }).finally(() => {
              if (leadsCollection.getResults().length === 0) {
                this.dashboards.splice(index, 1);
              } else {
                this.leadsCollections.push(leadsCollection);
              }
              if (this.leadsCollections.length === this.dashboards.length) {
                this.pageReady = true;
              }
            }));
          });
        } else {
          this.pageReady = true;
        }
      } else {
        this.pageReady = true;
      }
    });
  }

  goToLeadList(event, list: LeadListModel) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/leads/list?f_listno=' + list._id, '_blank');
      } else {
        this.router.navigate(['/', 'leads', 'list'], {queryParams: {f_listno: list._id}});
      }
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.leadsService.getStats().pipe(tap(stats => this.stats = stats)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.leadsService.getLeadSettings().pipe(tap((leadSettings: any) => {
        this.dashboards = leadSettings.dashboards;
      }))
    ];
    if (this.authService.isAllowed('leads.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('leads.properties.salesrep.read')) {
      listOfDependencies.push(this.salesRepsService.getSalesReps().pipe(tap((saleReps: SaleRepModel[]) => this.saleReps = saleReps)));
    }
    if (this.authService.isAllowed('leads.properties.showcode.read')) {
      listOfDependencies.push(this.tradeshowsService.getTradeshows().pipe(tap((tradeshows: TradeshowModel[]) => this.tradeshows = tradeshows)));
    }
    if (this.authService.isAllowed('leads.properties.listno.read') && this.authService.isAllowed('lead-lists.methods.read')) {
      const collection = this.leadsService.getLeadLists().setLimit(999);
      listOfDependencies.push(from(collection.request()).pipe(tap((leadLists: LeadListModel[]) => this.leadLists = leadLists)));
    }
    return forkJoin(listOfDependencies);
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('leads.properties.listno.read')) {
      filters.push( {
        name: 'listno',
        label: 'List',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['listno in {{value}}'],
        input: {
          placeholder: 'List'
        },
        options: this.leadLists.map((leadList: LeadListModel) => ({
          label: leadList.name,
          value: leadList._id
        })).sort((a, b) => a.label.localeCompare(b.label))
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
    if (this.authService.isAllowed('leads.properties.city.read')) {
      filters.push( {
        name: 'city',
        label: 'City',
        type: FILTER_TYPE_INPUT,
        queries: ['city eq {{value}}'],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('leads.properties.zip.read')) {
      filters.push({
        name: 'zip',
        label: 'Zip',
        type: FILTER_TYPE_INPUT,
        queries: ['zip eq {{value}}'],
        input: {
          placeholder: 'Zip'
        }
      });
    }
    if (this.authService.isAllowed('leads.properties.country.read')) {
      filters.push({
        name: 'country',
        label: 'Country',
        type: FILTER_TYPE_RADIO,
        queries: ['country eq {{value}}'],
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
    if (this.authService.isAllowed('leads.properties.state.read')) {
      filters.push(this.getStatesFilter());
    }
    if (this.authService.isAllowed('leads.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['idgrp in {{value}}'],
        searchEnabled: true,
        input: {
          placeholder: 'Group'
        },
        mapValues: (values: any[]) => [values.join(',')],
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({
          label: `${customerGroup.description}`,
          value: customerGroup._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('leads.properties.salesrep.read')) {
      filters.push( {
        name: 'repCode',
        label: 'Sales Rep',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['salesrep in {{value}}'],
        input: {
          placeholder: 'Sales Rep'
        },
        options: this.saleReps.map((saleRep: SaleRepModel) => ({
          label: `${saleRep.firstname} ${saleRep.lastname}`,
          value: saleRep._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('leads.properties.datestart.read')) {
      filters.push(  {
        name: 'datestart',
        label: 'Created on',
        type: FILTER_TYPE_RANGE,
        mapValues: (values: any[]) => values.map(date => date / 1000),
        queries: ['datestart ge {{value}}', 'datestart le {{value}}'],
        range: {
          type: 'date'
        }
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
      label: 'State',
      queries: ['state eq {{value}}']
    };

    if (selectedCountry && selectedCountry.states && selectedCountry.states.length) {
      return {
        ...filter,
        type: FILTER_TYPE_RADIO,
        input: {
          placeholder: 'state'
        },
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        options: selectedCountry.states.map((state: CountryState) => ({
          label: state.name,
          value: state.code
        })).sort((a, b) => a.label.localeCompare(b.label))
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
