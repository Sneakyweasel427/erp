import { Component, Input, OnInit } from '@angular/core';

import { OrderModel } from '../../models';
import { Country } from '../../../../shared/interfaces';
import { AddressBookContact } from '../../../address-book/components/address-book/address-book.component';

@Component({
  selector: 'app-order-ship-to-form',
  templateUrl: './order-ship-to-form.component.html'
})
export class OrderShipToFormComponent implements OnInit {

  @Input() formGroup: FormGroupTyped<Partial<OrderModel>>;
  @Input() countries: Country[];
  @Input() addressBook?: AddressBookContact[];

  constructor() { }

  ngOnInit(): void { }

  populateShipToForm(contact) {
    this.formGroup.get('shipto').get('shipname').setValue(contact.company ? contact.company : '');
    this.formGroup.get('shipto').get('address').setValue(contact.address[0].value.address ? contact.address[0].value.address : '');
    this.formGroup.get('shipto').get('city').setValue(contact.address[0].value.city ? contact.address[0].value.city : '');
    this.formGroup.get('shipto').get('state').setValue(contact.address[0].value.state ? contact.address[0].value.state : '');
    this.formGroup.get('shipto').get('country').setValue(contact.address[0].value.country ? contact.address[0].value.country : '');
    this.formGroup.get('shipto').get('zip').setValue(contact.address[0].value.zip ? contact.address[0].value.zip : '');
    this.formGroup.get('shipto').get('notes').setValue(contact.address[0].value.notes ? contact.address[0].value.notes : '');
    this.formGroup.get('shipto').get('rdi').setValue(contact.address[0].value.rdi ? contact.address[0].value.rdi : '');
    this.formGroup.get('shipto').get('isValid').setValue(contact.address[0].value.isValid ? contact.address[0].value.isValid : '');
  }

  _typeFilter(contact: AddressBookContact, type: string): boolean {
    return contact.ctype === type;
  }
}
