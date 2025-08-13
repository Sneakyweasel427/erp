import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';

import { PurchaseReceiptModel } from '../models/purchase-receipt.model';
import {LineItemModel, PurchaseReceiptMiscModel} from '../models/purchase-receipt/line-item.model';

@Injectable({
  providedIn: 'root'
})
export class PurchaseReceiptFormsService {

  minLengthArray = (min: number) => {
    return (c: AbstractControl): {[key: string]: any} => {
      if (c.value.length >= min)
        return null;
  
      return { MinLengthArray: true};
    }
  }

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) {}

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
        email: ['', Validators.compose([Validators.required, Validators.email])],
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
        phone: ['', this.sharedValidators.phoneNumber()],
        email: ['', [Validators.required, Validators.email]],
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
        phone: ['', this.sharedValidators.phoneNumber()],
        email: ['', Validators.compose([Validators.required, Validators.email])],
      }),
      // settings
      invno: ['', Validators.required],
      exparvdate: [''],
      shpno: [''],
      fob: [''],
      description: [''],
      terms: ['', Validators.required],
      discper: [0],
      reference: [''],
      comments: [''],
      // items
      items: this.fb.array([]),
      misc:this.fb.array([])
    }) as FormGroupTyped<Partial<PurchaseReceiptModel>>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });
    return partialForm;
  }

  getInfoForm() {
    return this.extractFormControls(['vendno', 'vendname', 'vendor', 'vendorcontact', 'billloc', 'billto', 'billcontact', 'shiploc', 'shipto', 'shipcontact', 'exparvdate', 'shpno', 'fob', 'description', 'terms', 'discper','reference', 'comments']);
  }

  // getSettingsForm(){
  //   return this.extractFormControls(['exparvdate', 'shpno', 'fob', 'description', 'terms', 'discper','reference', 'comments']);
  // }

  // getBillingForm(){
  //   return this.extractFormControls(['billloc', 'billto', 'billcontact']);
  // }

  getCreateForm() {
    return this.extractFormControls(['items', 'misc']);
  }

  getItemsForm() {
    return this.extractFormControls(['items', 'misc']);
  }

  getReceiptItemForm(): FormGroupTyped<Partial<LineItemModel>> {
    return this.fb.group({
      lineno: [''],
      itemno: ['', Validators.required],
      description: ['', Validators.required],
      instructions: [''],
      discamt: [0],
      discper: [0],
      extprice: [0],
      qtyreceived: [0, Validators.compose([Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')])],
      itemnet: [0, Validators.required],
      location: ['', Validators.required],
      qtyinvoiced: [0,  Validators.compose([Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')])],
      unitcost: [0,  Validators.compose([Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')])],
      comments: [''],
      vendno: [''],
      vendor: [''],
      uom: [''],
      priceover: false,
      stockitem: true,
      factor: 1,
      venditmno: [''],
      unitprice: [0],
      ponumber: [''],
      polineno: [''],
      qtyoutstanding: [0],
      custname: [''],
      custno: [''],
      orderno: ['']
    });
  }

  getMiscItemForm(): FormGroupTyped<Partial<PurchaseReceiptMiscModel>> {
    return this.fb.group({
      ponumber: ['', Validators.required],
      miscno: ['', Validators.required],
      description: ['', Validators.required],
      value: [0, Validators.compose([Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')])],
    });
  }
}