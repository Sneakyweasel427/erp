import { Component, Input, OnInit } from '@angular/core';

import { LeadModel } from '../../models/lead.model';
import { CustomerGroupModel, SaleRepModel } from '../../../customers/models';
import { ValidatorFn } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { Country } from 'src/app/shared/interfaces';

@Component({
  selector: 'app-lead-basic-info-form',
  templateUrl: './lead-basic-info-form.component.html'
})
export class LeadBasicInfoFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<LeadModel>>;
  @Input() salesReps: SaleRepModel[];
  @Input() customerGroups: CustomerGroupModel[];

  constructor(private sharedValidators: SharedValidators) {}

  ngOnInit() {}

  onCountryChange(country: Country){
    this.formGroup.get('phone').setValidators([this.sharedValidators.phoneNumber(country.iso2)]);
    this.formGroup.get('phone').updateValueAndValidity();
  }
}
