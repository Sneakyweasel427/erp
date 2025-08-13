import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ReturnModel} from '../../../../models/return.model';
import { ReturnFormsService } from '../../../../forms/return-forms.service';
import { ReturnsService } from '../../../../services/returns.service';
import { ReceivablesService } from '../../../../../receivables/services';

interface ModalData {
  rma: ReturnModel | string;
}

@Component({
  selector: 'app-return-edit-items',
  templateUrl: './return-edit-items.component.html'
})
export class ReturnEditItemsComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  rma: ReturnModel;
  formItems: FormGroupTyped<Partial<ReturnModel>>;

  constructor(private dialogRef: MatDialogRef<ReturnEditItemsComponent>, private rmaFormsService: ReturnFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private rmasService: ReturnsService, private snackBar: MatSnackBar, private invoicesService: ReceivablesService) { }

  ngOnInit() {
    this.loading = true;
    this.formItems = this.rmaFormsService.getItemsForm();
    const rmaId = this.modalData.rma instanceof ReturnModel ? this.modalData.rma._id : this.modalData.rma;

    forkJoin([
      this.rmasService.getRma(rmaId, {lock: 'true'}).pipe(tap((rma: ReturnModel) => this.rma = rma)),
    ]).toPromise().then(() => {
      this.rma.items.forEach(rmaItem => {
        if (rmaItem.qtyreturn > 0) {
          const itemForm = this.rmaFormsService.getNewItemForm(rmaItem);
          itemForm.patchValue(rmaItem);
          (this.formItems.get('items') as FormArray).push(itemForm);
        }
      });
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error?.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formItems.invalid) {
      this.formItems.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.rma.hydrate(this.formItems.value);
    this.rmasService.update(this.rma).toPromise().then((updatedRma: ReturnModel) => {
      this.dialogRef.close(updatedRma);
      this.snackBar.open('Return was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Return could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.rmasService.getRma(this.rma._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
