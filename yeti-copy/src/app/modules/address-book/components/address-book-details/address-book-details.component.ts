import { AddressBookService } from '../../services/address-book.service';
import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { AddressBookContact } from '../address-book/address-book.component';
import { Country } from 'src/app/shared/interfaces';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-address-book-details',
  templateUrl: './address-book-details.component.html',
  styleUrls: ['./address-book-details.component.scss']
})
export class AddressBookDetailsComponent {
  @Input()
  addressBookContact: AddressBookContact;

  @Input()
  countries: Country[];

  @Output()
  editAddressBook: EventEmitter<void> = new EventEmitter();

  @Output()
  removeAddressBook: EventEmitter<number> = new EventEmitter();

  @Output()
  navigateToAddressBook: EventEmitter<void> = new EventEmitter();

  constructor(
    private dialog: MatDialog,
    private addressBookService: AddressBookService
  ) {
  }

  back(event: MouseEvent) {
    event.preventDefault();
    this.navigateToAddressBook.emit();
  }

  edit(event: MouseEvent) {
    event.preventDefault();
    this.editAddressBook.emit();
  }

  getAddressIconByType(ctype:string, addressType: string) {
    return this.addressBookService.getAddressIconByType(ctype, addressType );
  }

  remove(event: MouseEvent) {
    event.preventDefault();
    this.removeAddressBook.emit();
  }
}
