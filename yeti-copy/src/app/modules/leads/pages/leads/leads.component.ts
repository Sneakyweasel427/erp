import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, from, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CountriesService } from 'src/app/shared/services';
import { CollectionComponent, CollectionSearchControl } from '../../../../shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_INPUT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from '../../../../shared/components/collection/tabs/tabs.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { Country, CountryState } from 'src/app/shared/interfaces';

import { LayoutService } from 'src/app/layout/layout.service';
import { LeadsService } from '../../services/leads.service';
import { CustomerGroupsService, SalesRepsService } from 'src/app/modules/customers/services';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { LeadModel } from '../../models/lead.model';
import { CustomerGroupModel, SaleRepModel } from 'src/app/modules/customers/models';
import { TradeshowsService } from '../../services/tradeshows.service';
import { TradeshowModel } from '../../models/tradeshow.model';
import { AuthService } from 'src/app/core/services/auth.service';
import { LeadMatchSearchComponent } from '../../components/lead-match-search/lead-match-search.component';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { LeadListModel } from '../../models/lead-list.model';

@Component({
  selector: 'app-leads',
  templateUrl: './leads.component.html',
  styleUrls: ['./leads.component.scss']
})
export class LeadsComponent implements OnInit, OnDestroy {

  @ViewChild(CollectionComponent) listComponent: CollectionComponent<LeadModel>;

  // Collection details
  collection: CollectionHandler<LeadModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];
  stats: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;

  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  pageReady: boolean;
  downloading: boolean;
  tabCountersChanged: boolean;
  tableColumns: string[] = ['status', 'contactname', 'idgrp', 'address', 'lastseen', 'datestart', 'audttime', '_actions'];

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[] = [];
  tradeshows: TradeshowModel[] = [];
  countries: Country[] = [];
  leadLists: LeadListModel[] = [];

  constructor(private leadsService: LeadsService, private layoutService: LayoutService, private router: Router, private route: ActivatedRoute,
              private countriesService: CountriesService, private salesRepsService: SalesRepsService, private customerGroupsService: CustomerGroupsService,
              private tradeshowsService: TradeshowsService, private dialog: MatDialog, private snackBar: MatSnackBar, private authService: AuthService,
              private printService: PrintService) { }

  ngOnInit(): void {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('leads.methods.create') ? { label: 'New Lead', callback: () => this.router.navigate(['/', 'leads', 'create']) } : null,
      searchInput: { placeholder: 'Search for leads' }
    });

    this.collection = this.leadsService.getCollectionHandler();
    this.searchComponent = this.layoutService.searchComponent;

    if (!this.authService.isAllowed('leads.properties.idgrp.read') && !this.authService.isAllowed('leads.properties.salesrep.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'idgrp');
    }

    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.tabs = this.stats;
      this.pageReady = true;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.leadsService.getStats().pipe(tap(stats => this.stats = stats))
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


  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Leads');
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search || this.tabCountersChanged) {
      this.leadsService.getStats(filter, search).toPromise().then((stats) => {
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
      this.tabCountersChanged = false;
    }
  }

  goToItem(event, id: string) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/leads/' + id, '_blank');
      } else {
        this.router.navigate(['leads', id], {});
      }
    }
  }

  ngOnDestroy(){
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
  }

  getCountryName(iso3: string) {
    return this.countriesService.getCountryByIso3(iso3).countryName;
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

  onExport(){
    this.downloading = true;
    const url = this.router.createUrlTree(['exports/leads'], { queryParams:  { f: this.currentFilter, s: this.currentSearch } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
  }

  openMatchLeadForm(lead: LeadModel) {
    const dialogRef = this.dialog.open(LeadMatchSearchComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { lead }
    });
    dialogRef.afterClosed().subscribe((newLead?: LeadModel | undefined) => {
      if (newLead instanceof  LeadModel) {
          this.tabCountersChanged = true;
          this.listComponent.request();
        }
    });
  }

  unmatchLead(lead: LeadModel) {
    this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      height: 'auto',
      data: {
        header: 'Unmatch Customer?',
        content: 'Are you sure you want to remove the matched customer from this lead?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            cssClass: 'bg-primary-100'
          },
          {
            text: 'Unmatch',
            color: 'accent',
            handler: () => {
                lead.custno = '';
                lead.status = 'NOMATCH';
                this.listComponent.setLoadingState(true);
                this.tabCountersChanged = true;
                this.leadsService.update(lead).toPromise()
                  .then(() => {
                      this.listComponent.request();
                      this.snackBar.open(`Lead was unmatched successfully.`, null, { duration: 3000, panelClass: ['bg-success', 'text-white'] })
                    }
                  ).catch((res: any) => {
                    this.listComponent.setLoadingState(false);
                    this.snackBar.open(res.error.message || 'Lead could not be updated', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
                  });
            }
          }
        ]
      }
    });
  }

}
