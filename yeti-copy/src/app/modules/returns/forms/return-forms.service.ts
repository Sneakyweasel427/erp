import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { LineItemModel } from '../../sales/models';
import { ReturnShipUnitModel, ReturnItem } from '../models/return.model';

@Injectable({
  providedIn: 'root'
})
export class ReturnFormsService {

  constructor(private fb: UntypedFormBuilder) { }

  getForm() {
    return this.fb.group({
      linked: this.fb.group({
        invoice: this.fb.group({
          id: ['', Validators.required]
        })
      }),
      custcontact: this.fb.group({
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: ['']
      }),
      type: ['', Validators.required],
      freightcharges: ['', Validators.required],
      return_location: ['', Validators.required],
      pickup: this.fb.group({
        address: this.fb.group({
          address: [''],
          city: [''],
          state: [''],
          zip: [''],
          country: [''],
          phone: [''],
          fax: [''],
          email: [''],
          rdi: [''],
          notes: [''],
          isValid: [''],
        }),
        contact: this.fb.group({
          name: [''],
          email: [''],
          phone: ['']
        }),
        days: [''],
        time: [''],
        havedock: [false],
        liftgaterequired: [false],
        onpallet: [false]
      }),
      shipping: this.fb.group({
        shipvia: [''],
        shipviadesc: [''],
        shiptrack: [''],
      }),
      items: this.fb.array([], Validators.compose([Validators.required, Validators.minLength(1)])),
      shipunits: this.fb.array([]),
    });
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl: string) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getBasicInfoForm() {
    return this.extractFormControls(['linked', 'custcontact', 'type', 'freightcharges', 'return_location']);
  }

  getItemsForm() {
    return this.extractFormControls(['items']);
  }

  getShippingForm() {
    return this.extractFormControls(['shipping']);
  }

  getPickupForm() {
    return this.extractFormControls(['pickup']);
  }

  getShipUnitsForm() {
    return this.extractFormControls(['shipunits']);
  }

  getNewShipUnitsForm(shipUnit: ReturnShipUnitModel) {
    return this.fb.group({
      unit: [shipUnit.unit],
      weight: [shipUnit.weight],
      height: [shipUnit.height],
      length: [shipUnit.length],
      width: [shipUnit.width],
    });
  }

  getNewItemForm(item: LineItemModel | ReturnItem) {
    return this.fb.group({
      lineno: [item.lineno, Validators.required],
      itemno: [item.itemno],
      qtyreturn: [0, Validators.compose([Validators.required, Validators.min(1), Validators.max(item.qtyshipped)])],
      qtyreceived: [0],
    });
  }

  getNewReceivedItemForm(item: ReturnItem) {
    return this.fb.group({
      lineno: [item.lineno, Validators.required],
      itemno: [item.itemno],
      qtyreturn: [item.qtyreturn],
      qtyreceived: [0, Validators.compose([Validators.required, Validators.min(0), Validators.max(item.qtyreturn)])],
    });
  }
}
