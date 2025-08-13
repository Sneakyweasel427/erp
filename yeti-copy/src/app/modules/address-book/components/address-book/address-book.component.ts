import { Component, Input, OnInit, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import equals from 'ramda/es/equals';

import { AddressBookFormComponent } from '../address-book-form/address-book-form.component';
import { ConfirmActionComponent } from 'src/app/shared/components/confirm-action/confirm-action.component';
import { CountriesService } from 'src/app/shared/services';
import { Country } from 'src/app/shared/interfaces';
import {DialogComponent} from "../../../../shared/components/dialog/dialog.component";

interface FilterTab {
  id: string;
  label: string;
}

export interface LabelValue {
  label: string;
  value: string;
}

export interface ContactAddress {
  label: string;
  value: {
    zip: string;
    country: string;
    address: string;
    notes: string;
    city: string;
    rdi: string;
    isValid: string;
    state: string;
  };
}

export interface AddressBookContact {
  firstname: string;
  address: ContactAddress[];
  notes: string;
  contactId: string;
  title: string;
  type: string;
  ctype: string;
  description: string;
  lastname: string;
  default: boolean;
  webaccount: {
    password: string;
    active: boolean;
    type: string;
    notify: boolean;
    email: string;
  };
  phone: LabelValue[];
  web: LabelValue[];
  company: string;
  email: LabelValue[];
}

@Component({
  selector: 'app-address-book',
  templateUrl: './address-book.component.html',
  styleUrls: ['./address-book.component.scss']
})
export class AddressBookComponent implements OnInit, OnChanges {
  @Input()
  addressBook: AddressBookContact[];
  @Input()
  lockOrUnlockInProgress: boolean;
  @Input()
  loading: boolean;
  @Input()
  locked: boolean;
  @Input()
  contactsUpdated: boolean;
  @Input()
  addressBooksSaveInProgress: boolean;

  @Output()
  lock: EventEmitter<void> = new EventEmitter();
  @Output()
  unlock: EventEmitter<void> = new EventEmitter();
  @Output()
  create: EventEmitter<AddressBookContact> = new EventEmitter();
  @Output()
  delete: EventEmitter<AddressBookContact > = new EventEmitter();
  @Output()
  edit: EventEmitter<{ addressBookContactIndex: number, addressBookContact: AddressBookContact }> = new EventEmitter();

  openedAddress: AddressBookContact;
  openedAddressIndex: number;
  countries: Country[];

  addActionTriggered = false;
  editActionTriggered = false;
  deleteActionTriggered = false;

  private dialogRef: MatDialogRef<any>;

  activeFilterTab: FilterTab;

  filterTabs: FilterTab[] = [
    { id: 'ALL', label: 'All' },
    { id: 'CONTACT',  label: 'Contacts' },
    { id: 'LOCATION', label: 'Locations' },
    { id: 'GENERIC',  label: 'Departments' }];

  constructor(private dialog: MatDialog, private countriesService: CountriesService) {
  }

  ngOnInit() {
    this.activeFilterTab = this.filterTabs[0];
    this.countries = this.countriesService.getCountries();
  }

  ngOnChanges(changes: SimpleChanges) {
    const dialogOpened = this.dialogRef && this.dialogRef.componentInstance;

    const loadingChanged = changes && changes.lockOrUnlockInProgress && changes.lockOrUnlockInProgress.currentValue !== changes.lockOrUnlockInProgress.previousValue && dialogOpened;

    if (loadingChanged) {
      this.dialogRef.componentInstance.data.loading = changes.lockOrUnlockInProgress.currentValue;
    }

    const addressBooksSaveInProgressChange = changes && changes.addressBooksSaveInProgress && changes.addressBooksSaveInProgress.currentValue !== changes.addressBooksSaveInProgress.previousValue && dialogOpened;

    if (addressBooksSaveInProgressChange) {
      this.dialogRef.componentInstance.data.addressBooksSaveInProgress = changes.addressBooksSaveInProgress.currentValue;
    }

    if (this.openedAddress && changes.addressBook) {
      changes.addressBook.currentValue
        .forEach((addressBookContact: AddressBookContact, index: number) => {
          if (equals(this.openedAddress, addressBookContact)) {
            this.openedAddressIndex = index;
          }
        });
    }

    const entityLocked = changes && changes.locked && changes.locked.currentValue;

    const showAddModal = entityLocked && this.addActionTriggered;
    if (showAddModal) {
      this.showAddNewContactModal();
    }

    const showEditModal = entityLocked && this.editActionTriggered;
    if (showEditModal) {
      this.showEditContactModal();
    }

    const showDeleteModal = entityLocked && this.deleteActionTriggered;
    if (showDeleteModal) {
      this.showDeleteContactModal();
    }

    const anyActionTriggered = this.addActionTriggered || this.editActionTriggered || this.deleteActionTriggered;
    const contactsUpdated = changes && changes.contactsUpdated && changes.contactsUpdated.currentValue;
    if (contactsUpdated && anyActionTriggered) {
      this.onContactsUpdated();
    }
  }

  setActiveFilterTab(tab: FilterTab) {
    this.activeFilterTab = tab;
  }

  applyFilters(item:AddressBookContact, search: string, filter: FilterTab){

    if (filter && filter.id !== 'ALL' && item.ctype !== filter.id) {
      return false;
    }

    let found = false;

    if (!found) {
      found = found || item.firstname.toLowerCase().includes(search.toLowerCase());
    }
    if (!found) {
      found = found || item.lastname.toLowerCase().includes(search.toLowerCase());
    }
    if (!found) {
      found = found || item.company.toLowerCase().includes(search.toLowerCase());
    }

    if (!found) {
      found = found || item.description.toLowerCase().includes(search.toLowerCase());
    }

    if (!found) {
      item.address.find((item)=> {
        found = found || item.value.address.toLowerCase().includes(search.toLowerCase());
      });
      item.address.find((item)=> {
        found = found || item.value.city.toLowerCase().includes(search.toLowerCase());
      });
      item.address.find((item)=> {
        found = found || item.value.state.toLowerCase().includes(search.toLowerCase());
      });
      item.address.find((item)=> {
        found = found || item.value.country.toLowerCase().includes(search.toLowerCase());
      });
    }
    if (!found) {
      item.email.find((item)=> {
        found = found || item.value.toLowerCase().includes(search.toLowerCase());
      });
    }
    if (!found) {
      item.phone.find((item)=> {
        found = found || item.value.toLowerCase().includes(search.toLowerCase());
      });
    }

    if (search.length) {
      return found;
    } else {
      return true;
    }

  }

  openAddress(data: { addressBookIndex: number, addressBookContact: AddressBookContact }) {
    this.openedAddress = data.addressBookContact;
    this.openedAddressIndex = data.addressBookIndex;
  }

  closeAddress() {
    this.openedAddress = null;
    this.openedAddressIndex = null;
  }

  modalClosed = () => {
    this.unlock.emit();
  }

  showAddNewContactModal = () => {
    this.dialogRef = this.dialog.open(AddressBookFormComponent, { panelClass: 'dialog-size-medium', disableClose: true });

    this.dialogRef
      .componentInstance
      .data = {
        title: 'Add Address',
        addressBooksSaveInProgress: this.addressBooksSaveInProgress,
        loading: this.lockOrUnlockInProgress
      };
    this.dialogRef
      .afterClosed()
      .subscribe(() => {
        this.addActionTriggered = false;
        this.modalClosed();
      });

    this.dialogRef.componentInstance.persist
      .subscribe((addressBookContact: AddressBookContact) => {
        this.create.emit(addressBookContact);
      });
  }

  onNewContactAdd(event: MouseEvent) {
    event.stopPropagation();
    this.lock.emit();
    this.addActionTriggered = true;
  }

  showEditContactModal = () => {
    this.dialogRef = this.dialog.open(AddressBookFormComponent, { panelClass: 'dialog-size-medium', disableClose: true, data: {
        title: 'Edit Address',
        addressBookContact: this.openedAddress,
        addressBooksSaveInProgress: this.addressBooksSaveInProgress,
        loading: this.lockOrUnlockInProgress,
      } 
    });

    this.dialogRef
      .afterClosed()
      .subscribe(() => {
        this.editActionTriggered = false;
        this.modalClosed();
      });

    this.dialogRef.componentInstance.persist
      .subscribe((addressBookContact: AddressBookContact) => {
        this.openedAddress = addressBookContact;
        this.edit.emit({ addressBookContact, addressBookContactIndex: this.openedAddressIndex });
      });
  }

  onAddressBookContactEdit() {
    this.lock.emit();
    this.editActionTriggered = true;
  }

  showDeleteContactModal() {
    this.dialogRef = this.dialog.open(ConfirmActionComponent, {
      data: {
        header: 'Delete contact',
        pattern: 'delete',
        patternLabel: 'Type "delete" to delete this contact'
      },
      disableClose: true
    });
    this.dialogRef
      .afterClosed()
      .subscribe((data) => {
        if (data) {
          this.delete.emit(this.openedAddress);
        } else {
          this.deleteActionTriggered = false;
          this.modalClosed();
        }
      });
  }

  onOpenedAddressRemove() {
    this.lock.emit();
    this.deleteActionTriggered = true;
  }

  onContactsUpdated = () => {
    this.dialogRef.close();

    if (this.editActionTriggered) {
      this.editActionTriggered = false;
    }

    if (this.addActionTriggered) {
      this.addActionTriggered = false;
    }

    if (this.deleteActionTriggered) {
      this.deleteActionTriggered = false;
      this.closeAddress();
    }
  }

  searchAddressBook(searchKey) {

    if(searchKey.length) {
      this.addressBook = this.addressBook.filter(item => item.firstname.toLowerCase().includes(searchKey.toLowerCase()));
    }

  }
}
