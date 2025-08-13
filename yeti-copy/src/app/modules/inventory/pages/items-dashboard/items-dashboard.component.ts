import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CategoriesModel, CollectionModel, ColorsModel, FinishModel, ItemLocationModel, ItemModel, ItemPriceModel, MaterialModel } from '../../models';
import { Country } from '../../../../shared/interfaces';

import { LayoutService } from '../../../../layout/layout.service';
import { CountriesService } from '../../../../shared/services';
import { CategoriesService, CollectionsService, ColorsService, FinishesService, ItemsService, LocationsService, MaterialsService, PriceListsService } from '../../services';
import { AuthService } from '../../../../core/services';
import { ReportsService } from '../../../reports/services/reports.service';

import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from '../../../../shared/components/collection/filters/filters.component';
import { CommissionClassesService } from '../../services/commission-classes.service';
import { CommissionClassModel } from '../../models/commission-class.model';
import { SettingsDashboardModel } from '../../../settings/models';

@Component({
  selector: 'app-items-dashboard',
  templateUrl: './items-dashboard.component.html',
  styleUrls: ['./items-dashboard.component.scss']
})
export class ItemsDashboardComponent implements OnInit {

  pageReady: boolean;
  stats: { [key: string]: any };
  tableColumns: string[] = ['image', 'item', 'orders', 'qty'];
  dashboards: SettingsDashboardModel[];

  reportResponse: any;
  report: any;

  filters: CollectionFilterDetails[] = [];

  selectedCountryCode: string;

  paramsSubscription: Subscription;

  // Dependencies
  categories: CategoriesModel[];
  materials: MaterialModel[];
  finishes: FinishModel[];
  collections: CollectionModel[];
  colors: ColorsModel[];
  priceLists: ItemPriceModel[];
  countries: Country[];
  itemLocations: ItemLocationModel[];
  itemTags: string[];
  itemEcomIds: string[];
  commissionClasses: CommissionClassModel[];

  constructor(private layoutService: LayoutService, private router: Router, private itemsService: ItemsService,
              private snackBar: MatSnackBar, private countriesService: CountriesService, private priceListsSevice: PriceListsService,
              private authService: AuthService, private collectionsService: CollectionsService, private colorsService: ColorsService,
              private finishesService: FinishesService, private materialsService: MaterialsService, private categoriesSevice: CategoriesService,
              private itemLocationsService: LocationsService, private reportsService: ReportsService,   private commissionClassesService: CommissionClassesService) {
  }

  ngOnInit() {
    this.layoutService.setPageDetails({
      pageTitle: 'Items',
      createButton: this.authService.isAllowed('items.methods.create') ? { label: 'New Item', callback: () => this.router.navigate(['inventory', 'items', 'create']) } : null
    });

    const currentDate = new Date().getTime();
    const reportParams = `startdate=${currentDate}&enddate=${currentDate}`;

    forkJoin([
      this.fetchDependencies(),
      this.reportsService.runReport('items-qty', reportParams ).pipe(tap(report => this.reportResponse = Object.values(report.data))),
      this.itemsService.getStats('type eq GENERIC and settings.stocking eq true').pipe(tap(stats => this.stats = stats)),
    ]).toPromise().catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.report = this.reportResponse && this.reportResponse.length ? this.reportResponse[0][0] : [];
      this.pageReady = true;
      this.filters = this.getFilters();
    });
  }

  goToItemDetails(event, item: ItemModel) {
    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
        window.open('/inventory/items/' + item._id, '_blank');
      } else {
        this.router.navigate(['/', 'inventory', 'items', item._id]);
      }
    }
  }

  fetchDependencies() {
    let listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.itemsService.getItemsSettings().pipe(tap((itemSettings: any) => {
        this.dashboards = itemSettings.dashboards;
      }))
    ];
    if (this.authService.isAllowed('commission-classes.methods.read')) {
      listOfDependencies.push(this.commissionClassesService.getCommissionClasses().pipe(tap((commissionClasses: CommissionClassModel[]) => this.commissionClasses = commissionClasses)));
     }
    if (this.authService.isAllowed('items-collections.methods.read')) {
      listOfDependencies.push(this.collectionsService.getCollections().pipe(tap((collections: CollectionModel[]) => this.collections = collections)));
    }
    if (this.authService.isAllowed('items-categories.methods.read')) {
      listOfDependencies.push(this.categoriesSevice.getCategories().pipe(tap((categories: CategoriesModel[]) => this.categories = categories)));
    }
    if (this.authService.isAllowed('items-pricelists.methods.read')) {
      listOfDependencies.push(this.priceListsSevice.getPriceLists().pipe(tap((priceLists: ItemPriceModel[]) => this.priceLists = priceLists)));
    }
    if (this.authService.isAllowed('items-locations.methods.read')) {
      listOfDependencies.push(this.itemLocationsService.getLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations)));
    }
    if (this.authService.isAllowed('taglist.methods.read')) {
      listOfDependencies.push(this.itemsService.getTags().pipe(tap((itemTags: string[]) => this.itemTags = itemTags)));
    }
    if (this.authService.isAllowed('taglist.methods.read')) {
      listOfDependencies.push(this.itemsService.getEcommIds().pipe(tap((ecomIds: string[]) => this.itemEcomIds = ecomIds)));
    }
    listOfDependencies.push(this.finishesService.getFinishes().pipe(tap((finishes: FinishModel[]) => this.finishes = finishes)));
    listOfDependencies.push(this.colorsService.getColors().pipe(tap((colors: ColorsModel[]) => this.colors = colors)));
    listOfDependencies.push(this.materialsService.getMaterials().pipe(tap((materials: MaterialModel[]) => this.materials = materials)));
    return forkJoin(listOfDependencies);
  }

  private getFilters(): CollectionFilterDetails[] {
    let filters:any = [];


    if (this.authService.isAllowed('items.properties.class.navigation.read')) {
      filters.push(
        {
          name: 'category',
          label: 'Category',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['class.navigation in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.categories.map((category: CategoriesModel) => ({ label: category.name, value: category._id })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.class.collection.read')) {
      filters.push(
        {
          name: 'collection',
          label: 'Collection',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['class.collection in {{value}}'],
          searchEnabled: true,
          mapValues: (values: any[]) => [values.join(',')],
          options: this.collections.map((collection: CollectionModel) => ({ label: collection.name, value: collection._id })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.color.read')) {
      filters.push(
        {
          name: 'color',
          label: 'Color',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['attributes.description.color in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.colors.map((color: ColorsModel) => ({ label: color.name, value: color.name })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.sellable.read')) {
      filters.push(
        {
          name: 'sellable',
          label: 'Sellable',
          type: FILTER_TYPE_RADIO,
          queries: ['settings.sellable eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.exclusive.read')) {
      filters.push(
        {
          name: 'exclusive',
          label: 'Exclusive',
          type: FILTER_TYPE_RADIO,
          queries: ['settings.exclusive eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.ook.read')) {
      filters.push(
        {
          name: 'ook',
          label: 'One of a kind',
          type: FILTER_TYPE_RADIO,
          queries: ['settings.ook eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.allowbo.read')) {
      filters.push(
        {
          name: 'allowbo',
          label: 'Allow B/O',
          type: FILTER_TYPE_RADIO,
          queries: ['settings.allowbo eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.website.read')) {
      filters.push(
        {
          name: 'online',
          label: 'Available Online',
          type: FILTER_TYPE_RADIO,
          queries: ['settings.website eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.websiteonly.read')) {
      filters.push(
        {
          name: 'online',
          label: 'Website Only',
          type: FILTER_TYPE_RADIO,
          queries: ['settings.websiteonly eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.settings.new.read')) {
      filters.push(
        {
          name: 'new',
          label: 'New introduction',
          type: FILTER_TYPE_RADIO,
          queries: ['attributes.settings.new eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.settings.best.read')) {
      filters.push(
        {
          name: 'best',
          label: 'Best Seller',
          type: FILTER_TYPE_RADIO,
          queries: ['attributes.settings.best eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    // if (this.authService.isAllowed('items.properties.attributes.settings.eco.read')) {
    //   filters.push(
    //     {
    //       name: 'eco',
    //       label: 'Eco-Friendly',
    //       type: FILTER_TYPE_RADIO,
    //       queries: ['attributes.settings.eco eq {{value}}'],
    //       options: [{
    //         label: 'Yes',
    //         value: true
    //       },
    //       {
    //         label: 'No',
    //         value: false
    //       }]
    //     }
    //   )
    // }
    if (this.authService.isAllowed('items.properties.attributes.settings.outdoor.read')) {
      filters.push(
        {
          name: 'outdoor',
          label: 'Outdoor',
          type: FILTER_TYPE_RADIO,
          queries: ['attributes.settings.outdoor eq {{value}}'],
          options: [{
            label: 'Yes',
            value: true
          },
          {
            label: 'No',
            value: false
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.shipping.read')) {
      filters.push(
        {
          name: 'shipping',
          label: 'Shipping',
          queries: ['settings.shipping in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          type: FILTER_TYPE_MULTI_SELECT,
          searchEnabled: true,
          options: [
            {
              label: 'N/A',
              value: 'N/A'
            },
            {
            label: 'Parcel',
            value: 'PARCEL'
          },
          {
            label: 'LTL',
            value: 'LTL'
          }]
        }
      );
    }
    if (this.authService.isAllowed('items.properties.vendors.vendorid.read')) {
      filters.push(
        {
          name: 'vendor',
          label: 'Vendor No.',
          type: FILTER_TYPE_INPUT,
          queries: ['vendors.vendorid eq \'{{value}}\''],
          input: {
            placeholder: 'Vendor Number (ID)'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.createdon.read')) {
      filters.push(
        {
          name: 'created',
          label: 'Created',
          type: FILTER_TYPE_RANGE,
          mapValues: (values: any[]) => values.map(date => date / 1000),
          queries: ['createdon ge {{value}}', 'createdon le {{value}}'],
          range: {
            type: 'date'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.stats.firstpurch.read')) {
      filters.push(
        {
          name: 'firstpurch',
          label: 'First purchase',
          type: FILTER_TYPE_RANGE,
          mapValues: (values: any[]) => values.map(date => date / 1000),
          queries: ['stats.firstpurch ge {{value}}', 'stats.firstpurch le {{value}}'],
          range: {
            type: 'date'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.stats.lastpurch.read')) {
      filters.push(
        {
          name: 'lastpurch',
          label: 'Last purchased',
          type: FILTER_TYPE_RANGE,
          mapValues: (values: any[]) => values.map(date => date / 1000),
          queries: ['stats.lastpurch ge {{value}}', 'stats.lastpurch le {{value}}'],
          range: {
            type: 'date'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.stats.firstord.read')) {
      filters.push(
        {
          name: 'firstord',
          label: 'First ordered',
          type: FILTER_TYPE_RANGE,
          mapValues: (values: any[]) => values.map(date => date / 1000),
          queries: ['stats.firstord ge {{value}}', 'stats.firstord le {{value}}'],
          range: {
            type: 'date'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.stats.lastord.read')) {
      filters.push(
        {
          name: 'lastord',
          label: 'Last ordered',
          type: FILTER_TYPE_RANGE,
          mapValues: (values: any[]) => values.map(date => date / 1000),
          queries: ['stats.lastord ge {{value}}', 'stats.lastord le {{value}}'],
          range: {
            type: 'date'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.qtyavailable.read')) {
      filters.push(
        {
          name: 'qtyavailable',
          label: 'Quantity available',
          type: FILTER_TYPE_RANGE,
          queries: ['qtyavailable ge {{value}}', 'qtyavailable le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.qtyonpo.read')) {
      filters.push(
        {
          name: 'qtyonpo',
          label: 'Quantity on PO',
          type: FILTER_TYPE_RANGE,
          queries: ['qtyonpo ge {{value}}', 'qtyonpo le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.defaultprice.read')) {
      filters.push(
        {
          name: 'price',
          label: 'Price',
          type: FILTER_TYPE_RANGE,
          queries: ['defaultprice ge {{value}}', 'defaultprice le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.settings.commclassid.read')) {
      filters.push(
        {
          name: 'commclassid',
          label: 'Commission Class',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['settings.commclassid in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.commissionClasses.map((commissionClass: CommissionClassModel) => ({
            label: `${commissionClass._id}`,
            value: commissionClass._id
          })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.price.read')) {
      filters.push(
        {
          name: 'pricelist',
          label: 'Price list',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['price.pricelist in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.priceLists.map((priceLists: ItemPriceModel) => ({
            label: `${priceLists.description}`,
            value: priceLists._id
          })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.countryoforigin.read')) {
      filters.push(
        {
          name: 'countryoforigin',
          label: 'Country of origin',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['countryoforigin in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.countries.map((country: Country) => ({
            label: country.countryName,
            value: country.countryName
          })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.inventory.read')) {
      filters.push(
        {
          name: 'location',
          label: 'Location',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['inventory.location in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.itemLocations.map((itemLocation: ItemLocationModel) => ({
            label: `${itemLocation.description}`,
            value: itemLocation._id
          })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.tags.read')) {
      filters.push(
        {
          name: 'tag',
          label: 'Tag',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['tags in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.itemTags.map((tag: string) => ({
            label: tag,
            value: tag
          })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.ecomm.read')) {
      filters.push(
        {
          name: 'ecomid',
          label: 'E-Commerce ID',
          type: FILTER_TYPE_MULTI_SELECT,
          queries: ['ecomm.ecomid in {{value}}'],
          mapValues: (values: any[]) => [values.join(',')],
          searchEnabled: true,
          options: this.itemEcomIds.map((ecomId: string) => ({
            label: ecomId,
            value: ecomId
          })).sort((a, b) => a.label.localeCompare(b.label))
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.sizel.read')) {
      filters.push(
        {
          name: 'length',
          label: 'Size - Length',
          type: FILTER_TYPE_RANGE,
          queries: ['attributes.description.sizel ge {{value}}', 'attributes.description.sizel le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.sizew.read')) {
      filters.push(
        {
          name: 'width',
          label: 'Size - Width',
          type: FILTER_TYPE_RANGE,
          queries: ['attributes.description.sizew ge {{value}}', 'attributes.description.sizew le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.sizeh.read')) {
      filters.push(
        {
          name: 'height',
          label: 'Size - Height',
          type: FILTER_TYPE_RANGE,
          queries: ['attributes.description.sizeh ge {{value}}', 'attributes.description.sizeh le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.weight.read')) {
      filters.push(
        {
          name: 'weight',
          label: 'Weight',
          type: FILTER_TYPE_RANGE,
          queries: ['attributes.description.weight ge {{value}}', 'attributes.description.weight le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.cbm.read')) {
      filters.push(
        {
          name: 'cbm',
          label: 'CBM',
          type: FILTER_TYPE_RANGE,
          queries: ['attributes.description.cbm ge {{value}}', 'attributes.description.cbm le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }

    if (this.authService.isAllowed('items.properties.attributes.description.cbf.read')) {
      filters.push(
        {
          name: 'cbf',
          label: 'CBF',
          type: FILTER_TYPE_RANGE,
          queries: ['attributes.description.cbf ge {{value}}', 'attributes.description.cbf le {{value}}'],
          range: {
            type: 'number',
            min: 0
          }
        }
      );
    }
    filters.push(
      {
        name: 'material',
        label: 'Material',
        type: FILTER_TYPE_MULTI_SELECT,
        mapValues: (values: any[]) => [values.join(',')],
        queries: ['attributes.description.materials.material in {{value}}'],
        searchEnabled: true,
        options: this.materials.map((material: MaterialModel) => ({ label: material.name, value: material.name })).sort((a, b) => a.label.localeCompare(b.label))
      }
    );
    filters.push(
      {
        name: 'finish',
        label: 'Finish',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['attributes.description.materials.finish in {{value}}'],
        mapValues: (values: any[]) => [values.join(',')],
        searchEnabled: true,
        options: this.finishes.map((finish: FinishModel) => ({ label: finish.name, value: finish.name })).sort((a, b) => a.label.localeCompare(b.label))
      }
    );

    if (this.authService.isAllowed('items.properties.attributes.description.medium.read')) {
      filters.push(
        {
          name: 'medium',
          label: 'Medium',
          type: FILTER_TYPE_INPUT,
          queries: ['attributes.description.medium eq \'{{value}}\''],
          input: {
            placeholder: 'Medium'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.style.read')) {
      filters.push(
        {
          name: 'style',
          label: 'Style',
          type: FILTER_TYPE_INPUT,
          queries: ['attributes.description.style eq \'{{value}}\''],
          input: {
            placeholder: 'Style'
          }
        }
      );
    }


    if (this.authService.isAllowed('items.properties.attributes.description.orientation.read')) {
      filters.push(
        {
          name: 'orientation',
          label: 'Orientation',
          type: FILTER_TYPE_INPUT,
          queries: ['attributes.description.orientation eq \'{{value}}\''],
          input: {
            placeholder: 'Orientation'
          }
        }
      );
    }
    if (this.authService.isAllowed('items.properties.attributes.description.artist.read')) {
      filters.push(
        {
          name: 'artist',
          label: 'Artist',
          type: FILTER_TYPE_INPUT,
          queries: ['attributes.description.artist eq \'{{value}}\''],
          input: {
            placeholder: 'Artist name'
          }
        }
      );
    }

    return filters.sort((a, b) => a.label.localeCompare(b.label));
  }
}
