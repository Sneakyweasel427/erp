import {Component, Input, OnInit} from '@angular/core';
import {CustomerModel, SaleRepModel} from '../../../customers/models';
import {CreditModel} from '../../models';
import {CustomerSaleRep} from '../../../customers/models/customer.model';
import {CustomerFormsService} from '../../../customers/forms/forms.service';

@Component({
  selector: 'app-credit-sale-reps-form',
  templateUrl: './credit-sale-reps-form.component.html',
  styleUrls: ['./credit-sale-reps-form.component.scss']
})
export class CreditSaleRepsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<CreditModel>>;
  @Input() salesReps: SaleRepModel[];
  get repsFormArray(): FormArrayTyped<CustomerSaleRep> {
    return this.formGroup.get('reps') as FormArrayTyped<CustomerSaleRep>;
  }
  constructor(private customerFormService: CustomerFormsService) { }
  ngOnInit() { }
  onSaleRepAdd() {
    const newRepForm = this.customerFormService.getNewSalesRepForm() as FormGroupTyped<CustomerSaleRep>;
    this.repsFormArray.push(newRepForm);
  }
  onSaleRepRemove(index: number) {
    this.repsFormArray.removeAt(index);
  }

}
