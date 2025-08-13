import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';

import { AuthService } from '../../../../core/services';
import { CountriesService } from '../../../../shared/services';
import { Country } from '../../../../shared/interfaces';
import { tap } from 'rxjs';
import { PurchaseReceiptModel } from '../../models/purchase-receipt.model';
import { PurchaseReceiptsService } from '../../services/purchase-receipts.service';
import { PurchaseReceiptEditItemsComponent } from './purchase-receipt-edit-items/purchase-receipt-edit-items.component';
import { PurchaseReceiptEditInfoComponent } from './purchase-receipt-edit-info/purchase-receipt-edit-info.component';
import { DialogComponent } from 'src/app/shared/components/dialog/dialog.component';
import { Validators } from '@angular/forms';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';


@Component({
  selector: 'app-purchase-receipt-details',
  templateUrl: './purchase-receipt-details.component.html',
  styleUrls: ['./purchase-receipt-details.component.scss']
})
export class PurchaseReceiptDetailsComponent implements OnInit {
  private _purchasereceipt: PurchaseReceiptModel;
  @Input() set purchasereceipt(value: PurchaseReceiptModel | undefined | null) {
    this._purchasereceipt = value;
    this.loading = !value;
  }

  get purchasereceipt(): PurchaseReceiptModel {
    return this._purchasereceipt;
  }

  @Output() updated: EventEmitter<PurchaseReceiptModel> = new EventEmitter();

  loading: boolean;
  showMidColumn: boolean;
  printTemplates: any[];
  sendToShipping: boolean;
  
  countries: Country[];
  private dialogRef: MatDialogRef<any>;

  constructor(private purchaseReceiptsService: PurchaseReceiptsService, private snackBar: MatSnackBar, private countriesService: CountriesService,
              public authService: AuthService, private dialog: MatDialog, private router: Router) {}

  ngOnInit() {
    this.loading = true;
    this.countries = this.countriesService.getCountries();
    this.purchaseReceiptsService.getSettings().pipe(tap((settings:any) => this.printTemplates = settings.printTemplates)).toPromise().then(() => {
      this.loading = false;
    })
  }

  getCurrentDate() {
    return (new Date().toLocaleDateString());
  }

  showPostPrDialog() {
    let _buttons = [
      {
        text: 'Cancel',
        role: 'cancel',
        cssClass: 'bg-primary-100' 
      },
      {
        text: 'Send to inventory',
        color: 'accent',
        role: 'submit',
        cssClass: this.purchasereceipt.shipunits?.length ? 'fadeBtn' : '',
        handler: () => { this.sendToShipping = false; } 
      }
    ];
    if (this.purchasereceipt.shipunits?.length) {
      _buttons.push(
        {
          text: 'Send to shipping',
          color: 'accent',
          role: 'submit',
          cssClass: '',
          handler: () => { this.sendToShipping = true; }
        }
      );
    }
    this.dialogRef = this.dialog.open(DialogComponent, {
      disableClose: true,
      autoFocus: false,
      panelClass: ['dialog-size-small'],
      data: {
        header: 'Post PR',
        content: 'Type "post" to post the PR',
        inputs: [{
          name: 'action',
          type: 'text',
          placeholder: 'Type \'post\' here',
          validators: [Validators.required, Validators.pattern(/^post$/i)]
        }],
        buttons: _buttons
      }
    });
    this.dialogRef.afterClosed().subscribe((data) => {
      if (data) {
        this.approve();
      }
    });
  }

  approve(){
    
    this.loading = true;

    this.purchaseReceiptsService.post(this.purchasereceipt._id, this.sendToShipping).toPromise().then((newPurchaseReceipt) => {
      this.purchasereceipt = newPurchaseReceipt;
      this.updated.emit(this.purchasereceipt);
      this.snackBar.open('Receipt was successfully posted', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, {duration: 3000, panelClass: ['bg-error', 'text-white']});
    }).finally(() => this.loading = false);
  }

  isAllowed(permissions: string | string[]): any {
    return this.authService.isAllowed(permissions);
  }

  openReceiptEditInfo() {
    const dialogRef = this.dialog.open(PurchaseReceiptEditInfoComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { receipt: this.purchasereceipt }
    });

    dialogRef.afterClosed().subscribe((receipt?: PurchaseReceiptModel | undefined) => {
      if (receipt) {
        this.purchasereceipt = receipt;
        this.updated.emit(this.purchasereceipt);
      }
    });
  }

  openReceiptEditItems() {
    const dialogRef = this.dialog.open(PurchaseReceiptEditItemsComponent, {
      panelClass: 'dialog-size-large',
      disableClose: true,
      data: { receipt: this.purchasereceipt }
    });

    dialogRef.afterClosed().subscribe((receipt?: PurchaseReceiptModel | undefined) => {
      if (receipt) {
        this.purchasereceipt = receipt;
        this.updated.emit(this.purchasereceipt);
      }
    });
  }

  _hasApprove() {
    return this.authService.isAllowed('purchases.methods.create') && this.purchasereceipt.status === 'ENTERED';
  }
  
  _hasDelete(){
    return this.authService.isAllowed('poreceipts.methods.delete') && this.purchasereceipt.status === 'ENTERED';
  }

  deletePR() {
      const dialogRef = this.dialog.open(ConfirmActionComponent, {
        disableClose: true,
        data: {
          header: 'Delete '+ this.purchasereceipt._id,
          pattern: 'delete',
          patternLabel: 'Type "delete" to delete this Purchase Order Receipt'
        }
      });
  
      dialogRef.afterClosed().subscribe((confirmed: boolean) => {
          if (confirmed) {
            this.purchaseReceiptsService.delete(this.purchasereceipt._id).toPromise()
              .then(() => {
                this.snackBar.open('Purchase Order Receipt was successfully removed.', '', { duration: 3000 });
                this.router.navigate(['purchasing','receipts','list']);
              })
              .catch((res:any) => this.snackBar.open(res.error.message || 'There was an error', '', { duration: 3000 }));
          }
        });
  }

  _getUniquePoNumbers(itemsList){
    return itemsList.map(el => el.ponumber)
   .filter((value, index, self) => self.indexOf(value) === index);
   }
}
