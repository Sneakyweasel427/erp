import { Component, Input, OnInit } from '@angular/core';

import { UserModel } from '../../models/user.model';
import { SaleRepModel } from '../../../customers/models';
import { SettingsModel } from '../../models/settings.model';
import { ValidatorFn, Validators } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { Country } from 'src/app/shared/interfaces';

@Component({
  selector: 'app-user-basic-info-form',
  templateUrl: './user-basic-info-form.component.html'
})
export class UserBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<UserModel>>;
  @Input() saleReps: SaleRepModel[];
  @Input() settings: SettingsModel;
  @Input() mode: 'create' | 'edit';

  constructor(private sharedValidators: SharedValidators) { }

  ngOnInit() { }

  onCountryChange(country: Country){
    this.formGroup.get('phone').setValidators([Validators.required,this.sharedValidators.phoneNumber(country.iso2) ]);
    this.formGroup.get('phone').updateValueAndValidity();
  }

}
