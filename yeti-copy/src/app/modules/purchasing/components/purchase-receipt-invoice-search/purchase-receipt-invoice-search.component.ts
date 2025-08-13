import { Component, EventEmitter, Input, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { lastValueFrom } from 'rxjs';
import { AuthService } from 'src/app/core/services';

import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';
import { PurchaseReceiptModel } from '../../models/purchase-receipt.model';
import { CommercialInvoicesService } from '../../services/commercial-invoices.service';
import { PurchaseReceiptsService } from '../../services/purchase-receipts.service';

@Component({
  selector: 'app-purchase-receipt-invoice-search',
  templateUrl: './purchase-receipt-invoice-search.component.html',
  styleUrls: ['./purchase-receipt-invoice-search.component.scss']
})
export class PurchaseReceiptInvoiceSearchComponent implements OnInit {
  
  @Input() formGroup: FormGroup;
  @Output() ciSelected = new EventEmitter();


  @ViewChild('searchResultsTpl') searchResultsTpl: TemplateRef<any>;

  ciSearchResults: CommercialInvoiceModel[];
  ciSearchDialog: MatDialogRef<DialogComponent>;
  selectedCi: CommercialInvoiceModel;
  searching: boolean;
  loading: boolean;
  checkReceipts: boolean;

  
  constructor(public dialog: MatDialog, private snackBar: MatSnackBar, private poShipmentsService: CommercialInvoicesService, private purchaseReceiptsService: PurchaseReceiptsService, private authService: AuthService) { }

  ngOnInit(): void {}

  searchForCI(templateRef, searchValue: string) {
    this.searching = true;
    this.loading = true;
    this.formGroup.get('invno').disable({ emitEvent: false });

    this.poShipmentsService.getCollectionHandler().setFilter('status eq POSTED').setSearch(searchValue).request().then((commercialInvoices: CommercialInvoiceModel[]) => {
      if (commercialInvoices.length === 1) {
        this.selectCi(commercialInvoices[0]);
      } else {
        this.ciSearchDialog =  this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-large', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Commercial Invoice',
            content: templateRef
          }
        });

        this.ciSearchResults = commercialInvoices;
        lastValueFrom(this.ciSearchDialog.afterClosed()).then((value) => {
          this.ciSearchResults = null;
        });
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
      this.formGroup.get('invno').enable({ emitEvent: false });
    }).finally(() => {
      this.searching = false;
      this.loading = false;
    });
  }

  selectCi(commercialInvoice){
    this.loading = true;
    this.checkReceipts = true;

    this.purchaseReceiptsService.getCollectionHandler().setFilter('invno eq ' + commercialInvoice._id).request().then((purchaseReceipts: PurchaseReceiptModel[]) => {
      if (purchaseReceipts.length === 0) {
        this.selectedCi = commercialInvoice;
        this.ciSelected.emit(commercialInvoice);
        if (this.ciSearchDialog) {
          this.ciSearchDialog.close();
        }
        this.formGroup.get('invno').disable({ emitEvent: false });
      } else {
        if (this.ciSearchDialog) {
            this.ciSearchDialog.close();
        }
      
        this.formGroup.get('invno').enable({ emitEvent: false });
        this.snackBar.open( 'This invoice already has a receipt!', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error.message || 'There was an error', null, { panelClass: ['bg-accent-600', 'text-white'], duration: 6000 });
    }).finally(() => {
      if (this.ciSearchDialog) {
        this.ciSearchDialog.close();
      }
      this.searching = false;
      this.loading = false;
      this.checkReceipts = false;
    });
  }

  clearCi() {
    this.selectedCi = null;
    this.ciSelected.emit(this.selectedCi);
    this.formGroup.get('invno').setValue('');
    this.formGroup.get('invno').enable({ emitEvent: false });
    this.formGroup.get('invno').markAsPristine();
}

  isAllowed(permissions: string | string[]): any {
    return this.authService.isAllowed(permissions);
  }

  _getUniquePoNumbers(itemsList){
   return itemsList.map(el => el.ponumber)
  .filter((value, index, self) => self.indexOf(value) === index);
  }
  
}
