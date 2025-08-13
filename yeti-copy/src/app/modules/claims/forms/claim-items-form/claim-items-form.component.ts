import { Component, Input, OnInit } from '@angular/core';

import { LineItemModel } from 'src/app/modules/sales/models';
import { ClaimModel } from '../../models/claim.model';
import { ClaimFormsService } from '../claims-forms.service';

@Component({
  selector: 'app-claim-items-form',
  templateUrl: './claim-items-form.component.html'
})
export class ClaimItemsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ClaimModel>>;
  @Input() items: LineItemModel[];
  @Input() requests: string[];

  constructor(private claimFormsService: ClaimFormsService) { }

  ngOnInit(): void { }

  isSelected(item: LineItemModel) {
    return !!(this.formGroup.get('items') as FormArray).controls.find(ctrl => ctrl.get('lineno')?.value === item.lineno);
  }

  findItemFormIndex(item: LineItemModel) {
    return (this.formGroup.get('items') as FormArray).controls.findIndex(ctrl => ctrl.get('lineno')?.value === item.lineno);
  }

  addOrRemoveItem(item: LineItemModel, checkboxValue: boolean) {
    if (true === checkboxValue) {
      const newItemForm = this.claimFormsService.getNewItemForm(item);
      newItemForm.patchValue({
        itemno: item.itemno,
        lineno: item.lineno
      });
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
