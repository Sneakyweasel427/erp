import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { OrderModel } from '../models';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { SaleRepModel } from '../../customers/models';
import { LineItemModel } from '../models';
import { OrderMiscModel } from '../models/order/misc.model';
import { FormCreditCardComponent } from 'src/app/shared/components/form-credit-card/form-credit-card.component';

@Injectable({
  providedIn: 'root'
})
export class OrderFormsService {

  private itemsAndMiscValidator = (control: AbstractControl) => {
    if ((control.get('items') as FormArray).length === 0 && (control.get('misc') as FormArray).length === 0) {
      return { missing_items_or_misc: true };
    }

    return null;
  }

  constructor( private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      custname: ['', Validators.required],
      custno: [''],
      status: ['', Validators.required],
      notes: [''],
      idgrp: ['', Validators.required],
      billto: this.fb.group({
        country: ['', Validators.required],
        address: ['', Validators.required],
        city: ['', Validators.required],
        state: [''],
        zip: ['', Validators.required],
        // phone: ['', this.sharedValidators.validatePhoneNumber()],
        // fax: [''],
        // email: ['', [Validators.email]],
        rdi: [''],
        notes: [''],
        isValid: [''],
      }),
      billcontact: this.fb.group({
        name: ['', Validators.required],
        phone: ['', [Validators.required, this.sharedValidators.phoneNumber()]],
        fax: ['', this.sharedValidators.phoneNumber()],
        email: ['', [Validators.required, Validators.email]],
      }),
      shipto: this.fb.group({
        shipname: ['', Validators.required],
        country: ['', Validators.required],
        address: ['', Validators.required],
        city: ['', Validators.required],
        state: [''],
        zip: ['', Validators.required],
        // phone: ['', this.sharedValidators.validatePhoneNumber()],
        // fax: [''],
        // email: ['', [Validators.email]],
        rdi: [''],
        notes: [''],
        isValid: [''],
      }),
      shipcontact: this.fb.group({
        name: [''],
        title: [''],
        email: ['', [Validators.email]],
        phone: ['', [Validators.required, this.sharedValidators.phoneNumber()]],
        fax: ['', this.sharedValidators.phoneNumber()]
      }),
      ponumber: [''],
      type: ['', Validators.required],
      expshiptime: [0],
      canceltime: [0],
      reference: [''],
      shipping: this.fb.group({
        shipmethod: ['', Validators.required],
        options: [[]],
        shipviadesc: ['', Validators.required],
        shipvia: ['', Validators.required],
      }),
      fob: [''],
      pricelist: ['', Validators.required],
      terms: ['', Validators.required],
      discper: ['', [Validators.min(0), Validators.max(100), this.sharedValidators.validatePattern('^[0-9]+$')]],
      salestax: this.fb.group({
        chargeSalestax: [''],
      }),
      orderHFC: [false],
      ordertotal: ['', Validators.required],
      description: [''],
      comments: [''],
      instructions: [''],
      tracking: this.fb.group({
        app: [''],
        user: [''],
        originsource: ['', Validators.required],
        originby: ['', Validators.required],
        origindetail: [''],
      }),
      project: this.fb.group({
        projectname: [''],
        projectno: ['']
      }),
      salereps: this.fb.group({
        commission: [0, [Validators.required, this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$'), Validators.min(0), Validators.max(100)]],
        reps: this.fb.array([], [this.sharedValidators.validateSalesReps])
      }),
      tags: [[]],
      items: this.fb.array([]) as FormArrayTyped<Partial<LineItemModel>>,
      misc: this.fb.array([]) as FormArrayTyped<Partial<OrderMiscModel>>,
    }, { validators: [this.itemsAndMiscValidator] }) as FormGroupTyped<Partial<OrderModel>>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getOrderBillingForm() {
    return this.extractFormControls(['custno', 'custname', 'billto', 'billcontact']);
  }

  getOrderBillToForm() {
    return this.extractFormControls(['billto']);
  }

  getOrderBillContactForm() {
    return this.extractFormControls(['billcontact']);
  }

  getOrderShippingForm() {
    return this.extractFormControls(['shipto', 'shipcontact']);
  }

  getOrderShipToForm() {
    return this.extractFormControls(['shipto']);
  }

  getOrderShipContactForm() {
    return this.extractFormControls(['shipcontact']);
  }

  getOrderSettingsForm() {
    return this.extractFormControls(['type', 'ponumber', 'expshiptime', 'canceltime', 'reference', 'shipping', 'fob',
        'pricelist', 'terms', 'discper', 'salestax', 'description', 'comments', 'instructions', 'tracking', 'project', 'tags', 'idgrp', 'orderHFC']);
  }

  getOrderTypeForm() {
    return this.extractFormControls(['type', 'orderHFC']);
  }

  getNewSalesRepForm(commissionType = 'order'): FormGroupTyped<Partial<SaleRepModel>> {
    let salesRep = this.fb.group({
      repcode: ['', Validators.required],
      subrepcode: [''],
      percentage: [0, [Validators.required, Validators.min(1), Validators.max(100), this.sharedValidators.validatePattern('^[0-9]+$')]],
      commplanid: ['']
    });
    if (commissionType === 'line' ) {
      salesRep.get('commplanid').setValidators(Validators.required);
    }
    return salesRep;
  }

  getSalesRepsForm(commissionType = 'order') {
    let salesRep = this.extractFormControls(['salereps']);
    if (commissionType === 'line') {
      salesRep.get('salereps.commission').disable();
    }
    return salesRep;
  }

  getItemsAndMiscsForm() {
    const form = this.extractFormControls(['items', 'misc']);
    form.setValidators([this.itemsAndMiscValidator]);
    return form;
  }

  getItemsForm() {
    const form = this.extractFormControls(['items']);
    // form.setValidators([this.itemsAndMiscValidator]);
    return form;
  }

  getLineItemForm(): FormGroupTyped<Partial<LineItemModel>> {
    return this.fb.group({
      lineno: [''],
      itemno: ['', Validators.required],
      cookbookid: [''],
      description: ['', Validators.required],
      pricelist: ['', Validators.required],
      location: ['', Validators.required],
      // stockitem: ['', Validators.required],
      qtyorder: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      qtyshipped: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      qtybackord: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      qtypacking: [0, [Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+$')]],
      // factor: [1, Validators.required],
      // uom: ['', Validators.required],
      unitprice: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      // priceover: [0, Validators.required],
      // discper: [0, Validators.required],
      // discamt: [0, [Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      // itemnet: [0],
      leadtime: [''],
      comments: [''],
      instructions: ['']
    });
  }

  getOrderMiscForm(): FormGroupTyped<Partial<OrderMiscModel>> {
    return this.fb.group({
      auto: [false],
      miscno: ['', Validators.required],
      description: ['', Validators.required],
      chargeonce: [true, Validators.required],
      type: ['', Validators.required],
      value: [0, [Validators.required, Validators.min(0), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
      extprice: [0],
      topay: [0],
      qty: [0]
    });
  }

  getCreditCardForm(): FormGroup {
    return this.fb.group({
      option: ['', Validators.required],
      existingCreditCardId: [''],
      newCreditCard: FormCreditCardComponent.getPaymentForm({})
    });
  }
}
