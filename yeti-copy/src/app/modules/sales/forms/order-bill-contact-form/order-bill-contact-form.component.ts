import { Component, Input, OnInit } from '@angular/core';

import { OrderModel } from '../../models';
import { AddressBookContact } from '../../../address-book/components/address-book/address-book.component';
import { ValidatorFn, Validators } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { Country } from 'src/app/shared/interfaces';

@Component({
  selector: 'app-order-bill-contact-form',
  templateUrl: './order-bill-contact-form.component.html'
})
export class OrderBillContactFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<OrderModel>>;
  @Input() addressBook: AddressBookContact[];

  constructor(private sharedValidators: SharedValidators) { }

  ngOnInit(): void { }

  populateBillContactForm(contact) {
    const contactFax = contact.phone.find(x => x.label === 'fax');
    let contactPhone = contact.phone.find(x => x.label === 'work');
    if (contactPhone === undefined) { contactPhone = contact.phone.find(x => x.label === 'cell'); }
    if (contactPhone === undefined) { contactPhone = contact.phone.find(x => x.label === 'phone'); } // TODO: if database is clean without label phone remove this line

    this.formGroup.get('billcontact').get('name').setValue(contact.firstname || contact.lastname ? contact.firstname + ' ' + contact.lastname : '');
    this.formGroup.get('billcontact').get('fax').setValue(contactFax ? contactFax.value : '');
    this.formGroup.get('billcontact').get('email').setValue(contact.email[0] ? contact.email[0].value : '');
    this.formGroup.get('billcontact').get('phone').setValue(contactPhone ? contactPhone.value : '');
  }

  _typeFilter(contact: AddressBookContact, type: string): boolean {
    return contact.ctype === type;
  }

  _computeIconClass(type: string) {
    switch (type) {
      case 'MAIN':
      case 'AP':
      case 'VIP':
        return 'material-icons';
      case 'OWNER':
        return 'material-icons text-accent-A300';
      default:
        return 'material-icons-outlined';
    }
  }

  _computeIconString(ctype: string, type?: string) {
    if (ctype === 'LOCATION') { return 'place'; }
    switch (type) {
      case 'AP':
        return 'paid';
      case 'VIP':
        return 'star';
      default:
        return 'person';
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
