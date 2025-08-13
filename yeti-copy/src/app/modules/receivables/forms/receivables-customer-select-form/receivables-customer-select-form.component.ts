import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

import { CustomerModel } from '../../../customers/models';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { CustomersService } from '../../../customers/services';

@Component({
  selector: 'app-receivables-customer-select-form',
  templateUrl: './receivables-customer-select-form.component.html'
})
export class ReceivablesCustomerSelectFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Output() customerSelected: EventEmitter<any> = new EventEmitter<any>();

  customerSearchResults: CustomerModel[];
  customerSearchDialog: MatDialogRef<DialogComponent>;
  searchingCustomers: boolean;

  constructor(private snackBar: MatSnackBar, private customersService: CustomersService, public dialog: MatDialog) {}

  ngOnInit(): void {}

  searchForCustomers(templateRef, searchValue: string | null) {
    this.searchingCustomers = true;
    this.formGroup.get('custname').disable();
    this.customersService.getCollectionHandler().search(searchValue).then((customers: CustomerModel[]) => {
      if (customers.length === 1) {
        this.selectCustomer(customers[0]);
      } else {
        this.customerSearchDialog = this.dialog.open(DialogComponent, {
          panelClass: ['dialog-size-medium', 'full-width-content'],
          disableClose: true,
          data: {
            header: 'Select Customer',
            content: templateRef
          }
        });
        this.customerSearchResults = customers;
        this.customerSearchDialog.afterClosed().toPromise().then(() => this.customerSearchResults = null);
      }
    }).catch((res: any) => {
      this.snackBar.open(res.error?.messsage || 'There was an error', null, {panelClass: ['bg-accent-600', 'text-white'], duration: 6000});
    }).finally(() => {
      this.searchingCustomers = false;
      this.formGroup.get('custname').enable();
    });
  }

  selectCustomer(customer: CustomerModel) {
    this.formGroup.get('custname').setValue(customer.custname);
    this.formGroup.get('customer').setValue(customer._id);
    this.customerSelected.emit(customer);
    if (this.customerSearchDialog) {
      this.customerSearchDialog.close();
    }
  }

}
