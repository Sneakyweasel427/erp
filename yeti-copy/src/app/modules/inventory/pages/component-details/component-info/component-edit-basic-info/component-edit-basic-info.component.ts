import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, merge, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CategoriesModel, CollectionModel, ItemModel } from '../../../../models';
import { CategoriesService, CollectionsService, ItemsService } from '../../../../services';
import { ItemFormsService } from '../../../../forms/item-forms.service';
import { DialogComponent } from '../../../../../../shared/components/dialog/dialog.component';

interface ModalData {
  component: ItemModel | string;
}

@Component({
  selector: 'app-component-edit-basic-info',
  templateUrl: './component-edit-basic-info.component.html',
  styleUrls: ['./component-edit-basic-info.component.scss']
})
export class ComponentEditBasicInfoComponent implements OnInit {

  component: ItemModel;
  loading: boolean;
  errorMessage: string;

  tags: string[];
  categories: CategoriesModel[];
  collections: CollectionModel[];

  formBasicInfo: FormGroupTyped<Partial<ItemModel>>;
  formItemClassification: FormGroupTyped<Partial<ItemModel>>;
  formChangesSub: Subscription;
  formsChanged: boolean;
  updateItems: boolean;
  constructor(public dialogRef: MatDialogRef<ComponentEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private itemsService: ItemsService,
              private itemFormService: ItemFormsService, private snackBar: MatSnackBar, private collectionsService: CollectionsService,
              private categoriesService: CategoriesService, private dialog: MatDialog) { }

  ngOnInit() {
    this.loading = true;
    this.formBasicInfo = this.itemFormService.getItemBasicInfoForm();
    this.formItemClassification = this.itemFormService.getItemClassificationForm();
    const componentId = this.modalData.component instanceof (ItemModel) ? this.modalData.component._id : this.modalData.component;
    this.itemsService.getItem(componentId, {lock: 'true'}).toPromise().then((component) => {
      this.component = component;
      this.fetchFormsRequiredData();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.collectionsService.getCollections().pipe(tap((collections) => this.collections = collections)),
      this.categoriesService.getCategories().pipe(tap((categories) => this.categories = categories)),
      this.itemsService.getTags().pipe(tap((tags) => this.tags = tags))
    ]).toPromise().then(() => {
      this.categories = this.categories.filter((category) => category.type === 'COMPONENT');
      this.formBasicInfo.patchValue(this.component);
      this.formItemClassification.patchValue(this.component);
      this.formBasicInfo.markAllAsTouched();
      this.formItemClassification.markAllAsTouched();
      this.formChangesSub = merge(
        this.formBasicInfo.valueChanges,
        this.formItemClassification.valueChanges,
      ).subscribe(() => {
        this.formsChanged = true;
      });
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  handleSave() {
    this.loading = true;
    if (this.formsChanged) {
      const dialogRef = this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-small',
        data: {
          content: '<span class="fs-16">Do you want to update all items that this component is apart of?</span>',
          panelClass: 'dialog-size-small',
          buttons: [
            { text: 'No', cssClass: 'bg-primary-100', role: 'cancel', handler: () => this.updateItems = false },
            { text: 'Yes', color: 'accent', handler: () => this.updateItems = true }
          ]
        }
      });
      dialogRef.afterClosed().subscribe(() => this.save());
    } else {
      this.save();
    }
  }

  save() {
    if (this.formBasicInfo.invalid || this.formItemClassification.invalid) {
      this.formBasicInfo.markAllAsTouched();
      this.formItemClassification.markAllAsTouched();
      return;
    }

    this.component
      .hydrate(this.formBasicInfo.value)
      .hydrate(this.formItemClassification.value);
    this.component.propagate = this.updateItems;
    this.itemsService.update(this.component).toPromise().then((newComponent) => {
      this.dialogRef.close(newComponent);
      this.snackBar.open('Component was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Item could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.itemsService.getItem(this.component._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }

}
