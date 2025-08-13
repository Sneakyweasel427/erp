import { Component, Input, OnInit } from '@angular/core';
import { ContactAddress } from '../address-book/address-book.component';
import { Country } from 'src/app/shared/interfaces';

@Component({
  selector: 'app-address-book-location',
  templateUrl: './address-book-location.component.html',
  styleUrls: ['./address-book-location.component.scss']
})
export class AddressBookLocationComponent {
  @Input()
  location: ContactAddress;

  @Input()
  countries: Country[];

  constructor(
  ) {}

  getAddressCountryName(iso3Code: string) {
    const found = this.countries.find((country: Country) => country.iso3 === iso3Code);
    return found && found.countryName || '';
  }
}
