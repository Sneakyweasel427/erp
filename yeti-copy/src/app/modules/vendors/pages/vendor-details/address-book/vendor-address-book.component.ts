import { Component, OnDestroy, OnInit } from '@angular/core';
import { of, Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError } from 'rxjs/operators';

import { AddressBookContact } from '../../../../address-book/components/address-book/address-book.component';
import { VendorModel } from '../../../models';
import { VendorsService } from '../../../services';
import { VendorDetailsService } from '../vendor-details.service';
import {ConfirmActionComponent} from '../../../../../shared/components/confirm-action/confirm-action.component';
import {MatDialog} from '@angular/material/dialog';

@Component({
  selector: 'app-vendor-address-book',
  templateUrl: './vendor-address-book.component.html'
})
export class VendorAddressBookComponent implements OnInit, OnDestroy {
  vendor: VendorModel;
  vendorDetailsSubscription: Subscription;

  displayProgressSpinner: boolean;
  lockOrUnlockInProgress: boolean;
  addressBooksSaveInProgress: boolean;
  pageReady: boolean;
  loading: boolean;
  locked = false;
  contactsUpdated = false;

  constructor(private vendorService: VendorsService, private pageService: VendorDetailsService, private snackBar: MatSnackBar, private dialog: MatDialog) {}

  ngOnInit() {
    this.loading = true;
    this.vendorDetailsSubscription = this.pageService.vendorDetails.subscribe((vendor) => {
      this.pageReady = !!vendor;
      this.vendor = vendor;
      this.loading = false;
      if (this.vendor) {
        this.vendor.addressbook = this.getSortedAddressBook(this.vendor.addressbook);
      }
    });
  }

  ngOnDestroy() {
    this.vendorDetailsSubscription.unsubscribe();
  }

  vendorLockUnlock(lock: boolean) {
    this.lockOrUnlockInProgress = true;

    if (lock) {
      this.displayProgressSpinner = true;
    }

    return this.vendorService.getVendor(this.vendor._id, {lock: lock ? 'true' : 'false'})
      .pipe(
        catchError(() => {
          this.snackBar.open('Vendor is already locked and edited by another user', '', {duration: 3000});
          return of();
        }))
      .subscribe((vendor?: VendorModel) => {
        this.lockOrUnlockInProgress = false;
        this.displayProgressSpinner = false;

        if (vendor) {
          this.locked = !!lock;
        }
      });
  }

  saveAddressBook(addressBook: AddressBookContact[]) {
    this.addressBooksSaveInProgress = true;
    this.contactsUpdated = false;

    this.vendorService.updateVendorAddressBook(this.vendor._id, addressBook)
      .pipe(
        catchError(() => {
          this.snackBar.open('Address book could not be edited.', '', {duration: 3000});
          return of();
        }))
      .subscribe((addressBookUpdated: AddressBookContact[]) => {
        if (addressBookUpdated) {
          this.vendor.addressbook = this.getSortedAddressBook(addressBookUpdated);
          this.addressBooksSaveInProgress = false;
          this.contactsUpdated = true;
          this.locked = false;
          this.pageService.vendorDetails.next(this.vendor);
        }
      });
  }

  editAddressBook(data: { addressBookContactIndex: number, addressBookContact: AddressBookContact }) {
    let defaultContact;
    let defaultContactIndex;
    let confirmActionDialogRef;
    this.vendor.addressbook.forEach((contact, index) => {
      if (contact.default) {
        defaultContact = contact;
        defaultContactIndex = index;
      }
    });
    if ((defaultContact && data.addressBookContact.default) && (defaultContactIndex === data.addressBookContactIndex)) {
      const addressBook = this.vendor.addressbook
        .map((item: AddressBookContact, index: number) => index === data.addressBookContactIndex ? data.addressBookContact : item);
      this.saveAddressBook(addressBook);
      return;
    }
    if ((defaultContact && !data.addressBookContact.default) && (defaultContactIndex === data.addressBookContactIndex)) {
      confirmActionDialogRef = this.dialog.open(ConfirmActionComponent, {
        data: {
          header: 'Remove Default Contact',
          pattern: 'confirm',
          description: 'Are you sure you want to unset contact as default?',
          patternLabel: 'Type \'confirm\' to unset contact as default.'
        },
        disableClose: true
      });
    }
    if (defaultContact && data.addressBookContact.default) {
      confirmActionDialogRef = this.dialog.open(ConfirmActionComponent, {
        data: {
          header: 'Replace Existing Default Contact',
          pattern: 'confirm',
          description: 'Another default contact has already been selected. Are you sure you want to replace it?',
          patternLabel: 'Type \'confirm\' to replace current default contact.'
        },
        disableClose: true
      });
    }
    if (confirmActionDialogRef) {
      confirmActionDialogRef.afterClosed().subscribe((confirmed) => {
        if (confirmed) {
          defaultContact.default = false;
          const addressBook = this.vendor.addressbook
            .map((item: AddressBookContact, index: number) => index === data.addressBookContactIndex ? data.addressBookContact : item);
          this.saveAddressBook(addressBook);
        } else {
          return;
        }
      });
    } else {
      const addressBook = this.vendor.addressbook
        .map((item: AddressBookContact, index: number) => index === data.addressBookContactIndex ? data.addressBookContact : item);
      this.saveAddressBook(addressBook);
    }
  }

  addNewAddressBook(addressBookContact: AddressBookContact) {
    let confirmActionDialogRef;
    const addressBook = this.vendor.addressbook.concat([addressBookContact]);
    if (!addressBookContact.default) {
      this.saveAddressBook(addressBook);
    } else {
      let defaultContact;
      this.vendor.addressbook.forEach((contact) => {
        if (contact.default) {
          defaultContact = contact;
        }
      });
      if (defaultContact) {
        confirmActionDialogRef = this.dialog.open(ConfirmActionComponent, {
          data: {
            header: 'Replace Existing Default Contact',
            pattern: 'confirm',
            description: 'Another default contact has already been selected. Are you sure you want to replace it?',
            patternLabel: 'Type \'confirm\' to replace current default contact.'
          },
          disableClose: true
        });
      }
      if (confirmActionDialogRef) {
        confirmActionDialogRef.afterClosed().subscribe((confirmed) => {
          if (confirmed) {
            defaultContact.default = false;
            this.saveAddressBook(addressBook);
          } else {
            return;
          }
        });
      }
    }
  }

  getSortedAddressBook(addressBook: AddressBookContact[]) {
    return addressBook
      .sort((firstContact: AddressBookContact, secondContact: AddressBookContact) => {
        const firstContactString = firstContact.type ? firstContact.firstname : firstContact.company;
        const secondContactString = secondContact.type ? secondContact.firstname : secondContact.company;
        return firstContactString.localeCompare(secondContactString);
      });
  }

  removeAddressBookContact(addressBookContactIndex: number) {
    const addressBook = this.vendor.addressbook
      .filter((addressbook: AddressBookContact, index: number) => index !== addressBookContactIndex);
    this.saveAddressBook(addressBook);
  }
}
