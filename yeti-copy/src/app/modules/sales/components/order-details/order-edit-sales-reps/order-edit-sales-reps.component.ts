import { Component, OnInit, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, lastValueFrom } from 'rxjs';
import { tap } from 'rxjs/operators';

import { OrderModel } from '../../../models';
import { OrdersService } from '../../../services';
import { OrderRep } from '../../../models/order.model';
import { SaleRepModel } from '../../../../customers/models';
import { SalesRepsService } from '../../../../customers/services';
import { OrderFormsService } from '../../../forms/order-forms.service';
import { SettingsModel } from 'src/app/modules/settings/models';
import { CommissionPlansService } from '../../../services/commission-plans.service';
import { CommissionPlanModel } from '../../../models/commission-plan.model';

interface ModalData {
  order: OrderModel;
}

@Component({
  selector: 'app-order-edit-sales-reps',
  templateUrl: './order-edit-sales-reps.component.html'
})
export class OrderEditSalesRepsComponent implements OnInit {

  loading: boolean;
  errorMessage: string;

  formSalesReps: FormGroup;
  order: OrderModel;
  salesReps: SaleRepModel[];
  commissionPlans: CommissionPlanModel[];
  saleRepsCommissionType: string;

  constructor(private dialogRef: MatDialogRef<OrderEditSalesRepsComponent>, private ordersService: OrdersService, private orderFormsService: OrderFormsService,
              private salesRepsService: SalesRepsService, private snackBar: MatSnackBar, @Inject(MAT_DIALOG_DATA) public modalData: ModalData,
              private commissionPlansService: CommissionPlansService) { }

  ngOnInit(): void {
    this.loading = true;

    const orderId = this.modalData.order instanceof OrderModel ? this.modalData.order._id : this.modalData.order;

    forkJoin([
      this.ordersService.getOrder(orderId, { lock: 'true' }).pipe(tap((order) => this.order = order)),
      this.salesRepsService.getSalesReps().pipe(tap((salesReps) => this.salesReps = salesReps)),
      this.ordersService.getOrderSettings().pipe(tap((orderSettings:any) => this.saleRepsCommissionType = orderSettings.saleRepsCommissionType)),
      this.commissionPlansService.getCommissionPlans().pipe(tap((commissionplan:CommissionPlanModel[]) => this.commissionPlans = commissionplan)),
    ]).toPromise().then(() => {
      this.formSalesReps = this.orderFormsService.getSalesRepsForm(this.saleRepsCommissionType);

      this.order.salereps.reps.forEach((saleRep: OrderRep) => {
        const saleRepForm = this.orderFormsService.getNewSalesRepForm(this.saleRepsCommissionType) as FormGroupTyped<OrderRep>;
        saleRepForm.patchValue(saleRep);
        saleRepForm.markAllAsTouched();
        (this.formSalesReps.get('salereps.reps') as FormArrayTyped<OrderRep>).push(saleRepForm);
      });
      this.formSalesReps.patchValue(this.order);
      this.formSalesReps.markAllAsTouched();
    }).catch((res:any) => {
      this.dialogRef.close();
      this.snackBar.open(res.error.message || 'There was an error', null, { duration: 3000, panelClass: ['bg-accent-600', 'text-white'] });
    }).finally(() => this.loading = false);
  }

  save() {
    this.formSalesReps.markAllAsTouched();
    if (this.formSalesReps.invalid) { return; }

    this.loading = true;
    this.order.hydrate(this.formSalesReps.value);
    this.ordersService.update(this.order).toPromise().then((newOrder) => {
      this.dialogRef.close(newOrder);
      this.snackBar.open('Order was updated successfully', null, {duration: 3000, panelClass: ['bg-success', 'text-white']});
    }).catch((res:any) => {
      this.errorMessage = res.error?.message || 'Order could not be updated. Try again later.';
    }).finally(() => this.loading = false);
  }

  cancel(): void {
    lastValueFrom(this.ordersService.getOrder(this.order._id, { lock: 'false' }));
    this.dialogRef.close();
  }
}
