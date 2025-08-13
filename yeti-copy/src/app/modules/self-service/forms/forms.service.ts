import { Injectable } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, Validators } from '@angular/forms';
import { CreditCardValidators } from 'angular-cc-library';

import { ReturnFormsService } from '../../returns/forms/return-forms.service';
import { ReturnModel } from '../../returns/models/return.model';

@Injectable({
  providedIn: 'root'
})
export class SsFormsService {

  constructor(private fb: UntypedFormBuilder, private rmaForms: ReturnFormsService) { }

  getIdentificationForm() {
    return this.fb.group({
      id: ['', Validators.required],
      code: ['', Validators.required]
    });
  }

  getSelfServiceFormByType(type: string, value: { [key: string]: any }) {
    if (type === 'return') { return this.getReturnForm(value); }
    if (type === 'payment') { return this.getPaymentForm(value); }

    console.error(`Unknown self service type '${type}'`);
  }

  getReturnForm(value: Partial<ReturnModel>) {
    const formGroup = this.rmaForms.extractFormControls(['pickup', 'shipunits']);

    if (value.shipunits?.length > 0) {
      value.shipunits.forEach(unitValue => (formGroup.get('shipunits') as FormArray).push(this.rmaForms.getNewShipUnitsForm(unitValue)));
    }
    formGroup.patchValue(value);

    return formGroup;
  }

  getPaymentForm(value: any) {
    const formGroup = this.fb.group({
      creditCard: this.fb.group({
        number: ['', [Validators.required, CreditCardValidators.validateCCNumber]],
        holderName: ['', Validators.required],
        expiration: this.fb.group({
          month: ['', Validators.required],
          year: ['', Validators.required]
        }, { validators: [Validators.required, (control: AbstractControl) => {
          const tempControl = new UntypedFormControl(`${control.value.month} / ${control.value.year}`, CreditCardValidators.validateExpDate);
          return tempControl.errors;
        }] }),
        cvv: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(4)]],
        type: ['']
      }),
      billingAddress: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        state: [''],
        zip: ['', Validators.required],
        country: ['', Validators.required]
      }),
      saveToCustomer: [false]
    });
    formGroup.patchValue(value);

    return formGroup;
  }
}
