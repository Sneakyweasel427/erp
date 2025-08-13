import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { BillEditBasicInfoComponent } from '../bill-edit-basic-info/bill-edit-basic-info.component';
import { BillsService } from '../../../services/bills.service';
import { BillModel, Distribution } from '../../../models/bill.model';
import { BillsFormsService } from '../../../forms/bills-forms.service';
import { GlAccountModel } from '../../../../gl/models/gl-account.model';
import { GlAccountsService } from '../../../../gl/services/gl-accounts.service';

interface ModalData {
  bill: BillModel | string;
}

@Component({
  selector: 'app-bill-edit-distribution',
  templateUrl: './bill-edit-distribution.component.html'
})
export class BillEditDistributionComponent implements OnInit {
  form: FormGroupTyped<Partial<BillModel>>;

  loading: boolean;
  errorMessage: string;

  bill: BillModel;
  glAccounts: GlAccountModel[];

  constructor(private dialogRef: MatDialogRef<BillEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private snackBar: MatSnackBar, private billsService: BillsService, private billsFormsService: BillsFormsService,
              private glService: GlAccountsService) {}

  ngOnInit(): void {
    this.loading = true;

    const billId = this.modalData.bill instanceof BillModel ? this.modalData.bill._id : this.modalData.bill;
    this.form = this.billsFormsService.getDistributionForm();

    forkJoin([
      this.glService.getGlAccounts().pipe(tap((glAccounts) => this.glAccounts = glAccounts)),
      this.billsService.getBill(billId, {lock: 'true'}).pipe(tap((bill: BillModel) => this.bill = bill))])
    .toPromise().then(() => {
      const distributionList = this.form.get('distribution') as FormArrayTyped<Distribution>;
      this.bill.distribution.forEach((distribution) => {
          const control = this.billsFormsService.getNewDistributionForm();
          control.patchValue(distribution);
          distributionList.push(control);
      });
      this.form.markAllAsTouched();
    }).catch(() => {
      this.dialogRef.close();
      this.snackBar.open('Cannot edit distribution at this time', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;

    this.bill.hydrate(this.form.value);
    this.billsService.update(this.bill).toPromise().then((bill) => {
      this.dialogRef.close(bill);
      this.snackBar.open('Bill was updated successfully', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch(() => {
      this.errorMessage = 'Bill could not be updated.Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.billsService.getBill(this.bill._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
