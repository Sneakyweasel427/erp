import { Component, Input, OnInit } from '@angular/core';

import { LineItemModel, PurchaseReceiptMiscModel } from '../../models/purchase-receipt/line-item.model';
import { PurchaseReceiptFormsService } from '../../forms/purchase-receipt-forms.service';

@Component({
  selector: 'app-purchase-receipt-items',
  templateUrl: './purchase-receipt-items.component.html'
})
export class PurchasingReceiptItemsComponent implements OnInit {

  @Input() formGroup: FormGroup;

  get itemForms(): AbstractControl[] { return (this.formGroup.get('items') as FormArray).controls; }
  get miscForms(): AbstractControl[] { return (this.formGroup.get('misc') as FormArray).controls; }
  get poNumbers(): string[] { return  this._getUniquePoNumbers(this.itemForms); }

  constructor(private purchaseReceiptFormService: PurchaseReceiptFormsService) {}

  ngOnInit(): void {
    if (!this.formGroup) {
      this.formGroup = this.purchaseReceiptFormService.getItemsForm();
    }

    (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('items') as FormArrayTyped<LineItemModel>).controls.findIndex(fe => fe === form);
    }));

    (this.formGroup.get('misc') as FormArrayTyped<PurchaseReceiptMiscModel>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('misc') as FormArrayTyped<PurchaseReceiptMiscModel>).controls.findIndex(fe => fe === form);
    }));
  }

  addItem(event, type) {
    if (type === 'item') {
      const lineItem = new LineItemModel().hydrate(event.edits);
      const newItemForm = this.purchaseReceiptFormService.getReceiptItemForm() as FormGroupTyped<LineItemModel>;
      newItemForm.patchValue(lineItem);
      newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
      (this.formGroup.get('items') as FormArray).push(newItemForm);

    } else  if  (type === 'misc') {
      const lineItem = new PurchaseReceiptMiscModel().hydrate(event.edits);
      const newItemForm = this.purchaseReceiptFormService.getMiscItemForm() as FormGroupTyped<PurchaseReceiptMiscModel>;
      newItemForm.patchValue(lineItem);
      newItemForm.valueChanges.subscribe(values => lineItem.hydrate(values));
      (this.formGroup.get('misc') as FormArray).push(newItemForm);
    }
  }

  removeItem(index: number, type) {
    if (type === 'item') {
      (this.formGroup.get('items') as FormArray).removeAt(index);
    } else  if  (type === 'misc') {
      (this.formGroup.get('misc') as FormArray).removeAt(index);
    }
  }

  _getUniquePoNumbers(itemsList){
    return itemsList.map(el => el.get('ponumber').value)
   .filter((value, index, self) => self.indexOf(value) === index);
  } 

  _receiptItemsTotal(){
    let receiptItemsTotal = 0;
    (this.formGroup.get('items') as FormArray).controls.forEach(item => {
      receiptItemsTotal+=item.value.qtyreceived*item.value.unitprice;
    });

    return receiptItemsTotal;
  }

  _receiptMiscTotal(){
    let receiptMiscTotal = 0;
    (this.formGroup.get('misc') as FormArray).controls.forEach(misc => {
      receiptMiscTotal+=misc.value.value;
    });
    return receiptMiscTotal;
  }

  itemSelected(event){
    if (event) {
      this.formGroup.disable();
    } else {
      this.formGroup.enable();
    }
  }
}
