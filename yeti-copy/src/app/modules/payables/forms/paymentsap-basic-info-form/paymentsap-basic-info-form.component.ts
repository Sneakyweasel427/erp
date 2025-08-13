import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MatSlideToggle } from '@angular/material/slide-toggle';

import { Country } from '../../../../shared/interfaces';
import { VendorModel } from '../../../vendors/models';
import { PaymentMethodModel } from '../../models/payment-method.model';
import { BankModel } from '../../../banking/models/bank.model';
import { MatSelect } from '@angular/material/select';

@Component({
  selector: 'app-paymentsap-basic-info-form',
  templateUrl: './paymentsap-basic-info-form.component.html'
})
export class PaymentsapBasicInfoFormComponent implements OnInit, AfterViewInit {

  @ViewChild('setBillingSlider') setBillingSlider: MatSlideToggle;
  @ViewChild('discTypeSelect') discTypeSelect: MatSelect;

  @Input() formGroup: UntypedFormGroup;
  @Input() vendor: VendorModel;
  @Input() banks: BankModel[];
  @Input() paymentMethods: PaymentMethodModel[];
  @Input() countries: Country[];

  @Output() paymentTypeChanged: EventEmitter<any> = new EventEmitter<any>();

  paymentTypes = ['PAYMENT', 'REFUND'];
  filteredPaymentMethods: PaymentMethodModel[] = [];

  loading: boolean;
  saving: boolean;

  today: Date = new Date();
  addressRequired: boolean;

  constructor(public dialog: MatDialog, private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit() {
    if (!this.formGroup.get('date').value) {
      this.onDateChanged(this.today);
    } else {
      this.onDateChanged(this.mapDatePickerValue(this.formGroup.get('date').value));
    }
    if (this.formGroup.get('bankcode').value) {
      const selectedBank = this.banks.find((bank) => bank._id === this.formGroup.get('bankcode').value);
      this.getFilteredPaymentMethods(selectedBank);
      this.toggleDocumentInput(this.formGroup.get('type').value);
    }
    if (!this.formGroup.get('discper').value) {
      this.formGroup.get('discper').setValue(0);
    }
    this.formGroup.addControl('setBilling', new UntypedFormControl());
    this.changeDetectorRef.detectChanges();
  }

  ngAfterViewInit() {
    if (this.formGroup.get('payto').value && (this.formGroup.get('payto').value === this.vendor.vendname)) {
      const paymentAddress = JSON.stringify(
        this.formGroup.get('payto').value + this.formGroup.get('billingAddress.address').value.toString() + this.formGroup.get('billingAddress.city').value.toString() + this.formGroup.get('billingAddress.state').value.toString()
        + this.formGroup.get('billingAddress.zip').value.toString() + this.formGroup.get('billingAddress.country').value.toString() + this.formGroup.get('billingAddress.rdi').value.toString()
        + this.formGroup.get('billingAddress.isValid').value.toString()
      );
      const vendorAddress = JSON.stringify(
        this.vendor.vendname + this.vendor.address.address + this.vendor.address.city + this.vendor.address.state + this.vendor.address.zip
        + this.vendor.address.country + this.vendor.address.rdi + this.vendor.address.isValid
      );

      if ((paymentAddress === vendorAddress)) {
        return this.setBillingSlider.checked = true;
      } else {
        return this.setBillingSlider.checked = false;
      }
    }
    if (this.formGroup.get('discper').value === 0) {
      this.discTypeSelect.value = 'Amount';
    } else {
      this.discTypeSelect.value = 'Percentage';
    }
  }

  onBankSelected(bank) {
    this.formGroup.get('method').setValue('');
    this.formGroup.get('method').markAsUntouched();
    this.toggleDocumentInput(this.formGroup.get('type').value);
    this.getFilteredPaymentMethods(bank);
  }

  getFilteredPaymentMethods(bank) {
    this.filteredPaymentMethods = [];
    if (bank) {
      this.formGroup.get('method').enable();
      bank.method.forEach((method) => {
        const matchedMethod = this.paymentMethods.find((m) => m._id === method);
        this.filteredPaymentMethods.push(matchedMethod);
      });
    } else {
      this.formGroup.get('method').disable();
    }
  }

  setBillingAddress(checked) {
    if (checked) {
      this.formGroup.get('billingAddress').patchValue(this.vendor.address);
      this.formGroup.get('payto').setValue(this.vendor.vendname);
    } else {
      this.formGroup.get('payto').reset();
      this.formGroup.get('billingAddress').reset();
    }
  }

  onPaymentTypeChange(type: string) {
    this.formGroup.get('bankcode').setValue('');
    this.formGroup.get('bankcode').markAsUntouched();
    this.formGroup.get('bankcode').updateValueAndValidity();
    this.formGroup.get('method').setValue('');
    this.formGroup.get('method').markAsUntouched();
    this.formGroup.get('method').updateValueAndValidity();
    this.toggleDocumentInput(type);
    this.paymentTypeChanged.emit();
  }

  toggleDocumentInput(type: string) {
    if (this.formGroup.get('method').value === 'CREDITCARD' ||
      this.formGroup.get('method').value === 'WIRETRANSFER' ||
      (this.formGroup.get('method').value === 'MANCHECK' && type === 'PAYMENT') ||
      (this.formGroup.get('method').value === 'CHECK' && type === 'REFUND')) {
      this.formGroup.get('document').enable();
      this.formGroup.get('document').setValidators(Validators.required);
      this.formGroup.get('document').markAsUntouched();
      this.formGroup.get('document').updateValueAndValidity();
    } else {
      this.formGroup.get('document').disable();
      this.formGroup.get('document').setValue('');
      this.formGroup.get('document').clearValidators();
    }
  }

  onPaymentMethodChange(payment: string) {
    this.toggleDocumentInput(this.formGroup.get('type').value);

    if (payment === 'CHECK' && this.formGroup.get('type').value === 'PAYMENT') {
      this.onDateChanged(this.today);
      this.formGroup.addControl('billingAddress', new UntypedFormGroup({
        address: new UntypedFormControl('', Validators.required),
        city: new UntypedFormControl('', Validators.required),
        state: new UntypedFormControl('', Validators.required),
        zip: new UntypedFormControl('', Validators.required),
        country: new UntypedFormControl('', Validators.required),
        notes: new UntypedFormControl(''),
        rdi: new UntypedFormControl(''),
        isValid: new UntypedFormControl('')
      }));
      this.addressRequired = true;
      this.changeDetectorRef.detectChanges();
     } else {
      this.formGroup.removeControl('billingAddress');
      this.formGroup.get('payto').reset();
      this.addressRequired = false;
    }
  }

  onAmountChanged() {
    this.formGroup.get('amounttotal').setValue(this.formGroup.get('amount').value - this.formGroup.get('discamt').value);
  }

  calculateDiscount(type: string) {
    let discAmount = 0;
    if (type === 'Percentage') {
      discAmount = (this.formGroup.get('amount').value * this.formGroup.get('discper').value) / 100;
      this.formGroup.get('discamt').setValue(discAmount);
    }
    this.onAmountChanged();
  }

  onDiscountTypeChange() {
    this.formGroup.get('discper').setValue(0);
    this.formGroup.get('discamt').setValue(0);
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(value) {
    if (value) {
      this.formGroup.get('date').setValue(new Date(value).getTime() / 1000);
    } else {
      this.formGroup.get('date').setValue(value);
    }
  }
}
