import { Injectable } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { SharedValidators } from '../../../shared/shared.validators';

import { AddressBookContact } from '../../address-book/components/address-book/address-book.component';
import { VendorModel } from '../models';

@Injectable({
  providedIn: 'root'
})

export class FormsService {
  constructor(private fb: UntypedFormBuilder, private sharedValidators: SharedValidators) { }

  getForm() {

    return this.fb.group({
      vendname: ['', Validators.required],
      type: ['VENDOR'],
      status: ['', Validators.required],
      issupplier: [false, Validators.required],
      clientid: [''],
      notes: [''],
      idgrp: ['', Validators.required],
      address: this.fb.group({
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
        email: ['', [Validators.required, Validators.email]],
        web: ['', Validators.pattern('(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})')],
      }),
      taxreporting: this.fb.group({
        class: ['', Validators.required],
        idtype: ['', Validators.required],
        taxid: ['', Validators.required],
        type: ['', Validators.required]
      }),
      options: this.fb.group({
        taxid: [''],
        taxexempt: [''],
        exemptionrequired: [true],
        allowbo: [true],
        partialship: [true],
        shipfrom: ['', Validators.required],
        shipvia: ['BEST', Validators.required],
        shipviadesc: ['BEST WAY - TBD', Validators.required],
        communication: ['email', Validators.required],
      }),
      payment: this.fb.group({
        creditlimit: [0, [this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$'), Validators.min(0)]],
        discount: [0, [Validators.required, this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        pricelist: [''],
        terms: ['']
      }),
      addressbook: this.fb.array([]),
      // vendorgroup: this.fb.array([]),
      // vendorsubgroup: this.fb.array([]),
      salereps: this.fb.group({
        commission: [12, [Validators.required, this.sharedValidators.validatePattern('^[0-9]+(\.[0-9]{1,2})?$')]],
        reps: this.fb.array([], { validators: [this.sharedValidators.validateSalesReps] })
      }),
      creditratings: this.fb.group({
        cbnumber: [''],
        cbdate: [''],
        ratings: this.fb.array([])
      }),
      glprocessing: this.fb.group({
        accountset: ['', Validators.required],
        bankid: ['', Validators.required],
        glaccount: ['', Validators.required],
        gldesc: ['']
      }),
      purchasing: this.fb.group( {
        usereordermodel: [false],
        leadtime: [0],
        orderinterval: [0],
        shiptime: [0]
      })
    }) as FormGroupTyped<Partial<VendorModel>>;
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
    return this.extractFormControls(['vendname', 'status', 'address', 'notes', 'idgrp', 'issupplier', 'clientid']);
  }

  getVendorSettingsForm() {
    return this.extractFormControls(['payment', 'glprocessing', 'taxreporting']);
  }

  getVendorPurchasingForm(): FormGroupTyped<Partial<VendorModel>>  {
    return this.extractFormControls(['purchasing']);
  }


  getAddressbookForm() {
    return this.extractFormControls(['addressbook']);
  }

  getNewContactPersonFormGroup({ isMainContact }: { isMainContact?: boolean } = {}): FormGroupTyped<Partial<AddressBookContact>> {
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

    return this.fb.group({
      address: this.fb.array([]),
      firstname: ['', Validators.required],
      lastname: [''],
      phone: this.fb.array([contactWorkPhone, contactCellPhone]),
      email: this.fb.array([contactEmail]),
      notes: [''],
      company: [''],
      title: [''],
      type: [isMainContact ? 'MAIN' : ''],
      sameAsAddress: [false],
    });
  }
}
