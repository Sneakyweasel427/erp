import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { CollectionSearchControl } from 'src/app/shared/components/collection/collection.component';
import { CollectionFilterDetails, FILTER_TYPE_INPUT, FILTER_TYPE_MULTI_SELECT, FILTER_TYPE_RADIO, FILTER_TYPE_RANGE } from 'src/app/shared/components/collection/filters/filters.component';
import { CollectionTabDetails } from 'src/app/shared/components/collection/tabs/tabs.component';

import { ItemsService } from '../../services';
import { ItemModel } from '../../models';
import { LayoutService } from 'src/app/layout/layout.service';
import { CategoriesModel, CollectionModel, ColorsModel, FinishModel, ItemLocationModel, ItemPriceModel, MaterialModel } from '../../models';
import { CategoriesService, CollectionsService, ColorsService, FinishesService, LocationsService, MaterialsService, PriceListsService } from '../../services';
import { ItemCostsModalComponent } from '../../components/item-costs/item-costs-modal.component';
import { ItemInventoryModalComponent } from '../../components/item-inventory/item-inventory-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { ItemPoModalComponent } from '../../components/item-po-modal/item-po-modal.component';
import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { AuthService } from 'src/app/core/services';
import { CommissionClassesService } from '../../services/commission-classes.service';
import { CommissionClassModel } from '../../models/commission-class.model';
import { PrintService } from 'src/app/modules/print/services/print.service';

@Component({
  selector: 'app-items',
  templateUrl: './items.component.html',
  styleUrls: ['./items.component.scss']
})
export class ItemsListComponent implements OnInit, OnDestroy {

  // Dependencies
  categories: CategoriesModel[];
  materials: MaterialModel[];
  finishes: FinishModel[];
  collections: CollectionModel[];
  colors: ColorsModel[];
  priceLists: ItemPriceModel[]
  countries: Country[];
  itemLocations: ItemLocationModel[];
  itemTags: string[];
  itemEcomIds: string[];
  commissionClasses: CommissionClassModel[];

  // Collection details
  collection: CollectionHandler<ItemModel>;
  filters: CollectionFilterDetails[] = [];
  tabs: CollectionTabDetails[] = [];
  searchComponent: CollectionSearchControl;


  currentFilter: string;
  currentSearch: string;
  selectedCountryCode: string;
  pageReady: boolean;
  downloading: boolean;
  printTemplates: any[];
  extraFilter: string = 'type eq GENERIC and settings.stocking eq true';

  tableColumns: string[] = [];

  constructor(private itemsService: ItemsService,
    private route: ActivatedRoute,
    private router: Router,
    private layoutService: LayoutService,
    private collectionsService: CollectionsService,
    private colorsService: ColorsService,
    private finishesService: FinishesService,
    private materialsService: MaterialsService,
    private categoriesSevice: CategoriesService,
    private priceListsSevice: PriceListsService,
    private countriesService: CountriesService,
    private itemLocationsService: LocationsService,
    private commissionClassesService: CommissionClassesService,
    private dialog: MatDialog,
    private authService: AuthService,
    private printService: PrintService) { }

  ngOnInit() {
    this.layoutService.setPageDetails({
      createButton: this.authService.isAllowed('items.methods.create') ? { label: 'New Item', callback: () => this.router.navigate(['inventory', 'items', 'create']) } : null,
      searchInput: { placeholder: 'Search for items' }
    });

    this.collection = this.itemsService.getCollectionHandler();
    this.searchComponent = this.layoutService.searchComponent;
    this.pageReady = false;


    if (!this.authService.isAllowed('items.properties.assets.images.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'image');
    }
    if (!this.authService.isAllowed('items.properties.defaultcost.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'defaultcost');
    }
    if (!this.authService.isAllowed('items.properties.defaultprice.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'defaultprice');
    }
    if (!this.authService.isAllowed('items.properties.settings.allowbo.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'allowbo');
    }
    if (!this.authService.isAllowed('items.properties.settings.sellable.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'sellable');
    }
    if (!this.authService.isAllowed('items.properties.qtyavailable.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'qtyavailable');
    }
    if (!this.authService.isAllowed('items.properties.qtyonpo.read')) {
      this.tableColumns = this.tableColumns.filter((item)=> item !== 'qtyonpo');
    }


    this.fetchDependencies().toPromise().then(() => {
      this.filters = this.getFilters();
      this.pageReady = true;
    });
  }

  fetchDependencies() {
    let listOfDependencies: any = [
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries)),
      this.itemsService.getStats().pipe(tap(stats => this.tabs = stats)),
      this.itemsService.getItemsSettings().pipe(tap((itemsSettings: any) =>  this.printTemplates = itemsSettings.printTemplates))
    ];
    if (this.authService.isAllowed('items.properties.settings.complete.read')) {
      this.tableColumns = ['icon', 'image', 'name', 'defaultcost', 'defaultprice', 'allowbo', 'sellable', 'qtyavailable', 'qtyonpo', '_actions'];
    } else {
      this.tableColumns = ['image', 'name', 'defaultcost', 'defaultprice', 'allowbo', 'sellable', 'qtyavailable', 'qtyonpo', '_actions'];
    }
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
    listOfDependencies.push(this.materialsService.getMaterials().pipe(tap((materials: MaterialModel[]) => this.materials = materials)));
    listOfDependencies.push(this.colorsService.getColors().pipe(tap((colors: ColorsModel[]) => this.colors = colors)));
    listOfDependencies.push(this.finishesService.getFinishes().pipe(tap((finishes: FinishModel[]) => this.finishes = finishes)));
    return forkJoin(listOfDependencies);
  }

  updatePageTitle() {
    if (this.collection.getSearch()) {
      this.layoutService.setPageTitle(`Your search results for: '${this.collection.getSearch()}'`);
    } else {
      this.layoutService.setPageTitle('Items');
    }
  }

  updateTabs(filter: string, search: string) {
    if (this.currentFilter !== filter || this.currentSearch !== search) {
      this.itemsService.getStats(this.appendExtraFilter(filter), search).toPromise().then((stats) => {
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
  
  setDefaultSort(){
    if (!this.collection.getSort()) {
        this.collection.setSort('-createdon');
    }
  }
  
  goToItem(event, id: string) {

    if (window.getSelection().toString() === '' ) {
      if (event.ctrlKey || event.metaKey) {
          window.open('/inventory/items/' + id, '_blank');
      } else {
        this.router.navigate(['inventory', 'items', id], {});
      }
    }
  }

  onExport(){
    this.downloading = true;
    
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);

    const url = this.router.createUrlTree(['exports/items'], { queryParams:  { f: currentFilter, s: this.currentSearch } });
    this.printService.downloadFile(url.toString()).finally(() =>  this.downloading = false);
  }

  ngOnDestroy(){
    if (this.searchComponent) {
      this.searchComponent.setSearch(null);
    }
  }

  addExtraFilter() {
    let currentFilter = this.collection.getFilter();
    currentFilter = this.appendExtraFilter(currentFilter);
    this.collection.setFilter(currentFilter);
  }

  openItemCostsModal(item: ItemModel): void {
    this.dialog.open(ItemCostsModalComponent, {
      disableClose: true,
      autoFocus: false,
      data: item
    });
  }

  openItemInventoryModal(itemId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      data: itemId
    });
  }

  openItemPoModal(itemId:string): void {
    this.dialog.open(ItemPoModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '980px',
      data: {
        itemId: itemId
      }
    });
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
          queries: ['ecomm.ecommid in {{value}}'],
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
        queries: ['attributes.materials.material in {{value}}'],
        searchEnabled: true,
        options: this.materials.map((material: MaterialModel) => ({ label: material.name, value: material.name })).sort((a, b) => a.label.localeCompare(b.label))
      }
    );
    filters.push(
      {
        name: 'finish',
        label: 'Finish',
        type: FILTER_TYPE_MULTI_SELECT,
        queries: ['attributes.materials.finish in {{value}}'],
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

  private appendExtraFilter(filter: string | null) {
    if (this.collection.getSearch()) {
      this.extraFilter = 'type eq GENERIC';
    } else {
      this.extraFilter = 'type eq GENERIC and settings.stocking eq true';
    }

    if (!this.extraFilter) { return filter; }

    if (filter) {
      return filter += ' and ' + this.extraFilter;
    } else {
      return this.extraFilter;
    }
  }


}
