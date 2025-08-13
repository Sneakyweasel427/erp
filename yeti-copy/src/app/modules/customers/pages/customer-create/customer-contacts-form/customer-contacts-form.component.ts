import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

import { AddressBookContact, LabelValue } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { AddressBookService } from 'src/app/modules/address-book/services/address-book.service';
import { Country } from 'src/app/shared/interfaces';
import { SharedValidators } from 'src/app/shared/shared.validators';

@Component({
  selector: 'app-customer-contacts-form',
  templateUrl: './customer-contacts-form.component.html',
  styleUrls: ['./customer-contacts-form.component.scss']
})
export class CustomerContactsFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<{ addressbook: AddressBookContact[] }>;

  @Output() add: EventEmitter<void> = new EventEmitter();
  @Output() remove: EventEmitter<number> = new EventEmitter();

  addressTypes: LabelValue[];

  constructor(private addressBookService: AddressBookService, private sharedValidators: SharedValidators) { }

  ngOnInit() { 
    this.addressTypes = this.addressBookService.addressTypes('contact');
  }

  onContactAdd() {
    this.add.emit();
  }

  onContactRemove(contactFormIndex: number) {
    this.remove.emit(contactFormIndex);
  }

  getContacts(): FormArrayTyped<AddressBookContact> {
    return this.formGroup.get('addressbook') as FormArrayTyped<AddressBookContact>;
  }

  getEmailControlByIndex(addressBook: FormGroupTyped<AddressBookContact>, index: number) {
    const email = addressBook.get('email') as FormArrayTyped<LabelValue>;
    return email.at(index);
  }
  getPhoneControlByIndex(addressBook: FormGroupTyped<AddressBookContact>, index: number) {
    const phone = addressBook.get('phone') as FormArrayTyped<LabelValue>;
    return phone.at(index);
  }
  onCountryChange(country: Country, control: AbstractControl ){
    control.setValidators([this.sharedValidators.phoneNumber(country.iso2)]);
    control.updateValueAndValidity();
}
}
