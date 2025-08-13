import { Injectable } from '@angular/core';
import {UntypedFormBuilder, Validators} from '@angular/forms';
import {InvoiceModel} from '../models';
import {SaleRepModel} from '../../customers/models';
import {SharedValidators} from '../../../shared/shared.validators';
import {OrderMiscModel} from '../../sales/models/order/misc.model';
import {InvoiceItemModel} from '../models/invoice.model';

@Injectable({
  providedIn: 'root'
})
export class InvoicesFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      type: ['general', Validators.required],
      custno: [''],
      ordno: [''],
      items: this.fb.array([]),
      misc: this.fb.array([]),
      distribution: this.fb.array([]),
      discper: [0],
      salesreps: this.fb.group({
        commission: [12, [Validators.required, Validators.min(0), Validators.max(100), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        reps: this.fb.array([], {validators: [this.sharedValidators.validateSalesReps]})
      }),
      packedby: [''],
      sendemail: [false],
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

  getInvoiceTypeForm() {
    return this.extractFormControls(['type', 'ordno']);
  }

  getItemsForm() {
    return this.extractFormControls(['items', 'misc', 'packedby', 'discper', 'taxamt']);
  }

  getNewItemForm(item: InvoiceItemModel) {
    return this.fb.group({
      itemno: [item.itemno],
      lineno: [item.lineno],
      packedbox: [1],
      qtybackord: [item.qtybackord],
      qtyinv: [item.qtybackord, [Validators.required, Validators.min(1), Validators.max(item.qtybackord)]],
      qtyshipped: [item.qtyshipped],
      location: [item.location],
      unitprice: [item.unitprice],
      description: [item.description],
      discper: [item.discper]
    });
  }

  getMiscForm(misc: InvoiceModel['misc'][0]) {
      return this.fb.group({
      lineno: [misc.lineno],
      miscno: [misc.miscno],
      description: [misc.description],
      topay: [misc.topay],
      value: [misc.value],
      type: [misc.type],
      __newValue: [misc.topay]
    });
  }

  getDistributionForm() {
    return this.extractFormControls(['distribution', 'discper']);
  }
  getNewDistributionForm(): FormGroupTyped<Partial<InvoiceModel>> {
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
  getNewSalesRepForm(): FormGroupTyped<Partial<SaleRepModel>> {
    return this.fb.group({
      repcode: ['', Validators.required],
      subrepcode: [''],
      percentage: [0, {validators: [Validators.min(1), this.sharedValidators.validatePattern('^[0-9]+$')]}],
    });
  }

  getConfirmationForm(): FormGroupTyped<Partial<InvoiceModel>> {
    return this.extractFormControls(['sendemail']);
  }

}
