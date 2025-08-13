import { Component, Input, OnInit } from '@angular/core';

import { TransferModel } from '../../models';

@Component({
  selector: 'app-transfer-basic-info-form',
  templateUrl: './transfer-basic-info-form.component.html'
})
export class TransferBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<TransferModel>>;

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
