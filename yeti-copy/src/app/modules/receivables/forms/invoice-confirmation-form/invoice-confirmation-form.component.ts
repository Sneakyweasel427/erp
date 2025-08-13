import {Component, Input, OnInit} from '@angular/core';
import {InvoiceModel} from '../../models';
import {CustomerModel} from '../../../customers/models';
import {OrderModel} from '../../../sales/models';

@Component({
  selector: 'app-invoice-confirmation-form',
  templateUrl: './invoice-confirmation-form.component.html',
  styleUrls: ['./invoice-confirmation-form.component.scss']
})
export class InvoiceConfirmationFormComponent implements OnInit {
  @Input() formGroup: FormGroupTyped<Partial<InvoiceModel>>;
  @Input() type: string;
  @Input() order: OrderModel;
  @Input() customer: CustomerModel;
  @Input() itemsForm: FormGroupTyped<Partial<InvoiceModel>>;
  @Input() distributionForm: FormGroupTyped<Partial<InvoiceModel>>;

  constructor() { }

  ngOnInit(): void {
  }

  checkForItems() {
    if (this.itemsForm) {
      if ((this.itemsForm.get('items') as FormArray).controls.length) {
        const ctrlValues = [];
        (this.itemsForm.get('items') as FormArray).controls.forEach((ctrl) => {
          if (ctrl.get('qtyinv').value > 0) {
            ctrlValues.push(true);
          } else {
            ctrlValues.push(false);
          }
        });
        return ctrlValues.includes(true);
      } else {
        return false;
      }
    } else {
      return false;
    }
  }

  calculateInvoiceAmt() {
    let amount = 0;
    if (this.type === 'ar') {
      if (this.distributionForm) {
        (this.distributionForm.get('distribution') as FormArray).controls.forEach((ctrl) => {
          amount += ctrl.get('amount').value;
        });
      }
    } else {
      if (this.itemsForm) {
        (this.itemsForm.get('items') as FormArray).controls.forEach((ctrl) => {
          amount += ctrl.get('unitprice').value * ctrl.get('qtyinv').value;
        });
        (this.itemsForm.get('misc') as FormArray).controls.forEach((ctrl) => {
          amount += ctrl.get('__newValue').value;
        });
      }
    }
    return amount;
  }

  calculateDiscAmt() {
    const amount = this.calculateInvoiceAmt();
    if (this.type === 'ar') {
      if (this.distributionForm) {
        return (this.distributionForm.get('discper').value * amount) / 100;
      }
    } else {
      return 0;
    }
  }

  calculateInvNet() {
    const amount = this.calculateInvoiceAmt();
    const discount = this.calculateDiscAmt();
    return amount - discount;
  }

  calculateTaxAmt() {
    if (this.type === 'general' && this.order) {
      let sum = 0;
      let decr = 0;
      if (this.itemsForm) {
        (this.itemsForm.get('items') as FormArray).controls.forEach((item) => {
          sum += item.get('qtyinv').value * (item.get('unitprice').value - Math.round(100 * (item.get('unitprice').value * item.get('discper').value / 100)) / 100);
          decr += item.get('qtybackord').value * (item.get('unitprice').value - Math.round(100 * (item.get('unitprice').value * item.get('discper').value / 100)) / 100);
        });
      }
      return Math.round(100 * (sum / decr * this.order.taxamt)) / 100;
    } else {
      return 0;
    }
  }

  calculateTotal() {
    const amount = this.calculateInvNet();
    const taxAmt = this.calculateTaxAmt();
    return amount + taxAmt;
  }

}
