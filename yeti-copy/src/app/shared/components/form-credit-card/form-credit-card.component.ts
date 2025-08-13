import { Component, Input, OnInit } from '@angular/core';
import { AbstractControl, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { CreditCardValidators } from 'angular-cc-library';

import { Country } from '../../interfaces';
import { CountriesService } from '../../services';

@Component({
    selector: 'app-form-credit-card',
    templateUrl: './form-credit-card.component.html',
    styleUrls: ['./form-credit-card.component.scss']
})
export class FormCreditCardComponent implements OnInit {

    @Input() formGroup: UntypedFormGroup;
    @Input() hidePreview: boolean;

    flipped: boolean;
    countries: Country[];
    selectedCountry: Country;
    types: string[] = ['maestro', 'forbrugsforeningen', 'dankort', 'visa', 'mastercard', 'amex', 'dinersclub', 'discover', 'unionpay', 'jcb'];

    static getPaymentForm(value: any) {
        const formGroup = new UntypedFormGroup({
            creditCard: new UntypedFormGroup({
                number: new UntypedFormControl('', [Validators.required, CreditCardValidators.validateCCNumber]),
                holderName: new UntypedFormControl('', [Validators.required]),
                expiration: new UntypedFormGroup({
                    month: new UntypedFormControl('', Validators.required),
                    year: new UntypedFormControl('', Validators.required),
                }, [Validators.required, (control: AbstractControl) => {
                    const tempControl = new UntypedFormControl(`${control.value.month} / ${control.value.year}`, CreditCardValidators.validateExpDate);
                    return tempControl.errors;
                }]),
                cvv: new UntypedFormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(4)]),
                type: new UntypedFormControl('')
            }),
            billingAddress: new UntypedFormGroup({
                address: new UntypedFormControl('', Validators.required),
                city: new UntypedFormControl('', Validators.required),
                state: new UntypedFormControl(''),
                zip: new UntypedFormControl('', Validators.required),
                country: new UntypedFormControl('', Validators.required)
            }),
          internalref: new UntypedFormControl('')
        });
        formGroup.patchValue(value);

        return formGroup;
    }

    constructor(private countriesService: CountriesService) { }

    ngOnInit() {
        const control = new UntypedFormControl('', [Validators.required,  CreditCardValidators.validateExpDate]);
        control.valueChanges.subscribe((value) => {
            if (!value) { value = ''; }
            const [month, year] = value.split('/');
            this.formGroup.get('creditCard.expiration.month').setValue(parseInt(month, 10));
            this.formGroup.get('creditCard.expiration.year').setValue(parseInt(year, 10));
            this.formGroup.get('creditCard').updateValueAndValidity();
        });
        (this.formGroup.get('creditCard') as UntypedFormGroup).addControl('__expiration', control);

        if (!!this.formGroup.get('billingAddress')) {
            this.countries = this.countriesService.getCountries();
            this.updateStateFieldByCountry(this.formGroup.get('billingAddress.country').value);
            this.formGroup.get('billingAddress.country').valueChanges.subscribe(this.updateStateFieldByCountry.bind(this));
        }
    }

    updateCardType(event: Event) {
        const element = event.target as HTMLInputElement;
        const type = this.types.find((item: string) => element.classList.contains(item)) || '';
        this.formGroup.get('creditCard.type').setValue(type);
    }

    flipCardTo(side: 'front' | 'back') {
        this.flipped = (side === 'back');
    }

    splitCardNumber(cardNumber: string) {
        return cardNumber?.split(' ').map((section: string, index: number) => index > 2 ? section : section.replace(/./g, '*'));
    }

    clearStateInput() {
        this.formGroup.get('billingAddress.state').setValue('');
        this.formGroup.get('billingAddress.state').markAsUntouched();
        this.formGroup.get('billingAddress.state').updateValueAndValidity();
    }

    private updateStateFieldByCountry(countryCodeIso3: string) {
        this.selectedCountry = this.countries.find(c => countryCodeIso3 === c.iso3);
        if (this.selectedCountry?.states?.length > 0) {
            this.formGroup.get('billingAddress.state').setValidators([Validators.required]);
        } else {
            this.formGroup.get('billingAddress.state').setValidators([]);
        }
        this.formGroup.get('billingAddress.state').updateValueAndValidity();
    }
}
