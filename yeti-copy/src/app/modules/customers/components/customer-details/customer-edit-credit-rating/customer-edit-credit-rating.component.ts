import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { tap } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CustomersService } from '../../../services';
import { CustomerModel } from '../../../models';
import { CustomerFormsService } from '../../../forms/forms.service';
import { lastValueFrom } from 'rxjs';

interface ModalData {
  customer: CustomerModel | string;
}

@Component({
  selector: 'app-customer-edit-credit-rating',
  templateUrl: './customer-edit-credit-rating.component.html'
})
export class CustomerEditCreditRatingComponent implements OnInit {

  form: FormGroup;
  customer: CustomerModel;
  loading: boolean;
  errorMessage: string;

  constructor(private dialogRef: MatDialogRef<CustomerEditCreditRatingComponent>, private customerFormService: CustomerFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private customersService: CustomersService, private snackBar: MatSnackBar) {
  }

  ngOnInit() {
    this.loading = true;
    const customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;

    this.customersService.getCustomer(customerId, {lock: 'true'}).pipe(tap((customer: CustomerModel) => this.customer = customer)).toPromise().then(() => {
      this.form = this.customerFormService.getCreditRatingsInfoForm();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, {
        duration: 3000,
        panelClass: ['bg-accent-600', 'text-white']
      });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid) { return; }

    this.loading = true;

    this.customer.creditratings.cbnumber = this.form.value.creditratings.cbnumber;
    this.customer.creditratings.cbdate = Math.floor((new Date().getTime()) / 1000);

    this.customersService.update(this.customer).toPromise().then(() => {
      this.dialogRef.close(this.customer);
      this.snackBar.open('Customer Ratings was updated successfully', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Customer Ratings could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.customersService.getCustomer(this.customer._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
