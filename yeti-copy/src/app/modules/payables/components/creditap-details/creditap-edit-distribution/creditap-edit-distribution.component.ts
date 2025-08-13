import { Component, Inject, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { forkJoin } from 'rxjs';

import { Distribution } from '../../../models/bill.model';
import { CreditApModel } from '../../../models/creditsap.model';
import { CreditApService } from '../../../services/creditsap.service';
import { CreditsApFormsService } from '../../../forms/creditsap-forms.service';
import { GlAccountModel } from '../../../../gl/models/gl-account.model';
import { GlAccountsService } from '../../../../gl/services/gl-accounts.service';

interface ModalData {
  credit: CreditApModel | string;
}

@Component({
  selector: 'app-creditap-edit-distribution',
  templateUrl: './creditap-edit-distribution.component.html'
})
export class CreditApEditDistributionComponent implements OnInit {
  form: FormGroupTyped<Partial<CreditApModel>>;

  loading: boolean;
  errorMessage: string;

  credit: CreditApModel;
  glAccounts: GlAccountModel[];

  constructor(private dialogRef: MatDialogRef<CreditApEditDistributionComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private snackBar: MatSnackBar, private creditService: CreditApService, private formsService: CreditsApFormsService,
              private glService: GlAccountsService) {}

  ngOnInit(): void {
    this.loading = true;
    const creditId = this.modalData.credit instanceof  CreditApModel ? this.modalData.credit._id : this.modalData.credit;

    forkJoin([
      this.glService.getGlAccounts().pipe(tap((glAccounts) => this.glAccounts = glAccounts)),
      this.creditService.getCreditAp(creditId, {lock: 'true'}).pipe(tap((credit) => this.credit = credit))])
      .toPromise().then(() => {
      this.form = this.formsService.getDistributionForm();
      this.form.patchValue(this.credit);
      const distributionList = this.form.get('distribution') as FormArrayTyped<Distribution>;
      this.credit.distribution
        .forEach((distribution) => {
          const control = this.formsService.getNewDistributionForm();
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
    this.credit.hydrate(this.form.value);
    this.creditService.update(this.credit).toPromise().then((bill) => {
      this.dialogRef.close(bill);
      this.snackBar.open('Credit Distribution was updated successfully', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch(() => {
      this.errorMessage = 'Credit Distribution could not be updated.Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.creditService.getCreditAp(this.credit._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
