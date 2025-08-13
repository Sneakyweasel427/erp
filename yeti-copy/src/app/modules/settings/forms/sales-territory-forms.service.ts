import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SharedValidators } from '../../../shared/shared.validators';
import { SalesTerritoryModel } from '../models/sales-territory.model';

@Injectable({
  providedIn: 'root'
})
export class SalesTerritoryFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
        commission: [0, Validators.compose([Validators.required, Validators.min(0), Validators.max(100)])],
        country: ['USA', Validators.required],
        csrcode: [''],
        description: ['', Validators.required],
        groups: [[]],
        repcode: ['', Validators.required],
        state: [''],
        subrepcode: [''],
        target: [0, Validators.compose([Validators.required, Validators.min(0)])],
        zipinput: ['']
    }) as FormGroupTyped<Partial<SalesTerritoryModel>>;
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
    return this.extractFormControls(['commission', 'country', 'description', 'groups', 'repcode', 'state', 'subrepcode', 'target', 'zipinput']);
  }
}
