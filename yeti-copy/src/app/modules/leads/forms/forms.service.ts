import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SharedValidators } from '../../../shared/shared.validators';
import { LeadModel } from '../models/lead.model';
import { Address } from 'src/app/shared/components/form-address/form-address.component';

@Injectable({
  providedIn: 'root'
})
export class LeadFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      company: ['', Validators.required],
      companytype: [''],
      email1: ['', Validators.email],
      email2: ['', Validators.email],
      firstname: [''],
      idgrp: [''],
      jobtitle: [''],
      lastname: [''],
      notes: [''],
      phone: ['', this.sharedValidators.phoneNumber()],
      salesrep: [''],
      web: ['',Validators.pattern('(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})')],
      custno: [''],
      status: ['']
    }) as FormGroupTyped<Partial<LeadModel>>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getLeadBasicInfoForm(): FormGroupTyped<Partial<LeadModel>> {
    return this.extractFormControls(['company', 'companytype', 'email1', 'email2', 'firstname', 'idgrp', 'jobtitle',
      'lastname', 'notes', 'phone', 'salesrep', 'web']);
  }

  getCustomerMatchForm(): FormGroupTyped<Partial<LeadModel>> {
    return this.extractFormControls(['custno', 'status']);
  }

  getAddressForm(): FormGroupTyped<Partial<Address>> {
    return this.fb.group({
      address: ['', Validators.required],  // address1
      notes: [''],    // address2
      city: ['', Validators.required],
      state: ['', Validators.required],
      zip: ['', Validators.required],
      country: ['', Validators.required],
      rdi: [''],      // addrRdi
      isValid: ['']   // addrValid
    });
  }
}
