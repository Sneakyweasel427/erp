import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ValidationErrors, ValidatorFn } from '@angular/forms';

import { ItemLocationModel, ItemModel } from 'src/app/modules/inventory/models';
import { LineItemModel } from '../../models/purchase-order/line-item.model';
import { PurchaseOrderFormsService } from '../purchase-order-forms.service';

@Component({
  selector: 'app-po-lineitem-form',
  templateUrl: './po-lineitem-form.component.html',
  styleUrls: ['./po-lineitem-form.component.scss']
})
export class POLineItemFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<LineItemModel>>;
  @Input() locations: ItemLocationModel[];
  @Input() itemPreview: boolean;
  
  @Output() split = new EventEmitter<FormArrayTyped<LineItemModel>>();
  @Output() remove = new EventEmitter();
  @Output() add = new EventEmitter();

  showComments: boolean;
  showInstructions: boolean;
  lineIsSplited: boolean;
  itemsForm: FormGroupTyped<Partial<LineItemModel>>;
  today: Date = new Date();

  constructor(private poForms: PurchaseOrderFormsService) { }

  ngOnInit(): void {
    this.showComments = !!this.formGroup.get('comments').value.length;
    this.showInstructions = !!this.formGroup.get('instructions').value.length;

    if (!this.formGroup.get('exparvdate').value) {
      this.formGroup.get('exparvdate').setValue(new Date().getTime() / 1000 );
    }
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlname, value) {
    this.formGroup.get(controlname).setValue(new Date(value).getTime() / 1000);
  }

  onCloneItemDateChanged( value, index) {
    (this.itemsForm.get('items') as FormArrayTyped<LineItemModel>).controls[index].get('exparvdate').setValue(new Date(value).getTime() / 1000);
  }

  splitLinesQtyValidator(qty: number): ValidatorFn {

    return (itemsArray: FormArray): ValidationErrors  => {
      const itemsQtyTotal = itemsArray.controls
      .map((control: FormControl) => parseFloat(control.get('qtybackord').value))
      .reduce((acc: number, quantity: number) => acc + quantity, 0);
  
      let invalid = itemsArray.controls.length > 0 && itemsQtyTotal !== qty 

      if (invalid) {
        itemsArray.controls.forEach((control)=>{
          let __errors =  control.get('qtybackord').errors;
          if (__errors) {
            let updatedErrors = Object.assign(__errors, { invalidLineQty: true });
            control.get('qtybackord').setErrors(updatedErrors);
          } else {
            control.get('qtybackord').setErrors({ invalidLineQty: true });
          }
          control.updateValueAndValidity({emitEvent: false, onlySelf: true});
          control.markAllAsTouched();
        })
      } else {
        itemsArray.controls.forEach((control)=>{
          if (control.get('qtybackord').hasError('invalidLineQty')) {
            delete control.get('qtybackord').errors['invalidLineQty'];
            if (Object.keys(control.get('qtybackord').errors).length === 0) {
              control.get('qtybackord').setErrors(null);
            }
            control.updateValueAndValidity({emitEvent: false, onlySelf: true});
            control.markAllAsTouched();
          }
        })
      }
      return invalid ? { invalidLineQty: true } : null;
    }
    
  }

  splitLine(){
    this.lineIsSplited = true;
    this.itemsForm = this.poForms.getItemsForm();

    this.addFormLine({
      itemno: this.formGroup.value.itemno,
      cookbookid: this.formGroup.value.cookbookid || '',
      description: this.formGroup.value?.description,
      location: this.formGroup.value?.location,
      qtyorder: this.formGroup.value?.qtyorder - 1,
      qtytransit: 0,
      qtyreceived: 0,
      qtybackord: this.formGroup.value.qtybackord - 1,
      uom: 'each',
      factor: 1,
      unitprice: this.formGroup.value.unitprice,
      priceover:this.formGroup.value.unitprice,
      discper: 0,
      comments: '',
      instructions: '',
      venditmno: this.formGroup.value.venditmno || '',
      exparvdate: 0
    });

    this.addFormLine({
      itemno: this.formGroup.value.itemno,
      cookbookid: this.formGroup.value.cookbookid || '',
      description: this.formGroup.value.description,
      location: this.formGroup.value.location,
      qtyorder: 1,
      qtytransit: 0,
      qtyreceived: 0,
      qtybackord: 1,
      uom: 'each',
      factor: 1,
      unitprice: this.formGroup.value.unitprice,
      priceover:this.formGroup.value.unitprice,
      discper: 0,
      comments: '',
      instructions: '',
      venditmno: this.formGroup.value.venditmno || '',
      exparvdate: 0
    });

  }

  addFormLine(item){
    const lineItemForm = this.poForms.getLineItemForm() as FormGroupTyped<LineItemModel>;
    const lineItem = new LineItemModel().hydrate(item);

    lineItemForm.patchValue(lineItem);
    (this.itemsForm.get('items') as FormArrayTyped<LineItemModel>).push(lineItemForm);

    (this.itemsForm.get('items') as FormArray).addValidators([this.splitLinesQtyValidator(this.formGroup.value.qtyorder)]);
    this.itemsForm.updateValueAndValidity();

  }

  saveSplitLine(){
    this.lineIsSplited = false;
    this.split.emit(this.itemsForm.get('items') as FormArrayTyped<LineItemModel>);
  }
  cancelSplitLine(){
    this.lineIsSplited = false;
  }
  addSelectedItem(){
    this.add.emit();
  }
  removeLineItem(){
    this.remove.emit();
  }
}
