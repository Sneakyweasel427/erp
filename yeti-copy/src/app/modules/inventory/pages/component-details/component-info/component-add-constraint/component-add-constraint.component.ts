import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CategoriesModel, ItemModel } from '../../../../models';
import { CollectionHandler } from '../../../../../../core/models/collection-handler.model';
import { CategoriesService, ItemsService } from '../../../../services';
import { Constraint } from '../../../../models/item.model';
import { ItemFormsService } from '../../../../forms/item-forms.service';

interface ModalData {
  component: ItemModel;
}
@Component({
  selector: 'app-component-add-constraint',
  templateUrl: './component-add-constraint.component.html',
  styleUrls: ['./component-add-constraint.component.scss']
})
export class ComponentAddConstraintComponent implements OnInit {

  loading: boolean;
  collection: CollectionHandler<CategoriesModel>;
  component: ItemModel;
  categories: CategoriesModel[] = [];
  formGroup: FormGroup;
  errorMessage: string;
  constructor(public dialogRef: MatDialogRef<ComponentAddConstraintComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private categoriesService: CategoriesService,
              private itemsService: ItemsService, private snackBar: MatSnackBar, private formsService: ItemFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.formGroup = this.formsService.getConstraintForm();
    this.collection = this.categoriesService.getCollectionHandler();
    const componentId = this.modalData.component instanceof (ItemModel) ? this.modalData.component._id : this.modalData.component;
    this.itemsService.getItem(componentId, {lock: 'true'}).toPromise().then((component) => {
      this.component = component;
      this.collection.setFilter(`type eq 'COMPONENT' and _id ne ${this.component.class.category}`);
      this.collection.request().then((results: CategoriesModel[]) => {
        if (this.component.constraints) {
          results.forEach((result) => {
            const alreadyDefined = this.component.constraints.find((constraint: Constraint) => constraint.classCategory === result._id);
            if (!alreadyDefined) {
              this.categories.push(result);
            }
          });
        } else {
          this.categories = results;
        }
      }).catch((res: any) => {
        this.dialogRef.close();
        this.snackBar.open(res.error?.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
      }).finally(() => this.loading = false);
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error?.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  save() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.component.constraints.push(this.formGroup.value);
    this.itemsService.update(this.component).toPromise().then((newComponent) => {
      this.dialogRef.close(newComponent);
      this.snackBar.open('Component was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Component could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.itemsService.getItem(this.component._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
