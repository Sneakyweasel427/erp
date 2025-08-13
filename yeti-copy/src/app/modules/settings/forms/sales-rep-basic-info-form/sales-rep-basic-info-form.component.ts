import { Component, Input, OnInit } from '@angular/core';

import { Country } from 'src/app/shared/interfaces';
import { SalesRepModel } from '../../models/sales-rep.model';
import { ValidatorFn, Validators } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';

@Component({
  selector: 'app-sales-rep-basic-info-form',
  templateUrl: './sales-rep-basic-info-form.component.html'
})
export class SalesRepBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<SalesRepModel>>;
  @Input() countries: Country[];

  constructor(private sharedValidators: SharedValidators) { }

  ngOnInit() {}

  onPhoneCountryChange(country: Country, control: AbstractControl ){
    control.setValidators([Validators.required, this.sharedValidators.phoneNumber(country.iso2)]);
    control.updateValueAndValidity();
}
  onFaxCountryChange(country: Country, control: AbstractControl ){
      control.setValidators([this.sharedValidators.phoneNumber(country.iso2)]);
      control.updateValueAndValidity();
  }
}
