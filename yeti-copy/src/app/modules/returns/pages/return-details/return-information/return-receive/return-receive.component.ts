import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, Subscription } from 'rxjs';
import { tap } from 'rxjs/operators';

import { ReturnItem, ReturnModel } from '../../../../models/return.model';
import { ReturnFormsService } from '../../../../forms/return-forms.service';
import { ReturnsService } from '../../../../services/returns.service';
import { SharedValidators } from 'src/app/shared/shared.validators';

interface ModalData {
  rma: ReturnModel | string;
}

@Component({
  selector: 'app-return-received',
  templateUrl: './return-receive.component.html'
})
export class ReturnReceiveComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  rma: ReturnModel;
  returnItems: ReturnItem[] = [];

  formReceive: FormGroupTyped<Partial<ReturnModel>>;
  formChangesSub: Subscription;

  constructor(private dialogRef: MatDialogRef<ReturnReceiveComponent>, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private returnFormsService: ReturnFormsService, private returnsService: ReturnsService, private snackBar: MatSnackBar,
              private sharedValidators: SharedValidators) { }

  ngOnInit() {
    this.loading = true;
    this.formReceive = this.returnFormsService.getItemsForm();

    const rmaId = this.modalData.rma instanceof ReturnModel ? this.modalData.rma._id : this.modalData.rma;

    forkJoin([
      this.returnsService.getRma(rmaId, {lock: 'true'}).pipe(tap((rma: ReturnModel) => this.rma = rma))
    ]).toPromise().then(() => {
      this.rma.items.forEach((rmaItem: ReturnItem, i) => {
        if (rmaItem.qtyreturn > 0) {
          const itemForm = this.returnFormsService.getNewReceivedItemForm(rmaItem);
          itemForm.patchValue(rmaItem);
          this.returnItems.push(rmaItem);
          (this.formReceive.get('items') as FormArray).push(itemForm);
        }
      });
      (this.formReceive.get('items') as FormArray).addValidators(this.sharedValidators.validateReceivedItems);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error?.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  cancel(): void {
    this.returnsService.getRma(this.rma._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

  markAsReceived() {
    if (this.formReceive.invalid) {
      this.formReceive.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.rma.hydrate(this.formReceive.value);
    this.returnsService.receive(this.rma).toPromise().then((updatedRma: ReturnModel) => {
      this.dialogRef.close(updatedRma);
      this.snackBar.open('Return was successfully updated', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Return could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }
}
