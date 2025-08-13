import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, of } from 'rxjs';
import { tap } from 'rxjs/operators';

import { PaymentsApFormsService } from '../../../forms/paymentsap-forms.service';
import { PaymentApModel } from '../../../models/paymentap.model';
import { PaymentApService } from '../../../services/paymentsap.service';
import { PaymentMethodModel } from '../../../models/payment-method.model';
import { PaymentMethodsService } from '../../../services/payment-methods.service';
import { VendorsService } from '../../../../vendors/services';
import { Country } from '../../../../../shared/interfaces';
import { CountriesService } from '../../../../../shared/services';
import { VendorModel } from '../../../../vendors/models';
import { GlAccountModel } from '../../../../gl/models/gl-account.model';
import { GlAccountsService } from '../../../../gl/services/gl-accounts.service';
import { BankModel } from '../../../../banking/models/bank.model';
import { BanksService } from '../../../../banking/services/banks.service';

interface ModalData {
  payment: PaymentApModel | string;
}

@Component({
  selector: 'app-paymentap-edit-basic-info',
  templateUrl: './paymentap-edit-basic-info.component.html'
})
export class PaymentApEditBasicInfoComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  payment: PaymentApModel;
  vendor: VendorModel;
  banks: BankModel[];
  glAccounts: GlAccountModel[];
  miscExpenseAccount: GlAccountModel;
  paymentMethods: PaymentMethodModel[];
  countries: Country[];

  formDetails: FormGroupTyped<Partial<PaymentApModel>>;
  formBasicInfo: FormGroupTyped<Partial<PaymentApModel>>;

  constructor(private dialogRef: MatDialogRef<PaymentApEditBasicInfoComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private snackBar: MatSnackBar, private paymentsService: PaymentApService, private formsService: PaymentsApFormsService,
              private banksService: BanksService, private paymentMethodsService: PaymentMethodsService, private glaService: GlAccountsService,
              private countriesService: CountriesService, private vendorsService: VendorsService, private changeDetectorRef: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.loading = true;
    this.formDetails = this.formsService.getDetailsForm();
    this.formBasicInfo = this.formsService.getBasicInfoForm();

    const paymentId = this.modalData.payment instanceof PaymentApModel ? this.modalData.payment._id : this.modalData.payment;

    forkJoin([
      this.paymentsService.getPayment(paymentId, {lock: 'true'}).pipe(tap((payment) => this.payment = payment)),
      this.banksService.getBanks().pipe(tap((banks) => this.banks = banks)),
      this.paymentMethodsService.getPaymentMethods().pipe(tap((paymentMethods) => this.paymentMethods = paymentMethods)),
      this.glaService.getGlAccounts().pipe(tap((glAccounts) => this.glAccounts = glAccounts)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ]).toPromise().then(() => {
      if (this.payment.bills) {
        this.payment.bills.forEach((bill) => {
          const control = this.formsService.getNewBillForm();
          (this.formDetails.get('bills') as FormArray).push(control);
        });
      }
      if (this.payment.payments) {
        this.payment.payments.forEach((payment) => {
          const control = this.formsService.getNewPaymentForm();
          (this.formDetails.get('payments') as FormArray).push(control);
        });
      }
      if (this.payment.credits) {
        this.payment.credits.forEach((credit) => {
          const control = this.formsService.getNewCreditForm();
          (this.formDetails.get('credits') as FormArray).push(control);
        });
      }
      if (this.payment.misc) {
        this.payment.misc.forEach((misc) => {
          const control = this.formsService.getNewMiscForm();
          (this.formDetails.get('misc') as FormArray).push(control);
        });
      }
      this.formDetails.patchValue(this.payment);
    }).catch((res) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
      this.dialogRef.close();
    }).finally(() => {
      this.vendorsService.getVendor(this.payment.vendno).toPromise().then((vendor) => {
        this.vendor = vendor;
        this.miscExpenseAccount = this.glAccounts.find((a) => a._id === this.vendor.glprocessing.glaccount);
      }).catch((res) => {
        const errorMessage = res.error?.message ? res.error.message : 'There was an error';
        this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
        this.dialogRef.close();
      }).finally(() => {
        this.formBasicInfo.patchValue(this.payment);
        this.loading = false;
        this.changeDetectorRef.detectChanges();
      });
    });
  }

  resetFormBasicInfo() {
    (this.formDetails.get('misc') as FormArray).clear();
    (this.formDetails.get('bills') as FormArray).clear();
    (this.formDetails.get('credits') as FormArray).clear();
    (this.formDetails.get('purchases') as FormArray).clear();
    (this.formDetails.get('payments') as FormArray).clear();
    this.formDetails.reset();
  }

  onDocumentAmountChange(e) {
    if (e.type === 'bills') {
      const amount = e.formGroup.get('amount').value;
      (this.formDetails.get('bills') as FormArray).controls[e.index].get('amount').setValue(amount);
    }
    if (e.type === 'credits') {
      (this.formDetails.get('credits') as FormArray).controls[e.index].get('amount').setValue(e.formGroup.get('amount').value);
    }
    if (e.type === 'payments') {
      (this.formDetails.get('payments') as FormArray).controls[e.index].get('amount').setValue(e.formGroup.get('amount').value);
    }
  }

  save() {
    if (this.formBasicInfo.get('amounttotal').value <= -0.01 ) {
      this.snackBar.open('Amount total for this payment cannot be less than 0', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
      return;
    }

    if (this.formDetails.invalid || this.formBasicInfo.invalid) {
      this.formDetails.markAllAsTouched();
      this.formBasicInfo.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.payment.hydrate(this.formBasicInfo.value);
    this.payment.hydrate(this.formDetails.value);

    this.paymentsService.update(this.payment).toPromise().then(() => {
      this.dialogRef.close(this.payment);
      this.snackBar.open('PaymentAp was updated successfully', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch((res) => {
      this.errorMessage = res.error?.message || 'PaymentAp could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.paymentsService.getPayment(this.payment._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }
}
