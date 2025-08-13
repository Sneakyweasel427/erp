import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin, merge, of, Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { LayoutService } from '../../../../layout/layout.service';
import { PaymentApModel } from '../../models/paymentap.model';
import { PaymentApService } from '../../services/paymentsap.service';
import { PaymentsApFormsService } from '../../forms/paymentsap-forms.service';
import { PaymentMethodModel } from '../../models/payment-method.model';
import { PaymentMethodsService } from '../../services/payment-methods.service';
import { Country } from '../../../../shared/interfaces';
import { CountriesService } from '../../../../shared/services';
import { VendorModel } from '../../../vendors/models';
import { GlAccountModel } from '../../../gl/models/gl-account.model';
import { BankModel } from '../../../banking/models/bank.model';
import { BanksService } from '../../../banking/services/banks.service';
import { GlAccountsService } from '../../../gl/services/gl-accounts.service';

@Component({
  selector: 'app-paymentap-create',
  templateUrl: './paymentap-create.component.html'
})
export class PagePaymentApCreateComponent implements OnInit, OnDestroy {

  loading: boolean;
  saving: boolean;
  formsChanged: boolean;
  formsChangeSub: Subscription;

  payment: PaymentApModel;
  paymentMethods: PaymentMethodModel[];
  banks: BankModel[];
  glAccounts: GlAccountModel[];
  miscExpenseAccount: GlAccountModel;
  countries: Country[];
  vendor: VendorModel;
  // amount: number;

  formDetails: FormGroupTyped<Partial<PaymentApModel>>;
  formBasicInfo: FormGroupTyped<Partial<PaymentApModel>>;
  formVendor: FormGroupTyped<Partial<PaymentApModel>>;

  constructor(private dialog: MatDialog, private router: Router, private paymentsService: PaymentApService, private formsService: PaymentsApFormsService,
              private snackBar: MatSnackBar, private layoutService: LayoutService, private banksService: BanksService,
              private paymentMethodsService: PaymentMethodsService, private glaService: GlAccountsService, private countriesService: CountriesService) {}

  ngOnInit() {
    this.loading = true;

    this.layoutService.setPageDetails({pageTitle: 'New AP Payment'});

    this.formVendor = this.formsService.getVendorForm();
    this.formBasicInfo = this.formsService.getBasicInfoForm();
    this.formDetails = this.formsService.getDetailsForm();

    this.formsChangeSub = merge(
      this.formVendor.valueChanges,
      this.formBasicInfo.valueChanges,
      this.formDetails.valueChanges
    ).subscribe(() => {
      this.formsChanged = true;
    });

    this.fetchFormsRequiredData().then(() => this.loading = false);
  }

  ngOnDestroy() {
    this.formsChangeSub.unsubscribe();
  }

  fetchFormsRequiredData() {
    return forkJoin([
      this.banksService.getBanks().pipe(tap((banks) => this.banks = banks)),
      this.glaService.getGlAccounts().pipe(tap((glAccounts) => this.glAccounts = glAccounts)),
      this.paymentMethodsService.getPaymentMethods().pipe(tap((paymentMethods) => this.paymentMethods = paymentMethods)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ]).toPromise().catch((res: any) => {
      const snackBarRef = this.snackBar.open(res.error?.message || 'There was an error', 'Retry', {panelClass: ['bg-accent-600', 'text-white']});
      snackBarRef.onAction().toPromise().then(() => this.fetchFormsRequiredData());
    });
  }

  setVendor(vendor) {
    this.vendor = vendor;
    this.formBasicInfo.get('billingAddress').reset();
    this.formBasicInfo.get('payto').reset();
    this.formBasicInfo.get('setBilling').reset();
    this.miscExpenseAccount = this.glAccounts.find((a) => a._id === this.vendor.glprocessing.glaccount);
    this.resetFormBasicInfo();
  }

  resetFormBasicInfo() {
    (this.formDetails.get('misc') as FormArray).clear();
    (this.formDetails.get('bills') as FormArray).clear();
    (this.formDetails.get('credits') as FormArray).clear();
    (this.formDetails.get('purchases') as FormArray).clear();
    (this.formDetails.get('payments') as FormArray).clear();
    this.formDetails.reset();
  }

  cancelPaymentCreate(): void {
    if (this.formsChanged) {
      this.dialog.open(DialogComponent, {
          data: {
            header: 'Are you sure you want to cancel?',
            content: 'Press <b> Yes </b> to cancel payment create.',
            panelClass: 'dialog-size-small',
            buttons: [
              {text: 'No', cssClass: 'bg-primary-100', role: 'cancel'},
              {
                text: 'Yes', color: 'accent', handler: () => {
                  this.router.navigate(['payables/payments/list']);
                }
              }
            ]
          }
        }
      );
    } else {
      this.router.navigate(['payables/payments/list']);
    }
  }

  handleSave() {
    if (this.formDetails.invalid) {
      this.snackBar.open('Unapplied cash for this payment cannot be less than 0', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
      return;
    }
    if (this.formBasicInfo.get('amounttotal').value <= -0.01 ) {
      this.snackBar.open('Amount total for this payment cannot be less than 0.', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
      return;
    }
    this.saving = true;

    const date = Math.floor(this.formBasicInfo.get('date').value);
    this.formBasicInfo.get('date').setValue(date);

    const payment = new PaymentApModel()
      .hydrate(this.formVendor.value)
      .hydrate(this.formDetails.value)
      .hydrate(this.formBasicInfo.value);

    this.paymentsService.create(payment).toPromise().then((newPayment) => {
      setTimeout(() => {
        this.router.navigate([`payables/payments/${newPayment._id}/info`], {});
      });
    }).catch(() => {
      this.snackBar.open('Cannot create the payment at this time', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.saving = false);
  }
}
