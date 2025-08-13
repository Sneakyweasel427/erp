import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { catchError } from 'rxjs/operators';
import { of, Subscription } from 'rxjs';

import { CustomersService } from '../../../services';
import { CustomerModel } from '../../../models';
import { AddressBookContact } from 'src/app/modules/address-book/components/address-book/address-book.component';
import { CustomerDetailsService } from '../customer-details.service';
import { ConfirmActionComponent } from '../../../../../shared/components/confirm-action/confirm-action.component';

@Component({
  selector: 'app-customer-address-book',
  templateUrl: './address-book.component.html'
})
export class CustomerAddressBookComponent implements OnInit, OnDestroy {

  pageReady: boolean;
  customer: CustomerModel;
  loading: boolean;
  customerDetailsSubscription: Subscription;

  displayProgressSpinner: boolean;
  lockOrUnlockInProgress: boolean;
  addressBooksSaveInProgress: boolean;
  locked = false;
  contactsUpdated = false;

  constructor(private customersService: CustomersService, private pageService: CustomerDetailsService, private snackBar: MatSnackBar, private dialog: MatDialog) { }

  ngOnInit() {
    this.loading = true;
    this.customerDetailsSubscription = this.pageService.customerDetails.subscribe((customer: CustomerModel) => {
      this.pageReady = !!customer;
      this.customer = customer;
      this.loading = false;
      if (this.customer) {
        this.customer.addressbook = this.getSortedAddressBook(this.customer.addressbook);
      }
    });
  }

  ngOnDestroy() {
    this.customerDetailsSubscription.unsubscribe();
  }

  customerLockUnlock(lock: boolean) {
    this.lockOrUnlockInProgress = true;

    if (lock) {
      this.displayProgressSpinner = true;
    }

    return this.customersService
      .getCustomer(this.customer._id, { lock: lock ? 'true' : 'false' })
      .pipe(
        catchError(() => {
          this.snackBar.open('Customer is already locked and edited by another user', '', { duration: 3000 });
          return of();
        }))
      .subscribe((customer?: CustomerModel) => {
        this.lockOrUnlockInProgress = false;
        this.displayProgressSpinner = false;

        if (customer) {
          this.locked = !!lock;
        }
      });
  }

  saveAddressBook(addressBook: AddressBookContact[]) {
    this.addressBooksSaveInProgress = true;
    this.contactsUpdated = false;

    this.customersService
      .updateCustomerAddressBook(this.customer._id, addressBook)
      .pipe(
        catchError(() => {
          this.snackBar.open('Address book could not be edited.', '', { duration: 3000 });
          return of();
        }))
      .subscribe((addressBookUpdated: AddressBookContact[]) => {
        if (addressBookUpdated) {
          this.customer.addressbook = this.getSortedAddressBook(addressBookUpdated);
          this.addressBooksSaveInProgress = false;
          this.contactsUpdated = true;
          this.locked = false;
          this.pageService.customerDetails.next(this.customer);
        }
      });
  }

  editAddressBook(data: { addressBookContactIndex: number, addressBookContact: AddressBookContact }) {
    let defaultContact;
    let defaultContactIndex;
    let confirmActionDialogRef;
    this.customer.addressbook.forEach((contact, index) => {
      if (contact.default) {
        defaultContact = contact;
        defaultContactIndex = index;
      }
    });
    if ((defaultContact && data.addressBookContact.default) && (defaultContactIndex === data.addressBookContactIndex)) {
      const addressBook = this.customer.addressbook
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
          const addressBook = this.customer.addressbook
            .map((item: AddressBookContact, index: number) => index === data.addressBookContactIndex ? data.addressBookContact : item);
          this.saveAddressBook(addressBook);
        } else {
          return;
        }
      });
    } else {
      const addressBook = this.customer.addressbook
        .map((item: AddressBookContact, index: number) => index === data.addressBookContactIndex ? data.addressBookContact : item);
      this.saveAddressBook(addressBook);
    }
  }

  addNewAddressBook(addressBookContact: AddressBookContact) {
    let confirmActionDialogRef;
    const addressBook = this.customer.addressbook.concat([addressBookContact]);
    if (!addressBookContact.default) {
      this.saveAddressBook(addressBook);
    } else {
      let defaultContact;
      this.customer.addressbook.forEach((contact) => {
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
      } else {
        this.saveAddressBook(addressBook);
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

  removeAddressBookContact(addressBookContact) {
    const addressBook = this.customer.addressbook
      .filter((addressbook: AddressBookContact) => JSON.stringify(addressbook) !== JSON.stringify(addressBookContact));
    this.saveAddressBook(addressBook);
  }
}
