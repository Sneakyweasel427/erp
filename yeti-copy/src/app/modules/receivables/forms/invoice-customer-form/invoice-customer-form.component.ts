import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import {CustomerModel} from '../../../customers/models';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {DialogComponent} from '../../../../shared/components/dialog/dialog.component';
import {MatSnackBar} from '@angular/material/snack-bar';
import {CustomersService} from '../../../customers/services';

@Component({
  selector: 'app-invoice-customer-form',
  templateUrl: './invoice-customer-form.component.html',
  styleUrls: ['./invoice-customer-form.component.scss']
})
export class InvoiceCustomerFormComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Output() customerSelected: EventEmitter<any> = new EventEmitter<any>();
  customerSearchResults: CustomerModel[];
  customerSearchDialog: MatDialogRef<DialogComponent>;
  searchingCustomers: boolean;

  customer: CustomerModel;
  constructor(private snackBar: MatSnackBar, private customersService: CustomersService, public dialog: MatDialog) {}
  ngOnInit(): void {}
  searchForCustomers(templateRef, searchValue: string | null) {
    this.searchingCustomers = true;
    this.formGroup.get('custno').disable();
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
      this.formGroup.get('custno').enable();
    });
  }
  selectCustomer(customer: CustomerModel) {
    this.customer = customer;
    this.formGroup.get('custno').setValue(customer._id);
    this.customerSelected.emit(customer);
    if (this.customerSearchDialog) {
      this.customerSearchDialog.close();
    }
  }

  clearCustomer() {
    this.formGroup.get('custno').setValue('');
    this.customer = null;
    this.customerSelected.emit();
  }

}
