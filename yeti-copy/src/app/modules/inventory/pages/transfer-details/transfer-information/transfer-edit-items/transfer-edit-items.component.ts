import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ItemLocationModel, TransferModel } from '../../../../models';
import { ItemsService, TransfersService } from '../../../../services';
import { TransferFormsService } from '../../../../forms/transfer-forms.service';

interface ModalData {
  transfer: TransferModel;
}

@Component({
  selector: 'app-transfer-edit-items',
  templateUrl: './transfer-edit-items.component.html'
})
export class TransferEditItemsComponent implements OnInit {

  formItems: FormGroupTyped<Partial<TransferModel>>;
  transfer: TransferModel;
  itemLocations: ItemLocationModel[];

  loading: boolean;
  errorMessage: string;

  constructor(private dialogRef: MatDialogRef<TransferEditItemsComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar,
              private transferFormsService: TransferFormsService, private itemsService: ItemsService, private transfersService: TransfersService) { }

  ngOnInit() {
    this.loading = true;

    this.formItems = this.transferFormsService.getItemsForm();

    this.transfersService.getTransfer(this.modalData.transfer._id, {lock: 'true'}).toPromise().then((transfer: TransferModel) => {
      this.transfer = transfer;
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
      this.transfer.items.forEach(() => (this.formItems.get('items') as FormArray).push(this.transferFormsService.getLineItemForm()));
      this.formItems.patchValue(this.transfer);
    }).catch((res: any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    this.formItems.markAllAsTouched();
    if (this.formItems.invalid) { return; }
    this.loading = true;

    this.transfersService.update(this.transfer).toPromise().then((newTransfer: TransferModel) => {
      this.dialogRef.close(newTransfer);
      this.snackBar.open('Transfer items were updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Transfer items could not be updated. Try again later.';
    }).finally(() => this.loading = false);

  }

  cancel(): void {
   this.transfersService.getTransfer(this.transfer._id, {lock: 'false'}).toPromise();
   this.dialogRef.close();
  }

}
