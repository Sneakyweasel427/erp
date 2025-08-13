import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { FormsService } from '../../../forms/forms.service';
import { VendorsService } from '../../../services';
import { PaymentTermsService } from '../../../../customers/services';
import { VendorModel } from '../../../models';
import { PaymentTermModel } from '../../../../customers/models';
import { GlProcessingModel } from '../../../../gl/models/gl-processing.model';
import { GlAccountModel } from '../../../../gl/models/gl-account.model';
import { BanksService } from '../../../../banking/services/banks.service';
import { GlProcessingService } from '../../../../gl/services/gl-processing.service';
import { GlAccountsService } from '../../../../gl/services/gl-accounts.service';
import { BankModel } from '../../../../banking/models/bank.model';

interface ModalData {
  vendor: VendorModel | string;
}
@Component({
  selector: 'app-vendor-edit-settings',
  templateUrl: './vendor-edit-settings.component.html'
})
export class VendorEditSettingsComponent implements OnInit {


  formSettings: FormGroupTyped<Partial<VendorModel>>;
  loading: boolean;
  errorMessage: string;

  vendor: VendorModel;
  paymentTerms: PaymentTermModel[];
  glProcessing: GlProcessingModel[];
  glAccounts: GlAccountModel[];
  banks: BankModel[];

  constructor(private dialogRef: MatDialogRef<VendorEditSettingsComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private vendorFormService: FormsService, private vendorsService: VendorsService, private snackBar: MatSnackBar,
              private paymentTermsService: PaymentTermsService, private vendorGlProcessingService: GlProcessingService,
              private banksService: BanksService, private vendorGlAccountsService: GlAccountsService) { }

  ngOnInit(): void {
    this.loading = true;
    const vendorId = this.modalData.vendor instanceof VendorModel ? this.modalData.vendor._id : this.modalData.vendor;
    this.formSettings = this.vendorFormService.getVendorSettingsForm();

    forkJoin([
      this.vendorsService.getVendor(vendorId, {lock: 'true'}).pipe(tap((vendor) => this.vendor = vendor)),
      this.paymentTermsService.getPaymentTerms().pipe(tap((paymentTerms: PaymentTermModel[]) => this.paymentTerms = paymentTerms)),
      this.vendorGlProcessingService.getGlProcessing('AP').pipe(tap((glProcessing: GlProcessingModel[]) => this.glProcessing = glProcessing)),
      this.vendorGlAccountsService.getGlAccounts().pipe(tap((glAccounts: GlAccountModel[]) => this.glAccounts = glAccounts)),
      this.banksService.getBanks().pipe(tap((banks: BankModel[]) => this.banks = banks))
    ]).toPromise().then(() => {
      this.formSettings.patchValue(this.vendor);
      this.formSettings.markAllAsTouched();
    }).catch(() => {
      this.snackBar.open('Cannot fetch vendor settings', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.formSettings.invalid) {
      return;
    }
    this.loading = true;
    this.vendor.hydrate(this.formSettings.value);
    this.vendorsService.update(this.vendor).toPromise().then(() => {
      this.dialogRef.close(this.vendor);
      this.snackBar.open('Vendor was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch(() => {
      this.errorMessage = 'Vendor could not be updated. Try again later.';
    }).finally(() => this.loading = false);

  }
  cancel(): void {
    this.vendorsService.getVendor(this.vendor._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
