import { Component, Input, OnInit } from '@angular/core';

import { SaleRepModel } from '../../models';
import { CustomerModel, CustomerSaleRep } from '../../models/customer.model';
import { CustomerFormsService } from '../forms.service';
import { CommissionPlanModel } from '../../../sales/models/commission-plan.model';

@Component({
  selector: 'app-customer-sales-reps-form',
  templateUrl: './customer-sales-reps-form.component.html'
})
export class CustomerSalesRepsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<CustomerModel>>;
  @Input() salesReps: SaleRepModel[];
  @Input() commissionPlans: CommissionPlanModel[];
  @Input() commissionType: string;

  get repsFormArray(): FormArrayTyped<CustomerSaleRep> {
    return this.formGroup.get('reps') as FormArrayTyped<CustomerSaleRep>;
  }

  constructor(private customerFormService: CustomerFormsService) { }

  ngOnInit() { }

  onSaleRepAdd() {
    const newRepForm = this.customerFormService.getNewSalesRepForm(this.commissionType) as FormGroupTyped<CustomerSaleRep>;
    this.repsFormArray.push(newRepForm);
  }

  onSaleRepRemove(index: number) {
    this.repsFormArray.removeAt(index);
  }
}
