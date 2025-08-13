import {ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';

import { ReturnModel, ReturnShipUnitModel } from '../../models/return.model';
import { ReturnFormsService } from '../return-forms.service';

@Component({
  selector: 'app-return-ship-units-form',
  templateUrl: './return-ship-units-form.component.html'
})
export class ReturnShipUnitsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<ReturnModel>>;

  constructor(private rmaFormsService: ReturnFormsService, private changeDetectorRef: ChangeDetectorRef) { }

  ngOnInit() { }

  get shipunits() {
    return this.formGroup.get('shipunits') as FormArray;
  }

  onAddShipUnit() {
    const shipUnit = new ReturnShipUnitModel();
    const newShipUnitFormItem = this.rmaFormsService.getNewShipUnitsForm(shipUnit);
    (this.formGroup.get('shipunits') as FormArray).push(newShipUnitFormItem);
    (this.formGroup.get('shipunits') as FormArray).controls.forEach((shipUnitForm, i) => shipUnitForm.get('unit').setValue((i + 1).toString()));
    this.changeDetectorRef.detectChanges();
  }

  onRemoveShipUnit(index) {
    (this.formGroup.get('shipunits') as FormArray).removeAt(index);
    (this.formGroup.get('shipunits') as FormArray).controls.forEach((shipUnitForm, i) => shipUnitForm.get('unit').setValue((i + 1).toString()));
    this.changeDetectorRef.detectChanges();
  }
}
