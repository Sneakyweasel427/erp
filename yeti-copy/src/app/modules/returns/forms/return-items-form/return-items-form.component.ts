import { Component, Input, OnInit } from '@angular/core';

import { ReturnItem, ReturnModel } from '../../models/return.model';
import { LineItemModel } from '../../../sales/models';
import { ReturnFormsService } from '../return-forms.service';

@Component({
  selector: 'app-return-items-form',
  templateUrl: './return-items-form.component.html',
  styleUrls: ['./return-items-form.component.scss']
})
export class ReturnItemsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ReturnModel>>;
  @Input() items: LineItemModel[] | ReturnItem[];
  @Input() status: string;

  constructor(private rmaFormsService: ReturnFormsService) { }

  ngOnInit(): void { }

  isSelected(item: LineItemModel) {
    return !!(this.formGroup.get('items') as FormArray).controls.find(ctrl => ctrl.get('lineno')?.value === item.lineno);
  }

  findItemFormIndex(item: LineItemModel) {
    return (this.formGroup.get('items') as FormArray).controls.findIndex(ctrl => ctrl.get('lineno')?.value === item.lineno);
  }

  addOrRemoveItem(item: LineItemModel, checkboxValue: boolean) {
    if (true === checkboxValue) {
      const newItemForm = this.rmaFormsService.getNewItemForm(item);
      newItemForm.patchValue(item);
      newItemForm.get('qtyreturn').setValue(0);
      (this.formGroup.get('items') as FormArray).push(newItemForm);
    } else {
      const index = (this.formGroup.get('items') as FormArray).controls.findIndex(ctrl => ctrl.get('lineno')?.value === item.lineno);
      (this.formGroup.get('items') as FormArray).removeAt(index);
    }
  }

  checkIfClaimed(item: LineItemModel) {
    return !!this.formGroup.value.items.find(claimed => claimed.lineno === item.lineno);
  }

}
