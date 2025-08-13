import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-creditsap-basic-info',
  templateUrl: './creditsap-basic-info-form.component.html'
})
export class CreditsApBasicInfoFormComponent implements OnInit {

  @Input() formGroup;
  @Input() itemsLocations;

  ngOnInit(): void {}

  mapCreditDateValue(timestamp: number) {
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
