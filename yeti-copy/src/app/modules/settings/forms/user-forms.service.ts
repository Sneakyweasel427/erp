import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SharedValidators } from '../../../shared/shared.validators';
import { UserModel } from '../models/user.model';
import { ApplicationModel } from '../models/application.model';

@Injectable({
  providedIn: 'root'
})
export class UserFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
        name: ['', Validators.required],
        phone: ['', [this.sharedValidators.phoneNumber(),Validators.required]],
        type: ['', Validators.required],
        repcode: [''],
        subrepcode: [''],
        roles: [[], Validators.required],
        credentials: this.fb.group({
          email: ['', [Validators.required, Validators.email]]
        }),
        applications: this.fb.array([], [Validators.required, Validators.min(1)]) as FormArrayTyped<ApplicationModel>
      }
    ) as FormGroupTyped<Partial<UserModel>>;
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
    return this.extractFormControls(['name', 'phone', 'type', 'repcode', 'subrepcode']);
  }

  getApplicationsForm() {
    return this.extractFormControls(['applications']);
  }

  addApplicationForm() {
    return this.fb.group({
      id: ['', Validators.required]
    });
  }

  getRolesForm() {
    return this.extractFormControls(['roles']);
  }
}
