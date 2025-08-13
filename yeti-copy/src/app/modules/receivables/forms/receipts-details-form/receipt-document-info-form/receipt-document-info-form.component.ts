import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {ReceiptModel} from '../../../models';
import {CreditsService, ReceiptsService, ReceivablesService} from '../../../services';
import {OrdersService} from '../../../../sales/services';
import {ReceiptsFormsService} from '../../receipts-forms.service';
import { Validators } from '@angular/forms';

@Component({
  selector: 'app-receipt-document-info-form',
  templateUrl: './receipt-document-info-form.component.html',
  styleUrls: ['./receipt-document-info-form.component.scss']
})
export class ReceiptDocumentInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ReceiptModel>>;
  @Input() type: string;
  @Input() receiptType: string;
  @Output() amountChanged: EventEmitter<any> = new EventEmitter();
  @Output() documentRemoved: EventEmitter<any> = new EventEmitter();

  documentForm;
  document: any;
  loading: boolean;

  constructor(private invoicesService: ReceivablesService, private creditsService: CreditsService, private receiptsService: ReceiptsService,
              private ordersService: OrdersService, private formsService: ReceiptsFormsService) {}

  ngOnInit() {
    this.loading = true;
    if (this.type === 'credit') {
      this.creditsService.getCredit(this.formGroup.get('crdno').value as string).toPromise().then((credit) => {
        this.document = credit;
        if (!this.formGroup.get('amount')) {
          this.formGroup.get('amount').setValue(this.receiptType === 'REFUND' ? credit.amtbalavail : -credit.amtbalavail);
        }
        this.formGroup.get('amount').addValidators(this.receiptType === 'REFUND' ? [Validators.max(credit.amtbalavail), Validators.min(0.01)] : [Validators.min(-credit.amtbalavail), Validators.max(-0.01)]);
      }).finally(() => this.loading = false);
    }
    if (this.type === 'payment') {
      this.receiptsService.getReceipt(this.formGroup.get('recno').value as string).toPromise().then((receipt) => {
        this.document = receipt;
        if (!this.formGroup.get('amount')) {
          this.formGroup.get('amount').setValue(this.receiptType === 'REFUND' ? receipt.unapplied : -receipt.unapplied );
        } 
        this.formGroup.get('amount').addValidators(this.receiptType === 'REFUND' ? [Validators.max(receipt.unapplied ), Validators.min(0.01)] : [Validators.min(-receipt.unapplied), Validators.max(-0.01)]);
      }).finally(() => this.loading = false);
    }
    if (this.type === 'order') {
      this.ordersService.getOrder(this.formGroup.get('ordno').value as string).toPromise().then((order) => {
        this.document = order;
        if (!this.formGroup.get('amount')) {
          this.formGroup.get('amount').setValue(order.ordertotal);
        }
        this.formGroup.get('amount').addValidators([Validators.max(order.ordertotal), Validators.min(0.01)]);
      }).finally(() => this.loading = false);
    }
    if (this.type === 'invoice') {
      this.invoicesService.getInvoice(this.formGroup.get('invno').value as string).toPromise().then((invoice) => {
        this.document = invoice;
        if (!this.formGroup.get('amount')) {
          this.formGroup.get('amount').setValue(invoice.amtbaldue);
        }
        this.formGroup.get('amount').addValidators( [Validators.max(invoice.amtbaldue), Validators.min(0.01)]);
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
