import { Injectable } from '@angular/core';
import { ADDRESS_TYPE } from '../components/address-book/address-book.enum';

interface LabelValue {
  label: string;
  value: string;
}

@Injectable({
  providedIn: 'root'
})
export class AddressBookService {
  constructor() { }

  getAddressIconByType(ctype:string, addressType: string): string {
    switch (ctype) {
      case 'LOCATION':
        if (addressType === ADDRESS_TYPE.SHIPPING) {
          return 'local_shipping';
        }
        if (addressType === ADDRESS_TYPE.OFFICE) {
          return 'business';
        }
        if (addressType === ADDRESS_TYPE.WAREHOUSE) {
          return 'corporate_fare';
        }
        return 'place';
      case 'GENERIC':
        return 'work_outline';
      case 'CONTACT':
        if (addressType === ADDRESS_TYPE.MAIN) {
          return 'account_circle';
        }
        if (addressType === ADDRESS_TYPE.AP) {
          return 'paid';
        }
        if (addressType === ADDRESS_TYPE.VIP) {
          return 'star_outline';
        }
        return 'person';
      default:
        return 'person';
    }
  }

  addressTypes(addressType): LabelValue[] {
    switch (addressType) {
      case 'LOCATION':
        return [
          { label: 'Billing', value: ADDRESS_TYPE.BILLING },
          { label: 'Office', value: ADDRESS_TYPE.OFFICE },
          { label: 'Shipping', value: ADDRESS_TYPE.SHIPPING },
          { label: 'Warehouse', value: ADDRESS_TYPE.WAREHOUSE }
        ];
      case 'GENERIC':
        return [
          { label: 'AP', value: ADDRESS_TYPE.AP },
          { label: 'Logistics', value: ADDRESS_TYPE.LOGISTICS },
          { label: 'Marketing', value: ADDRESS_TYPE.MARKETING },
          { label: 'Sales', value: ADDRESS_TYPE.SALES }
        ];
      default:
        return [
          { label: 'AP', value: ADDRESS_TYPE.AP },
          { label: 'Buyer', value: ADDRESS_TYPE.BUYER },
          { label: 'Generic', value: ADDRESS_TYPE.GENERIC },
          { label: 'Main', value: ADDRESS_TYPE.MAIN },
          { label: 'Owner', value: ADDRESS_TYPE.OWNER },
          { label: 'Principal', value: ADDRESS_TYPE.PRINCIPAL },
          { label: 'VIP', value: ADDRESS_TYPE.VIP }
        ];
    }
  }

  contactTypes(): LabelValue[] {
    return [
      { label: 'Contact Person', value: 'CONTACT' },
      { label: 'Department', value: 'GENERIC' },
      { label: 'Location', value: 'LOCATION' }
    ];
  }

  phoneTypes(): LabelValue[] {
    return [
      { label: 'Cell', value: 'cell' },
      { label: 'Work', value: 'work' },
      { label: 'Fax', value: 'fax' },
    ];
  }

  emailTypes(): LabelValue[] {
    return [
      { label: 'Email', value: 'email' },
      { label: 'Work', value: 'work' },
      { label: 'Personal', value: 'personal' },
    ];
  }

  accountTypes(): LabelValue[] {
    return [
      { label: 'Designer', value: 'Designer' },
      { label: 'Ecommerce', value: 'Ecommerce' },
      { label: 'Guest', value: 'Guest' },
      { label: 'Hospitality', value: 'Hospitality' },
      { label: 'International', value: 'International' },
      { label: 'Resale 2.8x', value: 'Resale 2.8x' },
      { label: 'Retail', value: 'Retail' },
      { label: 'Wholesale', value: 'Wholesale' }
    ];
  }

  webAddressTypes(): LabelValue[] {
    return [
      { label: 'Web', value: 'web' },
    ];
  }

  addressContactTypes(): LabelValue[] {
    return [
      { label: 'Home', value: 'home' },
      { label: 'Work', value: 'work' },
      { label: 'Other', value: 'other' },
    ];
  }
}
