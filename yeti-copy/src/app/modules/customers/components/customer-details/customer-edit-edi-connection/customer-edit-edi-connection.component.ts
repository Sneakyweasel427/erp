import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CustomerModel } from '../../../models';
import { CustomersService, EDIConnectorsService } from '../../../services';
import { EdiConnectorModel } from '../../../models/edi-connector.model';
import { CustomerFormsService } from '../../../forms/forms.service';

interface ModalData {
  customer: CustomerModel | string;
}

@Component({
  selector: 'app-customer-edit-edi-connection',
  templateUrl: './customer-edit-edi-connection.component.html'
})
export class CustomerEditEdiConnectionComponent implements OnInit {

  form: FormGroupTyped<Partial<CustomerModel>>;
  loading: boolean;
  errorMessage: string;
  connectors: EdiConnectorModel[];

  customer: CustomerModel;

  constructor(private dialogRef: MatDialogRef<CustomerEditEdiConnectionComponent>, private customerFormService: CustomerFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private customersService: CustomersService, private ediConnectorsService: EDIConnectorsService, private snackBar: MatSnackBar) {
  }

  ngOnInit() {
    this.loading = true;

    const customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;

    forkJoin([
      this.customersService.getCustomer(customerId, {lock: 'true'}).pipe(tap((customer: CustomerModel) => this.customer = customer)),
      this.ediConnectorsService.getEDIConnectors().pipe(tap((ediConnectors) => this.connectors = ediConnectors)),
    ]).toPromise().then(() => {
      this.form = this.customerFormService.getEDIForm();
      this.form.patchValue(this.customer);
      this.form.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => {this.loading = false; });
  }

  save() {
    if (!this.form.valid) { return; }

    this.loading = true;
    this.customer.hydrate(this.form.value);

    this.customersService.update(this.customer).toPromise().then(() => {
      this.dialogRef.close(this.customer);
      this.snackBar.open('Customer was updated successfully', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Customer could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.customersService.getCustomer(this.customer._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
