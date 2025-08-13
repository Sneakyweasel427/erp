import {Component, Input, OnInit} from '@angular/core';
import {CreditModel} from '../../models';

@Component({
  selector: 'app-credit-confirmation-form',
  templateUrl: './credit-confirmation-form.component.html',
  styleUrls: ['./credit-confirmation-form.component.scss']
})
export class CreditConfirmationFormComponent implements OnInit {

  @Input() basicInfoForm: FormGroupTyped<Partial<CreditModel>>;
  @Input() itemsForm: FormGroupTyped<Partial<CreditModel>>;
  @Input() distributionForm: FormGroupTyped<Partial<CreditModel>>;
  @Input() optionsForm: FormGroupTyped<Partial<CreditModel>>;
  
  constructor() { }

  ngOnInit(): void { }

  calculateCreditAmt() {
    let amount = 0;
    if (this.basicInfoForm.get('source').value === 'AR') {
      if (this.distributionForm) {
        (this.distributionForm.get('distribution') as FormArray).controls.forEach((ctrl) => {
          amount += ctrl.get('amount').value;
        });
      }
    } else {
      if (this.itemsForm) {
        (this.itemsForm.get('items') as FormArray).controls.forEach((itemForm) => {
          if (itemForm.enabled) {
            amount += itemForm.get('unitprice').value * itemForm.get('qtyreturn').value;
          }
        });
      }
    }
    return amount;
  }
  
  calculateDiscAmt() {
    const amount = this.calculateCreditAmt();
    if (this.basicInfoForm.get('source').value === 'AR') {
      if (this.distributionForm) {
        return (this.distributionForm.get('discper').value * amount) / 100;
      } else {
        return 0;
      }
    } else {
      if (this.itemsForm) {
        return (this.itemsForm.get('discper').value * amount) / 100;
      } else {
        return 0;
      }
    }
  }

  calculateMiscTotal() {
    let miscAmount = 0;
    if (this.itemsForm) {
      (this.itemsForm.get('misc') as FormArray).controls.forEach((ctrl) => {
        miscAmount += ctrl.get('extprice').value;
      });
    }
    return miscAmount;
  }

  calculateTotal() {
    if (this.basicInfoForm.get('source').value === 'AR') {
      return this.calculateCreditAmt() - this.calculateDiscAmt();
    }
    if (this.basicInfoForm.get('source').value === 'OE') { 
      return this.calculateCreditAmt() + this.calculateMiscTotal() - this.calculateDiscAmt();
    }
    return 0;
  }
}
