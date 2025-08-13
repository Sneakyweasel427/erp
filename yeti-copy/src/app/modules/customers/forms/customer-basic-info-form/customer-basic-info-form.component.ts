import { Component, Input, OnInit } from '@angular/core';

import { Country } from 'src/app/shared/interfaces';
import { CompanyStatusModel, CustomerModel } from '../../models';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { Validators } from '@angular/forms';

@Component({
    selector: 'app-customer-basic-info-form',
    templateUrl: './customer-basic-info-form.component.html'
})
export class CustomerBasicInfoFormComponent implements OnInit {

    @Input() formGroup: FormGroupTyped<Partial<CustomerModel>>;
    @Input() countries: Country[];
    @Input() statuses: CompanyStatusModel[] = [];

    constructor(private sharedValidators: SharedValidators ) { }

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
