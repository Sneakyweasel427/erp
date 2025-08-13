import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { AdjustmentModel, ItemLocationModel } from '../../../../models';
import { AdjustmentsService, ItemsService } from '../../../../services';
import { AdjustmentFormsService } from '../../../../forms/adjustment-forms.service';

interface ModalData {
  adjustment: AdjustmentModel;
}

@Component({
  selector: 'app-adjustment-edit-items',
  templateUrl: './adjustment-edit-items.component.html'
})
export class AdjustmentEditItemsComponent implements OnInit {

  formItems: FormGroupTyped<Partial<AdjustmentModel>>;
  adjustment: AdjustmentModel;
  itemLocations: ItemLocationModel[];

  loading: boolean;
  errorMessage: string;

  constructor(private dialogRef: MatDialogRef<AdjustmentEditItemsComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar,
              private adjustmentFormsService: AdjustmentFormsService, private itemsService: ItemsService, private adjustmentsService: AdjustmentsService) { }

  ngOnInit() {
    this.loading = true;

    this.formItems = this.adjustmentFormsService.getItemsForm();

    this.adjustmentsService.getAdjustment(this.modalData.adjustment._id, {lock: 'true'}).toPromise().then((adjustment: AdjustmentModel) => {
      this.adjustment = adjustment;
      this.fetchFormsRequiredData();
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    });
  }

  fetchFormsRequiredData() {
    forkJoin([
      this.itemsService.getItemsLocations().pipe(tap((itemLocations: ItemLocationModel[]) => this.itemLocations = itemLocations))
    ]).toPromise().then(() => {
      this.adjustment.items.forEach(() => (this.formItems.get('items') as FormArray).push(this.adjustmentFormsService.getLineItemForm()));
      this.formItems.patchValue(this.adjustment);
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    this.formItems.markAllAsTouched();
    if (this.formItems.invalid) { return; }
    this.loading = true;

    this.adjustmentsService.update(this.adjustment).toPromise().then((newAdjustment: AdjustmentModel) => {
      this.dialogRef.close(newAdjustment);
      this.snackBar.open('Adjustment items were updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Adjustment items could not be updated. Try again later.';
    }).finally(() => this.loading = false);

  }

  cancel(): void {
    this.adjustmentsService.getAdjustment(this.adjustment._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
