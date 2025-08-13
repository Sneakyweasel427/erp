import { Injectable } from '@angular/core';
import { ValidationErrors } from '@angular/forms';

export enum ERROR_KEYS {
  REQUIRED = 'required',
  INVALID_PHONE = 'invalidPhone',
  INVALID_PATTERN = 'patternMismatch',
  INVALID_EMAIL = 'email',
  INVALID_SALES_REP_PERCENTAGE = 'invalidPercentage',
  INVALID_MUST_MATCH = 'mustMatch',
  INVALID_TRANSFER_LOCATION = 'INVALID_TRANSFER_LOCATION',
  INVALID_CC_EXP_DATE = 'expDate',
  INVALID_CC_NUMBER = 'ccNumber',
  INVALID_MAX_LENGHT = 'maxlength',
  INVALID_WEB_ADDRESS = 'webAddress',
  INVALID_JOURNAL_ENTRY_BALANCE = 'journalEntryOutOfBalance',
  INVALID_LINES_QTY = 'invalidLineQty',
  INVALID_ID = 'invalidId'
}

@Injectable({
  providedIn: 'root'
})
export class FormsHelpersService {

  constructor() { }

  errorKeyMessage(controlFriendlyName: string, errorKey: string): string {
    switch (errorKey) {
      case ERROR_KEYS.REQUIRED:
        return `${controlFriendlyName} is required.`;
      case ERROR_KEYS.INVALID_PHONE:
        return `Not a valid phone number.`;
      case ERROR_KEYS.INVALID_EMAIL:
        return `Not a valid email format.`;
      case ERROR_KEYS.INVALID_PATTERN:
        return `That string does not match the required format.`;
      case ERROR_KEYS.INVALID_SALES_REP_PERCENTAGE:
        return 'Split Percent sum must be <strong>100</strong>';
      case ERROR_KEYS.INVALID_MUST_MATCH :
        return `${controlFriendlyName} must match previous value`;
      case ERROR_KEYS.INVALID_TRANSFER_LOCATION:
        return 'Transfer To location cannot be the same as Transfer From location.';
      case ERROR_KEYS.INVALID_CC_EXP_DATE:
        return 'Invalid expiration date.';
      case ERROR_KEYS.INVALID_CC_NUMBER:
        return 'Invalid credit card number';
      case ERROR_KEYS.INVALID_MAX_LENGHT:
        return `${controlFriendlyName} is too long.`;
      case ERROR_KEYS.INVALID_WEB_ADDRESS:
        return `Web address should look like 'http://domain.com' or 'www.domain.com'`;
      case ERROR_KEYS.INVALID_JOURNAL_ENTRY_BALANCE:
        return 'Credit and debit amounts must be in balance.';
      case ERROR_KEYS.INVALID_LINES_QTY:
        return 'Total quantity should be equal with the quantity of splited line';
      case ERROR_KEYS.INVALID_ID:
        return 'The ID must contain only numbers and letters. Spaces and special characters are not allowed';
      default:
        return 'Invalid input.';
    }
  }

  getFormControlErrorMessages(control: FormControl, controlFriendlyName: string): string[] {
    const controlErrors: ValidationErrors = control.errors;

    if (!controlErrors) {
      return [];
    }

    return Object
      .keys(controlErrors)
      .map((errorKey: string) => this.errorKeyMessage(controlFriendlyName, errorKey));
  }
}
