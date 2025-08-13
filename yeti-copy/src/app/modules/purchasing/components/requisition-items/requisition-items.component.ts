import { Component, Input, OnInit } from '@angular/core';

import { RequisitionItem, RequisitionModel } from '../../models/requisition.model';
import { RequisitionFormsService } from '../../forms/requisition-forms.service';
import { ItemLocationModel } from '../../../inventory/models';

@Component({
  selector: 'app-requisition-items',
  templateUrl: './requisition-items.component.html'
})
export class RequisitionItemsComponent implements OnInit {

  @Input() formGroup: FormGroup;
  @Input() requisition: RequisitionModel;
  @Input() itemLocations: ItemLocationModel[];


  get itemForms(): AbstractControl[] { return (this.formGroup.get('items') as FormArray).controls; }

  constructor(private requisitionFormsService: RequisitionFormsService) {}

  ngOnInit(): void {
    if (!this.formGroup) {
      this.formGroup = this.requisitionFormsService.getItemsForm();
    }

    (this.formGroup.get('items') as FormArrayTyped<RequisitionItem>).controls.forEach((form) => form.valueChanges.subscribe(values => {
      const index = (this.formGroup.get('items') as FormArrayTyped<RequisitionItem>).controls.findIndex(fe => fe === form);
      this.requisition.items[index].hydrate(values);
    }));
  }

  addItem(event) {
    const reqItem = this.requisition.addItem(event.edits);
    const newItemForm = this.requisitionFormsService.getReqItemForm() as FormGroupTyped<RequisitionItem>;

    newItemForm.patchValue(reqItem);
    newItemForm.valueChanges.subscribe(values => reqItem.hydrate(values));
    (this.formGroup.get('items') as FormArrayTyped<RequisitionItem>).insert(0, newItemForm);
  }

  removeItem(index: number) {
    const reqItem = this.requisition.items[index];
    this.requisition.removeReqItem(reqItem);
    (this.formGroup.get('items') as FormArray).removeAt(index);
  }

  itemSelected(event){
    if (event) {
      this.formGroup.disable();
    } else {
      this.formGroup.enable();
    }
  }
}
