import { UntypedFormArray, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Injectable } from '@angular/core';
import { GoogleLibPhoneNumberService } from './services';
import { PhoneNumberUtil } from 'google-libphonenumber';

@Injectable()
export class SharedValidators {

  constructor(
    private googleLibPhoneNumberService: GoogleLibPhoneNumberService,
  ) { }

  validateSalesReps(repsArray: UntypedFormArray): ValidationErrors {
    const repsPercentageTotal = repsArray.controls
      .map((control: FormControl) => parseFloat(control.get('percentage').value))
      .reduce((acc: number, percentage: number) => acc + percentage, 0);

    return repsArray.controls.length > 0 && repsPercentageTotal !== 100 ? { invalidPercentage: true } : null;
  }

  validateReceivedItems(itemsArray: UntypedFormArray): ValidationErrors {
    const qtyReceivedTotal = itemsArray.controls
      .map((control: FormControl) => parseFloat(control.get('qtyreceived').value))
      .reduce((acc: number, sum: number) => acc + sum, 0);

    return itemsArray.controls.length > 0 && qtyReceivedTotal === 0 ? { invalidReceivedQty: true } : null;
  }

  validatePhoneNumber(countryCodeIso2?: string): ValidatorFn {
    return (phoneControl: AbstractControl): ValidationErrors => {
      let isValid = false;

      if (!phoneControl.value) {
        return null;
      }

      try {
        const phoneNumber = this.googleLibPhoneNumberService.phoneNumberUtil.parseAndKeepRawInput(phoneControl.value, countryCodeIso2);
        isValid = countryCodeIso2 ?
          this.googleLibPhoneNumberService.phoneNumberUtil.isValidNumberForRegion(phoneNumber, countryCodeIso2) :
          this.googleLibPhoneNumberService.phoneNumberUtil.isValidNumber(phoneNumber);
      } catch (e) {
        isValid = false;
      }

      return isValid ? null : { invalidPhone: true };
    };
  }

   phoneNumber(countryCodeIso2?: string): ValidatorFn {
    const phoneNumberUtil = PhoneNumberUtil.getInstance();

    return (phoneControl: AbstractControl): ValidationErrors | null => {
        let isValid = false;

        if (!phoneControl.value) {
            return null;
        }

        try {
            const phoneNumber = phoneNumberUtil.parseAndKeepRawInput(phoneControl.value, countryCodeIso2);
            if (countryCodeIso2) {
                isValid = phoneNumberUtil.isValidNumberForRegion(phoneNumber, countryCodeIso2);
            } else {
                isValid = phoneNumberUtil.isValidNumber(phoneNumber);
            }
        } catch (e) {
            isValid = false;
        }

        return isValid ? null : { phoneNumber: true };
    };
}

  validatePattern(pattern: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors => {
      if (!control.value) {
        return null;
      }

      const regExp = new RegExp(pattern);

      return regExp.test(control.value) ? null : { patternMismatch: true };
    };
  }

  validateId(pattern: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors => {
      if (!control.value) {
        return null;
      }
      const regExp: RegExp = new RegExp(pattern);
      return regExp.test(control.value) ? null : { invalidId: true};
    };
  }

  validateJournalEntryBalance(detailsArray: UntypedFormArray) {
    const balance = detailsArray.controls
      .map((control: FormControl) => parseFloat(control.get('amount').value))
      .reduce((acc: number, amount: number, index: number) => acc + (detailsArray.controls[index].get('type').value === 'CREDIT' ? -amount : amount), 0);

    return balance !== 0 ? { journalEntryOutOfBalance: true } : null;
  }

  minLengthArray(min: number): ValidatorFn {
    return (c: AbstractControl): {[key: string]: any} | null => {
        return (c.value.length >= min) ? null : { minLengthArray: {valid: false }};
    };
  }
}
