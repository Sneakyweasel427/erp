import { Component, OnDestroy, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { Subscription } from 'rxjs';

import { ReceiptModel } from '../../../models';
import { ReceiptDetailsService } from '../receipt-details.service';


import { Order, Payment } from '../../../models/receipt.model';
import { ReceiptsService } from '../../../services';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {ReceiptRefundComponent} from './receipt-refund/receipt-refund.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { Validators } from '@angular/forms';

@Component({
  selector: 'app-receipt-info',
  templateUrl: './receipt-info.component.html',
  styleUrls: ['./receipt-info.component.scss']
})
export class ReceiptInfoComponent implements OnInit, OnDestroy {

  receipt: ReceiptModel;
  negativePayments: Payment[] = [];
  allInvoices = [];
  receiptPrepayments: Order[]= [];

  loading: boolean;
  loadMoreInvoice: boolean;
  loadMoreCredit: boolean;
  loadMorePayment: boolean;
  loadMoreOrder: boolean;
  printTemplates: any[];

  receiptDetailsSubscription: Subscription;
  private dialogRef: MatDialogRef<any>;

  constructor(
    private pageService: ReceiptDetailsService, private receiptsService: ReceiptsService, private dialog: MatDialog, private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    this.loading= true;
    this.receiptsService.getReceiptsSettings().toPromise().then((receiptSettings) => {
      this.printTemplates = receiptSettings.printTemplates
    });
    this.receiptDetailsSubscription = this.pageService.receiptDetails.subscribe((receipt: ReceiptModel) => {
      this.receipt = receipt;
      if (this.receipt) {
        this.loading = false;
        this.receipt.payments.map(payment => {
          if (payment.amount <= 0) {
            this.negativePayments.push(payment);
          }
        });
        this.receipt.payments.map(payment => {
          if (payment.amount > 0) {
            this.allInvoices.push(payment);
          }
        });
        this.receipt.invoices.map(invoice => {
          this.allInvoices.push(invoice);
        });

        this.receipt.orders.map(order => {
          if (order.unapplied > 0) {
            this.receiptPrepayments.push(order);
          }
        });
      }
    });
  }

  ngOnDestroy() {
    this.receiptDetailsSubscription.unsubscribe();
  }

  loadMoreInvoices() {
    this.loadMoreInvoice = !this.loadMoreInvoice;
  }

  loadMoreCredits() {
    this.loadMoreCredit = !this.loadMoreCredit;
  }

  loadMorePayments() {
    this.loadMorePayment = !this.loadMorePayment;
  }

  loadMoreOrders() {
    this.loadMoreOrder = !this.loadMoreOrder;
  }


  getTableDataDependingOnLoading(tableData, loading) {
    if (loading) {
      return tableData;
    } else {
      return tableData.slice(0, 5);
    }
  }

  private isPayment(type) {
    return type !== 'REFUND';
  }

  openReceiptRefundModal() {
    const dialogRef = this.dialog.open(ReceiptRefundComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: { receipt: this.receipt}
    });

    dialogRef.afterClosed().subscribe((receipt?: ReceiptModel | undefined) => {
      if (receipt) {
        this.receipt = receipt;
        this.pageService.receiptDetails.next(receipt);
      }
    });
  }

  private hasUnappliedWhenPayment(orders) {
    function checkUnappliedInOrders(arr) {
      return arr.some(item => item.hasOwnProperty('unapplied') && item.unapplied !== 0);
    }

    return checkUnappliedInOrders(orders);
  }

  private hasUnapplied(item) {
    return item.hasOwnProperty('unapplied') && !this.empty(item.unapplied);
  }

  ordersUnaplied(){
    return this.receipt.orders?.length ? this.receipt.orders.map(order => order.unapplied).reduce((prev, next) => prev + next) : 0;
  }

  releasPrepayment(orderId){
    this.dialog.open(DialogComponent, {
      disableClose: true,
      data: {
        header: 'Releas Prepayment',
        content: 'Are you sure you want to releas prepayment for '+ orderId + '?',
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel',  handler: () => {} },
          { text: 'Ok', color: 'accent', handler: () => {
            this.loading = true;
            this.receiptsService.releasPrepayment(this.receipt, orderId).toPromise().then((receipt) => {
              this.receipt = receipt;
            }).catch((res:any) => {
              this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
            }).finally(() => this.loading = false);
          }}
        ]
      },
    });
  }

  cancelUnaplied(){
    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      panelClass: 'dialog-size-small',
      height: 'auto',
      data: {
        header: 'Cancel ' + this.receipt._id,
        inputs: [
          {
            name: 'cancelReason',
            type: 'text',
            placeholder: 'Enter cancelation reason',
            validators: [Validators.required, Validators.minLength(1), Validators.pattern(/^(\s+\S+\s*)*(?!\s).*$/)]
          }
        ],
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel' },
          { text: 'Ok', role: 'submit', color: 'accent', handler: (data) => {
              this.cancelUnapliedAction(this.receipt, data.cancelReason);
            }
          }
        ]
      },
    });
  }


  cancelUnapliedAction(receipt, reason){
    this.loading = true;
    this.receiptsService.cancelPayment(receipt,{reason: reason} ).toPromise().then((newreceipt) => {
      this.receipt = newreceipt;
      this.snackBar.open('Receipt was successfully canceled', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);
  }

  private empty(value) {
    let isEmpty: boolean;

    switch (true) {
      case (typeof value === 'object'):
        const stringified = JSON.stringify(value);
        isEmpty = (stringified === '{}' || stringified === '[]' || stringified === 'null');
        break;
      case (typeof value === 'boolean'):
        return value;
      default:
        isEmpty = (!value);
    }

    return isEmpty;
  }

  private hasRefund(receipt) {
    // true when class differs from hidden
    return ((receipt.unapplied - this.ordersUnaplied()) > 0 && receipt.type !== 'CANCELED');
  }

}
