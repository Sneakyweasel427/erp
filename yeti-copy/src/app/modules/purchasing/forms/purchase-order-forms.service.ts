import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { SharedValidators } from '../../../shared/shared.validators';

import { PurchaseOrderModel } from '../models/purchase-order.model';

@Injectable({
  providedIn: 'root'
})

export class PurchaseOrderFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {

    return this.fb.group({
      // vendor info
      vendno: ['', Validators.required],
      vendname: ['', Validators.required],
      vendor: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        country: ['', Validators.required],
        email: ['', Validators.email],
        fax: [''],
        isValid: [''],
        notes: [''],
        phone: ['', this.sharedValidators.phoneNumber()],
        rdi: [''],
        state: [''],
        zip: ['', Validators.required]
      }),
      vendorcontact: this.fb.group({
        name: [''],
        phone: ['', this.sharedValidators.phoneNumber()],
        email: ['', Validators.email],
      }),
      // billing information
      billloc: ['', Validators.required],
      billto: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        country: ['', Validators.required],
        email: ['', Validators.email],
        fax: [''],
        isValid: [''],
        notes: [''],
        phone: ['', this.sharedValidators.phoneNumber()],
        rdi: [''],
        state: [''],
        zip: ['', Validators.required]
      }),
      billcontact: this.fb.group({
        name: ['', Validators.required],
        phone: ['', Validators.compose([Validators.required, this.sharedValidators.phoneNumber()])],
        email: ['', Validators.compose([Validators.required, Validators.email])],
      }),
      // shipping information
      shiploc: ['', Validators.required],
      shipto: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        country: ['', Validators.required],
        email: ['', Validators.email],
        fax: [''],
        isValid: [''],
        notes: [''],
        phone: ['', this.sharedValidators.phoneNumber()],
        rdi: [''],
        state: [''],
        zip: ['', Validators.required]
      }),
      shipcontact: this.fb.group({
        name: ['', Validators.required],
        phone: ['', Validators.compose([Validators.required, this.sharedValidators.phoneNumber()])],
        email: ['', Validators.compose([Validators.required, Validators.email])],
      }),
      // settings
      ponumber: [''],
      fob: [''],
      description: [''],
      terms: ['', Validators.required],
      discper: [0, Validators.compose([Validators.min(0), Validators.max(100)])],
      reference: [''],
      comments: [''],
      tags: [[]],
      // items
      items: this.fb.array([])
    }) as FormGroupTyped<Partial<PurchaseOrderModel>>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });
    return partialForm;
  }

  getVendorForm() {
    return this.extractFormControls(['vendno', 'vendname', 'vendor', 'vendorcontact']);
  }

  getBillingForm() {
    return this.extractFormControls(['billloc', 'billto', 'billcontact']);
  }

  getShippingForm() {
    return this.extractFormControls(['shiploc', 'shipto', 'shipcontact']);
  }

  getSettingsForm() {
    return this.extractFormControls(['ponumber', 'fob', 'description', 'terms', 'discper', 'reference', 'comments', 'tags']);
  }

  getItemsForm() {
    return this.extractFormControls(['items']);
  }

  getLineItemForm() {
    return this.fb.group({
      lineno: [''],
      itemno: ['', Validators.required],
      description: ['', Validators.required],
      qtyorder: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      qtybackord: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      qtytransit: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      qtyreceived: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      unitprice: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      location: ['', Validators.required],
      comments: [''],
      instructions: [''],
      exparvdate: [0]
    });
  }
}
