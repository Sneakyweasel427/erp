import { Component, OnInit, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { tap } from 'rxjs/operators';

import { CustomersService, SalesRepsService } from '../../../services';
import { CustomerModel, SaleRepModel } from '../../../models';
import { CustomerSaleRep } from 'src/app/modules/customers/models/customer.model';
import { CustomerFormsService } from '../../../forms/forms.service';
import { OrdersService } from 'src/app/modules/sales/services';
import { CommissionPlansService } from '../../../../sales/services/commission-plans.service';
import { CommissionPlanModel } from '../../../../sales/models/commission-plan.model';

interface ModalData {
  customer: CustomerModel | string;
}

@Component({
  selector: 'app-customer-edit-sales-reps',
  templateUrl: './customer-edit-sales-reps.component.html'
})
export class CustomerEditSalesRepsComponent implements OnInit {

  loading: boolean;
  form: FormGroupTyped<Partial<CustomerModel>>;
  errorMessage: string;
  saleRepsCommissionType: string;

  customer: CustomerModel;
  salesReps: SaleRepModel[];
  commissionPlans: CommissionPlanModel[];

  constructor(private  dialogRef: MatDialogRef<CustomerEditSalesRepsComponent>, private customerFormService: CustomerFormsService, private customersService: CustomersService,
              @Inject(MAT_DIALOG_DATA) public modalData: ModalData, private snackBar: MatSnackBar, private salesRepsService: SalesRepsService,
              private ordersService: OrdersService, private commissionPlansService: CommissionPlansService) { }

  ngOnInit() {
    this.loading = true;
    const customerId = this.modalData.customer instanceof CustomerModel ? this.modalData.customer._id : this.modalData.customer;

    forkJoin([
      this.customersService.getCustomer(customerId, { lock: 'true' }).pipe(tap((customer: CustomerModel) => this.customer = customer)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings:any) => this.saleRepsCommissionType = orderSettings.saleRepsCommissionType)),
      this.salesRepsService.getSalesReps().pipe(tap((salesReps) => this.salesReps = salesReps)),
      this.commissionPlansService.getCommissionPlans().pipe(tap((commissionPlans) => this.commissionPlans = commissionPlans))
    ]).toPromise().then(() => {
      this.form = this.customerFormService.getSalesRepsForm(this.saleRepsCommissionType);
      this.form.patchValue(this.customer);
      const salesRepsList = this.form.get('salereps').get('reps') as FormArrayTyped<CustomerSaleRep>;
      this.customer.salereps.reps
        .forEach((saleRep: CustomerSaleRep) => {
          const control = this.customerFormService.getNewSalesRepForm() as FormGroupTyped<CustomerSaleRep>;
          control.patchValue(saleRep);
          salesRepsList.push(control);
        });
      this.form.markAsDirty();
      this.form.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    if (this.form.invalid) { return; }

    this.loading = true;

    this.customer.hydrate(this.form.value);

    this.customersService.update(this.customer).toPromise().then(() => {
      this.dialogRef.close(this.customer);
      this.snackBar.open('Sales Rep and Sales Commission were updated successfully', null, { duration: 3000, panelClass: ['bg-success', 'text-white'] });
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Sales Rep and Sales Commission could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    this.customersService.getCustomer(this.customer._id, { lock: 'false' }).toPromise();
    this.dialogRef.close();
  }
}
