import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { Validators } from '@angular/forms';

import { AddressBookContact, LabelValue } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { AddressBookService } from 'src/app/modules/address-book/services/address-book.service';
import { Country } from 'src/app/shared/interfaces';
import { SharedValidators } from 'src/app/shared/shared.validators';

@Component({
  selector: 'app-vendor-contacts-form',
  templateUrl: './vendor-contacts-form.component.html',
  styleUrls: ['./vendor-contacts-form.component.scss']
})
export class VendorContactsFormComponent implements OnInit {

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

  
  onPhoneCountryChange(country: Country, control: AbstractControl, required: boolean){
    control.setValidators(required? [Validators.required, this.sharedValidators.phoneNumber(country.iso2)] : [ this.sharedValidators.phoneNumber(country.iso2)]);
    control.updateValueAndValidity();
}
  onMobileCountryChange(country: Country, control: AbstractControl ){
      control.setValidators([this.sharedValidators.phoneNumber(country.iso2)]);
      control.updateValueAndValidity();
  }
}
