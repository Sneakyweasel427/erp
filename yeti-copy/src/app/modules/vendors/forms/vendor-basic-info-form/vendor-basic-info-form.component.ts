import { Component, Input, OnInit } from '@angular/core';

import { Country } from '../../../../shared/interfaces';
import { VendorGroupModel, VendorModel, VendorStatusModel } from '../../models';
import { Validators } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';


@Component({
  selector: 'app-vendor-basic-info',
  templateUrl: './vendor-basic-info-form.component.html'
})
export class VendorBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<VendorModel>>;
  @Input() countries: Country[];
  @Input() vendorStatusList: VendorStatusModel[];
  @Input() vendorGroups: VendorGroupModel[];

  constructor(private sharedValidators: SharedValidators) { }
  
  ngOnInit() {}

  checkWebAddress() {
    if (this.formGroup.get('address.web').hasError('pattern')) {
      const errors = this.formGroup.get('address.web').errors;
      errors.webAddress = true;
      delete errors.pattern;
      this.formGroup.get('address.web').setErrors(errors);
    }
  }

  onPhoneCountryChange(country: Country, control: AbstractControl ){
    control.setValidators([Validators.required, this.sharedValidators.phoneNumber(country.iso2)]);
    control.updateValueAndValidity();
  }
  onFaxCountryChange(country: Country, control: AbstractControl ){
      control.setValidators([this.sharedValidators.phoneNumber(country.iso2)]);
      control.updateValueAndValidity();
  }
}
