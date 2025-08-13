import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';

import { CustomerCreditRating, CustomerModel } from '../models/customer.model';
import { SaleRepModel } from '../models';
import { SharedValidators } from 'src/app/shared/shared.validators';
import { AddressBookContact } from '../../address-book/components/address-book/address-book.component';

@Injectable({
  providedIn: 'root'
})
export class CustomerFormsService {

  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {
    return this.fb.group({
      custname: ['', Validators.required],
      type: ['CUSTOMER'],
      status: ['', Validators.required],
      notes: [''],
      idgrp: ['', Validators.required],
      dba: [''],
      billing: this.fb.group({
        address: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        zip: ['', Validators.required],
        rdi: [''],
        notes: [''],
        isValid: [''],
        country: ['USA', Validators.required],
        phone: ['', [Validators.required, this.sharedValidators.phoneNumber()]],
        fax: ['', [this.sharedValidators.phoneNumber()]],
        email: ['', [Validators.email]],
        web: ['',Validators.pattern('(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})')],
      }),
      options: this.fb.group({
        taxid: [''],
        taxexempt: [''],
        exemptionrequired: [true],
        allowbo: [true],
        partialship: [true],
        shipfrom: ['', Validators.required],
        shipvia: ['', Validators.required],
        shipviadesc: ['', Validators.required],
        communication: ['email', Validators.required],
        shipmethod: ['', Validators.required]
      }),
      payment: this.fb.group({
        creditlimit: [0, [Validators.required, this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        discount: [0, [Validators.min(0), Validators.max(100),Validators.required, this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        pricelist: [''],
        terms: ['']
      }),
      addressbook: this.fb.array([]),
      salereps: this.fb.group({
        commission: [12, [Validators.required, Validators.min(0), Validators.max(100), this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        reps: this.fb.array([], {validators: [this.sharedValidators.validateSalesReps]})
      }),
      creditratings: this.fb.group({
        cbnumber: ['', Validators.required],
        cbdate: [''],
        ratings: this.fb.array([])
      }),
      ediconnection: this.fb.group({
        useEDI: [false],
        connector: [''],
        partnerid: [''],
        vendorid: [''],
        customerSSC: [false]
      }),
      glprocessing: this.fb.group({
        accountset: [''],
        interestprofile: ['']
      })
    }) as FormGroupTyped<Partial<CustomerModel>>;
  }

  extractFormControls(controls: string[]) {
    const partialForm = this.fb.group({});
    const fullForm = this.getForm();

    controls.forEach((ctrl) => {
      partialForm.addControl(ctrl, fullForm.get(ctrl));
    });

    return partialForm;
  }

  getBasicInfoForm() {
    return this.extractFormControls(['custname', 'dba', 'status', 'billing', 'notes']);
  }

  getCustomerSetupForm() {
    return this.extractFormControls(['idgrp', 'options']);
  }

  getSalesRepsForm(commissionType = 'order') {
    let salesRep = this.extractFormControls(['salereps']);
    if (commissionType === 'line') {
      salesRep.get('salereps.commission').disable();
    }
    return salesRep;
  }
  getNewSalesRepForm(commissionType = 'order'): FormGroupTyped<Partial<SaleRepModel>> {
    const salesRep = this.fb.group({
      repcode: ['', Validators.required],
      subrepcode: [''],
      percentage: [0, [Validators.required, Validators.min(1), Validators.max(100), this.sharedValidators.validatePattern('^[0-9]+$')]],
      commplanid: ['']
    });
    if (commissionType === 'line' ) {
      salesRep.get('commplanid').setValidators(Validators.required);
    }
    return salesRep;
  }

  getGlProcessingForm() {
    return this.extractFormControls(['glprocessing']);
  }

  getEDIForm() {
    return this.extractFormControls(['ediconnection']);
  }

  getPaymentInfoForm() {
    return this.extractFormControls(['payment']);
  }

  getCreditRatingsInfoForm() {
    return this.extractFormControls(['creditratings']);
  }

  getNewCreditRatingForm(): FormGroupTyped<Partial<CustomerCreditRating>> {
    return this.fb.group({
      rating: ['', Validators.required],
    });
  }

  getAddressbookForm() {
    return this.extractFormControls(['addressbook']);
  }

  getNewContactPersonForm({isMainContact}: { isMainContact?: boolean } = {}): FormGroupTyped<Partial<AddressBookContact>> {
    const contactWorkPhone = this.fb.group({
      label: ['work'],
      value: ['', this.sharedValidators.phoneNumber()]
    });

    const contactCellPhone = this.fb.group({
      label: ['cell'],
      value: ['', this.sharedValidators.phoneNumber()]
    });

    const contactEmail = this.fb.group({
      label: ['email'],
      value: ['', [Validators.email]]
    });

    const contactPerson = this.fb.group({
      firstname: ['', Validators.required],
      lastname: [''],
      phone: this.fb.array([contactWorkPhone, contactCellPhone]),
      email: this.fb.array([contactEmail]),
      notes: [''],
      company: [''],
      ctype: ['CONTACT'],
      title: [''],
      type: [isMainContact ? 'MAIN' : ''],
      sameAsBilling: [false],
    });

    return contactPerson;
  }
}
