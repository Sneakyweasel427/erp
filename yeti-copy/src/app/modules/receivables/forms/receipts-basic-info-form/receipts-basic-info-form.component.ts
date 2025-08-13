import { AfterViewInit, ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSelect } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

import { CustomerModel } from '../../../customers/models';
import { Country } from '../../../../shared/interfaces';
import {BankModel} from '../../../banking/models/bank.model';
import {PaymentMethodModel} from '../../models';

@Component({
  selector: 'app-receipts-basic-info-form',
  templateUrl: './receipts-basic-info-form.component.html',
  styleUrls: ['./receipts-basic-info-form.component.scss']
})
export class ReceiptsBasicInfoFormComponent implements OnInit {

  @ViewChild('setBillingSlider') setBillingSlider: MatSlideToggle;
  @ViewChild('discTypeSelect') discTypeSelect: MatSelect;

  @Input() formGroup: UntypedFormGroup;
  @Input() customer: CustomerModel;
  @Input() banks: BankModel[];
  @Input() paymentMethods: PaymentMethodModel[];
  @Input() countries: Country[];

  @Output() paymentTypeChanged: EventEmitter<any> = new EventEmitter<any>();

  paymentTypes = ['PAYMENT', 'REFUND', 'APPLY'];
  filteredPaymentMethods: PaymentMethodModel[] = [];

  loading: boolean;
  saving: boolean;

  today: Date = new Date();

  constructor(public dialog: MatDialog, private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit() {
    if (!this.formGroup.get('date').value) {
      this.onDateChanged(this.today);
    } else {
      this.onDateChanged(this.mapDatePickerValue(this.formGroup.get('date').value));
    }
    if (this.formGroup.get('bankid').value) {
      const selectedBank = this.banks.find((bank) => bank._id === this.formGroup.get('bankid').value);
      this.getFilteredPaymentMethods(selectedBank);
      this.toggleDocumentInput(this.formGroup.get('type').value);
    }
    this.changeDetectorRef.detectChanges();
  }



  onBankSelected(bankId) {
    const bank = this.banks.find((b) => b._id === bankId);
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

  onPaymentTypeChange(type: string) {
    if (type === 'APPLY') {

      this.formGroup.get('document').enable();
      this.formGroup.get('document').setValue('APPLY');
      this.formGroup.get('document').updateValueAndValidity();

      this.formGroup.get('bankid').setValue('BANK');
      this.formGroup.get('bankid').clearValidators();
      this.formGroup.get('bankid').updateValueAndValidity();
      

      this.formGroup.get('method').enable();
      this.formGroup.get('method').setValue('CHECK');
      this.formGroup.get('method').clearValidators();
      this.formGroup.get('method').updateValueAndValidity();


      this.formGroup.removeControl('billingAddress');
      this.formGroup.removeControl('payto');

    } else {
      
      this.formGroup.get('document').setValue('');
      this.formGroup.get('document').updateValueAndValidity();

      this.formGroup.get('method').setValidators([Validators.required]);
      this.formGroup.get('method').markAsUntouched();
      this.formGroup.get('method').updateValueAndValidity();

      this.formGroup.get('bankid').setValue('');
      this.formGroup.get('bankid').markAsUntouched();
      this.formGroup.get('bankid').setValidators([Validators.required]);
      this.formGroup.get('bankid').updateValueAndValidity();

      this.formGroup.get('method').setValue('');
      this.formGroup.get('method').markAsUntouched();
      this.formGroup.get('method').updateValueAndValidity();
      this.toggleDocumentInput(type);

    }

    this.paymentTypeChanged.emit();
  }

  toggleDocumentInput(type: string) {
    if (this.formGroup.get('method').value === 'CASH' ||
      this.formGroup.get('method').value === 'WIRETRANSFER' ||
      (this.formGroup.get('method').value === 'CHECK' && type === 'PAYMENT')) {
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

    if (payment === 'CHECK' && this.formGroup.get('type').value === 'REFUND') {
      this.onDateChanged(this.today);
      this.formGroup.addControl('payto', new UntypedFormControl('', Validators.required));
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
      this.setBillingAddress(true);
      this.changeDetectorRef.detectChanges();
    } else {
      this.formGroup.removeControl('billingAddress');
      this.formGroup.removeControl('payto');
    }
  }

  setBillingAddress(e) {
    this.formGroup.get('payto').setValue(this.customer.custname);
    if (e === true) {
      this.formGroup.get('billingAddress').patchValue(this.customer.billing);
      this.formGroup.get('billingAddress').disable();
    } else {
      this.formGroup.get('billingAddress').reset();
      this.formGroup.get('billingAddress').enable();
    }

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
