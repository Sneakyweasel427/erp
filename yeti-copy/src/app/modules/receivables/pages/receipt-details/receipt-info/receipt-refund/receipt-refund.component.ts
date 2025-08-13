import {Component, Inject, OnInit} from '@angular/core';
import { PaymentMethodModel, ReceiptModel} from '../../../../models';
import {Country} from '../../../../../../shared/interfaces';
import {BankModel} from '../../../../../banking/models/bank.model';
import {ReceiptsFormsService} from '../../../../forms/receipts-forms.service';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {CountriesService} from '../../../../../../shared/services';
import {PaymentMethodsService} from '../../../../services/payment-methods.service';
import {BanksService} from '../../../../../banking/services/banks.service';
import {concat, forkJoin, of} from 'rxjs';
import {ReceiptsService} from '../../../../services';
import {catchError, tap} from 'rxjs/operators';
import {MatSnackBar} from '@angular/material/snack-bar';

interface ModalData {
  receipt: ReceiptModel | string;
}

@Component({
  selector: 'app-receipt-refund',
  templateUrl: './receipt-refund.component.html',
  styleUrls: ['./receipt-refund.component.scss']
})
export class ReceiptRefundComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  receipt: ReceiptModel;
  countries: Country[];
  paymentMethods: PaymentMethodModel[];
  banks: BankModel[];

  formRefund: FormGroupTyped<Partial<ReceiptModel>>;

  constructor(private formsService: ReceiptsFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData, private dialogRef: MatDialogRef<ReceiptRefundComponent>,
              private countriesService: CountriesService, private paymentMethodsService: PaymentMethodsService, private banksService: BanksService,
              private receiptsService: ReceiptsService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    this.formRefund = this.formsService.getRefundForm();

    const receiptId = this.modalData.receipt instanceof ReceiptModel ? this.modalData.receipt._id : this.modalData.receipt;
    forkJoin([
      this.receiptsService.getReceipt(receiptId, {lock: 'true'}).pipe(tap((receipt: ReceiptModel) => this.receipt = receipt)),
      this.banksService.getBanks().pipe(tap((banks: BankModel[]) => this.banks = banks)),
      this.paymentMethodsService.getPaymentMethods().pipe(tap((paymentMethods: PaymentMethodModel[]) => this.paymentMethods = paymentMethods)),
      of(this.countriesService.getCountries()).pipe(tap((countries: Country[]) => this.countries = countries))
    ]).toPromise().then(() => {
      if (this.receipt.method === 'CREDITCARD') {
        const hour18ESTMillis = new Date().setUTCHours(22, 55, 0, 0); // hour 17:55 EST time equals 23 UTC
        const beginningOfESTCurrentTime = new Date().setUTCHours(5, 0, 0 , 0); // EST midnight
        if (( beginningOfESTCurrentTime < this.receipt.date * 1000 ) && (new Date(this.receipt.date * 1000).getTime() < hour18ESTMillis)) {
          const check = this.paymentMethods.find((m) => m._id === 'CHECK');
          const cc = this.paymentMethods.find((m) => m._id === 'CREDITCARD');
          this.paymentMethods = [];
          this.paymentMethods.push(check);
          this.paymentMethods.push(cc);
        } else {
          const check = this.paymentMethods.find((m) => m._id === 'CHECK');
          this.paymentMethods = [];
          this.paymentMethods.push(check);
        }
      } else {
        const check = this.paymentMethods.find((m) => m._id === 'CHECK');
        this.paymentMethods = [];
        this.paymentMethods.push(check);
      }
      if (this.receipt.method === 'CREDITCARD') {
        const check = this.paymentMethods.find((m) => m._id === 'CHECK');
        this.paymentMethods = [];
        this.paymentMethods.push(check);
      }
      this.formRefund.patchValue(this.receipt);
      this.formRefund.get('amounttotal').setValue(this.receipt.unapplied);
    }).catch((res: any) => {
      const errorMessage = res.error?.message ? res.error.message : 'There was an error';
      this.dialogRef.close();
      this.snackBar.open(errorMessage, null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
    }).finally(() => {
      this.loading = false;
    });
  }

  save() {
    if (this.formRefund.invalid) {
      this.formRefund.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    const newReceipt = new ReceiptModel();
    newReceipt.hydrate(this.receipt)
      .hydrate(this.formRefund.value);
    newReceipt.type = 'REFUND';
    newReceipt.amount = newReceipt.amounttotal;
    const unappliedAmounts = [];
    if (this.receipt.orders) {
      (this.formRefund.get('orders') as FormArray).controls.forEach((ctrl) => {
        if (ctrl.get('unapplied').value > 0) {
          unappliedAmounts.push(true);
        } else {
          unappliedAmounts.push(false);
        }
      });
    }
    if (!newReceipt.payments) {
      newReceipt.payments = [];
    }
    if (unappliedAmounts.includes(true)) {
      const orders = [];
      (this.formRefund.get('orders') as FormArray).controls.forEach((ctrl) => {
        const order = {
          ordno: ctrl.get('ordno').value,
          amount: ctrl.get('amount').value
        };
        orders.push(order);
      });
      let total = 0;
      (this.formRefund.get('orders') as FormArray).controls.forEach((ctrl) => {
        total += ctrl.get('amount').value;
      });
      newReceipt.payments.push({
        amount: total,
        recno: this.receipt._id,
        orders
      });
    } else {
      newReceipt.payments.push({
        amount: this.formRefund.get('amounttotal').value,
        recno: this.receipt._id
      });
    }
    delete newReceipt._id;
    newReceipt.orders = [];
    let requestCompleted = 0;
    let originalReceipt;
    concat(
      this.receiptsService.create(newReceipt).pipe(tap((res) => requestCompleted++)),
      this.receiptsService.getReceipt(this.receipt._id).pipe(tap((res) => {
        requestCompleted++;
        originalReceipt = res;
      })),
    ).toPromise().then(() => {
      this.snackBar.open('Refund was created successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
      this.dialogRef.close(originalReceipt);
    }).catch((err: any) => {
      if (requestCompleted === 0) {
        this.errorMessage = err.error?.message ? err.error?.message : 'Refund could not be created. Try again later.';
      }
      if (requestCompleted === 1) {
        this.dialogRef.close();
        this.snackBar.open(err.error?.message ? err.error?.message : 'Current receipt could not be updated. Please refresh the page to see the updated information.', null, {duration: 3000, panelClass: ['bg-accent-600', 'text-white']});
      }
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.receiptsService.getReceipt(this.receipt._id, {lock: 'false'}).toPromise();
    this.dialogRef.close();
  }

}
