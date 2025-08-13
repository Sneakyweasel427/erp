import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSelect } from '@angular/material/select';

import { ParticipantModel } from '../../models';
import { CustomerModel } from '../../../customers/models';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { CustomersService } from '../../../customers/services';
import { ValidatorFn } from '@angular/forms';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { Country } from 'src/app/shared/interfaces';

@Component({
  selector: 'app-project-participant-form',
  templateUrl: './project-participant-form.component.html'
})
export class ProjectParticipantFormComponent implements OnInit {

  @ViewChild('contactSelectRef') contactSelectRef: MatSelect;

  @Input() formGroup: FormGroupTyped<Partial<ParticipantModel>>;
  @Input() customer?: CustomerModel;

  searchResults: CustomerModel[];
  customerSearchDialog: MatDialogRef<DialogComponent>;
  searching: boolean;

  constructor(private customersService: CustomersService, private dialog: MatDialog, private sharedValidators: SharedValidators) { }

  ngOnInit() {}

  searchForCustomers( templateRef, searchValue: string ) {
    const customersCollection = this.customersService.getCollectionHandler();

    this.formGroup.get('custname').disable();
    this.searching = true;

    customersCollection.search(searchValue).then((response: CustomerModel[]) => {
      this.searchResults = response;
      this.customerSearchDialog =  this.dialog.open(DialogComponent, {
        panelClass: 'dialog-size-medium',
        disableClose: true,
        data: {
          header: 'Select Customer',
          content: templateRef
        }
      });

      this.formGroup.get('custname').enable();
      this.searching = false;
    });
  }

  selectNewCustomer(customer: CustomerModel) {
    this.customer = customer;
    this.formGroup.get('custname').setValue(this.customer.custname);
    this.formGroup.get('custno').setValue(this.customer._id);
    this.formGroup.get('salereps').setValue(this.customer.salereps);
    this.customerSearchDialog.close();
  }

  populateContactForm(e) {
    if (e.value) {
      const selectedContact = e.value;
      this.formGroup.get('contact').get('name').setValue(selectedContact?.firstname + ' ' + selectedContact?.lastname);
      this.formGroup.get('contact').get('email').setValue(selectedContact.email[0]?.value);
      this.formGroup.get('contact').get('phone').setValue(selectedContact.phone[0]?.value);
      this.contactSelectRef.options.first.select();
    }
  }

  _computeIconClass(type: string) {
    switch (type) {
      case 'MAIN':
        return 'material-icons';
      case 'GENERIC':
        return 'material-icons-outlined';
      case 'AP':
        return 'material-icons';
      case 'VIP':
        return 'material-icons';
      case 'OWNER':
        return 'material-icons text-accent-A300';
      default:
        return 'material-icons-outlined';
    }
  }

  _computeIconString(type: string) {
    switch (type) {
      case 'MAIN':
        return 'person';
      case 'GENERIC':
        return 'person';
      case 'AP':
        return 'paid';
      case 'VIP':
        return 'star';
      case 'OWNER':
        return 'person';
      default:
        return 'person';
    }
  }

  onCountryChange(country: Country){
    this.formGroup.get('phone')?.setValidators([this.sharedValidators.phoneNumber(country.iso2)]);
    this.formGroup.get('phone')?.updateValueAndValidity();
  }
}
