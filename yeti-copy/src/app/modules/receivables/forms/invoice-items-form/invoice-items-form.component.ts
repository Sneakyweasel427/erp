import {Component, Input, OnInit} from '@angular/core';

import {InvoiceModel} from '../../models';

@Component({
  selector: 'app-invoice-items-form',
  templateUrl: './invoice-items-form.component.html',
  styleUrls: ['./invoice-items-form.component.scss']
})
export class InvoiceItemsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<InvoiceModel>>;
  @Input() backOrderTotal: number;

  get itemForms() { return this.formGroup.get('items') as FormArray; }
  get miscForms() { return this.formGroup.get('misc') as FormArray; }

  constructor() { }

  ngOnInit(): void {
    this.itemForms.valueChanges.subscribe(() => {
      this.updateMiscValues();
    });
  }

  toggleItem(index) {
    if ((this.formGroup.get('items') as FormArray).at(index).enabled) {
      (this.formGroup.get('items') as FormArray).at(index).disable();
    } else {
      (this.formGroup.get('items') as FormArray).at(index).enable();
    }
  }

  updateMiscValues() {
    const itemsTotal = this._calculateItemsTotal(this.formGroup);
    
    this.miscForms.controls.forEach((misc) => {
      if (misc.get('type').value === 'percent') {
        misc.get('__newValue').setValue((itemsTotal * misc.get('value').value) / 100);
      } else {
        const newMiscValue = (itemsTotal / this.backOrderTotal) * misc.get('topay').value;
        misc.get('__newValue').setValue(newMiscValue);
      }
    });
  }

  // Calculate Totals for View

  _calculateItemsTotal(formGroup: FormGroup) {
    if (!formGroup.value.items) { return 0; }
    return formGroup.value.items?.reduce((total, current) => total + current.unitprice * current.qtyinv, 0);
  }

  _calculateMiscTotal(formGroup: FormGroup) {
    if (!formGroup.value.misc) { return 0; }
    return formGroup.value.misc?.reduce((total, current) => total + current.__newValue, 0);
  }

  _calculateDiscount(formGroup: FormGroup) {
    const itemTotal = this._calculateItemsTotal(formGroup);
    return (itemTotal * formGroup.value.discper) / 100;
  }

  _calculateNetValue(formGroup: FormGroup) {
    return this._calculateItemsTotal(formGroup) + this._calculateMiscTotal(formGroup) - this._calculateDiscount(formGroup);
  }

  _calculateTaxes(formGroup: FormGroup) {
    const netValue = this._calculateNetValue(formGroup);
    return netValue / this.backOrderTotal * formGroup.value.taxamt;
  }

  _calculateTotal(formGroup: FormGroup) {
    return this._calculateNetValue(formGroup) + this._calculateTaxes(formGroup);
  }

}
