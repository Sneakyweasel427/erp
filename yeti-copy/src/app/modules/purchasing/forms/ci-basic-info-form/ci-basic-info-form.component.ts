
import { Component, Input, OnInit } from '@angular/core';
import { Country } from 'src/app/shared/interfaces';

import { CommercialInvoiceModel } from '../../models/commercial-invoice.model';

@Component({
  selector: 'app-ci-basic-info-form',
  templateUrl: './ci-basic-info-form.component.html'
})
export class CIBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<CommercialInvoiceModel>>;
  @Input() countries: Country[];

  today: Date = new Date();

  ngOnInit() {
    if (!this.formGroup.get('invdate').value) {
      this.formGroup.get('invdate').setValue(new Date().getTime() / 1000 );
    }
  }

  mapDatePickerValue(timestamp: number) {
    if (!timestamp) { return; }
    return new Date(timestamp * 1000);
  }

  onDateChanged(controlName: string, value) {
    this.formGroup.get(controlName).setValue(new Date(value).getTime() / 1000);
  }
}
