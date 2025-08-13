import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { BillModel } from '../../models/bill.model';
import { PaymentApModel } from '../../models/paymentap.model';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { BillsService } from '../../services/bills.service';

@Component({
  selector: 'app-creditsap-bill-select-form',
  templateUrl: './creditsap-bill-select-form.component.html'
})
export class CreditsapBillSelectFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PaymentApModel>>;
  @Output() billSelected: EventEmitter<any> = new EventEmitter<any>();

  selectedBill: BillModel;

  searchResults: BillModel[];
  searchDialog: MatDialogRef<DialogComponent>;
  searching: boolean;

  constructor(private billsService: BillsService, public dialog: MatDialog, private snackBar: MatSnackBar) { }

  ngOnInit(): void {}

  searchForDocuments(templateRef, searchValue: string) {
    this.searching = true;
    this.formGroup.get('billno').disable();
    const filter = 'status eq ENTERED and vendno eq ' + this.formGroup.get('vendno').value ;

    this.billsService.getCollectionHandler().setFilter(filter).setSearch(searchValue).request().then((documents: BillModel[]) => {
      if (documents.length === 1) {
        this.selectDocument(documents[0]);
      } else {
        this.searchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Bills',
            content: templateRef
          }
        });
        this.searchResults = documents;
        this.searchDialog.afterClosed().toPromise().then(() => this.searchResults = null);
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searching = false;
      this.formGroup.get('billno').enable();
    });
  }

  selectDocument(bill: BillModel) {
    this.selectedBill = bill;
    this.formGroup.get('billno').setValue(bill._id);
    this.billSelected.emit(bill);
    if (this.searchDialog) {
      this.searchDialog.close();
    }
  }

  cancel() {
    this.searchDialog.close();
  }

}
