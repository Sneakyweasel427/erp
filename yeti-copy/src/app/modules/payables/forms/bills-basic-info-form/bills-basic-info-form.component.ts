import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-bills-basic-info',
  templateUrl: './bills-basic-info-form.component.html'
})
export class BillsBasicInfoFormComponent implements OnInit {

  @Input() formGroup;
  @Input() paymentTerms;
  @Input() itemsLocation;

  constructor() {}

  ngOnInit(): void {}

  mapBillDateValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlName: string, value) {
    if (value) {
      this.formGroup.get(controlName).setValue(new Date(value).getTime() / 1000);
    } else {
      this.formGroup.get(controlName).setValue(value);
    }
  }
}
