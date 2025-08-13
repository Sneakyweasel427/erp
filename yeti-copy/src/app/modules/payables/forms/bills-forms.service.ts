import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { BillModel } from '../models/bill.model';

@Injectable({
  providedIn: 'root'
})
export class BillsFormsService {

  constructor(private fb: UntypedFormBuilder) {}

  getForm() {
    return this.fb.group({
      amtbaldue: [0, Validators.required],
      billtotal: [0, Validators.required],
      billfiscyr: [0],
      billno: ['', Validators.required],
      billdate: [null, Validators.required],
      billnet: [0, Validators.required],
      discper: [0],
      discamt: [0],
      description: [''],
      distribution: this.fb.array([]),
      duedates: this.fb.array([]),
      idgrp: [''],
      ponumber: [''],
      podate: [0],
      remitto: ['', Validators.required],
      terms: ['', Validators.required],
      type: ['', Validators.required],
      taxamt: [0, Validators.required],
      recno: [''],
      recdate: [0],
      vendname: ['', Validators.required],
      vendno: ['', Validators.required],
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
    return this.extractFormControls(['billdate', 'description', 'billno', 'terms', 'remitto']);
  }

  getDistributionForm() {
    return this.extractFormControls(['distribution']);
  }

  getNewDistributionForm(): FormGroupTyped<Partial<BillModel>> {
    return this.fb.group({
      glaccount: [''],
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
    return this.extractFormControls(['vendname', 'vendno', 'idgrp']);
  }
}
