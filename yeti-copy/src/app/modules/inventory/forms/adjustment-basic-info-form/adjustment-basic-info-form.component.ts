import { Component, Input, OnInit } from '@angular/core';

import { AdjustmentModel } from '../../models';

@Component({
  selector: 'app-adjustment-basic-info-form',
  templateUrl: './adjustment-basic-info-form.component.html'
})
export class AdjustmentBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<AdjustmentModel>>;

  today: Date = new Date();

  constructor() { }

  ngOnInit(): void {
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlName: string, value) {
    this.formGroup.get(controlName).setValue(new Date(value).getTime() / 1000);
  }

}
