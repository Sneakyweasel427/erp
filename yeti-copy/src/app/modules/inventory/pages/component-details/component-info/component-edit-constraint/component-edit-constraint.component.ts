import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CategoriesModel, ItemModel } from '../../../../models';
import { CategoriesService, ItemsService } from '../../../../services';
import { ItemFormsService } from '../../../../forms/item-forms.service';
import { Constraint } from '../../../../models/item.model';

interface ModalData {
  component: ItemModel;
  constraint: Constraint;
}
@Component({
  selector: 'app-component-edit-constraint',
  templateUrl: './component-edit-constraint.component.html',
  styleUrls: ['./component-edit-constraint.component.scss']
})
export class ComponentEditConstraintComponent implements OnInit {

  loading: boolean;
  component: ItemModel;
  categories: CategoriesModel[];
  formGroup: FormGroup;
  errorMessage: string;
  constructor(public dialogRef: MatDialogRef<ComponentEditConstraintComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private categoriesService: CategoriesService,
              private itemsService: ItemsService, private snackBar: MatSnackBar, private formsService: ItemFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.formGroup = this.formsService.getConstraintForm();
    this.formGroup.patchValue(this.modalData.constraint);
    const componentId = this.modalData.component instanceof (ItemModel) ? this.modalData.component._id : this.modalData.component;
    this.itemsService.getItem(componentId, {lock: 'true'}).toPromise().then((component) => {
      this.component = component;
      this.fetchFormsRequiredData();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error?.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.categoriesService.getCategories().pipe(tap((categories) => this.categories = categories)),
    ]).toPromise().then(() => {
      const constraint = this.categories.find((category) => category._id === this.modalData.constraint.classCategory);
      this.categories = [];
      this.categories.push(constraint);
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.loading = true;
    const constraintIndex = this.component.constraints.findIndex((c) => c.classCategory === this.formGroup.get('classCategory').value);
    this.component.constraints[constraintIndex] = this.formGroup.value;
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
