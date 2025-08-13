import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { VendorModel } from '../../../models';
import { FormsService } from '../../../forms/forms.service';
import { VendorsService } from '../../../services';

interface ModalData {
  vendor: VendorModel | string;
}

@Component({
  selector: 'app-vendor-edit-purchasing',
  templateUrl: './vendor-edit-purchasing.component.html'
})
export class VendorEditPurchasingComponent implements OnInit {


  formPurchasing: FormGroupTyped<Partial<VendorModel>>;
  loading: boolean;
  errorMessage: string;

  vendor: VendorModel;

  constructor(private dialogRef: MatDialogRef<VendorEditPurchasingComponent>, private vendorFormService: FormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private vendorsService: VendorsService, private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.loading = true;
    const vendorId = this.modalData.vendor instanceof VendorModel ? this.modalData.vendor._id : this.modalData.vendor;
    this.formPurchasing = this.vendorFormService.getVendorPurchasingForm();

    forkJoin([
      this.vendorsService.getVendor(vendorId, {lock: 'true'}).pipe(tap((vendor) => this.vendor = vendor)),
    ]).toPromise().then(() => {
      this.formPurchasing.patchValue(this.vendor);
      this.formPurchasing.markAllAsTouched();
    }).catch(() => {
      this.snackBar.open('Cannot fetch vendor purchasing settings', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.vendorsService.getVendor(this.vendor._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }

  save() {
    if (this.formPurchasing.invalid) {
      return;
    }
    this.loading = true;
    this.vendor.hydrate(this.formPurchasing.value);
    this.vendorsService.update(this.vendor).toPromise().then(() => {
      this.dialogRef.close(this.vendor);
      this.snackBar.open('Vendor was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch(() => {
      this.errorMessage = 'Vendor could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }
}
