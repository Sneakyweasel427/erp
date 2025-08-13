import {Component, Input, OnInit} from '@angular/core';
import {CustomerModel, SaleRepModel} from '../../../customers/models';
import {CustomerSaleRep} from '../../../customers/models/customer.model';
import {CustomerFormsService} from '../../../customers/forms/forms.service';

@Component({
  selector: 'app-invoice-sales-rep-form',
  templateUrl: './invoice-sales-rep-form.component.html'
})
export class InvoiceSalesRepFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<CustomerModel>>;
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
