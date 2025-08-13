import {Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSelect } from '@angular/material/select';

import { BillModel } from '../../models/bill.model';
import { PaymentApModel } from '../../models/paymentap.model';
import { CreditApModel } from '../../models/creditsap.model';
import { PaymentsApFormsService } from '../paymentsap-forms.service';
import { VendorModel } from '../../../vendors/models';
import { GlAccountModel } from '../../../gl/models/gl-account.model';

@Component({
  selector: 'app-paymentsap-details-form',
  templateUrl: './paymentsap-details-form.component.html'
})
export class PaymentsapDetailsFormComponent implements OnInit {

  @ViewChild('discTypeSelect') discTypeSelect: MatSelect;

  @Input() formGroup;
  @Input() paymentType: string;
  @Input() glAccounts: GlAccountModel[];
  @Input() miscExpenseAccount: GlAccountModel;
  @Input() vendor: VendorModel;
  @Input() amount: number;
  @Input() discAmt: number;

  @Output() documentAmountChanged: EventEmitter<any> = new EventEmitter();

  applyTo = 'Bills';

  loading: boolean;
  saving: boolean;

  constructor(public dialog: MatDialog, private paymentsFormsService: PaymentsApFormsService) {}

  ngOnInit() {
  }

  addDocuments(document) {
    let newDocForm;
    if (!document) {
      newDocForm = this.paymentsFormsService.getNewMiscForm();
      (this.formGroup.get('misc') as FormArray).push(newDocForm);
    } else {
      if (document instanceof BillModel) {
        newDocForm = this.paymentsFormsService.getNewBillForm();
        newDocForm.get('billid').setValue(document._id);
        newDocForm.get('billno').setValue(document.billno);
        newDocForm.get('amount').setValue(document.billnet);
        (this.formGroup.get('bills') as FormArray).push(newDocForm);
      }
      if (document instanceof CreditApModel) {
        newDocForm = this.paymentsFormsService.getNewCreditForm();
        newDocForm.get('crdno').setValue(document._id);
        newDocForm.get('amount').setValue(-document.creditnet);
        (this.formGroup.get('credits') as FormArray).push(newDocForm);
      }
      if (document instanceof PaymentApModel) {
        newDocForm = this.paymentsFormsService.getNewPaymentForm();
        newDocForm.get('recno').setValue(document._id);
        newDocForm.get('amount').setValue(document.amount);
        (this.formGroup.get('payments') as FormArray).push(newDocForm);
      }
    }
    this.calculateUnapplied();
  }

  removeDocument(e) {
    (this.formGroup.get(e.docType) as FormArray).controls.splice(e.index, 1);
    this.calculateUnapplied();
  }

  addMisc() {
    const newDocForm = this.paymentsFormsService.getNewMiscForm();
    (this.formGroup.get('misc') as FormArray).push(newDocForm);
  }

  calculateUnapplied() {
    const total = this.calculateDocumentTotal();
    this.formGroup.get('unapplied').setValue(this.amount - total);
  }

  onAmountChange(formGroup, type, index) {
    this.documentAmountChanged.emit({formGroup, type, index});
  }

  getUnapplied() {
    this.calculateUnapplied();
    return this.formGroup.get('unapplied').value;
  }

  calculateDocumentTotal() {
    let amount = 0;
    this.formGroup.get('bills').controls.forEach((ctrl) => amount = amount + ctrl.get('amount').value);
    this.formGroup.get('credits').controls.forEach((ctrl) => amount = amount + ctrl.get('amount').value);
    this.formGroup.get('payments').controls.forEach((ctrl) => amount = amount + ctrl.get('amount').value);
    this.formGroup.get('misc').controls.forEach((ctrl) => {
      amount = amount + ctrl.get('amount').value;
    });
    return amount;
  }
}
