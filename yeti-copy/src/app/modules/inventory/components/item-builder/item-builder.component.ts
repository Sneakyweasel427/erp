import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom, lastValueFrom, tap } from 'rxjs';

import { ItemCookbookModel, ItemModel } from '../../models';
import { CollectionHandler } from 'src/app/core/models/collection-handler.model';
import { ItemCookbookBuildResponse, ItemCookbookComponent } from '../../models/item-cookbook.model';
import { ItemsService } from '../../services';
import { CookbooksService } from '../../services/cookbook.service';
import { ItemImagesLightboxComponent } from '../item-images-lightbox/item-images-lightbox.component';

@Component({
  selector: 'app-item-builder',
  templateUrl: './item-builder.component.html',
  styleUrls: ['./item-builder.component.scss']
})
export class ItemBuilderComponent implements OnInit {

  @Input() startFrom?: ItemModel | ItemCookbookModel | undefined;
  @Input() pricelist: string;

  @Output('change') changeEvent: EventEmitter<ItemCookbookBuildResponse> = new EventEmitter();

  cookbook: ItemCookbookModel;
  builtItem: ItemModel;
  builtImages: string[];

  itemsCollection: CollectionHandler<ItemModel>;
  cookbooksCollection: CollectionHandler<ItemCookbookModel>;

  errorMessage: string;
  searchKeyword: string;
  viewState: 'COOKBOOK_BUILDER' | 'LIST_COOKBOOKS' | 'LOADING' | 'SEARCHING_COMPONENTS' | 'BUILDING_ITEM' = 'LOADING';

  stepIndex: number;
  set stepComponent(value: ItemCookbookComponent) { this.stepIndex = this.cookbook.components.indexOf(value); }
  get stepComponent(): ItemCookbookComponent { return this.cookbook.components[this.stepIndex]; }

  constructor(private cookbooksService: CookbooksService, private itemsService: ItemsService, private dialog: MatDialog) { }

  ngOnInit(): void {
    this.itemsCollection = this.itemsService.getCollectionHandler();
    this.cookbooksCollection = this.cookbooksService.getCollectionHandler();

    if (this.startFrom instanceof ItemModel) {
      if (this.startFrom.type === 'COMPONENT') {
        this.showCookbooksList(`components.type eq ${this.startFrom.class.category}`);
      } else {
        lastValueFrom(this.cookbooksService.disassembleItem(this.startFrom._id, this.startFrom.cookbookid)).then(response => {
          this.showCookbookBuilder(response.cookbook, response.item, response.images);
        }).catch(e => {
          this.showErrorMessage('There was an error getting the item components. Please try again.');
        });
      }
    } else if (this.startFrom instanceof ItemCookbookModel) {
      this.showCookbookBuilder(this.startFrom);
    } else {
      this.showCookbooksList();
    }
  }

  private showErrorMessage(message: string, duration: number = 5000) {
    this.errorMessage = message;
    setTimeout(() => this.errorMessage = null, duration);
  }

  private showCookbooksList(filter?: string) {
    return this.cookbooksCollection.filter(filter).then((cookbooks: ItemCookbookModel[]) => {
      if (cookbooks.length === 1) {
        this.selectCookbook(cookbooks[0]);
      } else {
        this.viewState = 'LIST_COOKBOOKS';
      }
    }).catch(e => this.showErrorMessage('There was an error getting available cookbooks. Please try again.'));
  }

  private showCookbookBuilder(cookbook: ItemCookbookModel, item?: ItemModel, images?: string[]) {
    this.cookbook = cookbook;
    this.builtItem = item;
    this.builtImages = images;

    const firstComponent = this.findFirstEmptyComponent(cookbook);
    if (firstComponent) {
      this.goToComponent(firstComponent);
    } else {
      this.viewState = 'COOKBOOK_BUILDER';
    }
  }

  private findFirstEmptyComponent(cookbook) {
    return cookbook.components.find(component => !component._id && !component.disabled);
  }

  selectCookbook(cookbook: ItemCookbookModel) {
    if (this.startFrom instanceof ItemModel && (this.startFrom as ItemModel).type === 'COMPONENT') {
      this.cookbook = JSON.parse(JSON.stringify(cookbook));
      const index = cookbook.components.findIndex((component: ItemCookbookComponent) => component.type === (this.startFrom as ItemModel).class.category);
      cookbook.components[index]._id = (this.startFrom as ItemModel)._id;
      this.buildCookbook(cookbook).then(response => {
        const firstComponent = this.findFirstEmptyComponent(response.cookbook);
        if (firstComponent) { this.goToComponent(firstComponent); }
      });
    } else {
      this.showCookbookBuilder(cookbook);
    }
  }

  goToComponent(component: ItemCookbookComponent, refresh?: boolean) {
    if (this.stepComponent === component && refresh !== true) { return; }

    this.searchKeyword = '';
    this.stepComponent = component;
    this.viewState = 'SEARCHING_COMPONENTS';

    this.itemsCollection.setFilter(component.constraints).setSearch(null).setPage(1).request().catch((e) => {
      this.showErrorMessage('There was an error finding components.');
    }).finally(() => {
      this.viewState = 'COOKBOOK_BUILDER';
    });
  }

  addComponent(component: ItemCookbookComponent, item: ItemModel) {
    const index = this.cookbook.components.indexOf(component);
    const cookbook = JSON.parse(JSON.stringify(this.cookbook));

    cookbook.components[index]._id = item._id;
    cookbook.components[index].fullname = item.fullname;

    this.buildCookbook(cookbook).then(response => {
      const firstComponent = this.findFirstEmptyComponent(response.cookbook);
      if (firstComponent) { this.goToComponent(firstComponent); }
    });
  }

  removeComponent(component: ItemCookbookComponent) {
    component._id = '';
    component.fullname = '';
    this.buildCookbook(this.cookbook);
  }

  buildCookbook(cookbook: ItemCookbookModel): Promise<ItemCookbookBuildResponse> {
    this.viewState = 'BUILDING_ITEM';
    return firstValueFrom(this.cookbooksService.buildCookbook(cookbook).pipe(
      tap((response) => {
        this.cookbook = response.cookbook;
        this.builtItem = response.item;
        this.builtImages = response.images;
      }),
      tap((response) => {
        this.changeEvent.emit(response);
      })
    )).catch(e => {
      this.showErrorMessage('There was an error building the item. Please try again.');
      throw (e);
    }).finally(() => this.viewState = 'COOKBOOK_BUILDER');
  }

  prevComponentsPage() {
    this.viewState = 'SEARCHING_COMPONENTS';
    this.itemsCollection.prevPage().catch(() => {
      this.showErrorMessage('There was an error finding components.');
    }).finally(() => this.viewState = 'COOKBOOK_BUILDER');
  }

  nextComponentsPage() {
    this.viewState = 'SEARCHING_COMPONENTS';
    this.itemsCollection.nextPage().catch(() => {
      this.showErrorMessage('There was an error finding components.');
    }).finally(() => this.viewState = 'COOKBOOK_BUILDER');
  }

  searchInComponents() {
    this.viewState = 'SEARCHING_COMPONENTS';
    this.itemsCollection.setSearch(this.searchKeyword).setPage(1).request().catch(() => {
      this.showErrorMessage('There was an error finding components.');
    }).finally(() => this.viewState = 'COOKBOOK_BUILDER');
  }

  clearSearch() {
    this.viewState = 'SEARCHING_COMPONENTS';
    this.searchKeyword = '';
    this.itemsCollection.setSearch(null).setPage(1).request().catch(() => {
      this.showErrorMessage('There was an error finding components.');
    }).finally(() => this.viewState = 'COOKBOOK_BUILDER');
  }

  openItemImagesLightbox(item: Partial<ItemModel>) {
    if (!item.assets.images.main) { return; }

    this.dialog.open(ItemImagesLightboxComponent, {
      panelClass: 'images-lightbox-dialog',
      disableClose: true,
      autoFocus: false,
      data: { item }
    });
  }

  mapItemPrice(item: Partial<ItemModel>, pricelist?: string | undefined) {
    const foundPrice = item.price.find(price => price.pricelist === pricelist);

    return foundPrice ? foundPrice.price : item.defaultprice;
  }

  onIgnoreConstraintsChange() {
    this.buildCookbook(this.cookbook).then(() => {
      this.goToComponent(this.stepComponent, true);
    });
  }

}
