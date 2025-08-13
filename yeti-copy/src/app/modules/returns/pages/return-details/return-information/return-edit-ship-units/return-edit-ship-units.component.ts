import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ReturnModel } from '../../../../models/return.model';
import { ReturnsService } from '../../../../services/returns.service';
import { ReturnFormsService } from '../../../../forms/return-forms.service';

interface ModalData {
  rma: ReturnModel | string;
}

@Component({
  selector: 'app-return-edit-ship-units',
  templateUrl: './return-edit-ship-units.component.html'
})
export class ReturnEditShipUnitsComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  rma: ReturnModel;
  formShipUnits: FormGroupTyped<Partial<ReturnModel>>;

  constructor(private returnsService: ReturnsService, private snackBar: MatSnackBar, private dialogRef: MatDialogRef<ReturnEditShipUnitsComponent>,
              @Inject(MAT_DIALOG_DATA) private modalData: ModalData, private returnFormsService: ReturnFormsService) { }

  ngOnInit() {
    this.loading = true;
    this.formShipUnits = this.returnFormsService.getShipUnitsForm();

    const rmaId = this.modalData.rma instanceof ReturnModel ? this.modalData.rma._id : this.modalData.rma;
    this.returnsService.getRma(rmaId, {lock: 'true'}).toPromise().then((rma) => {
      this.rma = rma;
      this.rma.shipunits.forEach((shipUnit) => {
        const shipUnitForm = this.returnFormsService.getNewShipUnitsForm(shipUnit);
        (this.formShipUnits.get('shipunits') as FormArray).push(shipUnitForm);
      });
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error?.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);

  }

  save() {
    if (this.formShipUnits.invalid) {
      this.formShipUnits.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.rma.hydrate(this.formShipUnits.value);
    this.returnsService.update(this.rma).toPromise().then((updatedRma: ReturnModel) => {
      this.dialogRef.close(updatedRma);
      this.snackBar.open('Return was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Return could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.returnsService.getRma(this.rma._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
