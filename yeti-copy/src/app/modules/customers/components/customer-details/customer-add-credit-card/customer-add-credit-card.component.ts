import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { CustomersService } from '../../../services';
import { CreditCardModel } from 'src/app/shared/models';
import { CustomerModel } from '../../../models';
import { FormCreditCardComponent } from 'src/app/shared/components/form-credit-card/form-credit-card.component';

interface ModalData {
  customer: CustomerModel | string;
}

@Component({
  selector: 'app-customer-add-credit-card',
  templateUrl: './customer-add-credit-card.component.html'
})
export class CustomerAddCreditCardComponent implements OnInit {

  loading: boolean;
  errorMessage: string;
  customerId: string;
  formGroup: FormGroup;

  constructor(public dialogRef: MatDialogRef<CustomerAddCreditCardComponent>, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private customersService: CustomersService, private snackBar: MatSnackBar) { }

  ngOnInit() {
    this.customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;
    this.formGroup = FormCreditCardComponent.getPaymentForm({});
  }

  save() {
    this.formGroup.markAllAsTouched();
    if (this.formGroup.invalid) { return; }

    this.loading = true;
    const creditCard = new CreditCardModel().hydrate(this.formGroup.value);

    this.customersService.saveCustomerCard(this.customerId, creditCard).toPromise().then((response: CreditCardModel) => {
      this.dialogRef.close(response);
      this.snackBar.open('Credit card was successfully added', null, {
        duration: 3000,
        panelClass: ['bg-success', 'text-white']
      });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Credit card could not be added. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
