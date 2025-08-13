import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { Address } from '../../../shared/components/form-address/form-address.component';
import {ReceiptModel} from '../models';

@Injectable({
  providedIn: 'root'
})
export class ReceiptsFormsService {

  constructor(private fb: UntypedFormBuilder) {}

  getForm() {
    return this.fb.group({
      unapplied: [0, Validators.min(0)],
      custname: ['', Validators.required],
      customer: ['', Validators.required],
      amount: [0],
      amounttotal: [0, [Validators.required]],
      audttime: [0, Validators.required],
      audtuser: ['', Validators.required],
      bankid: ['', Validators.required],
      orders: this.fb.array([]),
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
      discamt: [0],
      discper: [0],
      document: [''],
      method: [{value: '', disabled: true}, Validators.required],
      notes: [''],
      payments: this.fb.array([]),
      invoices: this.fb.array([]),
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
    return this.extractFormControls(['type', 'method', 'bankid', 'notes', 'reference', 'document', 'date', 'payto', 'billingAddress']);
  }

  getDetailsForm() {
    return this.extractFormControls(['credits', 'invoices', 'payments', 'orders', 'unapplied','amount', 'amounttotal', 'discamt', 'discper']);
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
  getCustomerForm() {
    return this.extractFormControls(['custname', 'customer']);
  }

  getMiscForm() {
    return this.extractFormControls(['misc']);
  }

  getNewMiscForm(): FormGroupTyped<Partial<ReceiptModel>> {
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

  getRefundOrderForm() {
    return this.fb.group({
      ordno: [''],
      amount: [0],
      unapplied: [0, Validators.required]
    });
  }

  getNewDocumentForm(): FormGroupTyped<Partial<ReceiptModel>> {
    return this.fb.group({
      documentid: ['', Validators.required],
      ponumber: [''],
      documenttotal: [0],
      amtbaldue: [0],
      amount: [0, Validators.required],
      billno: ['']
    });
  }

  getNewOrderForm(): FormGroupTyped<Partial<ReceiptModel>> {
    return this.fb.group({
      ordno: ['', Validators.required],
      amount: [0],
    });
  }

  getNewPaymentForm(): FormGroupTyped<Partial<ReceiptModel>> {
    return this.fb.group({
      recno: ['', Validators.required],
      amount: [0],
    });
  }

  getNewInvoiceForm(): FormGroupTyped<Partial<ReceiptModel>> {
    return this.fb.group({
      invno: ['', Validators.required],
      amount: [0],
    });
  }

  getNewCreditForm(): FormGroupTyped<Partial<ReceiptModel>> {
    return this.fb.group({
      crdno: ['', Validators.required],
      amount: [0],
    });
  }

  getRefundForm() {
    return this.extractFormControls(['payto', 'billingAddress', 'method', 'bankid', 'notes', 'reference', 'orders', 'credits', 'invoices', 'payments', 'amounttotal']);
  }
}
