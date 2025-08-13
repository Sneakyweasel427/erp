import { Injectable } from '@angular/core';
import {UntypedFormBuilder, Validators} from '@angular/forms';

@Injectable({
  providedIn: 'root'
})
export class OrderDraftsFormsService {

  constructor(private fb: UntypedFormBuilder) { }

  getForm() {
    return this.fb.group({
      tracking: this.fb.group({
        user: ['', Validators.required]
      })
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

  getUserForm() {
    return this.extractFormControls(['tracking']);
  }
}
