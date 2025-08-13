import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin, from, of } from 'rxjs';

import { CreditModel } from '../../models';
import { CollectionHandler } from '../../../../core/models/collection-handler.model';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { LayoutService } from '../../../../layout/layout.service';
import { AuthService } from '../../../../core/services';
import { CreditsService } from '../../services';
import { Country, CountryState } from '../../../../shared/interfaces';
import { CustomerGroupModel, PaymentTermModel, SaleRepModel, ShipmentMethodModel } from '../../../customers/models';
import { ItemPriceModel } from '../../../inventory/models';
import { CountriesService } from '../../../../shared/services';
import { CustomerGroupsService, PaymentTermsService, ShipmentMethodsService } from '../../../customers/services';
import { PriceListsService } from '../../../inventory/services';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';
import { SettingsDashboardModel } from '../../../settings/models';

@Component({
  selector: 'app-credits-dashboard',
  templateUrl: './credits-dashboard.component.html',
  styleUrls: ['./credits-dashboard.component.scss']
})
export class CreditsDashboardComponent implements OnInit {

  pageReady: boolean;
  creditsCollections: CollectionHandler<CreditModel>[] = [];
  tabs: CollectionTabDetails[] = [];
  tableColumns: string[] = ['customer', 'crddate', 'invno', 'amount'];
  dashboards: SettingsDashboardModel[];

  filters: CollectionFilterDetails[] = [];

  selectedCountryCode: string;

  // Dependencies
  customerGroups: CustomerGroupModel[] = [];
  saleReps: SaleRepModel[] = [];
  countries: Country[] = [];
  itemPriceList: ItemPriceModel[] = [];
  paymentTerms: PaymentTermModel[] = [];
  shipmentMethods: ShipmentMethodModel[];

  constructor(private layoutService: LayoutService, private authService: AuthService, private router: Router,
              private creditsService: CreditsService, private snackBar: MatSnackBar, private countriesService: CountriesService,
              private customerGroupsService: CustomerGroupsService, private priceListsService: PriceListsService,
              private paymentTermsService: PaymentTermsService, private shipmentMethodsService: ShipmentMethodsService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'AR Credits',
      createButton: this.authService.isAllowed('credits.methods.create') ? { label: 'New Credit', callback: () => this.router.navigate(['receivables', 'credits', 'create']) } : null
    });

    if (!this.authService.isAllowed('credits.properties.idgrp.read') && !this.authService.isAllowed('credits.properties.salesreps.reps.read')) {
      this.tableColumns = this.tableColumns.filter((item) => item !== 'group');
    }

    forkJoin([
      this.fetchDependencies(),
      this.creditsService.getStatuses().pipe(tap(statuses => this.tabs = statuses)),
    ]).toPromise().catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.filters = this.getFilters();
      if (this.dashboards.length) {
        this.dashboards.forEach((dashboard: SettingsDashboardModel, index: number) => {
          const creditsCollection = this.creditsService.getCollectionHandler().setFilter(dashboard.filter).setLimit(dashboard.limit).setSort(dashboard.sort);
          from(creditsCollection.request().catch((res: any) => {
            this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
          }).finally(() => {
            if (creditsCollection.getResults().length === 0) {
              this.dashboards.splice(index, 1);
            } else {
              this.creditsCollections.push(creditsCollection);
            }
            if (this.creditsCollections.length === this.dashboards.length) {
              this.pageReady = true;
            }
          }));
        });
      } else {
        this.pageReady = true;
      }
    });
  }

  goToCreditDetails(event, credit: CreditModel) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/receivables/credits/' + credit._id, '_blank');
      } else {
        this.router.navigate(['/', 'receivables', 'credits', credit._id]);
      }
    }
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.creditsService.getCreditsSettings().pipe(tap((creditSettings: any) => {
        this.dashboards = creditSettings.dashboards;
      }))
    ];
    if (this.authService.isAllowed('credits.properties.idgrp.read')) {
      listOfDependencies.push(this.customerGroupsService.getCustomerGroups().pipe(tap((customerGroups: CustomerGroupModel[]) => this.customerGroups = customerGroups)));
    }
    if (this.authService.isAllowed('credits.properties.pricelist.read')) {
      listOfDependencies.push(this.priceListsService.getPriceLists().pipe(tap((priceLists: ItemPriceModel[]) => this.itemPriceList = priceLists)));
    }
    if (this.authService.isAllowed('credits.properties.terms.read')) {
      listOfDependencies.push(this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)));
    }
    if (this.authService.isAllowed('credits.properties.shipvia.read')) {
      listOfDependencies.push(this.shipmentMethodsService.getShipmentMethods().pipe(tap((shipments) => this.shipmentMethods = shipments)));
    }

    return forkJoin(listOfDependencies);
  }

  private getFilters(): CollectionFilterDetails[] {
    const filters: any = [];

    if (this.authService.isAllowed('credits.properties.status.read')){
      filters.push({
        name: 'status',
        label: 'Status',
        type: FILTER_TYPE_RADIO,
        queries: ['status eq {{value}}'],
        options: [{label: 'Sent', value: 'SENT'}, {label: 'Not Sent', value: 'NOTSENT'}]
      });
    }

    if (this.authService.isAllowed('credits.properties.custno.read')) {
      filters.push({
        name: 'custno',
        label: 'Customer',
        type: FILTER_TYPE_INPUT,
        queries: ['custno eq \'{{value}}\''],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.idgrp.read')) {
      filters.push({
        name: 'group',
        label: 'Group',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['idgrp in {{value}}'],
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        options: this.customerGroups.map((customerGroup: CustomerGroupModel) => ({
          label: `${customerGroup.description}`,
          value: customerGroup._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.type.read')) {
      filters.push({
        name: 'type',
        label: 'Type',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['type in {{value}}'],
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        options: [
          {
            label: 'Return',
            value: 'RETURN'
          },
          {
            label: 'Adjustment',
            value: 'ADJUSTMENT'
          }]
      });
    }
    if (this.authService.isAllowed('credits.properties.salesreps.reps.read')) {
      filters.push({
        name: 'repCode',
        label: 'Sales Rep',
        type: FILTER_TYPE_MULTI_SELECT,
        searchEnabled: true,
        onApply: (values: any[]) => [values.join(',')],
        queries: ['salereps.reps.repcode in {{value}}'],
        options: this.saleReps.map((saleRep: SaleRepModel) => ({
          label: `${saleRep.firstname} ${saleRep.lastname}`,
          value: saleRep._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.shipvia.read')) {
      filters.push({
        name: 'shipVia',
        label: 'Shipping method',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['shipvia in {{value}}'],
        searchEnabled: true,
        mapValues: (values: any[]) => [values.join(',')],
        options: this.shipmentMethods.map((shipmentMethods: ShipmentMethodModel) => ({
          label: `${shipmentMethods.description}`,
          value: shipmentMethods._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.crddate.read')) {
      filters.push({
        name: 'creditDate',
        label: 'Credit Date',
        type: FILTER_TYPE_RANGE,
        queries: ['crddate ge {{value}}', 'crddate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.invdate.read')) {
      filters.push({
        name: 'invdate',
        label: 'Invoice Date',
        type: FILTER_TYPE_RANGE,
        queries: ['invdate ge {{value}}', 'invdate le {{value}}'],
        mapValues: (values: any[]) => values.map(date => date / 1000),
        range: {
          type: 'date'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.pricelist.read')) {
      filters.push({
        name: 'priceList',
        label: 'Price List',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['pricelist in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.itemPriceList.map((itemPrice: ItemPriceModel) => ({
          label: `${itemPrice.description}`,
          value: itemPrice._id
        })).sort((a, b) => a.label.localeCompare(b.label))
      });
    }
    if (this.authService.isAllowed('credits.properties.terms.read')) {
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
    if (this.authService.isAllowed('credits.properties.discper.read')) {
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
    if (this.authService.isAllowed('credits.properties.exemption.pass.read')) {
      filters.push({
        name: 'excemption',
        label: 'Excemption past',
        type: FILTER_TYPE_RADIO,
        queries: ['excemption.pass eq {{value}}'],
        options: [{
          label: 'Yes',
          value: true
        },
          {
            label: 'No',
            value: false
          }]
      });
    }
    // if (this.authService.isAllowed('credits.properties.salestax.chargeSalestax.read')) {
    //   filters.push({
    //     name: 'chargesalestax',
    //     label: 'Charge sales tax',
    //     type: FILTER_TYPE_RADIO,
    //     queries: ['salestax.chargesalestax eq {{value}}'],
    //     options: [{
    //       label: 'Yes',
    //       value: true
    //     },
    //       {
    //         label: 'No',
    //         value: false
    //       }]
    //   });
    // }
    if (this.authService.isAllowed('credits.properties.items.read')) {
      filters.push({
        name: 'itemno',
        label: 'Item number',
        type: FILTER_TYPE_INPUT,
        queries: ['items.itemno eq \'{{value}}\''],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.billto.city.read')) {
      filters.push({
        name: 'city',
        label: 'Bill to City',
        type: FILTER_TYPE_INPUT,
        queries: ['billing.city eq {{value}}'],
        input: {
          placeholder: 'Contains'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.billto.zip.read')) {
      filters.push({
        name: 'zip',
        label: 'Bill to Zip',
        type: FILTER_TYPE_INPUT,
        queries: ['billing.zip eq \'{{value}}\''],
        input: {
          placeholder: 'Zip'
        }
      });
    }
    if (this.authService.isAllowed('credits.properties.billto.country.read')) {
      filters.push({
        name: 'country',
        label: 'Bill to Country',
        type: FILTER_TYPE_RADIO,
        queries: ['billing.country eq {{value}}'],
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
    if (this.authService.isAllowed('credits.properties.billto.state.read')) {
      filters.push( this.getStatesFilter());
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
      queries: ['billing.state eq {{value}}']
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
