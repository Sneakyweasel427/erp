import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';

import { TransferModel } from '../../../../models';
import { TransferFormsService } from '../../../../forms/transfer-forms.service';
import { TransfersService } from '../../../../services';

interface ModalData {
  transfer: TransferModel;
}

@Component({
  selector: 'app-transfer-edit-basic-info',
  templateUrl: './transfer-edit-basic-info.component.html'
})
export class TransferEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  transfer: TransferModel;

  formBasicInfo: FormGroupTyped<Partial<TransferModel>>;

  constructor(private dialogRef: MatDialogRef<TransferEditBasicInfoComponent>, private transferFormsService: TransferFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private transfersService: TransfersService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.formBasicInfo = this.transferFormsService.getBasicInfoForm();

    const transferId = this.modalData.transfer instanceof TransferModel ? this.modalData.transfer._id : this.modalData.transfer;

    this.transfersService.getTransfer(transferId, {lock: 'true'}).pipe(tap((transfer: TransferModel) => this.transfer = transfer)).toPromise().then(() => {
      this.formBasicInfo.patchValue(this.transfer);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  cancel(): void {
    this.transfersService.getTransfer(this.transfer._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  save() {
    if (this.formBasicInfo.invalid) {
      this.formBasicInfo.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.transfer.hydrate(this.formBasicInfo.value);
    this.transfersService.update(this.transfer).toPromise().then(() => {
      this.dialogRef.close(this.transfer);
      this.snackBar.open('Transfer was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error.message : 'Transfer could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

}
