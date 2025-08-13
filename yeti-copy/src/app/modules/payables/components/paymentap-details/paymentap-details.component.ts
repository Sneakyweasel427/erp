import { Component, EventEmitter, Input, OnInit, Output, TemplateRef } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { PaymentApModel } from '../../models/paymentap.model';
import { ConfirmActionComponent } from '../../../../shared/components/confirm-action/confirm-action.component';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { PaymentApService } from '../../services/paymentsap.service';
import { PaymentApEditBasicInfoComponent } from './paymentap-edit-basic-info/paymentap-edit-basic-info.component';
import { AuthService } from '../../../../core/services';
import {tap} from 'rxjs/operators';

@Component({
  selector: 'app-paymentap-details',
  templateUrl: './paymentap-details.component.html',
  styleUrls: ['./paymentap-details.component.scss']
})

export class PaymentApDetailsComponent implements OnInit {
  private _payment: PaymentApModel;
  @Input() set payment(value: PaymentApModel | undefined | null) {
    this._payment = value;
    this.loading = !value;
  }

  get payment(): PaymentApModel {
    return this._payment;
  }

  @Output() updated: EventEmitter<PaymentApModel> = new EventEmitter();

  loading: boolean;
  showMidColumn: boolean;
  reasonToCancel: string;
  paymentType = {
    ENTERED: 'ENTERED',
    REFUND: 'REFUND',
    PAYMENT: 'PAYMENT',
    APPLIED: 'APPLIED',
    CANCELED: 'CANCELED'
  };

  printTemplates: any[];

  constructor(private router: Router, private dialog: MatDialog, private snackBar: MatSnackBar,
              private paymentsService: PaymentApService, public authService: AuthService) {}

  ngOnInit() {
    this.paymentsService.getPaymentSettings().toPromise().then((settings: any) => this.printTemplates = settings.printTemplates);
  }

  openPaymentEditModal() {
    const dialogRef = this.dialog.open(PaymentApEditBasicInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: {payment: this.payment}
    });

    dialogRef.afterClosed().subscribe((payment?: PaymentApModel | undefined) => {
      if (payment) {
        this._payment = payment;
        this.updated.emit(this.payment);
      }
    });
  }

  showDeletePaymentModal() {
    const dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Delete Payment',
        pattern: 'delete',
        patternLabel: 'Type "delete" to confirm'
      },
      disableClose: true
    });
    dialogRef
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.paymentsService.deletePayment(this.payment).toPromise()
            .then(() => {
              this.snackBar.open('Payment was deleted successfully.', '', {
                duration: 3000,
                panelClass: ['bg-success', 'text-white']
              });
              this.router.navigate([`payables/payments`]);
            })
            .catch(() => this.snackBar.open('Payment could not be removed.', '', {
              duration: 3000,
              panelClass: ['bg-error', 'text-white']
            }));
        }
      });
  }

  showPostPaymentModal() {
    const dialogRef = this.dialog.open(DialogComponent, {
      data: {
        header: 'Approve Payment',
        content: 'Press <b> Ok </b> to post payment.',
        panelClass: 'dialog-size-small',
        buttons: [
          {
            text: 'Ok', color: 'accent', handler: () => dialogRef.close()},
          {text: 'Cancel', cssClass: 'bg-primary-100', role: 'cancel'}]
      }
    });
    dialogRef
      .afterClosed()
      .subscribe((confirmed) => {
        if (confirmed) {
          this.paymentsService.postPayment(this.payment._id).toPromise().then((payment) => {
            this._payment = payment;
            this.updated.emit(this.payment);
            this.snackBar.open('Payment was posted successfully.', '', {
              duration: 3000,
              panelClass: ['bg-success', 'text-white']
            });
          }).catch(() => this.snackBar.open('Payment could not be posted.', '', {
            duration: 3000,
            panelClass: ['bg-error', 'text-white']
          }));
        }
      });
  }

  cancelPaymentAction() {
    this.loading = true;
    this.paymentsService.cancelPayment(this.payment, {reason: this.reasonToCancel}).toPromise().then((newPayment) => {
      this.payment = newPayment.data;
      this.snackBar.open('Payment was successfully canceled', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);
  }

  cancelPayment(cancelPaymentRef: TemplateRef<any>) {
    this.dialog.open(DialogComponent, {
      data: {
        header: 'Cancel Payment',
        content: cancelPaymentRef,
        panelClass: 'dialog-size-small',
        buttons: [
          {
            text: 'Ok', color: 'accent', handler: () => {this.cancelPaymentAction(); }
          },
          {text: 'Cancel', cssClass: 'bg-primary-100', role: 'cancel'}]
      }
    });
  }
}

