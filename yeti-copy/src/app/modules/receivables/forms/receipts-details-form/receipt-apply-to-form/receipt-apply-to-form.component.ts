import {Component, EventEmitter, Input, OnInit, Output, ViewChild} from '@angular/core';
import {DialogComponent} from '../../../../../shared/components/dialog/dialog.component';
import {MatSelect} from '@angular/material/select';
import {MatInput} from '@angular/material/input';
import {CreditModel, InvoiceModel, ReceiptModel} from '../../../models';
import {OrderModel} from '../../../../sales/models';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {SelectionModel} from '@angular/cdk/collections';
import { UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import {MatSnackBar} from '@angular/material/snack-bar';
import {OrdersService} from '../../../../sales/services';
import {CreditsService, ReceiptsService, ReceivablesService} from '../../../services';
import {Invoice} from '../../../models/receipt.model';

@Component({
  selector: 'app-receipt-apply-to-form',
  templateUrl: './receipt-apply-to-form.component.html',
  styleUrls: ['./receipt-apply-to-form.component.scss']
})
export class ReceiptApplyToFormComponent implements OnInit {

  @ViewChild('applyToSelect') applyToSelect: MatSelect;
  @ViewChild('searchInput') searchInput: MatInput;

  @Input() formGroup: FormGroupTyped<Partial<ReceiptModel>>;
  @Input() custno: string;
  @Input() type: string;
  @Input() order?: OrderModel;
  @Output() documentAdded: EventEmitter<any> = new EventEmitter<any>();
  @Output() documentRemoved: EventEmitter<any> = new EventEmitter<any>();

  searchResults: OrderModel[] | InvoiceModel[] | CreditModel[] | ReceiptModel[];
  searchDialog: MatDialogRef<DialogComponent>;
  searching: boolean;

  selection = new SelectionModel(true, []);

  applyToForPayment = ['Invoice', 'Order', 'Apply Credit', 'Apply Cash'];
  applyToForRefund = ['Credit', 'Receipt'];

  searchForm: UntypedFormGroup = new UntypedFormGroup({
    documentno: new UntypedFormControl('', [])
  });

  constructor(private snackBar: MatSnackBar, private ordersService: OrdersService, private receiptsService: ReceiptsService,
              private creditsService: CreditsService, private invoiceService: ReceivablesService, public dialog: MatDialog) { }

  ngOnInit() {
    this.searchForm.get('documentno').disable();
  }

  onApplyToChange(value) {
    if (value && value !== 'Discount') {
      this.searchForm.get('documentno').enable();
    } else {
      this.searchForm.get('documentno').disable();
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
    let searchCollection;

    if (this.applyToSelect.value === 'Order') {
      filter = 'type ne quote and status ne CANCELED and custno eq ' + this.custno ;
      searchCollection = this.ordersService.getCollectionHandler();
    }
    if (this.applyToSelect.value === 'Invoice') {
      filter = 'amtbaldue gt 0 and custno eq ' + this.custno ;
      searchCollection = this.invoiceService.getCollectionHandler();
    }
    if (this.applyToSelect.value === 'Credit' || this.applyToSelect.value === 'Apply Credit') {
      filter = 'amtbalavail gt 0 and custno eq ' + this.custno ;
      searchCollection = this.creditsService.getCollectionHandler();
    }
    if (this.applyToSelect.value === 'Receipt' || this.applyToSelect.value === 'Apply Cash') {
      filter = 'unapplied gt 0 and customer eq ' + this.custno ;
      searchCollection = this.receiptsService.getCollectionHandler();
    }

    searchCollection.setFilter(filter).setSearch(searchValue).request().catch((res) => {
      this.snackBar.open(res.error.message ? res.error.message : 'There was an error. Please try again.');
      this.searching = false;
    }).then((documents: OrderModel[] | InvoiceModel[] | ReceiptModel[] | CreditModel[]) => {
      if ((this.formGroup.get('orders') as FormArray).controls.length ||
          (this.formGroup.get('invoices') as FormArray).controls.length ||
          (this.formGroup.get('credits') as FormArray).controls.length ||
          (this.formGroup.get('payments') as FormArray).controls.length) {
        documents.forEach((document, index) => {
          let match = (this.formGroup.get('orders') as FormArray).controls.find((ctrl) => ctrl.get('ordno').value === document._id);
          if (!match) {
            match = (this.formGroup.get('invoices') as FormArray).controls.find((ctrl) => ctrl.get('invno').value === document._id);
          }
          if (!match) {
            match = (this.formGroup.get('payments') as FormArray).controls.find((ctrl) => ctrl.get('recno').value === document._id);
          }
          if (!match) {
            match = (this.formGroup.get('credits') as FormArray).controls.find((ctrl) => ctrl.get('crdno').value === document._id);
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

}
