import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators} from '@angular/forms';
import {SharedValidators} from '../../../shared/shared.validators';
import {CreditModel} from '../models';
import {CreditItemModel, CreditMiscModel} from '../models/credit.model';

@Injectable({
  providedIn: 'root'
})
export class CreditsFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }
  getForm() {
    return this.fb.group({
      source: ['OE', Validators.required],
      custno: ['', Validators.required],
      custname: [''],
      invno: ['', Validators.required],
      items: this.fb.array([]),
      misc: this.fb.array([]),
      distribution: this.fb.array([]),
      discper: [0, Validators.required],
      comments: [''],
      refundable: [false],
      applytoinvoice: [false],
      salesreps: this.fb.group({
        commission: [0, [Validators.required, Validators.min(0), Validators.max(100), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        reps: this.fb.array([], {validators: [this.sharedValidators.validateSalesReps]})
      }),
      sendemail: [false],
      terms: [''],
      pricelist: [''],
      taxamt: [0]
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
    return this.extractFormControls(['custno', 'custname', 'invno', 'source', 'sendemail', 'terms', 'pricelist']);
  }
  getItemsForm() {
    return this.extractFormControls(['items', 'misc', 'discper', 'taxamt']);
  }
  getNewItemForm(item: CreditItemModel) {
    return this.fb.group({
      itemno: [item.itemno],
      lineno: [item.lineno],
      crdtype: ['', Validators.required],
      packedbox: [1],
      qtybackord: [item.qtybackord],
      qtyinv: [item.qtyshipped],
      qtyshipped: [item.qtyshipped],
      qtyreturn: [item.qtyshipped, [Validators.required, Validators.min(1), Validators.max(item.qtyshipped)]],
      location: [item.location, Validators.required],
      unitprice: [item.unitprice, Validators.required],
      description: [item.description],
      discper: [item.discper],
      comments: [item.comments],
      showcomments: [false]
    });
  }
  getMiscForm(misc: CreditMiscModel) {
    return this.fb.group({
      lineno: [misc.lineno],
      miscno: [misc.miscno],
      description: [misc.description],
      extprice: [misc.topay, Validators.required],
      value: [misc.value],
      type: [misc.type]
    });
  }
  getDistributionForm() {
    return this.extractFormControls(['distribution', 'discper']);
  }
  getNewDistributionForm(): FormGroupTyped<Partial<CreditModel>> {
    return this.fb.group({
      glaccount: ['', Validators.required],
      description: [''],
      glaccountDesc: [''],
      amount: [0, [Validators.required, Validators.min(.01)]],
    });
  }
  getSalesRepsForm(commissionType = 'order') {
    const salesRep = this.extractFormControls(['salesreps']);
    if (commissionType === 'line') {
      salesRep.get('salesreps.commission').disable();
    }
    return salesRep;
  }
  getNewSalesRepForm(): FormGroupTyped<Partial<CreditModel['salesreps']['reps'][0]>> {
    return this.fb.group({
      repcode: ['', Validators.required],
      subrepcode: [''],
      percentage: [0, [Validators.required, Validators.min(1), this.sharedValidators.validatePattern('^[0-9]+$')]],
    });
  }

  getOptionsForm(): FormGroupTyped<Partial<CreditModel>> {
    return this.extractFormControls(['comments', 'refundable', 'applytoinvoice']);
  }
}
