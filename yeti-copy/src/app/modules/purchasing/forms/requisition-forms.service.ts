import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { SharedValidators } from '../../../shared/shared.validators';

import { RequisitionItem, RequisitionModel } from '../models/requisition.model';

@Injectable({
  providedIn: 'root'
})

export class RequisitionFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {

    return this.fb.group({
      description: [''],
      receiveto: ['', Validators.required],
      billto: ['', Validators.required],
      comments: [''],
      items: this.fb.array([])
    }) as FormGroupTyped<Partial<RequisitionModel>>;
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
    return this.extractFormControls(['description', 'receiveto', 'billto', 'comments']);
  }

  getItemsForm() {
    return this.extractFormControls(['items']);
  }

  getReqItemForm(): FormGroupTyped<Partial<RequisitionItem>> {
    return this.fb.group({
      lineno: [''],
      itemno: ['', Validators.required],
      description: ['', Validators.required],
      discamt: [0],
      discper: [0],
      extprice: [0],
      itemnet: [0, Validators.required],
      location: ['', Validators.required],
      qtyorder: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      unitcost: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      comments: [''],
      vendno: [''],
      vendor: [''],
      uom: [''],
      priceover: false,
      stockitem: true,
      factor: 1,
      venditmno: ['']
    });
  }

}
