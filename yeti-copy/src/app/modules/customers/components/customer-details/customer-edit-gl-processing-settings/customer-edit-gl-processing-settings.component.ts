import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { tap } from 'rxjs/operators';
import { forkJoin, lastValueFrom } from 'rxjs';

import { CustomersService } from '../../../services';
import { CustomerModel } from '../../../models';
import { CustomerFormsService } from '../../../forms/forms.service';
import { GlProcessingModel } from '../../../../gl/models/gl-processing.model';
import { GlProcessingService } from '../../../../gl/services/gl-processing.service';

interface ModalData {
  customer: CustomerModel | string;
}

@Component({
  selector: 'app-customer-edit-gl-processing-settings',
  templateUrl: './customer-edit-gl-processing-settings.component.html'
})
export class CustomerEditGLProcessingSettingsComponent implements OnInit {

  form: FormGroupTyped<Partial<CustomerModel>>;
  loading: boolean;
  errorMessage: string;

  customer: CustomerModel;
  glProcessingList: GlProcessingModel[];

  constructor(private dialogRef: MatDialogRef<CustomerEditGLProcessingSettingsComponent>, private customerFormService: CustomerFormsService, @Inject(MAT_DIALOG_DATA) private modalData: ModalData,
              private customersService: CustomersService, private glProcessingService: GlProcessingService, private snackBar: MatSnackBar) {
  }

  ngOnInit() {
    this.loading = true;
    const customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;

    forkJoin([
      this.customersService.getCustomer(customerId, { lock: 'true' }).pipe(tap((customer: CustomerModel) => this.customer = customer)),
      this.glProcessingService.getGlProcessing('AR').pipe(tap((glList: GlProcessingModel[]) => this.glProcessingList = glList)),
    ]).toPromise().then(() => {
      this.form = this.customerFormService.getGlProcessingForm();
      this.form.patchValue(this.customer);
      this.form.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (!this.form.valid) { return; }

    this.loading = true;
    this.customer.hydrate(this.form.value);

    this.customersService.update(this.customer).toPromise().then(() => {
      this.dialogRef.close(this.customer);
      this.snackBar.open('Customer was updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Customer could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.customersService.getCustomer(this.customer._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
