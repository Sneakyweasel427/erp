import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { LineItemModel } from '../../sales/models';

@Injectable({
  providedIn: 'root'
})
export class ClaimFormsService {

  constructor(private fb: UntypedFormBuilder) { }

  getForm() {
    return this.fb.group({
      linked: this.fb.group({
        invoice: this.fb.group({
          id: ['', Validators.required]
        })
      }),
      type: ['', Validators.required],
      items: this.fb.array([]),
      description: [''],
      resolution: ['', Validators.required],
      return_location: ['MAIN'],
      freight_charges: ['CUSTOMER'],
      shippReplacement: this.fb.group({
        shipname: [''],
        address: [''],
        city: [''],
        state: [''],
        zip: [''],
        country: [''],
        phone: [''],
        fax: [''],
        email: [''],
        rdi: [''],
        notes: [''],
        isValid: ['']
      }),
      replaceContact: this.fb.group({
        name: [''],
        email: ['', Validators.email],
        phone: [''],
        fax: ['']
      }),
      replaceSameAsShipping: [false]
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
    return this.extractFormControls(['linked', 'type', 'description']);
  }

  getItemsForm() {
    return this.extractFormControls(['items']);
  }

  getNewItemForm(item: LineItemModel) {
    return this.fb.group({
      lineno: [null, Validators.required],
      itemno: [null, Validators.required],
      qtyclaim: [0, Validators.compose([Validators.required, Validators.min(1), Validators.max(item.qtybackord + item.qtyshipped)])],
      damage: ['', Validators.required],
      request: [null, Validators.required],
    });
  }

  getCloseClaimForm() {
    return this.extractFormControls(['resolution', 'return_location', 'shippReplacement', 'freight_charges', 'replaceContact', 'replaceSameAsShipping']);
  }
}
