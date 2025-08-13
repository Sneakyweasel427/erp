import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { forkJoin, tap } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { OrdersService } from 'src/app/modules/sales/services';

import { CountriesService } from '../../../../shared/services';
import { CreditModel } from '../../models';
import { CreditsService } from '../../services';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-credit-details',
  templateUrl: './credit-details.component.html',
  styleUrls: ['./credit-details.component.scss']
})
export class CreditDetailsComponent implements OnInit {


  @Input() credit: CreditModel;

  @Output() updated: EventEmitter<CreditModel> = new EventEmitter();

  @ViewChild('sendConfirmationEmail') sendConfirmationEmailTemplate: TemplateRef<any>;

  private dialogRef: MatDialogRef<any>;

  refundable: boolean;
  applyToInvoice: boolean;
  isColVisible: boolean;
  loadMoreCredit: boolean;
  loading: boolean;
  saleRepsCommissionType: string;
  printTemplates: any[];

  sendToCustomer: boolean = false;
  sendToSaleReps: boolean = false;
  additionalEmailAdress: boolean = false;
  additionalEmailsList: string;

  constructor(private countriesService: CountriesService, private authService: AuthService,
    private ordersService: OrdersService, private creditsService: CreditsService, private dialog: MatDialog, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.loading = true;
    if (this.credit) {
      if (this.credit?.applytoinvoice === true || this.credit?.applytoinvoice === false) {
        this.applyToInvoice = true;
      }
      if (this.credit?.refundable === true || this.credit?.refundable === false) {
        this.refundable = true;
      }
    }
    this.fetchDependencies().toPromise().then(() => {
      this.loading = false;
    });
  }

  fetchDependencies() {
    const listOfDependencies: any = [
      this.ordersService.getOrderSettings().pipe(tap((orderSettings:any) =>  this.saleRepsCommissionType = orderSettings.saleRepsCommissionType)),
      this.creditsService.getCreditsSettings().pipe(tap((creditsSettings:any) => this.printTemplates = creditsSettings.printTemplates))
    ];

    return forkJoin(listOfDependencies);
  }

  loadMoreCredits() {
    this.loadMoreCredit = !this.loadMoreCredit;
  }

  getTableDataDependingOnLoading(tableData, loading) {
    if (!tableData || tableData?.length <= 0) {
      return;
    }
    if (loading) {
      return tableData;
    } else {
      return tableData.slice(0, 5);
    }
  }


  showSendConfirmationEmailDialog(){
    this.sendToCustomer = false;
      this.sendToSaleReps = false;
      this.additionalEmailAdress = false;
      this.additionalEmailsList = '';
    this.dialogRef = this.dialog.open(DialogComponent, {
      panelClass: 'dialog-size-medium',
      disableClose: true,
      data: {
        header: 'Send confirmation email',
        content: this.sendConfirmationEmailTemplate,
        buttons: [
          { text: 'Cancel', cssClass: 'bg-primary-400', role: 'cancel',  handler: () => {
            } 
          },
          { text: 'Ok', color: 'accent', handler: () => this.sendConfirmationEmail(this.credit) }
        ]
      },
    });
  }
  sendConfirmationEmail(credit){
    let options = { to: '', others:[]};

    if (!this.sendToCustomer && !this.sendToSaleReps && !this.additionalEmailAdress) {
      this.snackBar.open('Please select at least one person to send the email', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
      
      this.dialogRef.close();
      return;
    }

    if (this.sendToCustomer) {
        options.to  = 'customer';
    }
    if (this.sendToSaleReps) {
        options.to  = 'salereps';
    }
    if (this.sendToCustomer && this.sendToSaleReps) {
        options.to = 'everyone';
    }
    if (this.additionalEmailAdress) {
        options.others = this.additionalEmailsList.replace(/\s/g,'').trim().split(",");
    }

    this.creditsService.sendConfirmation(credit._id, options).toPromise().then(() => {
      this.snackBar.open('Confirmation email sent', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => {
      this.sendToCustomer = false;
      this.sendToSaleReps = false;
      this.additionalEmailAdress = false;
      this.additionalEmailsList = '';
    });

  }

  

  setColumnVisibility() {
    this.isColVisible === undefined ? this.isColVisible = true : this.isColVisible = !this.isColVisible;
  }
}
