import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { CreditApModel } from '../models/creditsap.model';


@Injectable({
  providedIn: 'root'
})
export class CreditsApFormsService {

  constructor(private fb: UntypedFormBuilder) {}

  getForm() {
    return this.fb.group({
      amtbalavail: [0],
      billdate: [0],
      billno: [''],
      crdfiscper: [0],
      crdfiscyr: [0],
      creditno: ['', Validators.required],
      creditdate: [0, Validators.required],
      creditnet: [0],
      credittotal: [0],
      idgrp: [''],
      podate: [0],
      ponumber: [''],
      recdate: [0],
      recno: [''],
      status: [''],
      taxamt: [0],
      terms: [''],
      type: [''],
      discper: [0],
      discamt: [0],
      description: [''],
      distribution: this.fb.array([]),
      remitto: ['', Validators.required],
      vendname: ['', Validators.required],
      vendno: ['', Validators.required],
    }) as FormGroupTyped<Partial<CreditApModel>>;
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
    return this.extractFormControls(['creditno', 'remitto', 'creditdate', 'description']);
  }

  getDistributionForm() {
    return this.extractFormControls(['distribution']);
  }

  getNewDistributionForm(): FormGroupTyped<Partial<CreditApModel>> {
    return this.fb.group({
      glaccount: ['', Validators.required],
      description: [''],
      glaccountDesc: [''],
      amount: [0, Validators.required],
      lineno: [''],
      gldesc: [''],
      discamt: [0],
      taxamt: [0],
      linenet: [0]
    });
  }
  getVendorForm() {
    return this.fb.group({
      vendno: ['', Validators.required],
      vendname: ['', Validators.required],
      idgrp: [''],
      billno: [''],
    }) as FormGroupTyped<Partial<CreditApModel>>;
  }
}
