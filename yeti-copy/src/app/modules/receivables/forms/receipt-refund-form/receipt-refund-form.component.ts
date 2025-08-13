import {Component, Input, OnInit, ViewChild} from '@angular/core';
import {PaymentMethodModel, ReceiptModel} from '../../models';
import {BankModel} from '../../../banking/models/bank.model';
import {Country} from '../../../../shared/interfaces';
import {FormsService} from '../../../vendors/forms/forms.service';
import {ReceiptsFormsService} from '../receipts-forms.service';
import {MatSlider} from '@angular/material/slider';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {Validators} from '@angular/forms';

@Component({
  selector: 'app-receipt-refund-form',
  templateUrl: './receipt-refund-form.component.html',
  styleUrls: ['./receipt-refund-form.component.scss']
})
export class ReceiptRefundFormComponent implements OnInit {

  @ViewChild('setBillingAddressSlider') setBillingAddressSlider: MatSlideToggle;

  @Input() formGroup: FormGroupTyped<Partial<ReceiptModel>>;
  @Input() receipt: ReceiptModel;
  @Input() banks: BankModel[];
  @Input() paymentMethods: PaymentMethodModel[];
  @Input() countries: Country[];

  methodBankOptions: BankModel[];

  applyToOrder: boolean;

  refundAmount: number;

  constructor(private formsService: ReceiptsFormsService) { }

  ngOnInit(): void {
    this.formGroup.get('method').enable();
    this.refundAmount = this.receipt.unapplied;
    this.formGroup.get('method').setValue('CHECK');
    this.formGroup.get('amounttotal').addValidators(Validators.max(this.receipt.unapplied));
    this.onPaymentMethodChange();
    if (this.receipt.orders) {
      const unappliedAmounts = [];
      this.receipt.orders.forEach((order) => {
        const orderForm = this.formsService.getRefundOrderForm();
        orderForm.get('ordno').setValue(order.ordno);
        orderForm.get('amount').setValue(order.amount);
        orderForm.get('unapplied').setValue(order.unapplied);
        orderForm.get('amount').setValidators([Validators.required, Validators.min(0), Validators.max(this.receipt.unapplied)]);
        (this.formGroup.get('orders') as FormArray).push(orderForm);
      });
      (this.formGroup.get('orders') as FormArray).controls.forEach((ctrl) => {
        if (ctrl.get('unapplied').value > 0) {
          unappliedAmounts.push(true);
        } else {
          unappliedAmounts.push(false);
        }
      });
      this.applyToOrder = unappliedAmounts.includes(true);
    } else {
      this.applyToOrder = false;
    }
  }

  setBillingAddress(e) {
    this.formGroup.get('payto').setValue(this.receipt.custname);
    if (e === true) {
      this.formGroup.get('billingAddress').patchValue(this.receipt.billingAddress);
      this.formGroup.get('billingAddress').disable();
    } else {
      this.formGroup.get('billingAddress').reset();
      this.formGroup.get('billingAddress').enable();
    }

  }

  onAmountChange(formGroup) {
    this.refundAmount = 0;
    (this.formGroup.get('orders') as FormArray).controls.forEach((ctrl) => {
      if (ctrl.get('unapplied').value > 0) {
        this.refundAmount += ctrl.get('amount').value;
      }
    });
    this.formGroup.get('amounttotal').setValue(this.refundAmount);
  }

  onPaymentMethodChange() {
    this.methodBankOptions = [];
    this.banks.forEach((bank) => {
      bank.method.forEach((method) => {
        if (method === this.formGroup.get('method').value) {
          this.methodBankOptions.push(bank);
        }
      });
    });
  }

}
