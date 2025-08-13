import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { AdjustmentItemModel } from '../models/adjustment.model';

@Injectable({
  providedIn: 'root'
})
export class AdjustmentFormsService {

  private itemsValidator = (control: AbstractControl) => {
    if ((control.get('items') as FormArray).length === 0) {
      return { missing_item: true };
    }
    return null;
  }

  constructor(private fb: UntypedFormBuilder) { }

  getForm() {
    return this.fb.group({
      adjustdate: [0, Validators.required],
      description: ['', Validators.required],
      reference: [''],
      addcost: [0],
      items: this.fb.array([]) as FormArrayTyped<Partial<AdjustmentItemModel>>
    });
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getBasicInfoForm() {
    return this.extractFormControls(['adjustdate', 'description', 'reference', 'addcost']);
  }

  getItemsForm() {
    const form = this.extractFormControls(['items']);
    form.setValidators([this.itemsValidator]);
    return form;
  }

  getLineItemForm(): FormGroupTyped<Partial<AdjustmentItemModel>> {
    return this.fb.group({
      itemno: ['', Validators.required],
      lineno: [''],
      description: ['', Validators.required],
      qtyadjusted: [1, [Validators.required, Validators.min(1)]],
      location: ['', Validators.required],
      adjtype: ['increase'],
      uom: [''],
      stockitem: [false],
      factor: [0],
      unitcost: [0]
    });
  }
}
