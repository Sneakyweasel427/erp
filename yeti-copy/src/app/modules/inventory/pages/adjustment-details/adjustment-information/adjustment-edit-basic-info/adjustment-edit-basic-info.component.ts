import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';

import { AdjustmentModel } from '../../../../models';
import { AdjustmentFormsService } from '../../../../forms/adjustment-forms.service';
import { AdjustmentsService } from '../../../../services';

interface ModalData {
  adjustment: AdjustmentModel;
}

@Component({
  selector: 'app-adjustment-edit-basic-info',
  templateUrl: './adjustment-edit-basic-info.component.html'
})
export class AdjustmentEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  adjustment: AdjustmentModel;

  formBasicInfo: FormGroupTyped<Partial<AdjustmentModel>>;

  constructor(private dialogRef: MatDialogRef<AdjustmentEditBasicInfoComponent>, private adjustmentFormsService: AdjustmentFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private adjustmentsService: AdjustmentsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.formBasicInfo = this.adjustmentFormsService.getBasicInfoForm();

    const adjustmentId = this.modalData.adjustment instanceof AdjustmentModel ? this.modalData.adjustment._id : this.modalData.adjustment;

    this.adjustmentsService.getAdjustment(adjustmentId, {lock: 'true'}).pipe(tap((adjustment: AdjustmentModel) => this.adjustment = adjustment)).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.adjustment);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  cancel(): void {
    this.adjustmentsService.getAdjustment(this.adjustment._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  save() {
    if (this.formBasicInfo.invalid) {
      this.formBasicInfo.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.adjustment.hydrate(this.formBasicInfo.value);
    this.adjustmentsService.update(this.adjustment).toPromise().then(() => {
      this.dialogRef.close(this.adjustment);
      this.snackBar.open('Adjustment was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error.message : 'Adjustment could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

}
