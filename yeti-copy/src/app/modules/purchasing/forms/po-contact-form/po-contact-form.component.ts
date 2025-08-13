import { Component, Input, OnInit } from '@angular/core';

import { AddressBookContact } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { PurchaseOrderModel } from '../../models/purchase-order.model';
import { ValidatorFn } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { Country } from 'src/app/shared/interfaces';

@Component({
  selector: 'app-po-contact-form',
  templateUrl: './po-contact-form.component.html',
  styleUrls: ['./po-contact-form.component.scss']
})
export class POContactFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<PurchaseOrderModel>>;
  @Input() addressBook: AddressBookContact[];

  constructor(private sharedValidators: SharedValidators) { }

  ngOnInit(): void {}

  selectContact(contact: AddressBookContact) {
    let contactPhone = contact.phone.find(x => x.label === 'work');
    if (contactPhone === undefined) { contactPhone = contact.phone.find(x => x.label === 'cell'); }
    if (contactPhone === undefined) { contactPhone = contact.phone.find(x => x.label === 'phone'); } // TODO: if database is clean without label phone remove this line

    this.formGroup.get('name').setValue(contact.firstname || contact.lastname ? contact.firstname + ' ' + contact.lastname : '');
    this.formGroup.get('phone').setValue(contactPhone ? contactPhone.value : '');
    this.formGroup.get('email').setValue(contact.email[0] ? contact.email[0].value : '');

    this.formGroup.get('phone').setValidators(this.sharedValidators.phoneNumber());
    this.formGroup.get('phone').updateValueAndValidity();
  }

  _typeFilter(contact: AddressBookContact, type: string): boolean {
    return contact.ctype === type;
  }

  onCountryChange(country: Country){
    this.formGroup.get('phone').setValidators([this.sharedValidators.phoneNumber(country.iso2)]);
    this.formGroup.get('phone').updateValueAndValidity();
  }
}
