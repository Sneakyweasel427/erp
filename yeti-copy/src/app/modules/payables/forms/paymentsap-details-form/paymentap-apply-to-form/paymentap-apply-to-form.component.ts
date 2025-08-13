import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UntypedFormArray, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { SelectionModel } from '@angular/cdk/collections';
import { MatSelect } from '@angular/material/select';

import { PaymentApModel } from '../../../models/paymentap.model';
import { BillModel } from '../../../models/bill.model';
import { CreditApModel } from '../../../models/creditsap.model';
import { DialogComponent } from '../../../../../shared/components/dialog/dialog.component';
import { BillsService } from '../../../services/bills.service';
import { PaymentApService } from '../../../services/paymentsap.service';
import { CreditApService } from '../../../services/creditsap.service';
import {MatInput} from '@angular/material/input';

@Component({
  selector: 'app-paymentap-apply-to-form',
  templateUrl: './paymentap-apply-to-form.component.html'
})
export class PaymentapApplyToFormComponent implements OnInit {

  @ViewChild('applyToSelect') applyToSelect: MatSelect;
  @ViewChild('searchInput') searchInput: MatInput;

  @Input() formGroup: FormGroupTyped<Partial<PaymentApModel>>;
  @Input() vendno: string;
  @Input() type: string;
  @Output() documentAdded: EventEmitter<any> = new EventEmitter<any>();
  @Output() documentRemoved: EventEmitter<any> = new EventEmitter<any>();
  @Output() miscAdded: EventEmitter<any> = new EventEmitter<any>();

  searchResults: BillModel[] | CreditApModel[] | PaymentApModel[];
  searchDialog: MatDialogRef<DialogComponent>;
  searching: boolean;

  selection = new SelectionModel(true, []);

  applyToForPayment = ['Bills', 'Purchase Orders', 'Misc', 'Apply Credit', 'Apply Cash'];
  applyToForRefund = ['Credit', 'Payment'];

  searchForm: UntypedFormGroup = new UntypedFormGroup({
    documentno: new UntypedFormControl('', [])
  });

  constructor(private snackBar: MatSnackBar, private billsService: BillsService, private paymentsApService: PaymentApService,
              private creditsApService: CreditApService, public dialog: MatDialog) { }

  ngOnInit() {
    this.searchForm.get('documentno').disable();
  }

  onApplyToChange(value) {
    if (value) {
      this.searchForm.get('documentno').enable();
    }
  }

  searchForDocuments(templateRef, searchValue: string) {
    if (!this.applyToSelect.value) {
      this.applyToSelect.focus();
      return;
    }
    this.searching = true;
    this.searchForm.get('documentno').disable();
    let filter;
    filter = 'status eq ENTERED and vendno eq ' + this.vendno ;

    let searchCollection;

    if (this.applyToSelect.value === 'Bills') {
      searchCollection = this.billsService.getCollectionHandler();
    }
    if (this.applyToSelect.value === 'Purchase Orders') {
      // TODO Update when available
      // searchCollection = this.creditsApService.getCollectionHandler();
    }
    if (this.applyToSelect.value === 'Credit' || this.applyToSelect.value === 'Apply Credit') {
      searchCollection = this.creditsApService.getCollectionHandler();
    }
    if (this.applyToSelect.value === 'Payment' || this.applyToSelect.value === 'Apply Cash') {
      searchCollection = this.paymentsApService.getCollectionHandler();
    }

    searchCollection.setFilter(filter).setSearch(searchValue).request().catch((res) => {
      this.snackBar.open(res.error.message ? res.error.message : 'There was an error. Please try again.');
      this.searching = false;
    }).then((documents: BillModel[] | CreditApModel[] | PaymentApModel[]) => {
      if ((this.formGroup.get('bills') as UntypedFormArray).controls.length || (this.formGroup.get('credits') as UntypedFormArray).controls.length || (this.formGroup.get('payments') as UntypedFormArray).controls.length) {
        documents.forEach((document, index) => {
          let match = (this.formGroup.get('bills') as UntypedFormArray).controls.find((ctrl) => ctrl.get('billid').value === document._id);
          if (!match) {
            match = (this.formGroup.get('credits') as UntypedFormArray).controls.find((ctrl) => ctrl.get('crdno').value === document._id);
          }
          if (!match) {
            match = (this.formGroup.get('payments') as UntypedFormArray).controls.find((ctrl) => ctrl.get('recno').value === document._id);
          }
          if (match) {
            documents.splice(index, 1);
          }
        });
      }
      this.searchDialog = this.dialog.open(DialogComponent, {
        panelClass: ['dialog-size-medium', 'full-width-content'],
        disableClose: true,
        data: { header: `Select ${this.applyToSelect.value}`, content: templateRef }
      });
      this.searchResults = documents;
      this.searchDialog.afterClosed().toPromise().then(() => this.searchResults = null);
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searching = false;
      this.searchForm.get('documentno').enable();
    });

  }

  isAllSelected() {
    const numSelected = this.selection.selected.length;
    const numRows = this.searchResults.length;
    return numSelected === numRows;
  }

  toggleAll() {
    this.isAllSelected() ? this.selection.clear() : this.searchResults.forEach(row => this.selection.select(row));
  }

  cancel() {
    this.selection.clear();
    this.searchDialog.close();
  }

  onConfirmSelection() {
    this.selection.selected.forEach((document) => {
      this.documentAdded.emit(document);
      this.selection.clear();
    });
    this.searchDialog.close();
  }

  onAddMisc() {
    this.miscAdded.emit();
  }

}
