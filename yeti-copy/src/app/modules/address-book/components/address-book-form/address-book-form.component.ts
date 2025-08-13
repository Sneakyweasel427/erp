import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Component, OnInit, Inject, Output, EventEmitter } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { SkelethonConfig, SKELETHON_COLUMN_TYPE } from './../../../../shared/components/skelethon/skelethon.component';
import { AddressBookService } from './../../services/address-book.service';
import { AddressBookContact, LabelValue, ContactAddress } from '../address-book/address-book.component';
import { Country } from 'src/app/shared/interfaces';
import { CountriesService } from 'src/app/shared/services';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { merge } from 'ramda';

interface ModalData {
  loading: boolean;
  addressBooksSaveInProgress: boolean;
  title: string;
  addressBookContact?: AddressBookContact;
}

@Component({
  selector: 'app-address-book-form',
  templateUrl: './address-book-form.component.html',
  styleUrls: ['./address-book-form.component.scss']
})
export class AddressBookFormComponent implements OnInit {

  form: FormGroupTyped<AddressBookContact>;
  skelethonConfig: SkelethonConfig;
  loading: boolean;
  title: string;
  countries: Country[];
  errorMessage: string;

  emailAddresses: LabelValue[];
  addressTypes: LabelValue[];
  phoneTypes: LabelValue[];
  emailTypes: LabelValue[];
  accountTypes: LabelValue[];
  webAddressTypes: LabelValue[];
  addressContactTypes: LabelValue[];
  contactTypes: LabelValue[];

  @Output() persist = new EventEmitter<AddressBookContact>();


  constructor(
    public dialogRef: MatDialogRef<AddressBookFormComponent>,
    private addressBookService: AddressBookService,
    @Inject(MAT_DIALOG_DATA) public data: ModalData,
    public dialog: MatDialog,
    private fb: UntypedFormBuilder,
    private countriesService: CountriesService,
    private sharedValidators: SharedValidators
  ) { }

  ngOnInit() {
   this.skelethonConfig = {
      columnClass: 'p-3',
      rows: [
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }, { type: SKELETHON_COLUMN_TYPE.LINE }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }, { type: SKELETHON_COLUMN_TYPE.LINE }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE, class: 'col-8' }] },
        { columns: [{ type: SKELETHON_COLUMN_TYPE.LINE }] },
      ]
    };

    this.countries = this.countriesService.getCountries();

    this.form = this.fb.group({
      default: [false],
      company: ['', Validators.required],
      firstname: ['', Validators.required],
      lastname: [''],
      title: [''],
      description: ['', Validators.required],
      type: [''],
      ctype: ['', Validators.required],
      webaccount: this.fb.group({
        email: [''],
        password: [''],
        type: [''],
        notify: [false],
        active: false,
      }),
      phone: this.fb.array([]),
      email: this.fb.array([]),
      address: this.fb.array([]),
      web: this.fb.array([]),
      notes: [''],
    }) as FormGroupTyped<AddressBookContact>;

    this.addressTypes = this.addressBookService.addressTypes(this.form.get('ctype').value);
    this.phoneTypes = this.addressBookService.phoneTypes();
    this.emailTypes = this.addressBookService.emailTypes();
    this.accountTypes = this.addressBookService.accountTypes();
    this.webAddressTypes = this.addressBookService.webAddressTypes();
    this.addressContactTypes = this.addressBookService.addressContactTypes();
    this.contactTypes = this.addressBookService.contactTypes();

    this.registerEvents();

    if (this.data.addressBookContact) {
      this.fillForm(this.data.addressBookContact);
    }
  }

  registerEvents() {
    this.form.get('email').valueChanges
      .subscribe((values: LabelValue[]) => {
        this.emailAddresses = values;
      });
  }

  contactTypeChanged(contactType, keepExtraFormFields?: boolean) {
    const locationAddresses = this.form.get('address') as FormArrayTyped<ContactAddress>;
    const contactEmails = this.form.get('email') as FormArrayTyped<LabelValue>;
    const contactPhones = this.form.get('phone') as FormArrayTyped<LabelValue>;

    this.addressTypes = this.addressBookService.addressTypes(contactType);

    if (contactType === 'CONTACT')  {
        this.setGeneralContactFieldsRequiredValidator(false);
        this.setLocationFieldsRequiredValidator(false);
        this.setBasicFieldsRequiredValidator(true);
        if (!keepExtraFormFields) {
          this.removeAddresses();
        }
        if (!contactEmails.length && !contactPhones.length) {
          this.addNewPhone();
        }
    }

    if (contactType === 'GENERIC') {
        this.setLocationFieldsRequiredValidator(false);
        this.setBasicFieldsRequiredValidator(false);
        this.setGeneralContactFieldsRequiredValidator(true);
        if (!keepExtraFormFields) {
          this.removeAddresses();
        }
        if (!contactEmails.length && !contactPhones.length) {
          this.addNewPhone();
        }
    }

   if (contactType === 'LOCATION') {
      this.setBasicFieldsRequiredValidator(false);
      this.setGeneralContactFieldsRequiredValidator(false);
      this.setLocationFieldsRequiredValidator(true);
      if (!keepExtraFormFields) {
        this.removeWebAccount();
      }
      if (locationAddresses.length === 0) {
        this.addNewAddress();
      }
   }
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }


  fillForm(addressBookContact: AddressBookContact) {

    this.form.patchValue(addressBookContact);

    const locationAddresses = this.getAddresses();
    const phones = this.getPhones();
    const emails = this.getEmails();
    const webAddresses = this.getWebAddresses();

    if (addressBookContact.address.length) {
      addressBookContact.address.forEach(address => {
        const addressControl = this.createNewAddressFormArrayItem();
        addressControl.patchValue(address, {emitEvent: false});
        locationAddresses.push(addressControl);
      });
    }

    if (addressBookContact.phone.length) {
      addressBookContact.phone.forEach(phone => {
        const phoneControl = this.createPhoneFormArrayItem();
        phoneControl.patchValue(phone);
        phones.push(phoneControl);
      });
    }

    if (addressBookContact.email.length) {
      addressBookContact.email.forEach(email => {
        const emailControl = this.createEmailFormArrayItem();
        emailControl.patchValue(email);
        emails.push(emailControl);
      });
    }

    if (addressBookContact.web.length) {
      addressBookContact.web.forEach(webAddress => {
        const webControl = this.createWebAddressFormArrayItem();
        webControl.patchValue(webAddress);
        webAddresses.push(webControl);
      });
    }

    this.contactTypeChanged(addressBookContact.ctype, true);
  }

  save() {
    const locationAddresses = this.form.get('address') as FormArrayTyped<ContactAddress>;
    const locationWithNoAddress = (this.form.get('ctype').value === 'LOCATION') && !locationAddresses.length;
    const contactEmails = this.form.get('email') as FormArrayTyped<LabelValue>;
    const contactPhones = this.form.get('phone') as FormArrayTyped<LabelValue>;

    if (locationWithNoAddress) {
      this.addNewAddress();
      return;
    }

    if (!contactEmails.length && !contactPhones.length && this.form.get('ctype').value !== 'LOCATION') {
      this.errorMessage = 'You have to add at least one contact method (phone or email)';
      this.form.markAllAsTouched();
      return;
    }

    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    this.persist.emit(merge(this.data.addressBookContact, this.form.value));
  }


  setBasicFieldsRequiredValidator(required: boolean) {
    const validators = [];

    if (required) {
      validators.push(Validators.required);
    }

    this.form.get('firstname').setValidators(validators);
    this.form.get('firstname').updateValueAndValidity();
  }

  setLocationFieldsRequiredValidator(required: boolean) {
    const validators = [];

    if (required) {
      validators.push(Validators.required);
    }
    this.form.get('company').setValidators(validators);
    this.form.get('company').updateValueAndValidity();
  }

  setGeneralContactFieldsRequiredValidator(required: boolean) {
    const validators = [];

    if (required) {
      validators.push(Validators.required);
    }
    this.form.get('description').setValidators(validators);
    this.form.get('description').updateValueAndValidity();

  }

  addNewPhone(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
    }
    const newPhone = this.createPhoneFormArrayItem() as FormGroupTyped<LabelValue>;
    const phoneFormArrayControl = this.form.get('phone') as FormArrayTyped<LabelValue>;
    this.clearEmptyFormGroups('email');
    phoneFormArrayControl.push(newPhone);
    this.errorMessage = undefined;
  }

  removePhoneAt(phoneFormGroupIndex: number) {
    const phoneFormArrayControl = this.form.get('phone') as FormArrayTyped<LabelValue>;
    phoneFormArrayControl.removeAt(phoneFormGroupIndex);
  }

  clearEmptyFormGroups(groupName: string){
      const formArrayControl = this.form.get(groupName) as FormArrayTyped<LabelValue>;
      formArrayControl.controls = formArrayControl.controls.filter(item => item.value.value.length > 0);
      this.form.get(groupName).updateValueAndValidity();

  }

  getPhones(): FormArrayTyped<LabelValue> {
    return this.form.get('phone') as FormArrayTyped<LabelValue>;
  }

  createEmailFormArrayItem() {
    return this.fb.group({
      label: ['email', Validators.required],
      value: ['', [Validators.required, Validators.email]],
    });
  }

  addNewEmail(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
    }
    const newEmail = this.createEmailFormArrayItem() as FormGroupTyped<LabelValue>;
    const emailFormArrayControl = this.form.get('email') as FormArrayTyped<LabelValue>;
    this.clearEmptyFormGroups('phone');
    emailFormArrayControl.push(newEmail);
    this.errorMessage = undefined;
  }

  removeEmailAt(emailFormGroupIndex: number) {
    const emailFormArrayControl = this.form.get('email') as FormArrayTyped<LabelValue>;
    emailFormArrayControl.removeAt(emailFormGroupIndex);
  }

  getEmails(): FormArrayTyped<LabelValue> {
    return this.form.get('email') as FormArrayTyped<LabelValue>;
  }

  createPhoneFormArrayItem() {
    return this.fb.group({
      label: ['cell', Validators.required],
      value: ['', [Validators.required, this.sharedValidators.phoneNumber()]],
    });
  }

  addNewWebAddress(event: MouseEvent) {
    event.preventDefault();
    const newWebAddress = this.createWebAddressFormArrayItem() as FormGroupTyped<LabelValue>;
    const webFormArrayControl = this.form.get('web') as FormArrayTyped<LabelValue>;
    webFormArrayControl.push(newWebAddress);
  }

  removeWebAddressAt(webAddressFormGroupIndex: number) {
    const webAddressFormArrayControl = this.form.get('web') as FormArrayTyped<LabelValue>;
    webAddressFormArrayControl.removeAt(webAddressFormGroupIndex);
  }

  getWebAddresses(): FormArrayTyped<LabelValue> {
    return this.form.get('web') as FormArrayTyped<LabelValue>;
  }

  createWebAddressFormArrayItem() {
    return this.fb.group({
      label: ['web', Validators.required],
      value: ['', [Validators.required, Validators.pattern('(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})')]],
    });
  }

  getAddresses(): FormArrayTyped<ContactAddress> {
    return this.form.get('address') as FormArrayTyped<ContactAddress>;
  }

  addNewAddress(event?: MouseEvent) {
    if (event) {
      event.preventDefault();
    }
    const newAddress = this.createNewAddressFormArrayItem() as FormGroupTyped<ContactAddress>;
    const emailFormArrayControl = this.form.get('address') as FormArrayTyped<ContactAddress>;
    emailFormArrayControl.push(newAddress);
  }

  removeAddressAt(addressFormGroupIndex: number) {
    const addressFormArrayControl = this.form.get('address') as FormArrayTyped<ContactAddress>;
    addressFormArrayControl.removeAt(addressFormGroupIndex);
  }

  removeAddresses() {
    const addressFormArrayControl = this.form.get('address') as FormArrayTyped<ContactAddress>;
    addressFormArrayControl.clear();
  }

  createNewAddressFormArrayItem() {
    return this.fb.group({
      label: ['web', Validators.required],
      value: this.fb.group({
        zip: ['', Validators.required],
        country: ['', Validators.required],
        address: ['', Validators.required],
        notes: [''],
        city: ['', Validators.required],
        rdi: [''],
        isValid: [''],
        state: [''],
      })
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  addWebAccount(event?: MouseEvent) {
    if (event) {
    event.preventDefault();
    }
    const webaccountFormGroup = this.form.get('webaccount');
    webaccountFormGroup.get('email').setValidators([Validators.required, Validators.email]);
    webaccountFormGroup.patchValue({ active: true });
  }

  removeWebAccount() {
    const webaccountFormGroup = this.form.get('webaccount');
    webaccountFormGroup.get('email').setValidators([]);
    webaccountFormGroup.reset({ email: '', password: '', type: '', active: false, notify: false });
  }

  onCountryChange(country: Country, control: FormControl){
    control.setValidators([Validators.required, this.sharedValidators.phoneNumber(country.iso2)]);
    control.updateValueAndValidity();
  }
}
