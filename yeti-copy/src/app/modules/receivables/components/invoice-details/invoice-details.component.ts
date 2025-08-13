import { Component, Input, OnInit, TemplateRef, ViewChild} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { InvoiceModel} from '../../models';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { ReceivablesService } from '../../services';
import { PrintService } from 'src/app/modules/print/services/print.service';
import { OrdersService } from 'src/app/modules/sales/services';
import { forkJoin, tap } from 'rxjs';
import { AuthService } from 'src/app/core/services';
import { CountriesService } from 'src/app/shared/services';

@Component({
  selector: 'app-invoice-details',
  templateUrl: './invoice-details.component.html',
  styleUrls: ['./invoice-details.component.scss']
})
export class InvoiceDetailsComponent implements OnInit {

  @Input() invoice: InvoiceModel;
  @ViewChild('sendConfirmationEmail') sendConfirmationEmailTemplate: TemplateRef<any>;

  loading: boolean;
  refundable: boolean;
  applyToInvoice: boolean;
  isColVisible: boolean;
  loadMoreInvoice: boolean;

  sendToCustomer = false;
  sendToSaleReps = false;
  additionalEmailAddress = false;
  additionalEmailsList: string;

  confirmationEmailError = '';
  saleRepsCommissionType: string;
  printTemplates: any[];

  private dialogRef: MatDialogRef<DialogComponent>;

  constructor( private dialog: MatDialog, private snackBar: MatSnackBar, private receivablesService: ReceivablesService,
              private printService: PrintService, private ordersService: OrdersService, private invoicesService: ReceivablesService,
              public authService: AuthService, private countriesService: CountriesService) {}

  ngOnInit() {
    this.loading = true;
    this.fetchDependencies().toPromise().then(() => {
      this.loading = false;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.ordersService.getOrderSettings().pipe(tap((orderSettings:any) =>  this.saleRepsCommissionType = orderSettings.saleRepsCommissionType)),
      this.invoicesService.getReceivablesSettings().pipe(tap((invoicesSettings:any) => this.printTemplates = invoicesSettings.printTemplates))
    ];

    return forkJoin(listOfDependencies);
  }

  setColumnVisibility() {
    this.isColVisible === undefined ? this.isColVisible = true : this.isColVisible = !this.isColVisible;
  }

  loadMoreInvoices() {
    this.loadMoreInvoice = !this.loadMoreInvoice;
  }

  getTableDataDependingOnLoading(tableData, loading) {
    if (tableData.length <= 0) {
      return tableData;
    }
    if (loading) {
      return tableData;
    } else {
      return tableData.slice(0, 5);
    }
  }

  computeTotal(item) {
    return item.qtyshipped * (item.unitprice - Math.round(100 * (item.unitprice * item.discper / 100)) / 100);
  }

  checkValidity() {
    if (this.sendToCustomer || this.sendToSaleReps || this.additionalEmailAddress) {
      this.confirmationEmailError = '';
    }
  }

  showSendConfirmationEmailDialog() {
    this.confirmationEmailError = '';
    this.dialogRef = this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-small',
      disableClose: true,
      data: {
        header: this.invoice.status === 'SENT' ? 'Resend Invoice Confirmation' : 'Send Invoice Confirmation',
        content: this.sendConfirmationEmailTemplate,
        buttons: [
          {
            text: 'Cancel',
            cssClass: 'bg-primary-100',
            role: 'cancel',
            handler: () => {
              this.sendToCustomer = false;
              this.sendToSaleReps = false;
              this.additionalEmailAddress = false;
              this.additionalEmailsList = '';
            }},
          {
            text: 'Send',
            color: 'accent',
            handler: () => {
              if ( this.sendToCustomer || this.sendToSaleReps || this.additionalEmailAddress ) {
                if (this.additionalEmailAddress) {
                  const emailList = this.additionalEmailsList;
                  if (emailList === undefined) {
                    this.confirmationEmailError = 'You must add at least one email address';
                    return false;
                  }
                }
                this.sendConfirmationEmail();
                this.dialogRef.close();
                return;
              } else {
                this.confirmationEmailError = 'You must select at least one recipient';
                return false;
              }
            }
          }
        ]
      }
    });
  }

  sendConfirmationEmail() {
    const options = { to: '', others: []};

    if (this.sendToCustomer) {
      options.to  = 'customer';
    }
    if (this.sendToSaleReps) {
      options.to  = 'salereps';
    }
    if (this.sendToCustomer && this.sendToSaleReps) {
      options.to = 'everyone';
    }
    if (this.additionalEmailAddress) {
      options.others = this.additionalEmailsList.replace(/\s/g, '').trim().split( ",");
    }
    this.receivablesService.sendConfirmation(this.invoice._id, options).toPromise().then(() => {
      this.snackBar.open('Confirmation email sent', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => {
      this.sendToCustomer = false;
      this.sendToSaleReps = false;
      this.additionalEmailAddress = false;
      this.additionalEmailsList = '';
    });
  }

  exportInvoice() {
    const url = this.printService.getExportUrl('invoices', this.invoice._id, {});
    this.printService.downloadFile(url.toString());
  }

}
