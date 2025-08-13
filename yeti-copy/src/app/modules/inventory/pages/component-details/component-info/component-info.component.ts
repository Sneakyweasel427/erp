import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CategoriesModel, CollectionModel, ItemModel } from '../../../models';
import { CategoriesService, CollectionsService, ItemsService } from '../../../services';
import { ItemFormsService } from '../../../forms/item-forms.service';
import { AuthService } from '../../../../../core/services';
import { ItemImagesLightboxComponent } from '../../../components/item-images-lightbox/item-images-lightbox.component';
import { Constraint, ItemVendor } from '../../../models/item.model';
import { ComponentDetailsService } from '../component-details.service';
import { ItemCostsModalComponent } from '../../../components/item-costs/item-costs-modal.component';
import { ItemInventoryModalComponent } from '../../../components/item-inventory/item-inventory-modal.component';
import { ItemSoModalComponent } from '../../../components/item-so-modal/item-so-modal.component';
import { ItemPoModalComponent } from '../../../components/item-po-modal/item-po-modal.component';
import { ComponentEditBasicInfoComponent } from './component-edit-basic-info/component-edit-basic-info.component';
import { ComponentEditCustomAttributesComponent } from './component-edit-custom-attributes/component-edit-custom-attributes.component';
import { ComponentEditPurchasingComponent } from './component-edit-purchasing/component-edit-purchasing.component';
import { ComponentEditVendorComponent } from './component-edit-vendor/component-edit-vendor.component';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';
import { ComponentEditRoyaltiesComponent } from './component-edit-royalties/component-edit-royalties.component';
import { ComponentAddConstraintComponent } from './component-add-constraint/component-add-constraint.component';
import { ComponentEditConstraintComponent } from './component-edit-constraint/component-edit-constraint.component';

interface KeyValueMap {
  [key: string]: string;
}
@Component({
  selector: 'app-component-info',
  templateUrl: './component-info.component.html',
  styleUrls: ['./component-info.component.scss']
})
export class ComponentInfoComponent implements OnInit, OnDestroy {

  component: ItemModel;

  loading: boolean;
  isColVisible: boolean;

  categoriesIdsNameMap: KeyValueMap = {};
  collectionIdsNameMap: KeyValueMap = {};
  printTemplates: any[];

  componentDetailsSubscription: Subscription;

  vendorsTableColumns: string[] = ['default', 'vendorid', 'vendorname', 'country', 'moq', 'cost', 'mrcost', 'leadtime', 'actions'];
  constructor(private router: Router, private collectionsService: CollectionsService, private categoriesService: CategoriesService,
              private itemsService: ItemsService, private itemFormsService: ItemFormsService, private snackBar: MatSnackBar, private pageService: ComponentDetailsService,
              private dialog: MatDialog, public authService: AuthService) { }

  ngOnInit() {
    this.loading = true;

    this.componentDetailsSubscription = this.pageService.componentDetails.subscribe((component: ItemModel) => {
      if (component) { this.component = component; }
    });

    if (!this.authService.isAllowed('components.properties.vendors.vendorid.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((component) => component !== 'vendorid');
    }
    if (!this.authService.isAllowed('components.properties.vendors.vendorname.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((component) => component !== 'vendorname');
    }
    if (!this.authService.isAllowed('components.properties.vendors.country.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((component) => component !== 'country');
    }
    if (!this.authService.isAllowed('components.properties.vendors.moq.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((component) => component !== 'moq');
    }
    if (!this.authService.isAllowed('components.properties.vendors.cost.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((component) => component !== 'cost');
    }
    if (!this.authService.isAllowed('components.properties.vendors.mrcost.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((component) => component !== 'mrcost');
    }
    if (!this.authService.isAllowed('components.properties.vendors.leadtime.read')) {
      this.vendorsTableColumns = this.vendorsTableColumns.filter((component) => component !== 'leadtime');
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
    this.componentDetailsSubscription.unsubscribe();
  }

  setColumnVisibility() {
    this.isColVisible === undefined ? this.isColVisible = true : this.isColVisible = !this.isColVisible;
  }

  calculateTotalSO() {
    if (this.component.inventory.length <= 0) {
      return 0;
    }
    return this.component.inventory.reduce((object, { qtyso }) => object + qtyso, 0);
  }

  openComponentCostsModal(component: ItemModel): void {
    this.dialog.open(ItemCostsModalComponent, {
      disableClose: true,
      autoFocus: false,
      data: component
    });
  }

  openComponentImagesLightbox(componentId: string) {
    if (!this.component.assets.images.main) {
      return;
    }
    this.dialog.open(ItemImagesLightboxComponent, {
      panelClass: 'images-lightbox-dialog',
      disableClose: true,
      autoFocus: false,
      data: {
        item: this.component._id
      }
    });
  }

  openComponentInventoryModal(componentId: string): void {
    this.dialog.open(ItemInventoryModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '800px',
      data: componentId
    });
  }

  openComponentSoModal(componentId: string): void {
    this.dialog.open(ItemSoModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '900px',
      data: { componentId }
    });
  }

  openComponentPoModal(componentId: string): void {
    this.dialog.open(ItemPoModalComponent, {
      disableClose: true,
      autoFocus: false,
      width: '980px',
      data: { componentId }
    });
  }

  openComponentEditBasicInfoModal() {
    const dialogRef = this.dialog.open(ComponentEditBasicInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { component: this.component }
    });

    dialogRef.afterClosed().subscribe((component?: ItemModel | undefined) => {
      if (component) {
        this.component = component;
        this.pageService.componentDetails.next(component);
      }
    });
  }

  openItemEditAttributesModal(group) {
    const dialogRef = this.dialog.open(ComponentEditCustomAttributesComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { component: this.component, group }
    });

    dialogRef.afterClosed().subscribe((component?: ItemModel | undefined) => {
      if (component) {
        this.component = component;
        this.pageService.componentDetails.next(component);
      }
    });
  }

  // -------- PURCHASIING --------

  openEditPurchasingModal() {
    const dialogRef = this.dialog.open(ComponentEditPurchasingComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { component: this.component }
    });

    dialogRef.afterClosed().subscribe((newComponent?: ItemModel | undefined) => {
      if (newComponent) {
        this.component = newComponent;
        this.pageService.componentDetails.next(newComponent);
      }
    });
  }

  // -------- VENDORS --------

  editVendor(index?: number) {
    const dialogRef = this.dialog.open(ComponentEditVendorComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { component: this.component, index }
    });

    dialogRef.afterClosed().subscribe((newItem?: ItemModel | undefined) => {
      if (newItem) {
        this.component = newItem;
        this.pageService.componentDetails.next(newItem);
      }
    });
  }

  setDefaultVendor(vendor: ItemVendor) {
    const temp = new ItemModel().hydrate(this.component.extract());
    temp.defaultvendor = vendor.vendorid;
    temp.defaultcost = vendor.cost;

    this.itemsService.update(temp).toPromise().then(response => {
      this.component = response;
      this.snackBar.open('Component was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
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
        this.itemsService.getItem(this.component._id, { lock: 'true' }).toPromise().then(component => {
          if (component.audttime > this.component.audttime) {
            this.loading = false;
            this.snackBar.open('There is a new version of this item. Please refresh first and try again.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
          } else {
            this.component.vendors = this.component.vendors.filter((vendor: ItemVendor, i: number) => i !== index);
            this.itemsService.update(this.component).toPromise().then(response => {
              this.component = response;
              this.snackBar.open('Component was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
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
    const dialogRef = this.dialog.open(ComponentEditRoyaltiesComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { component: this.component }
    });

    dialogRef.afterClosed().subscribe((component?: ItemModel | undefined) => {
      if (component) {
        this.component = component;
        this.pageService.componentDetails.next(component);
      }
    });
  }

  onAddConstraint() {
    const dialogRef = this.dialog.open(ComponentAddConstraintComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: { component: this.component }
    });
    dialogRef.afterClosed().subscribe((component?: ItemModel | undefined) => {
      if (component) {
        this.component = component;
        this.pageService.componentDetails.next(component);
      }
    });
  }

  openEditConstraintsModal(constraint) {
    const dialogRef = this.dialog.open(ComponentEditConstraintComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: { component: this.component, constraint: constraint }
    });
    dialogRef.afterClosed().subscribe((component?: ItemModel | undefined) => {
      if (component) {
        this.component = component;
        this.pageService.componentDetails.next(component);
      }
    });
  }

  removeConstraint(index) {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      disableClose: true,
      data: {
        header: 'Remove constraint',
        pattern: 'remove',
        patternLabel: 'Type "remove" to remove this constraint'
      }
    });
    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed) {
        this.loading = true;
        this.itemsService.getItem(this.component._id, { lock: 'true' }).toPromise().then(component => {
          if (component.audttime > this.component.audttime) {
            this.loading = false;
            this.snackBar.open('There is a new version of this item. Please refresh first and try again.', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
          } else {
            this.component.constraints = this.component.constraints.filter((constraint: Constraint, i: number) => i !== index);
            this.itemsService.update(this.component).toPromise().then(response => {
              this.component = response;
              this.snackBar.open('Component was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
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

}
