import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { PaymentApModel } from '../../../models/paymentap.model';
import {GlAccountModel} from '../../../../gl/models/gl-account.model';

@Component({
  selector: 'app-paymentsap-misc-form',
  templateUrl: './paymentsap-misc-form.component.html'
})
export class PaymentsApMiscFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PaymentApModel>>;
  @Input() miscExpenseAccount: GlAccountModel;

  @Output() miscRemoved: EventEmitter<any> = new EventEmitter();
  @Output() amountChanged: EventEmitter<any> = new EventEmitter();

  constructor() { }

  ngOnInit(): void {
    this.formGroup.get('glaccount').setValue(this.miscExpenseAccount._id);
    this.formGroup.get('glaccountDesc').setValue(this.miscExpenseAccount.desc);
  }

  onRemove() {
    this.miscRemoved.emit();
  }

  onAmountChange() {
    this.amountChanged.emit();
  }

}
