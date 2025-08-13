import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {CustomerModel} from '../../../customers/models';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {DialogComponent} from '../../../../shared/components/dialog/dialog.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import {CustomersService} from '../../../customers/services';
import {InvoiceModel} from '../../models';
import { ReceivablesService } from '../../services';
import {Validators} from '@angular/forms';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'app-credit-basic-info-form',
  templateUrl: './credit-basic-info-form.component.html',
  styleUrls: ['./credit-basic-info-form.component.scss']
})
export class CreditBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroup;

  @Output() customerSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() invoiceSelected: EventEmitter<any> = new EventEmitter<any>();
  @Output() sourceChanged: EventEmitter<any> = new EventEmitter<any>();

  customerSearchResults: CustomerModel[];
  customerSearchDialog: MatDialogRef<DialogComponent>;
  invoiceSearchResults: InvoiceModel[];
  invoiceSearchDialog: MatDialogRef<DialogComponent>;
  searchingCustomers: boolean;
  searchingInvoices: boolean;
  customer: CustomerModel;
  invoice: InvoiceModel;

  constructor(private snackBar: MatSnackBar, 
              private customersService: CustomersService, 
              public dialog: MatDialog,
              private invoicesService: ReceivablesService) {}

  ngOnInit(): void {
    if (!this.formGroup.get('custno').value) {
      this.formGroup.get('source').disable();
      this.formGroup.get('invno').disable();
    }
  }

  searchForCustomers(searchValue: string, resultsTemplate) {
    this.searchingCustomers = true;
    this.customerSearchResults = null;

    this.customersService.getCollectionHandler().search(searchValue).then((customers: CustomerModel[]) => {
      if (customers.length === 1) {
        this.selectCustomer(customers[0]);
      } else {
        this.customerSearchResults = customers;
        this.customerSearchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Customer',
            content: resultsTemplate
          }
        });
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searchingCustomers = false;
    });
  }

  selectCustomer(customer: CustomerModel) {
    this.customer = customer;

    this.formGroup.get('custno').setValue(customer._id);
    this.formGroup.get('custname').setValue(customer.custname);

    this.formGroup.get('source').enable();
    this.formGroup.get('invno').enable();

    this.clearInvoice();
    this.customerSelected.emit(customer);

    if (this.customerSearchDialog) {
      this.customerSearchDialog.close();
    }
  }

  clearCustomer() {
    this.customer = null;

    this.formGroup.get('custno').reset('');
    this.formGroup.get('custname').reset('');

    this.formGroup.get('source').disable();
    this.formGroup.get('invno').disable();

    this.clearInvoice();
    this.customerSelected.emit();
  }

  onSourceChange(source) {
    if (source === 'OE') {
      this.formGroup.get('invno').addValidators(Validators.required);
    } else {
      this.formGroup.get('invno').removeValidators(Validators.required);
    }

    this.clearInvoice();
    this.sourceChanged.emit(source);
  }

  searchForInvoices(searchValue: string, resultsTemplate) {
    this.searchingInvoices = true;
    this.formGroup.get('invno').disable();
    this.invoicesService.getCollectionHandler().setFilter('custno eq ' + this.customer._id).setSearch(searchValue).request().then((invoices: InvoiceModel[]) => {
      if (invoices.length === 1) {
        this.selectInvoice(invoices[0]);
      } else {
        this.invoiceSearchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Invoice',
            content: resultsTemplate
          }
        });
        this.invoiceSearchResults = invoices;
        this.invoiceSearchDialog.afterClosed().toPromise().then(() => this.invoiceSearchResults = null);
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searchingInvoices = false;
      this.formGroup.get('invno').enable();
    });
  }

  selectInvoice(invoice: InvoiceModel) {
    this.invoice = invoice;

    this.formGroup.get('invno').setValue(invoice._id);
    this.formGroup.get('terms').setValue(invoice.terms);
    this.formGroup.get('pricelist').setValue(invoice.pricelist);

    this.invoiceSelected.emit(invoice);

    if (this.invoiceSearchDialog) {
      this.invoiceSearchDialog.close();
    }
  }

  clearInvoice() {
    this.invoice = null;

    this.formGroup.get('invno').setValue('');
    this.formGroup.get('terms').setValue('');
    this.formGroup.get('pricelist').setValue('');

    this.invoiceSelected.emit();
  }

}
