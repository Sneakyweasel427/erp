import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { CategoriesModel, CollectionModel, ItemModel } from 'src/app/modules/inventory/models';
import { ItemFormsService } from 'src/app/modules/inventory/forms/item-forms.service';
import { CategoriesService, CollectionsService, ItemsService } from 'src/app/modules/inventory/services';

interface ModalData {
  item: ItemModel | string;
}

@Component({
  selector: 'app-item-edit-basic-info',
  templateUrl: './item-edit-basic-info.component.html'
})
export class ItemEditBasicInfoComponent implements OnInit {

  item: ItemModel;
  loading: boolean;
  errorMessage: string;

  tags: string[];
  categories: CategoriesModel[];
  collections: CollectionModel[];

  formBasicInfo: FormGroupTyped<Partial<ItemModel>>;
  formItemClassification: FormGroupTyped<Partial<ItemModel>>;

  constructor(public dialogRef: MatDialogRef<ItemEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private itemsService: ItemsService,
              private itemFormService: ItemFormsService, private snackBar: MatSnackBar, private collectionsService: CollectionsService,
              private categoriesService: CategoriesService) {
  }

  ngOnInit() {
    this.loading = true;
    this.formBasicInfo = this.itemFormService.getItemBasicInfoForm();
    this.formItemClassification = this.itemFormService.getItemClassificationForm();

    const itemId = this.modalData.item instanceof (ItemModel) ? this.modalData.item._id : this.modalData.item;
    this.itemsService.getItem(itemId, {lock: 'true'}).toPromise().then((item) => {
      this.item = item;
      if (item.cookbookid) {
        (this.formBasicInfo.get('settings') as FormGroup).removeControl('ook');
        (this.formBasicInfo.get('settings') as FormGroup).removeControl('stocking');
        this.formBasicInfo.get('desc').disable();
        this.formBasicInfo.get('descspec').disable();

        this.formItemClassification.get('keywords').disable();
        this.formItemClassification.get('class.category').disable();
        this.formItemClassification.get('class.collection').disable();
        this.formItemClassification.get('class.navigation').disable();
      }
      this.fetchFormsRequiredData();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error?.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.collectionsService.getCollections().pipe(tap((collections) => this.collections = collections)),
      this.categoriesService.getCategories().pipe(tap((categories) => this.categories = categories)),
      this.itemsService.getTags().pipe(tap((tags) => this.tags = tags))
    ]).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.item);
      this.formItemClassification.patchValue(this.item);
      this.formBasicInfo.markAllAsTouched();
      this.formItemClassification.markAllAsTouched();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formBasicInfo.invalid || this.formItemClassification.invalid) {
      this.formBasicInfo.markAllAsTouched();
      this.formItemClassification.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.item
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formItemClassification.value);
    this.itemsService.update(this.item).toPromise().then((newItem) => {
      this.dialogRef.close(newItem);
      this.snackBar.open('Item was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Item could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.itemsService.getItem(this.item._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
