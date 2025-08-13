import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';


import { ItemModel, ItemPrice, ItemVendor } from '../../../models/item.model';
import { ItemCostsModalComponent } from '../../../components/item-costs/item-costs-modal.component';
import { ItemInventoryModalComponent } from '../../../components/item-inventory/item-inventory-modal.component';
import { CategoriesService, CollectionsService, ItemsService } from '../../../services';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';
import { CategoriesModel, CollectionModel } from '../../../models';
import { ItemImagesLightboxComponent } from '../../../components/item-images-lightbox/item-images-lightbox.component';
import { ItemDetailsService } from '../item-details.service';
import { AuthService } from 'src/app/core/services';
import { ItemFormsService } from '../../../forms/item-forms.service';

import { ItemEditCustomAttributesComponent } from './item-edit-custom-attributes/item-edit-custom-attributes.components';
import { ItemEditBasicInfoComponent } from './item-edit-basic-info/item-edit-basic-info.component';
import { ItemEditVendorComponent } from './item-edit-vendor/item-edit-vendor.component';
import { ItemEditRoyaltiesComponent } from './item-edit-royalties/item-edit-royalties.component';
import { ItemEditPricingComponent } from './item-edit-pricing/item-edit-pricing.component';
import { ItemEditEcommSettingsComponent } from './item-edit-ecomm-settings/item-edit-ecomm-settings.component';
import { ItemEditPurchasingComponent } from './item-edit-purchasing/item-edit-purchasing.component';
import { ItemSoModalComponent } from '../../../components/item-so-modal/item-so-modal.component';
import { ItemPoModalComponent } from '../../../components/item-po-modal/item-po-modal.component';

interface KeyValueMap {
  [key: string]: string;
}

@Component({
  selector: 'app-item-info',
  templateUrl: './item-info.component.html',
  styleUrls: ['./item-info.component.scss']
})
export class ItemInfoComponent implements OnInit, OnDestroy {

  item: ItemModel;

  loading: boolean;
  isColVisible: boolean;

  categoriesIdsNameMap: KeyValueMap = {};
  collectionIdsNameMap: KeyValueMap = {};
  printTemplates: any[];

  itemDetailsSubscription: Subscription;

  vendorsTableColumns: string[] = ['default', 'vendorid', 'vendorname', 'country', 'moq', 'cost', 'mrcost', 'leadtime', 'actions'];

  constructor(
    private router: Router,
    private collectionsService: CollectionsService,
    private categoriesService: CategoriesService,
    private itemsService: ItemsService,
    private itemFormsService: ItemFormsService,
    private snackBar: MatSnackBar,
    private pageService: ItemDetailsService,
    private dialog: MatDialog,
    private authService: AuthService) {
  }

  ngOnInit() {
    this.loading = true;

    this.itemDetailsSubscription = this.pageService.itemDetails.subscribe((item: ItemModel) => {
      if (item) { this.item = item; }
    });

    if (!this.authService.isAllowed('items.properties.vendors.vendorid.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((item) => item !== 'vendorid');
    }
    if (!this.authService.isAllowed('items.properties.vendors.vendorname.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((item) => item !== 'vendorname');
    }
    if (!this.authService.isAllowed('items.properties.vendors.country.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((item) => item !== 'country');
    }
    if (!this.authService.isAllowed('items.properties.vendors.moq.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((item) => item !== 'moq');
    }
    if (!this.authService.isAllowed('items.properties.vendors.cost.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((item) => item !== 'cost');
    }
    if (!this.authService.isAllowed('items.properties.vendors.mrcost.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((item) => item !== 'mrcost');
    }
    if (!this.authService.isAllowed('items.properties.vendors.leadtime.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((item) => item !== 'leadtime');
    }

    this.fetchDependencies().toPromise().then(() => {
      this.loading = false;
    }).catch((res: any) => {
      this.snackBar.open(res.error.message, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.itemsService.getItemsSettings().pipe(tap((itemsSettings: any) =>  this.printTemplates = itemsSettings.printTemplates))
    ];
    if (this.authService.isAllowed('items-collections.methods.read')) {
      listOfDependencies.push(this.collectionsService.getCollections().pipe(
        tap((collections: CollectionModel[]) => {
          collections.forEach((collection: CollectionModel) => {
            this.collectionIdsNameMap[collection._id] = collection.name;
          });
        })
      ));
    }
    if (this.authService.isAllowed('items-collections.methods.read')) {
      listOfDependencies.push(this.categoriesService.getCategories().pipe(
        tap((categories: CategoriesModel[]) => {
          categories.forEach((category: CategoriesModel) => {
            this.categoriesIdsNameMap[category._id] = category.name;
          });
        })
      ));
    }
    return forkJoin(listOfDependencies);
  }

  ngOnDestroy() {
    this.itemDetailsSubscription.unsubscribe();
  }

  setColumnVisibility() {
    this.isColVisible === undefined ? this.isColVisible = true : this.isColVisible = !this.isColVisible;
  }

  getDefaultVendor(item) {
    item.vendors.forEach((vendor: any) => {
      if (vendor.vendorid === item.defaultvendor) {
        return vendor;
      }
    });
    return item.vendors[0];
  }

  calculateTotalSO() {
    if (this.item.inventory.length <= 0) {
      return 0;
    }
    return this.item.inventory.reduce((object, { qtyso }) => object + qtyso, 0);
  }

  openItemCostsModal(item: ItemModel): void {
    this.dialog.open(ItemCostsModalComponent, {
      disableClose: true,
      autoFocus: false,
      data: item
    });
  }

  openItemImagesLightbox(itemId: string) {
    if (!this.item.assets.images.main) {
      return;
    }
    this.dialog.open(ItemImagesLightboxComponent, {
      panelClass: 'images-lightbox-dialog',
      disableClose: true,
      autoFocus: false,
      data: {
        item: this.item._id
      }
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

  openItemSoModal(itemId: string): void {
    this.dialog.open(ItemSoModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '900px',
      data: { itemId }
    });
  }

  openItemPoModal(itemId: string): void {
    this.dialog.open(ItemPoModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '980px',
      data: { itemId }
    });
  }

  openItemEditBasicInfoModal() {
    const dialogRef = this.dialog.open(ItemEditBasicInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { item: this.item }
    });

    dialogRef.afterClosed().subscribe((item?: ItemModel | undefined) => {
      if (item) {
        this.item = item;
        this.pageService.itemDetails.next(item);
      }
    });
  }

  openItemEditAttributesModal(group) {
    const dialogRef = this.dialog.open(ItemEditCustomAttributesComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { item: this.item, group }
    });

    dialogRef.afterClosed().subscribe((item?: ItemModel | undefined) => {
      if (item) {
        this.item = item;
        this.pageService.itemDetails.next(item);
      }
    });
  }

  openItemEditEcommSettingsModal() {
    const dialogRef = this.dialog.open(ItemEditEcommSettingsComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { item: this.item }
    });

    dialogRef.afterClosed().subscribe((item?: ItemModel | undefined) => {
      if (item) {
        this.item = item;
        this.pageService.itemDetails.next(item);
      }
    });
  }

  // -------- PRICING --------

  onAddPricing() {
    const temp = new ItemModel().hydrate(this.item.extract());
    temp.price.push({ factor: 1, price: 0, pricelist: null, uom: 'each' });
    this.openEditPricingModal(temp, temp.price.length - 1);
  }

  openEditPricingModal(item: ItemModel, index: number) {
    const dialogRef = this.dialog.open(ItemEditPricingComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { item, index }
    });

    dialogRef.afterClosed().subscribe((newItem?: ItemModel | undefined) => {
      if (newItem) {
        this.item = newItem;
        this.pageService.itemDetails.next(newItem);
      }
    });
  }

  removePricing(index: number) {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Delete price',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this price'
      }
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loading = true;
        this.itemsService.getItem(this.item._id, { lock: 'true' }).toPromise().then(item => {
          if (item.audttime > this.item.audttime) {
            this.loading = false;
            this.snackBar.open('There is a new version of this item. Please refresh first and try again.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
          } else {
            this.item.price = this.item.price.filter((price: ItemPrice, i: number) => i !== index);
            this.itemsService.update(this.item).toPromise().then(response => {
              this.item = response;
              this.snackBar.open('Item was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
            }).catch(e => {
              const errorMsg = e?.error?.message ? e.error.message : 'There was an error';
              this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
            }).finally(() => this.loading = false);
          }
        }).catch(e => {
          this.loading = false;
          const errorMsg = e?.error?.message ? e.error.message : 'There was an error';
          this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        });
      }
    });
  }

  // -------- PURCHASIING --------

  openEditPurchasingModal() {
    const dialogRef = this.dialog.open(ItemEditPurchasingComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { item: this.item }
    });

    dialogRef.afterClosed().subscribe((newItem?: ItemModel | undefined) => {
      if (newItem) {
        this.item = newItem;
        this.pageService.itemDetails.next(newItem);
      }
    });
  }

  // -------- VENDORS --------

  editVendor(index?: number) {
    const dialogRef = this.dialog.open(ItemEditVendorComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { item: this.item, index }
    });

    dialogRef.afterClosed().subscribe((newItem?: ItemModel | undefined) => {
      if (newItem) {
        this.item = newItem;
        this.pageService.itemDetails.next(newItem);
      }
    });
  }

  setDefaultVendor(vendor: ItemVendor) {
    const temp = new ItemModel().hydrate(this.item.extract());
    temp.defaultvendor = vendor.vendorid;
    temp.defaultcost = vendor.cost;

    this.itemsService.update(temp).toPromise().then(response => {
      this.item = response;
      this.snackBar.open('Item was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch(e => {
      const errorMsg = e?.error?.message ? e.error.message : 'There was an error';
      this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  removeVendor(index: number) {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Remove vendor',
        pattern: 'remove',
        patternLabel: 'Type "remove" to remove this vendor'
      }
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loading = true;
        this.itemsService.getItem(this.item._id, { lock: 'true' }).toPromise().then(item => {
          if (item.audttime > this.item.audttime) {
            this.loading = false;
            this.snackBar.open('There is a new version of this item. Please refresh first and try again.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
          } else {
            this.item.vendors = this.item.vendors.filter((vendor: ItemVendor, i: number) => i !== index);
            this.itemsService.update(this.item).toPromise().then(response => {
              this.item = response;
              this.snackBar.open('Item was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
            }).catch(e => {
              const errorMsg = e?.error?.message ? e.error.message : 'There was an error';
              this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
            }).finally(() => this.loading = false);
          }
        }).catch(e => {
          this.loading = false;
          const errorMsg = e?.error?.message ? e.error.message : 'There was an error';
          this.snackBar.open(errorMsg, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
        });
      }
    });
  }

  // -------- ROYALTIES --------

  openItemEditRoyaltiesModal() {
    const dialogRef = this.dialog.open(ItemEditRoyaltiesComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { item: this.item }
    });

    dialogRef.afterClosed().subscribe((item?: ItemModel | undefined) => {
      if (item) {
        this.item = item;
        this.pageService.itemDetails.next(item);
      }
    });
  }

  // showItemTypeChangeConfirmModal(type: string) {
  //   const modalData: { action: string; title: string } = {action: '', title: ''};

  //   switch (type) {
  //     case this.itemTypes.archived:
  //       modalData.action = 'archive';
  //       modalData.title = 'Archive Item';
  //       break;

  //     case this.itemTypes.generic:
  //       modalData.action = 'active';
  //       modalData.title = 'Activate Item';
  //       break;
  //   }

  //   const dialogRef = this.dialog.open(ConfirmActionComponent, {
  //     disableClose: true,
  //     data: {
  //       header: `${modalData.action} item`,
  //       pattern: modalData.action,
  //       patternLabel: `Type "${modalData.action}" to continue`
  //     }
  //   });

  //   dialogRef
  //     .afterClosed()
  //     .subscribe((confirmed: boolean) => {
  //       if (confirmed) {
  //         this.updateItemProps({type}, dialogRef);
  //       } else {
  //         this.itemsService.getItem(this.item._id, {lock: 'false'})
  //           .subscribe();
  //       }
  //     });
  // }

  // changeItemType(type: string) {
  //   this.loading = true;

  //   this.lockItem()
  //     .subscribe((item: ItemModel) => {
  //       this.loading = false;

  //       if (item) {
  //         this.showItemTypeChangeConfirmModal(type);
  //       }
  //     });
  // }
}
