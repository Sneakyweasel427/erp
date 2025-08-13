import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { BillModel } from '../../../models/bill.model';
import { BillsService } from '../../../services/bills.service';
import { PaymentTermModel } from '../../../../customers/models';
import { PaymentTermsService } from '../../../../customers/services';
import { ItemLocationModel } from '../../../../inventory/models';
import { ItemsService } from '../../../../inventory/services';
import { BillsFormsService } from '../../../forms/bills-forms.service';


interface ModalData {
  bill: BillModel | string;
}


@Component({
  selector: 'app-bill-edit-basic-info',
  templateUrl: './bill-edit-basic-info.component.html'
})
export class BillEditBasicInfoComponent implements OnInit {

  form: FormGroupTyped<Partial<BillModel>>;
  loading: boolean;
  errorMessage: string;

  bill: BillModel;
  paymentTerms: PaymentTermModel[];
  itemsLocation: ItemLocationModel[];

  constructor(private dialogRef: MatDialogRef<BillEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private snackBar: MatSnackBar, private billsService: BillsService, private billFormsService: BillsFormsService,
              private paymentTermsService: PaymentTermsService, private itemsLocationService: ItemsService) {}

  ngOnInit(): void {
    this.loading = true;
    const billId = this.modalData.bill instanceof BillModel ? this.modalData.bill._id : this.modalData.bill;
    this.form = this.billFormsService.getBasicInfoForm();

    forkJoin([
      this.billsService.getBill(billId, { lock: 'true' }).pipe(tap((bill) => {this.bill = bill; })),
      this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms) => {this.paymentTerms = paymentTerms; })),
      this.itemsLocationService.getItemsLocations().pipe(tap((itemsLocation) => {this.itemsLocation = itemsLocation; }))
    ]).toPromise().then(() => {
      this.form.patchValue(this.bill);
      this.form.markAllAsTouched();
    }).catch(() => {
      this.dialogRef.close();
      this.snackBar.open('Cannot edit bill at this time.', null, {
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
      this.snackBar.open('Bill was updated successfully.', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message ? res.error?.message : 'Bill could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.billsService.getBill(this.bill._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
