import { Component, Input, OnInit } from '@angular/core';

import { OrderRep } from '../../models/order.model';
import { SaleRepModel } from '../../../customers/models';
import { OrderFormsService } from '../order-forms.service';
import { CommissionPlanModel } from '../../models/commission-plan.model';

@Component({
  selector: 'app-order-sales-reps-form',
  templateUrl: './order-sales-reps-form.component.html'
})
export class OrderSalesRepsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<OrderRep>;
  @Input() salesReps: SaleRepModel[];
  @Input() commissionPlans: CommissionPlanModel[];
  @Input() commissionType: string;


  get repsFormArray() {
    return this.formGroup.get('reps') as FormArrayTyped<OrderRep>;
  }

  constructor(private orderFormService: OrderFormsService) { }

  ngOnInit() {}

  onSaleRepAdd() {
    const newRepForm = this.orderFormService.getNewSalesRepForm(this.commissionType) as FormGroupTyped<OrderRep>;
    this.repsFormArray.push(newRepForm);
  }

  onSaleRepRemove(index: number) {
    this.repsFormArray.removeAt(index);
  }
}
