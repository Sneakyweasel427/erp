import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { PaymentTermsService } from '../../../../customers/services';
import { ItemLocationModel } from '../../../../inventory/models';
import { ItemsService } from '../../../../inventory/services';
import { CreditApModel } from '../../../models/creditsap.model';
import { CreditApService } from '../../../services/creditsap.service';
import { CreditsApFormsService } from '../../../forms/creditsap-forms.service';


interface ModalData {
  credit: CreditApModel | string;
}


@Component({
  selector: 'app-creditap-edit-basic-info',
  templateUrl: './creditsap-edit-basic-info.component.html'
})
export class CreditsApEditBasicInfoComponent implements OnInit {

  form: FormGroupTyped<Partial<CreditApModel>>;
  loading: boolean;
  errorMessage: string;

  credit: CreditApModel;
  itemsLocation: ItemLocationModel[];

  constructor(private dialogRef: MatDialogRef<CreditsApEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private snackBar: MatSnackBar, private creditsService: CreditApService, private formsService: CreditsApFormsService,
              private paymentTermsService: PaymentTermsService, private itemsLocationService: ItemsService) {}

  ngOnInit(): void {
    this.loading = true;
    const creditId = this.modalData.credit instanceof CreditApModel ? this.modalData.credit._id : this.modalData.credit;
    this.form = this.formsService.getBasicInfoForm();

    forkJoin([
      this.creditsService.getCreditAp(creditId, { lock: 'true' }).pipe(tap((credit) => {this.credit = credit; })),
      this.itemsLocationService.getItemsLocations().pipe(tap((itemsLocation) => {this.itemsLocation = itemsLocation; }))
    ]).toPromise().then(() => {
      this.form.patchValue(this.credit);
      this.form.markAllAsTouched();
    }).catch(() => {
      this.dialogRef.close();
      this.snackBar.open('Cannot edit credit at this time.', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;

    this.credit.hydrate(this.form.value);
    this.creditsService.update(this.credit).toPromise().then((credit) => {
      this.dialogRef.close(credit);
      this.snackBar.open('Credit was updated successfully.', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Credit could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.creditsService.getCreditAp(this.credit._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
