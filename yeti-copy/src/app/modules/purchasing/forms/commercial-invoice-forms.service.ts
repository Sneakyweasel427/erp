import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SharedValidators } from '../../../shared/shared.validators';
import { LineItemModel } from '../models/commecrial-invoice/line-item.model';
import { ShipPalletModel, ShipUnitItemModel, ShipUnitModel } from '../models/commecrial-invoice/ship-unit.model';
import { CommercialInvoiceModel } from '../models/commercial-invoice.model';

@Injectable({
  providedIn: 'root'
})
export class CommercialInvoiceFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      invoiceno: ['', Validators.required],
      invdate: ['', Validators.required],
      container: [''],
      exparvdate: ['', Validators.required],
      comments: [''],
      description: [''],
      countryoforigin: ['', Validators.required],
      items: this.fb.array([], this.sharedValidators.minLengthArray(1)),
      shipunits: this.fb.array([]),
      pallets: this.fb.array([]),
    }) as FormGroupTyped<Partial<CommercialInvoiceModel>>;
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
    return this.extractFormControls(['invoiceno', 'invdate', 'container', 'exparvdate', 'comments', 'description', 'countryoforigin']);
  }

  getItemsForm() {
    return this.extractFormControls(['items']);
  }

  getShipUnitsForm(){
    return this.extractFormControls(['shipunits']);
  }

  getShipPalletsForm(){
    return this.extractFormControls(['pallets', 'shipunits']);
  }

  getLineItemForm(): FormGroupTyped<Partial<LineItemModel>> {
    return this.fb.group({
      itemno: [''],
      description: ['', Validators.required],
      discper: [0],
      location: ['', Validators.required],
      qtyorder: [0],
      comments: [''],
      instructions: [''],
      vendno: [''],
      uom: [''],
      priceover: [false],
      stockitem: [true],
      factor: [1],
      venditmno: [''],
      ponumber: [''],
      lineno: [''],
      polineno: [''],
      qtyinvoiced: [0, Validators.compose([Validators.required, Validators.min(1), this.sharedValidators.validatePattern('^[0-9]+$')])],
      qtyoutstanding: [0],
      unitprice: [0, Validators.compose([Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')])],
      sample: [false],
      orderno: [''],
      custname: [''],
      custno:['']
    });
  }

  getShipUnitForm(): FormGroupTyped<Partial<ShipUnitModel>> {
    return this.fb.group({
      unit: [''],
      weight: [0],
      width: [0],
      length: [0],
      height: [0],
      items: this.fb.array([],this.sharedValidators.minLengthArray(1))
    });
  }

  getShipPalletForm(): FormGroupTyped<Partial<ShipPalletModel>> {
    return this.fb.group({
      unit: [''],
      weight: [],
      width: [0],
      length: [0],
      height: [0],
      boxes:  [[]]
    });
  }

  getShipUnitItemForm(): FormGroupTyped<Partial<ShipUnitItemModel>> {
    return this.fb.group({
      itemno: ['', Validators.required],
      lineno: [''],
      ponumber: ['', Validators.required],
      polineno: ['', Validators.required],
      description: ['', Validators.required],
      location: ['', Validators.required],
      qty: [0, Validators.compose([Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')])]
    });
  }

}
