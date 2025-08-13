import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

import { BillsService } from '../../../services/bills.service';
import { CreditApService } from '../../../services/creditsap.service';
import { PaymentApService } from '../../../services/paymentsap.service';
import { PaymentApModel } from '../../../models/paymentap.model';

@Component({
  selector: 'app-paymentsap-document-info-form',
  templateUrl: './paymentsap-document-info-form.component.html'
})
export class PaymentsApDocumentInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PaymentApModel>>;
  @Input() type: string;
  @Output() amountChanged: EventEmitter<any> = new EventEmitter();
  @Output() documentRemoved: EventEmitter<any> = new EventEmitter();

  document: any;
  loading: boolean;

  constructor(private billsService: BillsService, private creditsApService: CreditApService, private paymentsService: PaymentApService) {}

  ngOnInit() {
    this.loading = true;
    if (this.type === 'bill') {
      this.billsService.getBill(this.formGroup.get('billid').value as string).toPromise().then((bill) => {
        this.document = bill;
        if (!this.formGroup.get('amount').value) {
          this.formGroup.get('amount').setValue(bill.billnet);
        }
      }).finally(() => this.loading = false);
    }
    if (this.type === 'credit') {
      this.creditsApService.getCreditAp(this.formGroup.get('crdno').value as string).toPromise().then((credit) => {
        this.document = credit;
        if (!this.formGroup.get('amount')) {
          this.formGroup.get('amount').setValue(-credit.creditnet);
        }
      }).finally(() => this.loading = false);
    }
    if (this.type === 'payment') {
      this.paymentsService.getPayment(this.formGroup.get('recno').value as string).toPromise().then((payment) => {
        this.document = payment;
        if (!this.formGroup.get('amount')) {
          this.formGroup.get('amount').setValue(payment.amount);
        }
      }).finally(() => this.loading = false);
    }
  }

  onAmountChange(formGroup) {
    this.amountChanged.emit(formGroup);
  }

  onRemove() {
    this.documentRemoved.emit();
  }

}
