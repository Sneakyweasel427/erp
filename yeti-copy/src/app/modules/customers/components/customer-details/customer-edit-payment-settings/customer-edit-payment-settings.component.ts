import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CustomersService, PaymentTermsService } from '../../../services';
import { CustomerModel, PaymentTermModel } from '../../../models';
import { ItemPriceModel } from 'src/app/modules/inventory/models';
import { CustomerFormsService } from '../../../forms/forms.service';
import { PriceListsService } from 'src/app/modules/inventory/services/price-lists.service';

interface ModalData {
  customer: CustomerModel | string;
}

@Component({
  selector: 'app-customer-edit-payment-settings',
  templateUrl: './customer-edit-payment-settings.component.html'
})
export class CustomerEditPaymentSettingsComponent implements OnInit {
  form: FormGroupTyped<Partial<CustomerModel>>;
  loading: boolean;
  errorMessage: string;

  customer: CustomerModel;
  paymentTerms: PaymentTermModel[];
  itemPrices: ItemPriceModel[];

  constructor(private dialogRef: MatDialogRef<CustomerEditPaymentSettingsComponent>, private customerFormService: CustomerFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private customersService: CustomersService, private snackBar: MatSnackBar, private priceListsService: PriceListsService, private paymentTermsService: PaymentTermsService) { }

  ngOnInit() {
    this.loading = true;
    const customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;

    forkJoin([
      this.customersService.getCustomer(customerId, { lock: 'true' }).pipe(tap((customer: CustomerModel) => this.customer = customer)),
      this.paymentTermsService.getPaymentTerms().pipe(tap((terms: PaymentTermModel[]) => this.paymentTerms = terms)),
      this.priceListsService.getPriceLists().pipe(tap((priceList: ItemPriceModel[]) => this.itemPrices = priceList))
    ]).toPromise().then(() => {
      this.form = this.customerFormService.getPaymentInfoForm();
      this.form.patchValue(this.customer);
      this.form.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message, null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid) { return; }

    this.loading = true;

    this.customer.hydrate(this.form.value);

    this.customersService.update(this.customer).toPromise().then(() => {
      this.dialogRef.close(this.customer);
      this.snackBar.open('Customer was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res: any) => {
      this.errorMessage = res.error?.message || 'Customer could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.customersService.getCustomer(this.customer._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
