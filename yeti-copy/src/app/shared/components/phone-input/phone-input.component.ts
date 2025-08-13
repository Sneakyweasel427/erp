import { Component, EventEmitter, Input, OnInit, Optional, Output, Self } from '@angular/core';
import { ControlValueAccessor, NgControl, Validators } from '@angular/forms';

import { PhoneNumberUtil, PhoneNumberFormat, PhoneNumber } from 'google-libphonenumber';
import { Country } from '../../interfaces';
import { CountriesService } from '../../services';

@Component({
  selector: 'app-phone-input',
  templateUrl: './phone-input.component.html',
  styleUrls: ['./phone-input.component.scss'],
})
export class PhoneInputComponent implements OnInit, ControlValueAccessor {

  @Input() label?: string ;
  @Input() placeholder?: string;
  @Input() selectedCountryISO?: string;
  @Input() selectFirstCountry?: boolean = true;
  @Input() required: boolean = false;
  @Input() get value(): string {
    return this.phoneNumber ? this.phoneUtils.format(this.phoneNumber, PhoneNumberFormat.E164) : this.inputValue;
  }
  set value(value: string) {
    this.phoneNumber = this.getParsedNumber(value, '');
    
    if (this.phoneNumber) {
      const country = this.getCountryByPhone(this.phoneNumber)!;
      if (country) { this.setSelectedCountry(country); }
      this.inputValue = this.phoneNumber.getNationalNumber()?.toString()!;
    } else {
      this.inputValue = value;
    }
  }

  @Output() countryChange: EventEmitter<Country> = new EventEmitter();

  disabled: boolean = false;

  onChange = (_: any) => {};
  onTouched = () => {};

  countries: Country[] = this.countriesService.getCountries();
  phoneUtils = PhoneNumberUtil.getInstance();

  inputValue: string = '';
  selectedCountry: Country | undefined;
  phoneNumber: PhoneNumber | undefined;

  constructor(private countriesService: CountriesService, @Optional() @Self() public ngControl: NgControl) {
    if (this.ngControl != null) {
      this.ngControl.valueAccessor = this;
    }
  }

  ngOnInit() {
    if (!this.selectedCountry) {
      if (this.selectFirstCountry && !this.selectedCountryISO) {
        this.setSelectedCountry(this.countries[0]);
      }
      if (this.selectedCountryISO) {
        const country = this.countries.find(c => c.iso2 === this.selectedCountryISO || c.iso3 === this.selectedCountryISO);
        if (country) { this.setSelectedCountry(country) }
      }
    }
  }

  isRequired(control: NgControl, input: boolean){
    if (control) {
      return control?.control?.hasValidator(Validators.required);
    } else return input;
  }

  onPhoneNumberChange() {
    this.phoneNumber = this.getParsedNumber(this.inputValue, (this.selectedCountry as Country)?.iso2);

    if (this.phoneNumber) {
      const country = this.getCountryByPhone(this.phoneNumber);

      if (this.selectedCountry?.iso3 !== country?.iso3) {
        this.setSelectedCountry(country as Country);
      }
    }

    this.onChange(this.value);
  }

  onCountryChange() {
    if (this.inputValue?.length > 0) {
      this.phoneNumber = this.getParsedNumber(this.inputValue, (this.selectedCountry as Country)?.iso2);
    }

    this.onChange(this.value);
    this.countryChange.next(this.selectedCountry as Country);
  }

  onFocus() {
    this.onTouched();
  }

  onBlur() {
    if (this.phoneNumber) {
      this.phoneNumber.clearExtension();
      this.inputValue = this.phoneUtils.formatInOriginalFormat(this.phoneNumber);
    }    
  }

  setSelectedCountry(country: Country) {
    this.selectedCountry = country;
    this.countryChange.next(country);
  }

  /* --------------------------------- Internal functions -------------------------------- */

  private getParsedNumber(phoneNumber: string, countryCode: string) {
    countryCode = countryCode ? countryCode.toUpperCase() : '';
    let number: PhoneNumber;
		try {
			number = this.phoneUtils.parse(phoneNumber, countryCode);
		} catch (e) {}
    return number!;
  }

  private getCountryByPhone(number: PhoneNumber): Country | undefined {
		// Will use this to match area code from the first numbers
		// @ts-ignore
    const rawNumber = number['values_']['2'].toString();
		// List of all countries with countryCode (can be more than one. e.x. US, CA, DO, PR all have +1 countryCode)
		const countries = this.countries.filter(
			(c) => c.dialCode.e164.toString() === number.getCountryCode()?.toString()
		);
		// Main country is the country, which has no areaCodes
		const mainCountry = countries.find((c) => c.dialCode.areaCodes?.length === 0);
		// Secondary countries are all countries, which have areaCodes
		const secondaryCountries = countries.filter((c) => c.dialCode.areaCodes?.length !== 0);
		let matchedCountry = mainCountry ? mainCountry : undefined;

		/*
			Iterate over each secondary country and check if nationalNumber starts with any of areaCodes available.
			If no matches found, fallback to the main country.
		*/
		secondaryCountries.forEach((country) => {
      country.dialCode.areaCodes.forEach((areaCode) => {
				if (rawNumber.startsWith(areaCode)) {
					matchedCountry = country;
				}
			});
		});

		return matchedCountry;
	}

  /* --------------------------------- ControlValueAccessor implementation -------------------------------- */

  writeValue(value: string): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
