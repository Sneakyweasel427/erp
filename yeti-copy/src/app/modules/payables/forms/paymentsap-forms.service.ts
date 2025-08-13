import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { Address } from '../../../shared/components/form-address/form-address.component';
import { PaymentApModel } from '../models/paymentap.model';


@Injectable({
  providedIn: 'root'
})
export class PaymentsApFormsService {

  constructor(private fb: UntypedFormBuilder) {}

  getForm() {
    return this.fb.group({
      unapplied: [0, Validators.min(0)],
      vendname: ['', Validators.required],
      vendno: ['', Validators.required],
      amount: [0, [Validators.required, Validators.min(0.01)]],
      amounttotal: [0, [Validators.required, Validators.min(0)]],
      audttime: [0, Validators.required],
      audtuser: ['', Validators.required],
      bankcode: [''],
      bills: this.fb.array([]),
      billingAddress: this.fb.group({
        address: [''],
        city: [''],
        state: [''],
        zip: [''],
        isValid: [''],
        notes: [''],
        rdi: [''],
        country: ['USA', Validators.required],
      }),
      checkid: [''],
      credits: this.fb.array([]),
      date: [0, Validators.required],
      discamt: [0, Validators.required],
      discper: [0],
      document: [''],
      method: [{value: '', disabled: true}],
      misc: this.fb.array([]),
      notes: [''],
      payments: this.fb.array([]),
      purchases: this.fb.array([]),
      payto: [''],
      reference: [''],
      status: ['', Validators.required],
      type: ['PAYMENT', Validators.required]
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
    return this.extractFormControls(['type', 'method', 'bankcode', 'notes', 'reference', 'document', 'date', 'payto', 'billingAddress', 'amount', 'amounttotal', 'discamt', 'discper']);
  }

  getDetailsForm() {
    return this.extractFormControls(['credits', 'bills', 'payments', 'purchases', 'misc', 'payto', 'unapplied']);
  }
  getAddressForm(): FormGroupTyped<Partial<Address>> {
    return this.fb.group({
      address: [''],  // address1
      city: [''],
      state: [''],
      zip: [''],
      country: [''],
      notes: [''],
      rdi: [''],      // addrRdi
      isValid: ['']   // addrValid
    });
  }
  getVendorForm() {
    return this.extractFormControls(['vendname', 'vendno']);
  }

  getMiscForm() {
    return this.extractFormControls(['misc']);
  }

  getNewMiscForm(): FormGroupTyped<Partial<PaymentApModel>> {
    return this.fb.group({
      amount: 0,
      description: [''],
      glaccount: [''],
      glaccountDesc: ['']
    });
  }

  getNewDocumentsFormGroup() {
    return this.extractFormControls(['bills', 'credits', 'payments', 'misc']);
  }

  getNewDocumentForm(): FormGroupTyped<Partial<PaymentApModel>> {
    return this.fb.group({
      documentid: ['', Validators.required],
      ponumber: [''],
      documenttotal: [0],
      amtbaldue: [0],
      amount: [0, Validators.required],
      billno: ['']
    });
  }

  getNewBillForm(): FormGroupTyped<Partial<PaymentApModel>> {
    return this.fb.group({
      billno: ['', Validators.required],
      billid: ['', Validators.required],
      amount: [0],
    });
  }

  getNewPaymentForm(): FormGroupTyped<Partial<PaymentApModel>> {
    return this.fb.group({
      recno: ['', Validators.required],
      amount: [0],
    });
  }

  getNewCreditForm(): FormGroupTyped<Partial<PaymentApModel>> {
    return this.fb.group({
      crdno: ['', Validators.required],
      amount: [0],
    });
  }
}
