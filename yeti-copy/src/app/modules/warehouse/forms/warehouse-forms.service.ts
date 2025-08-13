import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { ShipmentItemModel, ShipmentModel, ShipUnitModel } from '../models/shipment.model';
import { SharedValidators } from '../../../shared/shared.validators';

@Injectable({
  providedIn: 'root'
})
export class WarehouseFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      bol: this.fb.group({
        bolrequired: [],
        bolnumber: [''],
        itemclass: [''],
        nmfc: [''],
        freightterms: [''],
        weight: [0],
        pallets: [0],
        billto: [''],
        info: [''],
        ponumber: [''],
        qprice: [0],
        quote: [''],
        carrier: [''],
        feeterms: ['']
      }),
      shipto: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        zip: ['', Validators.required],
        country: ['', Validators.required],
        phone: [''],
        fax: [''],
        email: [''],
        rdi: [''],
        notes: [''],
        isValid: [''],
      }),
      shipcontact: this.fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: ['', Validators.required]
      }),
      ponumber: [''],
      packedby: [''],
      expshiptime: [0],
      reference: [''],
      shipvia: ['', Validators.required],
      shipviadesc: ['', Validators.required],
      shiptrack: [''],
      fob: [''],
      pricelist: [''],
      terms: [''],
      discamt: [0],
      salestax: this.fb.group({
        chargeSalestax: ['false']
      }),
      shipunits: this.fb.array([]),
      comments: [''],
      instructions: [''],
      items: this.fb.array([]) as FormArrayTyped<Partial<ShipmentItemModel>>,
      pallets: this.fb.array([]),
      freightBilling: this.fb.group({
        freightBillingAcct: ['DEFAULT'],
        freightBillingAcctNo: [''],
        freightBillingZip: [''],
        freightBillingCountry: [''],
        freightBillingRef1: [''],
        freightBillingRef2: ['']
      }),
      customerlabels: [false]
    }) as FormGroupTyped<ShipmentModel>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl: string) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getBolForm() {
    return this.extractFormControls(['bol']);
  }

  getShipmentDetailsForm() {
    return this.extractFormControls(['shipunits', 'pallets', 'shipvia', 'shipviadesc', 'bol', 'freightBilling', 'customerlabels']);
  }

  getShippedForm() {
    return this.extractFormControls(['shipvia', 'shipviadesc', 'shiptrack']);
  }

  getShipUnitsForm() {
    return this.extractFormControls(['shipunits', 'packedby']);
  }

  getShipPalletForm() {
    return this.fb.group({
      unit: [null, Validators.required],
      weight: [null, [Validators.required, Validators.min(0.1)]],
      width: [null, [Validators.required, Validators.min(0.1)]],
      length: [null, [Validators.required, Validators.min(0.1)]],
      height: [null, [Validators.required, Validators.min(0.1)]],
      boxes:  [[], this.sharedValidators.minLengthArray(1)],
      sscc: ['']
    });
  }

  getShipUnitForm(required = true): FormGroupTyped<Partial<ShipUnitModel>> {
    return this.fb.group({
      unit: [null, Validators.required],
      weight: [required ? null : 0, required ? [Validators.required, Validators.min(0.1)] : []],
      height: [required ? null : 0, required ? [Validators.required, Validators.min(0.1)] : []],
      length: [required ? null : 0, required ? [Validators.required, Validators.min(0.1)] : []],
      width: [required ? null : 0, required ? [Validators.required, Validators.min(0.1)] : []],
      items: this.fb.array([]),
      sscc: ['']
    });
  }

  getShipUnitItemForm() {
    return this.fb.group({
      description: [''],
      itemno: [''],
      lineno: [''],
      location: [''],
      qty: [0],
    });
  }
}
