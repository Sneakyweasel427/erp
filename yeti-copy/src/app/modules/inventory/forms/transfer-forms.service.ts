import { Injectable} from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SharedValidators } from '../../../shared/shared.validators';
import { TransferItemModel } from '../models/transfer.model';

@Injectable({
  providedIn: 'root'
})
export class TransferFormsService {

  private itemsValidator = (control: AbstractControl) => {
    if ((control.get('items') as FormArray).length === 0) {
      return { missing_item: true };
    }

    return null;
  }

  constructor(private fb: UntypedFormBuilder) { }

  getForm() {
    return this.fb.group({
      transdate: [0, Validators.required],
      description: ['', Validators.required],
      reference: [''],
      type: [''],
      addcost: [0],
      items: this.fb.array([]) as FormArrayTyped<Partial<TransferItemModel>>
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
    return this.extractFormControls(['transdate', 'description', 'reference', 'type', 'addcost']);
  }

  getItemsForm() {
    const form = this.extractFormControls(['items']);
    form.setValidators([this.itemsValidator]);
    return form;
  }

  getLineItemForm(): FormGroupTyped<Partial<TransferItemModel>> {
    return this.fb.group({
      itemno: ['', Validators.required],
      description: ['', Validators.required],
      qtytransfer: [0, [Validators.required, Validators.min(1)]],
      qtyreceived: [0, Validators.required],
      fromloc: ['', Validators.required],
      toloc: ['', Validators.required],
      qtyoutstanding: [0],
      uom: [''],
      stockitem: [false],
      factor: [0],
      extcost: [0]
    });
  }

}
