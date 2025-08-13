import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { ExemptionCertificateModel } from '../models/exemption-certificate.model';

@Injectable({
  providedIn: 'root'
})
export class ExemptionFormsService {

  constructor(private fb: UntypedFormBuilder) { }

  getForm() {
    return this.fb.group({
      custno: ['', Validators.required],
      custname: ['', Validators.required],
      doesNotExpire: [false],
      validfrom: ['', Validators.required],
      validto: ['', Validators.required],
      validfor: this.fb.array([]),
      status: ['', Validators.required],
      documents: [[], Validators.compose([Validators.required, Validators.minLength(1)])],
      reasoncode: ['', Validators.required],
      reasondesc: ['', Validators.required]
    }) as FormGroupTyped<Partial<ExemptionCertificateModel>>;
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
    return this.extractFormControls(['custno', 'custname', 'doesNotExpire', 'validfrom', 'validto', 'validfor', 'documents']);
  }

  getReasonForm() {
    return this.extractFormControls(['reasoncode', 'reasondesc']);
  }

  getNewStateCertificateForm() {
    return this.fb.group({
      state: ['', Validators.required],
      certno: ['', Validators.required],
      hasSecondaryStates: [],
      acceptedby: [[]]
    });
  }

  getNewDocumentForm() {
    return this.fb.group({
      id: ['', Validators.required],
      name: ['', Validators.required]
    });
  }
}
