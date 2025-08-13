import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SharedValidators } from '../../../shared/shared.validators';
import { SalesRepModel } from '../models/sales-rep.model';

@Injectable({
  providedIn: 'root'
})
export class SalesRepFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      _id: ['', Validators.required],
      address: this.fb.group({
        zip: [''],
        country: [''],
        address: [''],
        notes: [''],
        city: [''],
        rdi: [''],
        isValid: [''],
        state: ['']
      }),
      company: [''],
      commplanid: [''],
      email: ['', Validators.compose([Validators.required, Validators.email])],
      fax: ['',this.sharedValidators.phoneNumber()],
      firstname: ['', Validators.required],
      lastname: ['', Validators.required],
      phone: ['', [Validators.required, this.sharedValidators.phoneNumber()]],
      sendreports: [false],
      sendupdates: [false],
      subreps: [[]],
      target: [0, Validators.min(0)]
    }) as FormGroupTyped<Partial<SalesRepModel>>;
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
    return this.extractFormControls(['_id', 'address', 'company', 'email', 'fax', 'firstname', 'lastname', 'phone']);
  }

  getSettingsForm() {
    return this.extractFormControls(['sendreports', 'sendupdates', 'commplanid', 'target', 'subreps']);
  }
}
