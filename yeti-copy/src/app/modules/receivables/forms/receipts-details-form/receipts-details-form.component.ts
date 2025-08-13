import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatSelect } from '@angular/material/select';
import { CustomerModel } from '../../../customers/models';
import { MatDialog } from '@angular/material/dialog';
import { ReceiptsFormsService } from '../receipts-forms.service';
import { CreditModel, InvoiceModel, ReceiptModel } from '../../models';
import { OrderModel } from '../../../sales/models';
import { GlAccountModel } from '../../../gl/models/gl-account.model';
import { ValidatorFn } from '@angular/forms';

@Component({
  selector: 'app-receipts-details-form',
  templateUrl: './receipts-details-form.component.html',
  styleUrls: ['./receipts-details-form.component.scss']
})
export class ReceiptsDetailsFormComponent implements OnInit, AfterViewInit {

  @ViewChild('discTypeSelect') discTypeSelect: MatSelect;

  @Input() formGroup;
  @Input() receiptType: string;
  @Input() glAccounts: GlAccountModel[];
  @Input() customer: CustomerModel;
  @Input() order?: OrderModel;

  @Output() documentAmountChanged: EventEmitter<any> = new EventEmitter();

  loading: boolean;
  saving: boolean;

  constructor(public dialog: MatDialog, private receiptsFormsService: ReceiptsFormsService) {}
 
  ngOnInit() {
    this.formGroup.setValidators([this.receiptDocumentsValidator()]);
    this.formGroup.updateValueAndValidity();

    if (this.order) {
      this.calculateUnapplied();
      this.updateReceiptTotal();
    }

  }

  ngAfterViewInit() {
    if (this.formGroup.get('discper').value === 0) {
      this.discTypeSelect.value = 'Amount';
      this.calculateDiscount('Amount');
    } else {
      this.discTypeSelect.value = 'Percentage';
      this.calculateDiscount('Percentage');
    }
  
  }

  private receiptDocumentsValidator(): ValidatorFn {
    return (control: AbstractControl): { [key: string]: any } | null => {
      let valid: boolean;

      if (this.receiptType === 'APPLY') { valid = this.calculateDocumentTotal() === 0 };
      if (this.receiptType === 'PAYMENT') { valid = this.formGroup.get('amount').value > 0 && this.calculateDocumentTotal() >= 0 && (this.formGroup.get('amount').value >= (this.calculateDocumentTotal() - this.formGroup.get('discamt').value))  };
      if (this.receiptType === 'REFUND') { valid = this.formGroup.get('amount').value > 0 && this.calculateDocumentTotal() >0  && (this.formGroup.get('amount').value === (this.calculateDocumentTotal() - this.formGroup.get('discamt').value))};

      return valid ?   null : {invalidAmount: `Invalid amount`};
    };
  }

  addDocuments(document) {
    let newDocForm;
    if (document) {
      if (document instanceof CreditModel) {
        newDocForm = this.receiptsFormsService.getNewCreditForm();
        newDocForm.get('crdno').setValue(document._id);
        newDocForm.get('amount').setValue(this.receiptType === 'REFUND' ? document.amtbalavail : -document.amtbalavail );
        (this.formGroup.get('credits') as FormArray).push(newDocForm);
      }
      if (document instanceof ReceiptModel) {
        newDocForm = this.receiptsFormsService.getNewPaymentForm();
        newDocForm.get('recno').setValue(document._id);
        newDocForm.get('amount').setValue(this.receiptType === 'REFUND' ? document.unapplied : -document.unapplied);
        (this.formGroup.get('payments') as FormArray).push(newDocForm);
      }
      if (document instanceof InvoiceModel) {
        newDocForm = this.receiptsFormsService.getNewInvoiceForm();
        newDocForm.get('invno').setValue(document._id);
        newDocForm.get('amount').setValue(document.amtbaldue);
        (this.formGroup.get('invoices') as FormArray).push(newDocForm);
      }
      if (document instanceof OrderModel) {
        newDocForm = this.receiptsFormsService.getNewOrderForm();
        newDocForm.get('ordno').setValue(document._id);
        newDocForm.get('amount').setValue(document.ordertotal);
        (this.formGroup.get('orders') as FormArray).push(newDocForm);
      }
    }

    this.formGroup.get('unapplied').setValue(0);
    this.formGroup.get('unapplied').updateValueAndValidity();

    if (this.formGroup.get('orders').controls.length > 0) {
      this.formGroup.get('discper').setValue(0);
      this.formGroup.get('discamt').setValue(0);
      this.formGroup.get('discper').disable();
      this.formGroup.get('discamt').disable();
      this.discTypeSelect.disabled = true;
    }

    this.calculateDiscount(this.discTypeSelect.value);
    this.updateReceiptTotal();
  }

  removeDocument(e) {
    (this.formGroup.get(e.docType) as FormArray).controls.splice(e.index, 1);
     (this.formGroup.get(e.docType) as FormArray).updateValueAndValidity();
    this.formGroup.updateValueAndValidity();

    this.formGroup.get('unapplied').setValue(0);
    this.formGroup.get('unapplied').updateValueAndValidity();

    if (this.formGroup.get('orders').controls.length === 0) {
      this.formGroup.get('discper').enable();
      this.formGroup.get('discamt').enable();
      this.discTypeSelect.disabled = false;
    }
    
    this.calculateDiscount(this.discTypeSelect.value);
    this.updateReceiptTotal();

  }

  calculateUnapplied() {
    const documentsTotal = this.calculateDocumentTotal();
    const amount = this.formGroup.get('amount').value ? this.formGroup.get('amount').value : 0;
    const  unapplied = parseFloat((amount + this.formGroup.get('discamt').value - documentsTotal).toFixed(2));

    this.formGroup.get('unapplied').setValue(unapplied);
    this.formGroup.get('unapplied').updateValueAndValidity();

    this.formGroup.get('amounttotal').setValue(this.calculateDocumentTotal() + unapplied);
    this.formGroup.get('amounttotal').updateValueAndValidity();

    if (unapplied === 0 && this.formGroup.get('orders').controls.length === 0) {
      this.formGroup.get('discper').setValue(0);
      this.formGroup.get('discamt').setValue(0);
      this.formGroup.get('discper').enable();
      this.formGroup.get('discamt').enable();
      this.discTypeSelect.disabled = false;
    } else {
      this.formGroup.get('discper').setValue(0);
      this.formGroup.get('discamt').setValue(0);
      this.formGroup.get('discper').disable();
      this.formGroup.get('discamt').disable();
      this.discTypeSelect.disabled = true;
    }

  }

  calculateDocumentTotal() {
    let amount = 0;
    this.formGroup.get('credits').controls.forEach((ctrl) => amount = amount + ctrl.get('amount').value);
    this.formGroup.get('invoices').controls.forEach((ctrl) => amount = amount + ctrl.get('amount').value);
    this.formGroup.get('orders').controls.forEach((ctrl) => amount = amount + ctrl.get('amount').value);
    this.formGroup.get('payments').controls.forEach((ctrl) => amount = amount + ctrl.get('amount').value);

    return amount;
  }

  updateReceiptTotal(){

    this.formGroup.get('amounttotal').setValue(this.calculateDocumentTotal() + this.formGroup.get('unapplied').value);
    this.formGroup.get('amounttotal').updateValueAndValidity();

    this.formGroup.get('amount').setValue(parseFloat((this.calculateDocumentTotal() + this.formGroup.get('unapplied').value - this.formGroup.get('discamt').value).toFixed(2)));
    this.formGroup.get('amount').updateValueAndValidity();

  }

  onDocumentAmountChanged() {
    this.formGroup.get('unapplied').setValue(0);
    this.formGroup.get('unapplied').updateValueAndValidity();
    this.calculateDiscount(this.discTypeSelect.value);
    this.updateReceiptTotal();

  }

  calculateDiscount(type: string) {
    let discAmount = 0;
    let documentsTotal = 0;
    if (type === 'Percentage') {

      this.formGroup.get('credits').controls.forEach((ctrl) => {
        if (ctrl.get('amount').value > 0) {
          documentsTotal = documentsTotal + ctrl.get('amount').value
        }
      });
      this.formGroup.get('invoices').controls.forEach((ctrl) =>{
        if (ctrl.get('amount').value > 0) {
          documentsTotal = documentsTotal + ctrl.get('amount').value
        }
      });
      this.formGroup.get('orders').controls.forEach((ctrl) => {
        if (ctrl.get('amount').value > 0) {
          documentsTotal = documentsTotal + ctrl.get('amount').value
        }
      });
      this.formGroup.get('payments').controls.forEach((ctrl) => {
        if (ctrl.get('amount').value > 0) {
          documentsTotal = documentsTotal + ctrl.get('amount').value
        }
      });

      discAmount = ((documentsTotal * this.formGroup.get('discper').value) / 100);
      this.formGroup.get('discamt').setValue(parseFloat(discAmount.toFixed(2)));
    }
  }

  onDiscountValueChange() {
    this.formGroup.get('unapplied').setValue(0);
    this.formGroup.get('unapplied').updateValueAndValidity();
    this.updateReceiptTotal();
  }

  onDiscountTypeChange() {
    this.formGroup.get('discper').setValue(0);
    this.formGroup.get('discamt').setValue(0);

    this.formGroup.get('unapplied').setValue(0);
    this.formGroup.get('unapplied').updateValueAndValidity();
    this.updateReceiptTotal();
  }

}
