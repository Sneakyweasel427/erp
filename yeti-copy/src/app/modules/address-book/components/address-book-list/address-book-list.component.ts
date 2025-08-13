import { AddressBookService } from './../../services/address-book.service';
import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { AddressBookContact } from '../address-book/address-book.component';
import { Country } from 'src/app/shared/interfaces';
import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from 'src/app/shared/components/skelethon/skelethon.component';

@Component({
  selector: 'app-address-book-list',
  templateUrl: './address-book-list.component.html',
  styleUrls: ['./address-book-list.component.scss']
})
export class AddressBookListComponent implements OnInit {
  @Input()
  addressBook: AddressBookContact[];

  @Input()
  loading: boolean;

  @Input()
  countries: Country[];

  @Output()
  editAddressBook: EventEmitter<void> = new EventEmitter();

  @Output()
  removeAddressBook: EventEmitter<number> = new EventEmitter();

  @Output()
  openAddress: EventEmitter<{ addressBookIndex: number, addressBookContact: AddressBookContact }> = new EventEmitter();

  visibleLocationsOnList = 1;
  visiblePhoneNumbersOnList = 2;
  visibleEmailsOnList = 1;

  skelethonConfig: SkelethonConfig;

  constructor(
    private addressBookService: AddressBookService,
  ) {
  }

  ngOnInit() {
    const skelethonRow = {
      columns: [
        { type: SKELETHON_COLUMN_TYPE.CIRCLE, class: 'col-2' },
        { type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-16' },
        { type: SKELETHON_COLUMN_TYPE.LINE },
        { type: SKELETHON_COLUMN_TYPE.LINE }
      ]
    };
    this.skelethonConfig = {
      columnClass: 'p-3',
      rowClass: 'm-3',
      rows: Array(10).fill(skelethonRow)
    };
  }

  locationAddresses(addressBookItem: AddressBookContact) {
    return addressBookItem.address.slice(0, this.visibleLocationsOnList);
  }

  extraLocationAddressesCount(addressBookItem: AddressBookContact) {
    return addressBookItem.address
      .slice(this.visibleLocationsOnList, addressBookItem.address.length)
      .length;
  }

  extraLocationAddresses(addressBookItem: AddressBookContact) {
    return addressBookItem.address
      .slice(this.visibleLocationsOnList, addressBookItem.address.length);
  }

  
  phoneNumbers(addressBookItem: AddressBookContact) {
    return addressBookItem.phone.slice(0, this.visiblePhoneNumbersOnList);
  }

  extraPhoneNumbersCount(addressBookItem: AddressBookContact) {
    return addressBookItem.phone
      .slice(this.visiblePhoneNumbersOnList, addressBookItem.phone.length)
      .length;
  }
  extraPhoneNumbers(addressBookItem: AddressBookContact) {
    return addressBookItem.phone
      .slice(this.visiblePhoneNumbersOnList, addressBookItem.phone.length);
  }

  emails(addressBookItem: AddressBookContact) {
    return addressBookItem.email.slice(0, this.visibleEmailsOnList);
  }

  extraEmailsCount(addressBookItem: AddressBookContact) {
    return addressBookItem.email
      .slice(this.visibleEmailsOnList, addressBookItem.email.length)
      .length;
  }
  extraEmails(addressBookItem: AddressBookContact) {
    return addressBookItem.email
      .slice(this.visibleEmailsOnList, addressBookItem.email.length);
  }


  edit(address: AddressBookContact, index: number) {
    this.editAddressBook.emit(); 
  }

  remove(address: AddressBookContact, index: number) {
    this.removeAddressBook.emit(index);
  }

  onAddressClick(address: AddressBookContact, index: number) {
    this.openAddress.emit({ addressBookIndex: index, addressBookContact: address });
  }

  getAddressIconByType(ctype:string, addressType: string) {
    return this.addressBookService.getAddressIconByType(ctype, addressType); 
  }

}
